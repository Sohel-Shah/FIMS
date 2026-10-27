// server/src/controllers/laboratoryController.ts
import { Response } from "express";
import { AuthRequest } from "../middlewares/authMiddleware";
import prisma from "../lib/prisma";

// Helper to resolve user's department fallback if query param not provided
async function resolveDepartment(req: AuthRequest): Promise<string | undefined> {
  const queryDept = req.query.department as string | undefined;
  if (queryDept && queryDept !== "ALL" && queryDept !== "All Departments") {
    return queryDept;
  }

  // If user is Admin or Superadmin, "ALL" or undefined means don't restrict by department
  if (req.user?.role === "ADMIN" || req.user?.role === "SUPERADMIN") {
    if (queryDept === "ALL" || queryDept === "All Departments") return undefined;
    return queryDept || undefined;
  }

  // Otherwise, fallback to the logged-in user's department
  const profile = await prisma.facultyProfile.findUnique({
    where: { userId: req.user?.userId },
    select: { department: true },
  });
  return profile?.department;
}

// ==========================================
// 1. LABORATORIES CRUD
// ==========================================

export const getLaboratories = async (req: AuthRequest, res: Response) => {
  try {
    const { department, academicYear, search, level, subBranch } = req.query;

    const where: any = {};

    if (department && department !== "ALL" && department !== "All Departments") {
      where.department = String(department);
    }

    if (academicYear && academicYear !== "ALL" && academicYear !== "All Years") {
      where.OR = [
        { academicYear: String(academicYear) },
        { academicYear: null },
        { academicYear: "" },
      ];
    }

    if (level && level !== "ALL" && level !== "All Levels") {
      where.level = { contains: String(level), mode: "insensitive" };
    }

    if (subBranch && subBranch !== "ALL" && subBranch !== "All Branches") {
      where.subBranches = { has: String(subBranch) };
    }

    if (search) {
      const q = String(search).trim();
      const searchConditions = [
        { name: { contains: q, mode: "insensitive" } },
        { code: { contains: q, mode: "insensitive" } },
        { location: { contains: q, mode: "insensitive" } },
        { incharge: { contains: q, mode: "insensitive" } },
      ];

      if (where.OR) {
        where.AND = [
          { OR: where.OR },
          { OR: searchConditions },
        ];
        delete where.OR;
      } else {
        where.OR = searchConditions;
      }
    }

    const labs = await prisma.laboratory.findMany({
      where,
      include: {
        assignments: {
          include: {
            faculty: {
              select: {
                id: true,
                empId: true,
                firstName: true,
                middleName: true,
                lastName: true,
                designation: true,
                department: true,
                photoUrl: true,
                user: { select: { id: true, email: true } },
              },
            },
          },
        },
        equipment: {
          select: {
            id: true,
            cost: true,
            status: true,
          },
        },
      },
      orderBy: [{ code: "asc" }, { name: "asc" }],
    });

    // Enhance response with clean full names for incharge and assistant
    const enhancedLabs = labs.map((lab) => {
      let resolvedIncharge = lab.incharge ? lab.incharge.replace(/\s*\([^)]*\)$/, '').trim() : null;
      let resolvedAssistant = lab.assistant ? lab.assistant.replace(/\s*\([^)]*\)$/, '').trim() : null;

      if (!resolvedIncharge) {
        const inchargeAssignment = lab.assignments.find((a) => a.role === "INCHARGE");
        if (inchargeAssignment?.faculty) {
          const f = inchargeAssignment.faculty;
          resolvedIncharge = [f.firstName, f.middleName, f.lastName].filter(Boolean).join(" ").trim();
        } else if (inchargeAssignment?.nameText) {
          resolvedIncharge = inchargeAssignment.nameText.replace(/\s*\([^)]*\)$/, '').trim();
        }
      }

      if (!resolvedAssistant) {
        const supportAssignment = lab.assignments.find((a) => a.role === "SUPPORT");
        if (supportAssignment?.faculty) {
          const f = supportAssignment.faculty;
          resolvedAssistant = [f.firstName, f.middleName, f.lastName].filter(Boolean).join(" ").trim();
        } else if (supportAssignment?.nameText) {
          resolvedAssistant = supportAssignment.nameText.replace(/\s*\([^)]*\)$/, '').trim();
        }
      }

      const totalEquipment = lab.equipment.length;
      const totalInvestment = lab.equipment.reduce((sum, eq) => sum + (eq.cost || 0), 0);

      return {
        ...lab,
        incharge: resolvedIncharge || "Not Assigned",
        assistant: resolvedAssistant || "Not Assigned",
        equipmentCount: totalEquipment,
        investment: totalInvestment,
      };
    });

    res.json(enhancedLabs);
  } catch (error) {
    console.error("Error fetching laboratories:", error);
    res.status(500).json({ message: "Server error fetching laboratories" });
  }
};

export const getLaboratoryById = async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    const lab = await prisma.laboratory.findUnique({
      where: { id },
      include: {
        assignments: {
          include: {
            faculty: {
              select: {
                id: true,
                empId: true,
                firstName: true,
                lastName: true,
                designation: true,
                department: true,
                photoUrl: true,
              },
            },
          },
        },
        equipment: {
          include: {
            maintenanceRecords: {
              orderBy: { date: "desc" },
            },
          },
          orderBy: { name: "asc" },
        },
      },
    });

    if (!lab) {
      return res.status(404).json({ message: "Laboratory not found" });
    }

    res.json(lab);
  } catch (error) {
    console.error("Error fetching laboratory details:", error);
    res.status(500).json({ message: "Server error fetching laboratory details" });
  }
};

export const createLaboratory = async (req: AuthRequest, res: Response) => {
  try {
    const {
      name,
      code,
      department,
      academicYear,
      level,
      subBranches,
      location,
      incharge,
      inchargeFacultyId,
      assistant,
      assistantFacultyId,
      floorArea,
      capacity,
      description,
      link,
    } = req.body;

    if (!name || !name.trim()) {
      return res.status(400).json({ message: "Laboratory Name is required" });
    }
    if (!department || !department.trim()) {
      return res.status(400).json({ message: "Department is required" });
    }

    // Check if code is already used in this department
    if (code) {
      const existingCode = await prisma.laboratory.findFirst({
        where: {
          code: code.trim(),
          department: department.trim(),
        },
      });
      if (existingCode) {
        return res.status(400).json({ message: `Lab Code '${code}' already exists in ${department}` });
      }
    }

    const lab = await prisma.laboratory.create({
      data: {
        name: name.trim(),
        code: code ? code.trim() : null,
        department: department.trim(),
        academicYear: academicYear ? String(academicYear).trim() : null,
        level: level ? String(level).trim() : "UG & PG",
        subBranches: Array.isArray(subBranches) ? subBranches.map(String) : [],
        location: location ? location.trim() : null,
        incharge: incharge ? incharge.trim() : null,
        inchargeFacultyId: inchargeFacultyId || null,
        assistant: assistant ? assistant.trim() : null,
        assistantFacultyId: assistantFacultyId || null,
        floorArea: floorArea !== undefined && floorArea !== "" ? parseFloat(floorArea) : 0,
        capacity: capacity !== undefined && capacity !== "" ? parseInt(capacity) : 0,
        description: description ? description.trim() : null,
        link: link ? link.trim() : null,
      },
    });

    // Create assignments if faculty IDs provided
    if (inchargeFacultyId) {
      await prisma.labAssignment.create({
        data: {
          labId: lab.id,
          facultyId: inchargeFacultyId,
          role: "INCHARGE",
        },
      });
    }

    if (assistantFacultyId) {
      await prisma.labAssignment.create({
        data: {
          labId: lab.id,
          facultyId: assistantFacultyId,
          role: "SUPPORT",
        },
      });
    }

    res.status(201).json(lab);
  } catch (error) {
    console.error("Error creating laboratory:", error);
    res.status(500).json({ message: "Server error creating laboratory" });
  }
};

export const updateLaboratory = async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    const existing = await prisma.laboratory.findUnique({ where: { id } });
    if (!existing) {
      return res.status(404).json({ message: "Laboratory not found" });
    }

    const {
      name,
      code,
      department,
      academicYear,
      level,
      subBranches,
      location,
      incharge,
      inchargeFacultyId,
      assistant,
      assistantFacultyId,
      floorArea,
      capacity,
      description,
      link,
    } = req.body;

    const updated = await prisma.laboratory.update({
      where: { id },
      data: {
        name: name !== undefined ? name.trim() : existing.name,
        code: code !== undefined ? (code ? code.trim() : null) : existing.code,
        department: department !== undefined ? department.trim() : existing.department,
        academicYear: academicYear !== undefined ? (academicYear ? String(academicYear).trim() : null) : existing.academicYear,
        level: level !== undefined ? (level ? String(level).trim() : "UG & PG") : existing.level,
        subBranches: subBranches !== undefined ? (Array.isArray(subBranches) ? subBranches.map(String) : []) : existing.subBranches,
        location: location !== undefined ? (location ? location.trim() : null) : existing.location,
        incharge: incharge !== undefined ? (incharge ? incharge.trim() : null) : existing.incharge,
        inchargeFacultyId: inchargeFacultyId !== undefined ? inchargeFacultyId : existing.inchargeFacultyId,
        assistant: assistant !== undefined ? (assistant ? assistant.trim() : null) : existing.assistant,
        assistantFacultyId: assistantFacultyId !== undefined ? assistantFacultyId : existing.assistantFacultyId,
        floorArea: floorArea !== undefined && floorArea !== "" ? parseFloat(floorArea) : existing.floorArea,
        capacity: capacity !== undefined && capacity !== "" ? parseInt(capacity) : existing.capacity,
        description: description !== undefined ? (description ? description.trim() : null) : existing.description,
        link: link !== undefined ? (link ? link.trim() : null) : existing.link,
      },
    });

    // Sync incharge assignment if provided
    if (inchargeFacultyId !== undefined) {
      await prisma.labAssignment.deleteMany({
        where: { labId: id, role: "INCHARGE" },
      });
      if (inchargeFacultyId) {
        await prisma.labAssignment.create({
          data: {
            labId: id,
            facultyId: inchargeFacultyId,
            role: "INCHARGE",
          },
        });
      }
    }

    // Sync assistant assignment if provided
    if (assistantFacultyId !== undefined) {
      await prisma.labAssignment.deleteMany({
        where: { labId: id, role: "SUPPORT" },
      });
      if (assistantFacultyId) {
        await prisma.labAssignment.create({
          data: {
            labId: id,
            facultyId: assistantFacultyId,
            role: "SUPPORT",
          },
        });
      }
    }

    res.json(updated);
  } catch (error) {
    console.error("Error updating laboratory:", error);
    res.status(500).json({ message: "Server error updating laboratory" });
  }
};

export const deleteLaboratory = async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    const existing = await prisma.laboratory.findUnique({ where: { id } });
    if (!existing) {
      return res.status(404).json({ message: "Laboratory not found" });
    }

    // Delete assignments first
    await prisma.labAssignment.deleteMany({ where: { labId: id } });
    // Delete lab (equipment is deleted on cascade or delete explicitly)
    await prisma.laboratory.delete({ where: { id } });

    res.json({ message: "Laboratory deleted successfully" });
  } catch (error) {
    console.error("Error deleting laboratory:", error);
    res.status(500).json({ message: "Server error deleting laboratory" });
  }
};

// ==========================================
// 2. EQUIPMENT CRUD
// ==========================================

export const getEquipment = async (req: AuthRequest, res: Response) => {
  try {
    const { labId, department, academicYear, status, category, search, subBranch } = req.query;

    const where: any = {};

    if (labId) {
      where.labId = String(labId);
    }

    if (department && department !== "ALL" && department !== "All Departments") {
      where.lab = { ...where.lab, department: String(department) };
    }

    if (academicYear && academicYear !== "ALL" && academicYear !== "All Years") {
      where.lab = {
        ...where.lab,
        OR: [
          { academicYear: String(academicYear) },
          { academicYear: null },
          { academicYear: "" }
        ]
      };
    }

    if (subBranch && subBranch !== "ALL" && subBranch !== "All Branches") {
      where.lab = {
        ...where.lab,
        subBranches: { has: String(subBranch) }
      };
    }

    if (status && status !== "ALL" && status !== "All Status") {
      where.status = { equals: String(status), mode: "insensitive" };
    }

    if (category && category !== "ALL" && category !== "All Categories") {
      where.category = String(category);
    }

    if (search) {
      const q = String(search).trim();
      where.OR = [
        { name: { contains: q, mode: "insensitive" } },
        { equipmentCode: { contains: q, mode: "insensitive" } },
        { deadstockNo: { contains: q, mode: "insensitive" } },
        { manufacturer: { contains: q, mode: "insensitive" } },
        { model: { contains: q, mode: "insensitive" } },
        { supplier: { contains: q, mode: "insensitive" } },
      ];
    }

    const equipment = await prisma.labEquipment.findMany({
      where,
      include: {
        lab: {
          select: {
            id: true,
            name: true,
            code: true,
            department: true,
            academicYear: true,
          },
        },
        maintenanceRecords: {
          orderBy: { date: "desc" },
          take: 1,
        },
      },
      orderBy: { name: "asc" },
    });

    res.json(equipment);
  } catch (error) {
    console.error("Error fetching equipment:", error);
    res.status(500).json({ message: "Server error fetching equipment" });
  }
};

export const createEquipment = async (req: AuthRequest, res: Response) => {
  try {
    const {
      id,
      equipmentCode,
      deadstockNo,
      name,
      labId,
      category,
      manufacturer,
      model,
      purchaseDate,
      purchaseOrder,
      cost,
      supplier,
      status,
      location,
      description,
      remarks,
      attachments,
    } = req.body;

    if (!name || !name.trim()) {
      return res.status(400).json({ message: "Equipment Name is required" });
    }
    if (!labId) {
      return res.status(400).json({ message: "Laboratory is required" });
    }

    const labExists = await prisma.laboratory.findUnique({ where: { id: labId } });
    if (!labExists) {
      return res.status(400).json({ message: "Selected Laboratory does not exist" });
    }

    let parsedPurchaseDate: Date | null = null;
    if (purchaseDate) {
      const d = new Date(purchaseDate);
      if (!isNaN(d.getTime())) parsedPurchaseDate = d;
    }

    const eq = await prisma.labEquipment.create({
      data: {
        equipmentCode: equipmentCode ? equipmentCode.trim() : (id ? id.trim() : null),
        deadstockNo: deadstockNo ? deadstockNo.trim() : null,
        name: name.trim(),
        labId,
        category: category || "Other",
        manufacturer: manufacturer ? manufacturer.trim() : null,
        model: model ? model.trim() : null,
        purchaseDate: parsedPurchaseDate,
        purchaseOrder: purchaseOrder ? purchaseOrder.trim() : null,
        cost: cost !== undefined && cost !== "" ? parseFloat(cost) : 0,
        supplier: supplier ? supplier.trim() : null,
        status: status ? status.toLowerCase() : "working",
        location: location ? location.trim() : null,
        description: description ? description.trim() : null,
        remarks: remarks ? remarks.trim() : null,
        attachments: attachments ? (typeof attachments === "string" ? attachments : JSON.stringify(attachments)) : null,
      },
      include: {
        lab: {
          select: {
            id: true,
            name: true,
            code: true,
            department: true,
          },
        },
      },
    });

    res.status(201).json(eq);
  } catch (error) {
    console.error("Error creating equipment:", error);
    res.status(500).json({ message: "Server error creating equipment" });
  }
};

export const updateEquipment = async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    const existing = await prisma.labEquipment.findUnique({ where: { id } });
    if (!existing) {
      return res.status(404).json({ message: "Equipment not found" });
    }

    const {
      equipmentCode,
      deadstockNo,
      name,
      labId,
      category,
      manufacturer,
      model,
      purchaseDate,
      purchaseOrder,
      cost,
      supplier,
      status,
      location,
      description,
      remarks,
      attachments,
    } = req.body;

    let parsedPurchaseDate: Date | null | undefined = undefined;
    if (purchaseDate !== undefined) {
      if (purchaseDate) {
        const d = new Date(purchaseDate);
        parsedPurchaseDate = !isNaN(d.getTime()) ? d : null;
      } else {
        parsedPurchaseDate = null;
      }
    }

    const updated = await prisma.labEquipment.update({
      where: { id },
      data: {
        equipmentCode: equipmentCode !== undefined ? (equipmentCode ? equipmentCode.trim() : null) : existing.equipmentCode,
        deadstockNo: deadstockNo !== undefined ? (deadstockNo ? deadstockNo.trim() : null) : existing.deadstockNo,
        name: name !== undefined ? name.trim() : existing.name,
        labId: labId !== undefined ? labId : existing.labId,
        category: category !== undefined ? category : existing.category,
        manufacturer: manufacturer !== undefined ? (manufacturer ? manufacturer.trim() : null) : existing.manufacturer,
        model: model !== undefined ? (model ? model.trim() : null) : existing.model,
        purchaseDate: parsedPurchaseDate !== undefined ? parsedPurchaseDate : existing.purchaseDate,
        purchaseOrder: purchaseOrder !== undefined ? (purchaseOrder ? purchaseOrder.trim() : null) : existing.purchaseOrder,
        cost: cost !== undefined && cost !== "" ? parseFloat(cost) : existing.cost,
        supplier: supplier !== undefined ? (supplier ? supplier.trim() : null) : existing.supplier,
        status: status !== undefined ? status.toLowerCase() : existing.status,
        location: location !== undefined ? (location ? location.trim() : null) : existing.location,
        description: description !== undefined ? (description ? description.trim() : null) : existing.description,
        remarks: remarks !== undefined ? (remarks ? remarks.trim() : null) : existing.remarks,
        attachments: attachments !== undefined ? (typeof attachments === "string" ? attachments : JSON.stringify(attachments)) : existing.attachments,
      },
      include: {
        lab: {
          select: {
            id: true,
            name: true,
            code: true,
            department: true,
          },
        },
      },
    });

    res.json(updated);
  } catch (error) {
    console.error("Error updating equipment:", error);
    res.status(500).json({ message: "Server error updating equipment" });
  }
};

export const deleteEquipment = async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    const existing = await prisma.labEquipment.findUnique({ where: { id } });
    if (!existing) {
      return res.status(404).json({ message: "Equipment not found" });
    }

    await prisma.labEquipment.delete({ where: { id } });
    res.json({ message: "Equipment deleted successfully" });
  } catch (error) {
    console.error("Error deleting equipment:", error);
    res.status(500).json({ message: "Server error deleting equipment" });
  }
};

// ==========================================
// 3. MAINTENANCE CRUD
// ==========================================

export const getMaintenance = async (req: AuthRequest, res: Response) => {
  try {
    const { equipmentId, labId } = req.query;

    const where: any = {};
    if (equipmentId) {
      where.equipmentId = String(equipmentId);
    }
    if (labId) {
      where.equipment = { labId: String(labId) };
    }

    const records = await prisma.labMaintenanceRecord.findMany({
      where,
      include: {
        equipment: {
          select: {
            id: true,
            name: true,
            equipmentCode: true,
            deadstockNo: true,
            lab: {
              select: {
                id: true,
                name: true,
                code: true,
                department: true,
              },
            },
          },
        },
      },
      orderBy: { date: "desc" },
    });

    res.json(records);
  } catch (error) {
    console.error("Error fetching maintenance records:", error);
    res.status(500).json({ message: "Server error fetching maintenance records" });
  }
};

export const createMaintenance = async (req: AuthRequest, res: Response) => {
  try {
    const { equipmentId, type, date, performedBy, nextDate, cost, notes } = req.body;

    if (!equipmentId) {
      return res.status(400).json({ message: "Equipment is required" });
    }
    if (!type) {
      return res.status(400).json({ message: "Maintenance Type is required" });
    }
    if (!date) {
      return res.status(400).json({ message: "Maintenance Date is required" });
    }

    const eqExists = await prisma.labEquipment.findUnique({ where: { id: equipmentId } });
    if (!eqExists) {
      return res.status(400).json({ message: "Equipment not found" });
    }

    const parsedDate = new Date(date);
    let parsedNextDate: Date | null = null;
    if (nextDate) {
      const d = new Date(nextDate);
      if (!isNaN(d.getTime())) parsedNextDate = d;
    }

    const record = await prisma.labMaintenanceRecord.create({
      data: {
        equipmentId,
        type: type.trim(),
        date: parsedDate,
        performedBy: performedBy ? performedBy.trim() : null,
        nextDate: parsedNextDate,
        cost: cost !== undefined && cost !== "" ? parseFloat(cost) : 0,
        notes: notes ? notes.trim() : null,
      },
      include: {
        equipment: {
          select: {
            id: true,
            name: true,
            equipmentCode: true,
            lab: { select: { id: true, name: true, code: true } },
          },
        },
      },
    });

    res.status(201).json(record);
  } catch (error) {
    console.error("Error creating maintenance record:", error);
    res.status(500).json({ message: "Server error creating maintenance record" });
  }
};

export const deleteMaintenance = async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    const existing = await prisma.labMaintenanceRecord.findUnique({ where: { id } });
    if (!existing) {
      return res.status(404).json({ message: "Maintenance record not found" });
    }

    await prisma.labMaintenanceRecord.delete({ where: { id } });
    res.json({ message: "Maintenance record deleted successfully" });
  } catch (error) {
    console.error("Error deleting maintenance record:", error);
    res.status(500).json({ message: "Server error deleting maintenance record" });
  }
};

// ==========================================
// 4. DASHBOARD STATS
// ==========================================

export const getLabDashboardStats = async (req: AuthRequest, res: Response) => {
  try {
    const { department, academicYear, subBranch } = req.query;

    const labWhere: any = {};
    if (department && department !== "ALL" && department !== "All Departments") {
      labWhere.department = String(department);
    }
    if (academicYear && academicYear !== "ALL" && academicYear !== "All Years") {
      labWhere.OR = [
        { academicYear: String(academicYear) },
        { academicYear: null },
        { academicYear: "" }
      ];
    }
    if (subBranch && subBranch !== "ALL" && subBranch !== "All Branches") {
      labWhere.subBranches = { has: String(subBranch) };
    }

    const labs = await prisma.laboratory.findMany({
      where: labWhere,
      select: {
        id: true,
        name: true,
        floorArea: true,
        capacity: true,
      },
    });

    const labIds = labs.map((l) => l.id);

    const eqWhere: any = {
      labId: { in: labIds },
    };

    const equipment = await prisma.labEquipment.findMany({
      where: eqWhere,
      select: {
        id: true,
        name: true,
        cost: true,
        status: true,
        maintenanceRecords: {
          orderBy: { date: "desc" },
          take: 1,
          select: { nextDate: true },
        },
      },
    });

    const totalLabs = labs.length;
    const totalEquipment = equipment.length;
    const totalInvestment = equipment.reduce((sum, e) => sum + (e.cost || 0), 0);
    const totalFloorArea = labs.reduce((sum, l) => sum + (l.floorArea || 0), 0);
    const workingEquipment = equipment.filter((e) => (e.status || "").toLowerCase() === "working").length;

    const now = new Date();
    const maintenanceDue = equipment.filter((e) => {
      const isUnderMaint = (e.status || "").toLowerCase() === "maintenance" || (e.status || "").toLowerCase() === "faulty";
      if (isUnderMaint) return true;
      const last = e.maintenanceRecords[0];
      if (last?.nextDate && new Date(last.nextDate) <= now) return true;
      return false;
    }).length;

    const maintenanceCount = await prisma.labMaintenanceRecord.count({
      where: {
        equipment: {
          labId: { in: labIds },
        },
      },
    });

    res.json({
      totalEquipment,
      totalLabs,
      totalInvestment,
      totalFloorArea,
      workingEquipment,
      maintenanceDue,
      totalMaintenanceRecords: maintenanceCount,
      recentActivities: [
        `✅ ${totalEquipment} equipment items registered`,
        `💰 Total Investment: ₹${(totalInvestment / 100000).toFixed(2)} Lakhs`,
        `📐 Total Lab Space: ${totalFloorArea.toLocaleString()} sq.ft`,
        `🔧 ${maintenanceCount} maintenance records on file`,
        `🏭 ${totalLabs} active departmental laboratories`,
        `⚠️ ${equipment.filter((e) => (e.status || "").toLowerCase() === "maintenance").length} equipment currently under maintenance`,
      ],
    });
  } catch (error) {
    console.error("Error fetching lab dashboard stats:", error);
    res.status(500).json({ message: "Server error fetching stats" });
  }
};

// ==========================================
// 5. FACULTY & ASSISTANT LOOKUPS
// ==========================================

/**
 * Requirement 4: Dynamically fetch faculty members for the selected department
 */
export const getFacultyByDepartment = async (req: AuthRequest, res: Response) => {
  try {
    const { department } = req.query;
    if (!department) {
      return res.status(400).json({ message: "Department query parameter is required" });
    }

    const nonTeachingDesignations = [
      "Lab Assistant",
      "Laboratory Assistant",
      "Technical Assistant",
      "Non-Teaching Staff",
      "Store Keeper",
      "Storekeeper",
      "Clerk",
      "Peon",
      "Attendant",
      "Lab Attendant",
      "System Administrator",
      "Infrastructure Manager",
      "Librarian",
    ];

    const faculties = await prisma.facultyProfile.findMany({
      where: {
        department: String(department),
        status: { not: "Resigned" },
        designation: {
          notIn: nonTeachingDesignations,
        },
      },
      select: {
        id: true,
        empId: true,
        firstName: true,
        middleName: true,
        lastName: true,
        designation: true,
        department: true,
        photoUrl: true,
      },
      orderBy: [{ firstName: "asc" }, { lastName: "asc" }],
    });

    const formatted = faculties.map((f) => {
      const name = [f.firstName, f.middleName, f.lastName].filter(Boolean).join(" ").trim();
      return {
        ...f,
        fullName: name,
        displayText: name,
      };
    });

    res.json(formatted);
  } catch (error) {
    console.error("Error fetching faculty by department:", error);
    res.status(500).json({ message: "Server error fetching faculty" });
  }
};

/**
 * Requirement 3 & 5: Populate Laboratory Assistant field strictly with non-teaching / technical staff
 * and display strictly the person's full name (no IDs, codes, or designations)
 */
export const getFacultyAssistants = async (req: AuthRequest, res: Response) => {
  try {
    const { department } = req.query;

    const nonTeachingDesignations = [
      "Lab Assistant",
      "Laboratory Assistant",
      "Technical Assistant",
      "Non-Teaching Staff",
      "Store Keeper",
      "Storekeeper",
      "Clerk",
      "Peon",
      "Attendant",
      "Lab Attendant",
      "System Administrator",
      "Infrastructure Manager",
    ];

    const where: any = {
      status: { not: "Resigned" },
      designation: {
        in: nonTeachingDesignations,
      },
    };

    if (department && department !== "ALL" && department !== "All Departments") {
      where.department = String(department);
    }

    let profiles = await prisma.facultyProfile.findMany({
      where,
      select: {
        id: true,
        empId: true,
        firstName: true,
        middleName: true,
        lastName: true,
        designation: true,
        department: true,
        photoUrl: true,
      },
      orderBy: [{ firstName: "asc" }, { lastName: "asc" }],
    });

    // If no assistants in specific department, fallback to all institutional laboratory / non-teaching staff
    if (profiles.length === 0 && where.department) {
      delete where.department;
      profiles = await prisma.facultyProfile.findMany({
        where,
        select: {
          id: true,
          empId: true,
          firstName: true,
          middleName: true,
          lastName: true,
          designation: true,
          department: true,
          photoUrl: true,
        },
        orderBy: [{ firstName: "asc" }, { lastName: "asc" }],
      });
    }

    const formatted = profiles.map((f) => {
      const name = [f.firstName, f.middleName, f.lastName].filter(Boolean).join(" ").trim();
      return {
        ...f,
        fullName: name,
        displayText: name,
      };
    });

    res.json(formatted);
  } catch (error) {
    console.error("Error fetching laboratory assistants:", error);
    res.status(500).json({ message: "Server error fetching assistants" });
  }
};

/**
 * Requirement 1 & 3: Fetch active sub-branches/programs by department
 */
export const getSubBranchesByDepartment = async (req: AuthRequest, res: Response) => {
  try {
    const { department } = req.query;
    const where: any = { status: "Active" };

    if (department && department !== "ALL" && department !== "All Departments") {
      where.department = { equals: String(department), mode: "insensitive" };
    }

    const programs = await prisma.departmentProgram.findMany({
      where,
      orderBy: [{ level: "asc" }, { code: "asc" }],
    });

    res.json(programs);
  } catch (error) {
    console.error("Error fetching sub-branches:", error);
    res.status(500).json({ message: "Server error fetching sub-branches" });
  }
};

