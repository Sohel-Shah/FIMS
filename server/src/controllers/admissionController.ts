// server/src/controllers/admissionController.ts
// Admission Management: staff-operated applicant intake through confirmation
// into a real StudentProfile + User (reusing the same account-creation shape
// as studentController.ts's createStudent). All routes ADMIN/SUPERADMIN only,
// matching academicController.ts's precedent - there is no dedicated
// "admission cell" role in this app.
import { Response } from "express";
import { AuthRequest } from "../middlewares/authMiddleware";
import { genPassword, hashPassword } from "../utils/authUtils";
import { getMyFacultyProfile } from "../utils/courseAccess";

import prisma from "../lib/prisma";

const parseDate = (d: any) => (d && d !== "" ? new Date(d) : null);

// ==========================================
// APPLICATIONS - CRUD
// ==========================================
export const getApplications = async (req: AuthRequest, res: Response) => {
  try {
    const { department, academicYear, status, quota, category } = req.query;
    const where: any = {};
    const dept = department ? String(department) : undefined;
    if (dept) where.department = dept;
    if (academicYear) where.admissionYear = String(academicYear);
    if (status) where.status = String(status);
    if (quota) where.quota = String(quota);
    if (category) where.category = String(category);

    const applications = await prisma.admissionApplication.findMany({
      where,
      orderBy: { createdAt: "desc" }
    });
    res.json(applications);
  } catch (error) {
    res.status(500).json({ message: "Error fetching applications" });
  }
};

export const getApplicationById = async (req: AuthRequest, res: Response) => {
  try {
    const application = await prisma.admissionApplication.findUnique({
      where: { id: req.params.id },
      include: {
        documents: true,
        verifiedBy: { select: { firstName: true, lastName: true } },
        confirmedStudent: { select: { id: true, prn: true } }
      }
    });
    if (!application) return res.status(404).json({ message: "Application not found" });
    res.json(application);
  } catch (error) {
    res.status(500).json({ message: "Error fetching application" });
  }
};

export const createApplication = async (req: AuthRequest, res: Response) => {
  try {
    const {
      firstName, middleName, lastName, gender, dob, contactNo, personalEmail, address,
      guardianName, guardianContact, department, program, admissionYear, admissionType,
      quota, category, income, previousInstitute, previousPercentage, entranceExamName, entranceExamScore
    } = req.body;

    const dept = department;
    if (!firstName || !lastName || !dept || !admissionYear || !quota) {
      return res.status(400).json({ message: "firstName, lastName, department, admissionYear and quota are required" });
    }

    const yearStart = (admissionYear.match(/^(\d{4})/) || [])[1] || String(new Date().getFullYear());
    const countThisYear = await prisma.admissionApplication.count({ where: { admissionYear } });
    const applicationNo = `ADM-${yearStart}-${String(countThisYear + 1).padStart(4, "0")}`;

    const application = await prisma.admissionApplication.create({
      data: {
        applicationNo,
        firstName, middleName, lastName, gender,
        dob: parseDate(dob),
        contactNo, personalEmail, address, guardianName, guardianContact,
        department: dept, program,
        admissionYear,
        admissionType: admissionType || "Regular",
        quota,
        category: category || null,
        income: income !== undefined && income !== "" ? parseFloat(income) : null,
        previousInstitute: previousInstitute || null,
        previousPercentage: previousPercentage !== undefined && previousPercentage !== "" ? parseFloat(previousPercentage) : null,
        entranceExamName: entranceExamName || null,
        entranceExamScore: entranceExamScore !== undefined && entranceExamScore !== "" ? parseFloat(entranceExamScore) : null
      }
    });
    res.status(201).json(application);
  } catch (error) {
    console.error("Create Application Error:", error);
    res.status(500).json({ message: "Error creating application" });
  }
};

export const updateApplication = async (req: AuthRequest, res: Response) => {
  try {
    const existing = await prisma.admissionApplication.findUnique({ where: { id: req.params.id } });
    if (!existing) return res.status(404).json({ message: "Application not found" });
    const {
      firstName, middleName, lastName, gender, dob, contactNo, personalEmail, address,
      guardianName, guardianContact, department, program, admissionYear, admissionType,
      quota, category, income, previousInstitute, previousPercentage, entranceExamName, entranceExamScore
    } = req.body;
    const dept = department;

    const updated = await prisma.admissionApplication.update({
      where: { id: existing.id },
      data: {
        firstName, middleName, lastName, gender,
        dob: dob !== undefined ? parseDate(dob) : undefined,
        contactNo, personalEmail, address, guardianName, guardianContact,
        department: dept, program, admissionYear, admissionType, quota,
        category: category ?? undefined,
        income: income !== undefined && income !== "" ? parseFloat(income) : undefined,
        previousInstitute: previousInstitute ?? undefined,
        previousPercentage: previousPercentage !== undefined && previousPercentage !== "" ? parseFloat(previousPercentage) : undefined,
        entranceExamName: entranceExamName ?? undefined,
        entranceExamScore: entranceExamScore !== undefined && entranceExamScore !== "" ? parseFloat(entranceExamScore) : undefined
      }
    });
    res.json(updated);
  } catch (error) {
    res.status(500).json({ message: "Error updating application" });
  }
};

export const deleteApplication = async (req: AuthRequest, res: Response) => {
  try {
    const existing = await prisma.admissionApplication.findUnique({ where: { id: req.params.id } });
    if (!existing) return res.status(404).json({ message: "Application not found" });
    if (existing.status === "Confirmed") {
      return res.status(400).json({ message: "Cannot delete a confirmed application - cancel the student record instead" });
    }
    await prisma.admissionApplication.delete({ where: { id: existing.id } });
    res.json({ message: "Application deleted" });
  } catch (error) {
    res.status(500).json({ message: "Error deleting application" });
  }
};

// ==========================================
// DOCUMENTS
// ==========================================
export const addApplicationDocument = async (req: AuthRequest, res: Response) => {
  try {
    const application = await prisma.admissionApplication.findUnique({ where: { id: req.params.id } });
    if (!application) return res.status(404).json({ message: "Application not found" });
    const { docType } = req.body;
    if (!docType || !req.file) return res.status(400).json({ message: "docType and file are required" });

    const doc = await prisma.applicationDocument.create({
      data: { applicationId: application.id, docType, url: req.file.path }
    });
    res.status(201).json(doc);
  } catch (error) {
    res.status(500).json({ message: "Error uploading document" });
  }
};

export const deleteApplicationDocument = async (req: AuthRequest, res: Response) => {
  try {
    const existing = await prisma.applicationDocument.findUnique({ where: { id: req.params.docId }, include: { application: { select: { department: true } } } });
    if (!existing) return res.status(404).json({ message: "Document not found" });
    await prisma.applicationDocument.delete({ where: { id: existing.id } });
    res.json({ message: "Document deleted" });
  } catch (error) {
    res.status(500).json({ message: "Error deleting document" });
  }
};

// ==========================================
// WORKFLOW: VERIFY -> MERIT -> SEAT -> FEE -> CONFIRM
// ==========================================
export const verifyApplication = async (req: AuthRequest, res: Response) => {
  try {
    const application = await prisma.admissionApplication.findUnique({ where: { id: req.params.id } });
    if (!application) return res.status(404).json({ message: "Application not found" });
    const verifier = await getMyFacultyProfile(req);
    const updated = await prisma.admissionApplication.update({
      where: { id: application.id },
      data: {
        status: "Verified",
        verifiedById: verifier?.id || null,
        verifiedAt: new Date(),
        verificationRemarks: req.body.verificationRemarks || null
      }
    });
    res.json(updated);
  } catch (error) {
    res.status(500).json({ message: "Error verifying application" });
  }
};

export const setMerit = async (req: AuthRequest, res: Response) => {
  try {
    const application = await prisma.admissionApplication.findUnique({ where: { id: req.params.id } });
    if (!application) return res.status(404).json({ message: "Application not found" });
    if (!application.verifiedAt) return res.status(400).json({ message: "Application must be verified before setting merit" });
    const { meritScore, meritRank } = req.body;
    const updated = await prisma.admissionApplication.update({
      where: { id: application.id },
      data: {
        status: "MeritListed",
        meritScore: meritScore !== undefined && meritScore !== "" ? parseFloat(meritScore) : null,
        meritRank: meritRank !== undefined && meritRank !== "" ? parseInt(meritRank) : null
      }
    });
    res.json(updated);
  } catch (error) {
    res.status(500).json({ message: "Error setting merit" });
  }
};

export const allocateSeat = async (req: AuthRequest, res: Response) => {
  try {
    const application = await prisma.admissionApplication.findUnique({ where: { id: req.params.id } });
    if (!application) return res.status(404).json({ message: "Application not found" });
    if (application.status !== "MeritListed") return res.status(400).json({ message: "Application must be merit-listed before allocating a seat" });
    const { allocatedDivision, allocatedRollNo } = req.body;
    if (!allocatedRollNo) return res.status(400).json({ message: "allocatedRollNo is required" });
    const updated = await prisma.admissionApplication.update({
      where: { id: application.id },
      data: { status: "SeatAllocated", allocatedDivision: allocatedDivision || null, allocatedRollNo }
    });
    res.json(updated);
  } catch (error) {
    res.status(500).json({ message: "Error allocating seat" });
  }
};

export const setFee = async (req: AuthRequest, res: Response) => {
  try {
    const application = await prisma.admissionApplication.findUnique({ where: { id: req.params.id } });
    if (!application) return res.status(404).json({ message: "Application not found" });
    const { admissionFeeAmount, admissionFeePaid } = req.body;
    const updated = await prisma.admissionApplication.update({
      where: { id: application.id },
      data: {
        admissionFeeAmount: admissionFeeAmount !== undefined && admissionFeeAmount !== "" ? parseFloat(admissionFeeAmount) : undefined,
        admissionFeePaid: !!admissionFeePaid,
        admissionFeePaidAt: admissionFeePaid ? new Date() : null
      }
    });
    res.json(updated);
  } catch (error) {
    res.status(500).json({ message: "Error updating fee status" });
  }
};

export const confirmAdmission = async (req: AuthRequest, res: Response) => {
  try {
    const application = await prisma.admissionApplication.findUnique({ where: { id: req.params.id } });
    if (!application) return res.status(404).json({ message: "Application not found" });
    if (application.status === "Confirmed") return res.status(400).json({ message: "Application is already confirmed" });
    if (application.status !== "SeatAllocated") return res.status(400).json({ message: "A seat must be allocated before confirming" });
    if (!application.admissionFeePaid) return res.status(400).json({ message: "Admission fee must be paid before confirming" });
    if (!application.personalEmail) return res.status(400).json({ message: "personalEmail is required to create the student's login" });
    if (!application.allocatedRollNo) return res.status(400).json({ message: "No roll number allocated" });

    const existingUser = await prisma.user.findUnique({ where: { email: application.personalEmail } });
    if (existingUser) return res.status(400).json({ message: "A user with this email already exists" });
    const existingPrn = await prisma.studentProfile.findUnique({ where: { prn: application.allocatedRollNo } });
    if (existingPrn) return res.status(400).json({ message: "A student with this roll number (PRN) already exists" });

    const plainPassword = genPassword();
    const hashed = await hashPassword(plainPassword);
    const currentYear = application.admissionType === "Lateral Entry" ? "Second Year" : "First Year";

    const result = await prisma.$transaction(async (tx) => {
      const user = await tx.user.create({ data: { email: application.personalEmail!, password: hashed, role: "STUDENT" } });
      const student = await tx.studentProfile.create({
        data: {
          userId: user.id,
          prn: application.allocatedRollNo!,
          firstName: application.firstName,
          middleName: application.middleName,
          lastName: application.lastName,
          gender: application.gender,
          dob: application.dob,
          contactNo: application.contactNo,
          personalEmail: application.personalEmail,
          address: application.address,
          guardianName: application.guardianName,
          guardianContact: application.guardianContact,
          department: application.department,
          program: application.program,
          admissionYear: application.admissionYear,
          currentYear,
          division: application.allocatedDivision,
          admissionType: application.admissionType,
          status: "Active",
          dateOfAdmission: new Date()
        }
      });
      await tx.admissionApplication.update({
        where: { id: application.id },
        data: { status: "Confirmed", confirmedStudentId: student.id, confirmedAt: new Date() }
      });

      // Tie the admission-fee flag to a real ledger entry (Fees & Finance).
      if (application.admissionFeeAmount) {
        const yearStart = (application.admissionYear.match(/^(\d{4})/) || [])[1] || String(new Date().getFullYear());
        const countThisYear = await tx.feePayment.count({ where: { academicYear: application.admissionYear } });
        await tx.feePayment.create({
          data: {
            studentId: student.id,
            academicYear: application.admissionYear,
            semester: 1,
            receiptNo: `RCPT-${yearStart}-${String(countThisYear + 1).padStart(4, "0")}`,
            amount: application.admissionFeeAmount,
            type: "Payment",
            paymentMode: "Cash",
            remarks: "Admission Fee"
          }
        });
      }

      return { user, student };
    });

    res.json({
      message: "Admission confirmed",
      student: result.student,
      credentials: { email: application.personalEmail, password: plainPassword }
    });
  } catch (error) {
    console.error("Confirm Admission Error:", error);
    res.status(500).json({ message: "Error confirming admission" });
  }
};

export const cancelApplication = async (req: AuthRequest, res: Response) => {
  try {
    const application = await prisma.admissionApplication.findUnique({ where: { id: req.params.id } });
    if (!application) return res.status(404).json({ message: "Application not found" });
    if (application.status === "Confirmed") return res.status(400).json({ message: "Cannot cancel a confirmed application" });
    const updated = await prisma.admissionApplication.update({
      where: { id: application.id },
      data: { status: "Cancelled", cancelledAt: new Date(), cancellationReason: req.body.cancellationReason || null }
    });
    res.json(updated);
  } catch (error) {
    res.status(500).json({ message: "Error cancelling application" });
  }
};

export const migrateApplication = async (req: AuthRequest, res: Response) => {
  try {
    const application = await prisma.admissionApplication.findUnique({ where: { id: req.params.id } });
    if (!application) return res.status(404).json({ message: "Application not found" });
    if (application.status === "Confirmed") return res.status(400).json({ message: "Cannot migrate a confirmed application" });
    const { migratedTo } = req.body;
    if (!migratedTo) return res.status(400).json({ message: "migratedTo is required" });
    const updated = await prisma.admissionApplication.update({
      where: { id: application.id },
      data: { status: "Migrated", migratedTo }
    });
    res.json(updated);
  } catch (error) {
    res.status(500).json({ message: "Error migrating application" });
  }
};

// ==========================================
// SEAT MATRIX
// ==========================================
export const getSeatMatrix = async (req: AuthRequest, res: Response) => {
  try {
    const { academicYear } = req.query;
    const department = req.query.department ? String(req.query.department) : undefined;
    if (!department || !academicYear) return res.status(400).json({ message: "department and academicYear are required" });
    const rows = await prisma.seatMatrix.findMany({
      where: { department: String(department), academicYear: String(academicYear) },
      orderBy: [{ category: "asc" }, { quota: "asc" }]
    });
    const withFilled = await Promise.all(
      rows.map(async (row) => {
        const filled = await prisma.admissionApplication.count({
          where: {
            status: "Confirmed",
            department: row.department,
            admissionYear: row.academicYear,
            category: row.category,
            quota: row.quota,
            ...(row.program ? { program: row.program } : {})
          }
        });
        return { ...row, filled, vacant: row.totalSeats - filled };
      })
    );
    res.json(withFilled);
  } catch (error) {
    res.status(500).json({ message: "Error fetching seat matrix" });
  }
};

export const upsertSeatMatrixRow = async (req: AuthRequest, res: Response) => {
  try {
    const { academicYear, program, category, quota, totalSeats } = req.body;
    const department = req.body.department;
    if (!department || !academicYear || !category || !quota || totalSeats === undefined) {
      return res.status(400).json({ message: "department, academicYear, category, quota and totalSeats are required" });
    }
    // Prisma can't accept `null` for a nullable field inside a composite
    // @@unique selector (findUnique/upsert), so look the row up with a plain
    // findFirst first instead of a true upsert.
    const existing = await prisma.seatMatrix.findFirst({
      where: { department, academicYear, program: program || null, category, quota }
    });
    const row = existing
      ? await prisma.seatMatrix.update({ where: { id: existing.id }, data: { totalSeats: parseInt(totalSeats) } })
      : await prisma.seatMatrix.create({ data: { department, academicYear, program: program || null, category, quota, totalSeats: parseInt(totalSeats) } });
    res.status(201).json(row);
  } catch (error) {
    console.error("Upsert Seat Matrix Error:", error);
    res.status(500).json({ message: "Error saving seat matrix row" });
  }
};

export const deleteSeatMatrixRow = async (req: AuthRequest, res: Response) => {
  try {
    const existing = await prisma.seatMatrix.findUnique({ where: { id: req.params.id } });
    if (!existing) return res.status(404).json({ message: "Seat matrix row not found" });
    await prisma.seatMatrix.delete({ where: { id: req.params.id } });
    res.json({ message: "Seat matrix row deleted" });
  } catch (error) {
    res.status(500).json({ message: "Error deleting seat matrix row" });
  }
};

// ==========================================
// REPORTS
// ==========================================
export const getCategoryReport = async (req: AuthRequest, res: Response) => {
  try {
    const { academicYear } = req.query;
    const department = req.query.department ? String(req.query.department) : undefined;
    if (!department || !academicYear) return res.status(400).json({ message: "department and academicYear are required" });
    const rows = await prisma.admissionApplication.groupBy({
      by: ["category", "status"],
      where: { department: String(department), admissionYear: String(academicYear) },
      _count: true
    });
    res.json(rows);
  } catch (error) {
    res.status(500).json({ message: "Error generating category report" });
  }
};
