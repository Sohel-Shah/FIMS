// server/src/controllers/facultyRolesController.ts
import { Response } from "express";
import { AuthRequest } from "../middlewares/authMiddleware";

import prisma from "../lib/prisma";

const facultySelect = {
  id: true,
  userId: true,
  empId: true,
  firstName: true,
  middleName: true,
  lastName: true,
  designation: true,
  photoUrl: true,
  user: {
    select: {
      id: true,
      email: true,
    },
  },
};

// Resolve the department to filter by: an explicit query param wins,
// falling back to the logged-in user's own department.
async function resolveDepartment(req: AuthRequest): Promise<string | undefined> {
  const queryDept = req.query.department as string | undefined;
  if (queryDept) return queryDept;

  const profile = await prisma.facultyProfile.findUnique({
    where: { userId: req.user?.userId },
    select: { department: true },
  });
  return profile?.department;
}

// ==========================================
// DEPARTMENT LABORATORIES
// ==========================================
export const getLaboratories = async (req: AuthRequest, res: Response) => {
  try {
    const department = await resolveDepartment(req);
    const labs = await prisma.laboratory.findMany({
      where: department ? { department } : undefined,
      include: {
        assignments: {
          include: { faculty: { select: facultySelect } },
        },
      },
      orderBy: { name: "asc" },
    });
    res.json(labs);
  } catch (error) {
    res.status(500).json({ message: "Server Error" });
  }
};

export const createLaboratory = async (req: AuthRequest, res: Response) => {
  try {
    const { name, link, department } = req.body;
    if (!name || !department) return res.status(400).json({ message: "name and department are required" });
    const lab = await prisma.laboratory.create({ data: { name, department, link: link || null } });
    res.status(201).json(lab);
  } catch (error) {
    res.status(500).json({ message: "Error creating laboratory" });
  }
};

export const updateLaboratory = async (req: AuthRequest, res: Response) => {
  try {
    const existing = await prisma.laboratory.findUnique({ where: { id: req.params.id } });
    if (!existing) return res.status(404).json({ message: "Laboratory not found" });
    const { name, link, department } = req.body;
    const lab = await prisma.laboratory.update({ where: { id: req.params.id }, data: { name, department, link } });
    res.json(lab);
  } catch (error) {
    res.status(500).json({ message: "Error updating laboratory" });
  }
};

export const deleteLaboratory = async (req: AuthRequest, res: Response) => {
  try {
    const existing = await prisma.laboratory.findUnique({ where: { id: req.params.id } });
    if (!existing) return res.status(404).json({ message: "Laboratory not found" });
    await prisma.laboratory.delete({ where: { id: req.params.id } });
    res.json({ message: "Laboratory deleted" });
  } catch (error) {
    res.status(500).json({ message: "Error deleting laboratory" });
  }
};

// ==========================================
// PORTFOLIOS
// ==========================================
export const getPortfolios = async (req: AuthRequest, res: Response) => {
  try {
    const department = await resolveDepartment(req);
    const category = req.query.category as string | undefined;

    const portfolios = await prisma.portfolio.findMany({
      where: {
        ...(department ? { department } : {}),
        ...(category ? { category: category as any } : {}),
      },
      include: {
        assignments: {
          include: { faculty: { select: facultySelect } },
        },
      },
      orderBy: [{ category: "asc" }, { name: "asc" }],
    });
    res.json(portfolios);
  } catch (error) {
    res.status(500).json({ message: "Server Error" });
  }
};

// ==========================================
// CLASS ADVISORS
// ==========================================
export const getClassAdvisors = async (req: AuthRequest, res: Response) => {
  try {
    const department = await resolveDepartment(req);
    const advisors = await prisma.classAdvisor.findMany({
      where: department ? { department } : undefined,
      include: { faculty: { select: facultySelect } },
      orderBy: [{ className: "asc" }, { division: "asc" }],
    });
    res.json(advisors);
  } catch (error) {
    res.status(500).json({ message: "Server Error" });
  }
};
