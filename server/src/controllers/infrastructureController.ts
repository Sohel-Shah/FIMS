// server/src/controllers/infrastructureController.ts
// Infrastructure & Estate: lab equipment inventory, standalone institute
// assets, and the maintenance-request workflow (report -> resolve). Reads
// are open to any authenticated role; inventory writes and request
// resolution are gated to INFRA_STAFF/ADMIN/SUPERADMIN via authorize() at
// the route layer. Reporting a fault is open to FACULTY/STUDENT/ADMIN/
// SUPERADMIN, deliberately including students (they encounter classroom/
// infra faults too, not just faculty in labs).
import { Response } from "express";
import { AuthRequest } from "../middlewares/authMiddleware";
import { getMyFacultyProfile } from "../utils/courseAccess";

import prisma from "../lib/prisma";

const getOwnStudentId = async (userId: string) => {
  const profile = await prisma.studentProfile.findUnique({ where: { userId } });
  return profile?.id || null;
};

// ==========================================
// ASSETS (classrooms, halls, standalone institute infrastructure)
// ==========================================
export const getAssets = async (req: AuthRequest, res: Response) => {
  try {
    const { department, status } = req.query;
    const where: any = {};
    if (department) where.department = String(department);
    if (status) where.status = String(status);
    const assets = await prisma.infrastructureAsset.findMany({ where, orderBy: { name: "asc" } });
    res.json(assets);
  } catch (error) {
    res.status(500).json({ message: "Error fetching assets" });
  }
};

export const createAsset = async (req: AuthRequest, res: Response) => {
  try {
    const { name, type, building, floor, capacity, department, status, remarks } = req.body;
    if (!name) return res.status(400).json({ message: "name is required" });
    const asset = await prisma.infrastructureAsset.create({
      data: {
        name, type: type || null, building: building || null, floor: floor || null,
        capacity: capacity !== undefined && capacity !== "" ? parseInt(capacity) : null,
        department: department || null, status: status || "Available", remarks: remarks || null
      }
    });
    res.status(201).json(asset);
  } catch (error) {
    res.status(500).json({ message: "Error creating asset" });
  }
};

export const updateAsset = async (req: AuthRequest, res: Response) => {
  try {
    const { name, type, building, floor, capacity, department, status, remarks } = req.body;
    const asset = await prisma.infrastructureAsset.update({
      where: { id: req.params.id },
      data: {
        name, type, building, floor,
        capacity: capacity !== undefined ? (capacity === "" ? null : parseInt(capacity)) : undefined,
        department, status, remarks
      }
    });
    res.json(asset);
  } catch (error) {
    res.status(500).json({ message: "Error updating asset" });
  }
};

export const deleteAsset = async (req: AuthRequest, res: Response) => {
  try {
    await prisma.infrastructureAsset.delete({ where: { id: req.params.id } });
    res.json({ message: "Asset deleted" });
  } catch (error) {
    res.status(500).json({ message: "Error deleting asset" });
  }
};

// ==========================================
// LAB EQUIPMENT
// ==========================================
export const getEquipment = async (req: AuthRequest, res: Response) => {
  try {
    const { labId, status } = req.query;
    const where: any = {};
    if (labId) where.labId = String(labId);
    if (status) where.status = String(status);
    const equipment = await prisma.labEquipment.findMany({
      where,
      include: { lab: { select: { name: true, department: true } } },
      orderBy: { name: "asc" }
    });
    res.json(equipment);
  } catch (error) {
    res.status(500).json({ message: "Error fetching equipment" });
  }
};

export const createEquipment = async (req: AuthRequest, res: Response) => {
  try {
    const { labId, name, category, quantity, status, purchaseDate, remarks } = req.body;
    if (!labId || !name) return res.status(400).json({ message: "labId and name are required" });
    const equipment = await prisma.labEquipment.create({
      data: {
        labId, name, category: category || null,
        quantity: quantity !== undefined ? parseInt(quantity) : 1,
        status: status || "Working",
        purchaseDate: purchaseDate ? new Date(purchaseDate) : null,
        remarks: remarks || null
      }
    });
    res.status(201).json(equipment);
  } catch (error) {
    res.status(500).json({ message: "Error creating equipment" });
  }
};

export const updateEquipment = async (req: AuthRequest, res: Response) => {
  try {
    const { name, category, quantity, status, purchaseDate, remarks } = req.body;
    const equipment = await prisma.labEquipment.update({
      where: { id: req.params.id },
      data: {
        name, category,
        quantity: quantity !== undefined ? parseInt(quantity) : undefined,
        status,
        purchaseDate: purchaseDate ? new Date(purchaseDate) : undefined,
        remarks
      }
    });
    res.json(equipment);
  } catch (error) {
    res.status(500).json({ message: "Error updating equipment" });
  }
};

export const deleteEquipment = async (req: AuthRequest, res: Response) => {
  try {
    const activeRequests = await prisma.maintenanceRequest.count({ where: { equipmentId: req.params.id, status: { not: "Resolved" } } });
    if (activeRequests > 0) return res.status(400).json({ message: "Cannot delete equipment with open maintenance requests" });
    await prisma.labEquipment.delete({ where: { id: req.params.id } });
    res.json({ message: "Equipment deleted" });
  } catch (error) {
    res.status(500).json({ message: "Error deleting equipment" });
  }
};

// ==========================================
// MAINTENANCE REQUESTS
// ==========================================
export const getMaintenanceQueue = async (req: AuthRequest, res: Response) => {
  try {
    const { status } = req.query;
    const where: any = {};
    if (status) where.status = String(status);
    const requests = await prisma.maintenanceRequest.findMany({
      where,
      include: {
        equipment: { include: { lab: { select: { name: true, department: true } } } },
        reportedByFaculty: { select: { firstName: true, lastName: true, empId: true } },
        reportedByStudent: { select: { firstName: true, lastName: true, prn: true } }
      },
      orderBy: { reportedAt: "desc" }
    });
    res.json(requests);
  } catch (error) {
    res.status(500).json({ message: "Error fetching maintenance queue" });
  }
};

export const getMyMaintenanceRequests = async (req: AuthRequest, res: Response) => {
  try {
    let where: any;
    if (req.user!.role === "STUDENT") {
      const studentId = await getOwnStudentId(req.user!.userId);
      if (!studentId) return res.status(404).json({ message: "Student profile not found" });
      where = { reportedByStudentId: studentId };
    } else {
      const profile = await getMyFacultyProfile(req);
      if (!profile) return res.status(404).json({ message: "Faculty profile not found" });
      where = { reportedById: profile.id };
    }
    const requests = await prisma.maintenanceRequest.findMany({
      where,
      include: { equipment: { include: { lab: { select: { name: true, department: true } } } } },
      orderBy: { reportedAt: "desc" }
    });
    res.json(requests);
  } catch (error) {
    res.status(500).json({ message: "Error fetching your maintenance requests" });
  }
};

export const createMaintenanceRequest = async (req: AuthRequest, res: Response) => {
  try {
    const { equipmentId, issue } = req.body;
    if (!equipmentId || !issue) return res.status(400).json({ message: "equipmentId and issue are required" });

    const equipment = await prisma.labEquipment.findUnique({ where: { id: equipmentId } });
    if (!equipment) return res.status(404).json({ message: "Equipment not found" });

    const data: any = { equipmentId, issue };
    if (req.user!.role === "STUDENT") {
      const studentId = await getOwnStudentId(req.user!.userId);
      if (!studentId) return res.status(404).json({ message: "Student profile not found" });
      data.reportedByStudentId = studentId;
    } else {
      const profile = await getMyFacultyProfile(req);
      data.reportedById = profile?.id || null;
    }

    const request = await prisma.maintenanceRequest.create({ data });
    res.status(201).json(request);
  } catch (error) {
    console.error("Create Maintenance Request Error:", error);
    res.status(500).json({ message: "Error creating maintenance request" });
  }
};

export const resolveMaintenanceRequest = async (req: AuthRequest, res: Response) => {
  try {
    const { resolutionNotes, status } = req.body;
    const request = await prisma.maintenanceRequest.findUnique({ where: { id: req.params.id } });
    if (!request) return res.status(404).json({ message: "Maintenance request not found" });

    const updated = await prisma.maintenanceRequest.update({
      where: { id: req.params.id },
      data: {
        status: status || "Resolved",
        resolutionNotes: resolutionNotes ?? request.resolutionNotes,
        resolvedAt: (status || "Resolved") === "Resolved" ? new Date() : request.resolvedAt
      }
    });
    res.json(updated);
  } catch (error) {
    res.status(500).json({ message: "Error resolving maintenance request" });
  }
};
