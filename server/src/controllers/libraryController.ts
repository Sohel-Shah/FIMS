// server/src/controllers/libraryController.ts
// Library Management: book catalog + issue/return/fine lending desk. No
// dedicated "librarian" role exists in this app, so catalog/desk actions are
// ADMIN/SUPERADMIN only, matching the FeeStructure/SeatMatrix precedent.
// Borrowers can be either a student OR a faculty member (exactly one FK set).
import { Response } from "express";
import { AuthRequest } from "../middlewares/authMiddleware";
import { getMyFacultyProfile } from "../utils/courseAccess";

import prisma from "../lib/prisma";

// Flat per-day overdue fine - a policy constant, not worth a settings model for this phase.
const FINE_PER_DAY = 2;

const getOwnStudentId = async (userId: string) => {
  const profile = await prisma.studentProfile.findUnique({ where: { userId } });
  return profile?.id || null;
};

// ==========================================
// BOOK CATALOG
// ==========================================
export const getBooks = async (req: AuthRequest, res: Response) => {
  try {
    const { search } = req.query;
    const where: any = search
      ? { OR: [{ title: { contains: String(search), mode: "insensitive" } }, { author: { contains: String(search), mode: "insensitive" } }] }
      : {};
    const books = await prisma.book.findMany({ where, orderBy: { title: "asc" } });
    const withAvailability = await Promise.all(
      books.map(async (b) => {
        const issuedCount = await prisma.bookIssue.count({ where: { bookId: b.id, status: "Issued" } });
        return { ...b, availableCopies: b.totalCopies - issuedCount };
      })
    );
    res.json(withAvailability);
  } catch (error) {
    res.status(500).json({ message: "Error fetching books" });
  }
};

export const createBook = async (req: AuthRequest, res: Response) => {
  try {
    const { isbn, title, author, publisher, edition, category, totalCopies } = req.body;
    if (!title || !author) return res.status(400).json({ message: "title and author are required" });
    const book = await prisma.book.create({
      data: { isbn: isbn || null, title, author, publisher: publisher || null, edition: edition || null, category: category || null, totalCopies: totalCopies ? parseInt(totalCopies) : 1 }
    });
    res.status(201).json(book);
  } catch (error) {
    res.status(500).json({ message: "Error creating book" });
  }
};

export const updateBook = async (req: AuthRequest, res: Response) => {
  try {
    const { isbn, title, author, publisher, edition, category, totalCopies } = req.body;
    const book = await prisma.book.update({
      where: { id: req.params.id },
      data: { isbn, title, author, publisher, edition, category, totalCopies: totalCopies !== undefined ? parseInt(totalCopies) : undefined }
    });
    res.json(book);
  } catch (error) {
    res.status(500).json({ message: "Error updating book" });
  }
};

export const deleteBook = async (req: AuthRequest, res: Response) => {
  try {
    const activeIssues = await prisma.bookIssue.count({ where: { bookId: req.params.id, status: "Issued" } });
    if (activeIssues > 0) return res.status(400).json({ message: "Cannot delete a book with copies currently issued" });
    await prisma.book.delete({ where: { id: req.params.id } });
    res.json({ message: "Book deleted" });
  } catch (error) {
    res.status(500).json({ message: "Error deleting book" });
  }
};

// ==========================================
// ISSUE / RETURN / FINE
// ==========================================
export const issueBook = async (req: AuthRequest, res: Response) => {
  try {
    const { bookId, studentId, facultyId, dueDate } = req.body;
    if (!bookId || !dueDate) return res.status(400).json({ message: "bookId and dueDate are required" });
    if ((studentId && facultyId) || (!studentId && !facultyId)) {
      return res.status(400).json({ message: "Exactly one of studentId or facultyId must be provided" });
    }

    const book = await prisma.book.findUnique({ where: { id: bookId } });
    if (!book) return res.status(404).json({ message: "Book not found" });
    const issuedCount = await prisma.bookIssue.count({ where: { bookId, status: "Issued" } });
    if (issuedCount >= book.totalCopies) return res.status(400).json({ message: "No copies available to issue" });

    const staff = await getMyFacultyProfile(req);
    const issue = await prisma.bookIssue.create({
      data: {
        bookId, studentId: studentId || null, facultyId: facultyId || null,
        dueDate: new Date(dueDate), issuedById: staff?.id || null
      }
    });
    res.status(201).json(issue);
  } catch (error) {
    console.error("Issue Book Error:", error);
    res.status(500).json({ message: "Error issuing book" });
  }
};

export const returnBook = async (req: AuthRequest, res: Response) => {
  try {
    const issue = await prisma.bookIssue.findUnique({ where: { id: req.params.id } });
    if (!issue) return res.status(404).json({ message: "Issue record not found" });
    if (issue.status !== "Issued") return res.status(400).json({ message: "This book has already been returned" });

    const returnDate = new Date();
    const daysOverdue = Math.max(0, Math.ceil((returnDate.getTime() - issue.dueDate.getTime()) / (1000 * 60 * 60 * 24)));
    const fineAmount = daysOverdue * FINE_PER_DAY;

    const updated = await prisma.bookIssue.update({
      where: { id: issue.id },
      data: { status: "Returned", returnDate, fineAmount }
    });
    res.json(updated);
  } catch (error) {
    res.status(500).json({ message: "Error returning book" });
  }
};

export const setFine = async (req: AuthRequest, res: Response) => {
  try {
    const issue = await prisma.bookIssue.findUnique({ where: { id: req.params.id } });
    if (!issue) return res.status(404).json({ message: "Issue record not found" });
    const { waive, remarks } = req.body;
    const updated = await prisma.bookIssue.update({
      where: { id: issue.id },
      data: waive
        ? { fineAmount: 0, remarks: remarks || "Fine waived" }
        : { finePaid: true, finePaidAt: new Date(), remarks: remarks ?? issue.remarks }
    });
    res.json(updated);
  } catch (error) {
    res.status(500).json({ message: "Error updating fine" });
  }
};

export const getIssues = async (req: AuthRequest, res: Response) => {
  try {
    const { status, studentId, facultyId } = req.query;
    const where: any = {};
    if (status) where.status = String(status);
    if (studentId) where.studentId = String(studentId);
    if (facultyId) where.facultyId = String(facultyId);
    const issues = await prisma.bookIssue.findMany({
      where,
      include: {
        book: true,
        student: { select: { firstName: true, lastName: true, prn: true } },
        faculty: { select: { firstName: true, lastName: true, empId: true } }
      },
      orderBy: { issueDate: "desc" }
    });
    res.json(issues);
  } catch (error) {
    res.status(500).json({ message: "Error fetching issues" });
  }
};

export const getOverdueReport = async (req: AuthRequest, res: Response) => {
  try {
    const issues = await prisma.bookIssue.findMany({
      where: { status: "Issued", dueDate: { lt: new Date() } },
      include: {
        book: true,
        student: { select: { firstName: true, lastName: true, prn: true } },
        faculty: { select: { firstName: true, lastName: true, empId: true } }
      },
      orderBy: { dueDate: "asc" }
    });
    res.json(issues);
  } catch (error) {
    res.status(500).json({ message: "Error fetching overdue report" });
  }
};

// ==========================================
// SELF-VIEW (both students and faculty can borrow books)
// ==========================================
export const getMyIssues = async (req: AuthRequest, res: Response) => {
  try {
    let where: any;
    if (req.user!.role === "STUDENT") {
      const studentId = await getOwnStudentId(req.user!.userId);
      if (!studentId) return res.status(404).json({ message: "Student profile not found" });
      where = { studentId };
    } else {
      const profile = await getMyFacultyProfile(req);
      if (!profile) return res.status(404).json({ message: "Faculty profile not found" });
      where = { facultyId: profile.id };
    }
    const issues = await prisma.bookIssue.findMany({ where, include: { book: true }, orderBy: { issueDate: "desc" } });
    res.json(issues);
  } catch (error) {
    res.status(500).json({ message: "Error fetching your library issues" });
  }
};
