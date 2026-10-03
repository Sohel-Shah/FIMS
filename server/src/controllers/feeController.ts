// server/src/controllers/feeController.ts
// Fees & Finance: fee structure definition + per-student payment ledger.
// Recording only (cash/cheque/DD/online reference entered by accounts staff),
// no payment gateway - matches the manual-entry precedent of SemesterResult/
// AttendanceRecord in academicController.ts.
import { Response } from "express";
import { AuthRequest } from "../middlewares/authMiddleware";
import { getMyFacultyProfile } from "../utils/courseAccess";

import prisma from "../lib/prisma";

const getOwnStudentId = async (userId: string) => {
  const profile = await prisma.studentProfile.findUnique({ where: { userId } });
  return profile?.id || null;
};

const structureTotal = (s: { tuitionFee: number; examFee: number; developmentFee: number; otherFee: number }) =>
  s.tuitionFee + s.examFee + s.developmentFee + s.otherFee;

// Builds the ledger for a student: matching FeeStructure row(s) for their
// department/program/academicYear (optionally narrowed to one semester),
// their FeePayment rows for the same scope, and the computed balance.
async function buildLedger(studentId: string, academicYear: string, semester?: number) {
  const student = await prisma.studentProfile.findUnique({ where: { id: studentId } });
  if (!student) return null;

  const structureWhere: any = { department: student.department, academicYear };
  if (semester) structureWhere.semester = semester;
  const structureRows = await prisma.feeStructure.findMany({ where: structureWhere });

  // Prefer an exact program match over the "all programs" (program: null) fallback, per semester.
  const bySemester = new Map<number, typeof structureRows[number]>();
  for (const row of structureRows) {
    const existing = bySemester.get(row.semester);
    if (!existing) {
      bySemester.set(row.semester, row);
    } else if (existing.program === null && row.program === student.program) {
      bySemester.set(row.semester, row); // upgrade generic fallback to the exact-program row
    }
  }
  const structure = [...bySemester.values()];
  const totalFee = structure.reduce((s, row) => s + structureTotal(row), 0);

  const paymentWhere: any = { studentId, academicYear };
  if (semester) paymentWhere.semester = semester;
  const payments = await prisma.feePayment.findMany({
    where: paymentWhere,
    orderBy: { paymentDate: "desc" },
    include: { recordedBy: { select: { firstName: true, lastName: true } } }
  });

  const collected = payments
    .filter((p) => p.type === "Payment" || p.type === "Scholarship")
    .reduce((s, p) => s + p.amount, 0);
  const refunded = payments.filter((p) => p.type === "Refund").reduce((s, p) => s + p.amount, 0);
  const balance = totalFee - collected + refunded;

  return { structure, payments, totalFee, paid: collected - refunded, balance };
}

// ==========================================
// FEE STRUCTURE
// ==========================================
export const getFeeStructure = async (req: AuthRequest, res: Response) => {
  try {
    const { academicYear } = req.query;
    const department = req.query.department ? String(req.query.department) : undefined;
    if (!department || !academicYear) return res.status(400).json({ message: "department and academicYear are required" });
    const rows = await prisma.feeStructure.findMany({
      where: { department: String(department), academicYear: String(academicYear) },
      orderBy: [{ semester: "asc" }]
    });
    res.json(rows);
  } catch (error) {
    res.status(500).json({ message: "Error fetching fee structure" });
  }
};

export const upsertFeeStructure = async (req: AuthRequest, res: Response) => {
  try {
    const { program, academicYear, semester, tuitionFee, examFee, developmentFee, otherFee, department } = req.body;
    if (!department || !academicYear || !semester) {
      return res.status(400).json({ message: "department, academicYear and semester are required" });
    }
    // Prisma can't accept `null` for a nullable field inside a composite
    // @@unique selector (findUnique/upsert), so look the row up with a plain
    // findFirst first instead of a true upsert.
    const data = {
      tuitionFee: parseFloat(tuitionFee) || 0,
      examFee: parseFloat(examFee) || 0,
      developmentFee: parseFloat(developmentFee) || 0,
      otherFee: parseFloat(otherFee) || 0
    };
    const existing = await prisma.feeStructure.findFirst({
      where: { department, program: program || null, academicYear, semester: parseInt(semester) }
    });
    const row = existing
      ? await prisma.feeStructure.update({ where: { id: existing.id }, data })
      : await prisma.feeStructure.create({ data: { department, program: program || null, academicYear, semester: parseInt(semester), ...data } });
    res.status(201).json(row);
  } catch (error) {
    console.error("Upsert Fee Structure Error:", error);
    res.status(500).json({ message: "Error saving fee structure" });
  }
};

export const deleteFeeStructure = async (req: AuthRequest, res: Response) => {
  try {
    const existing = await prisma.feeStructure.findUnique({ where: { id: req.params.id } });
    if (!existing) return res.status(404).json({ message: "Fee structure row not found" });
    await prisma.feeStructure.delete({ where: { id: req.params.id } });
    res.json({ message: "Fee structure row deleted" });
  } catch (error) {
    res.status(500).json({ message: "Error deleting fee structure row" });
  }
};

// ==========================================
// PAYMENTS / LEDGER
// ==========================================
export const getStudentLedger = async (req: AuthRequest, res: Response) => {
  try {
    const { academicYear, semester } = req.query;
    if (!academicYear) return res.status(400).json({ message: "academicYear is required" });
    const ledger = await buildLedger(req.params.studentId, String(academicYear), semester ? parseInt(String(semester)) : undefined);
    if (!ledger) return res.status(404).json({ message: "Student not found" });
    res.json(ledger);
  } catch (error) {
    res.status(500).json({ message: "Error fetching ledger" });
  }
};

export const recordPayment = async (req: AuthRequest, res: Response) => {
  try {
    const { studentId, academicYear, semester, amount, type, paymentMode, remarks } = req.body;
    if (!studentId || !academicYear || !semester || !amount) {
      return res.status(400).json({ message: "studentId, academicYear, semester and amount are required" });
    }
    const student = await prisma.studentProfile.findUnique({ where: { id: studentId } });
    if (!student) return res.status(404).json({ message: "Student not found" });

    const yearStart = (String(academicYear).match(/^(\d{4})/) || [])[1] || String(new Date().getFullYear());
    const countThisYear = await prisma.feePayment.count({ where: { academicYear } });
    const receiptNo = `RCPT-${yearStart}-${String(countThisYear + 1).padStart(4, "0")}`;

    const recorder = await getMyFacultyProfile(req);
    const payment = await prisma.feePayment.create({
      data: {
        studentId, academicYear, semester: parseInt(semester),
        receiptNo, amount: parseFloat(amount),
        type: type || "Payment",
        paymentMode: paymentMode || "Cash",
        remarks: remarks || null,
        recordedById: recorder?.id || null
      }
    });
    res.status(201).json(payment);
  } catch (error) {
    console.error("Record Payment Error:", error);
    res.status(500).json({ message: "Error recording payment" });
  }
};

export const deletePayment = async (req: AuthRequest, res: Response) => {
  try {
    const existing = await prisma.feePayment.findUnique({ where: { id: req.params.id }, include: { student: { select: { department: true } } } });
    if (!existing) return res.status(404).json({ message: "Payment entry not found" });
    await prisma.feePayment.delete({ where: { id: req.params.id } });
    res.json({ message: "Payment entry deleted" });
  } catch (error) {
    res.status(500).json({ message: "Error deleting payment entry" });
  }
};

// ==========================================
// STUDENT SELF-VIEW
// ==========================================
export const getMyLedger = async (req: AuthRequest, res: Response) => {
  try {
    const studentId = await getOwnStudentId(req.user!.userId);
    if (!studentId) return res.status(404).json({ message: "Student profile not found" });
    const { academicYear, semester } = req.query;
    if (!academicYear) return res.status(400).json({ message: "academicYear is required" });
    const ledger = await buildLedger(studentId, String(academicYear), semester ? parseInt(String(semester)) : undefined);
    res.json(ledger);
  } catch (error) {
    res.status(500).json({ message: "Error fetching your ledger" });
  }
};

// ==========================================
// REPORTS
// ==========================================
export const getCollectionReport = async (req: AuthRequest, res: Response) => {
  try {
    const { academicYear } = req.query;
    const department = req.query.department ? String(req.query.department) : undefined;
    if (!department || !academicYear) return res.status(400).json({ message: "department and academicYear are required" });
    const payments = await prisma.feePayment.findMany({
      where: { academicYear: String(academicYear), student: { department: String(department) } },
      select: { type: true, paymentMode: true, amount: true }
    });
    const byType: Record<string, number> = {};
    const byMode: Record<string, number> = {};
    for (const p of payments) {
      byType[p.type] = (byType[p.type] || 0) + p.amount;
      byMode[p.paymentMode] = (byMode[p.paymentMode] || 0) + p.amount;
    }
    res.json({ byType, byMode, totalTransactions: payments.length });
  } catch (error) {
    res.status(500).json({ message: "Error generating collection report" });
  }
};
