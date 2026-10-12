// server/src/controllers/authorityController.ts
import { Response } from "express";
import { AuthRequest } from "../middlewares/authMiddleware";
import prisma from "../lib/prisma";

const DEFAULT_DEPARTMENTS = [
  "Computer Engineering",
  "Mechanical Engineering",
  "Civil Engineering",
  "Electrical Engineering",
  "Electronics and Telecommunication",
  "Instrumentation and Control",
  "Information Technology",
  "Metallurgy and Materials Science",
  "Production Engineering and Industrial Management",
  "Planning Engineering",
  "Physics",
  "Chemistry",
  "Mathematics"
];

// Seed initial roles if none exist
const seedDefaultAuthoritiesIfEmpty = async (userEmail: string) => {
  const count = await (prisma as any).institutionalAuthority.count();
  if (count > 0) return;

  const defaultRoles = [
    // 1. Executive
    { roleKey: "VICE_CHANCELLOR", title: "Vice Chancellor (VC)", category: "Executive", department: null, permissions: "Full executive & academic governance over the university" },
    { roleKey: "REGISTRAR", title: "Registrar", category: "Executive", department: null, permissions: "Chief administrative, legal, and operational head" },

    // 2. Deanery
    { roleKey: "DEAN_ACADEMICS", title: "Dean Academics", category: "Deanery", department: null, permissions: "Curriculum oversight, semester schedules, admissions & academic standards" },
    { roleKey: "DEAN_RND", title: "Dean R&D (Research & Development)", category: "Deanery", department: null, permissions: "Funded research projects, patents, MoUs, and doctoral programs" },
    { roleKey: "DEAN_STUDENTS", title: "Dean Student Affairs", category: "Deanery", department: null, permissions: "Student council, hostels, welfare, disciplinary and extracurricular activities" },
    { roleKey: "DEAN_FACULTY_WELFARE", title: "Dean Faculty Welfare", category: "Deanery", department: null, permissions: "Faculty promotions, appraisals, leaves and professional development" },
    { roleKey: "ASSOCIATE_DEAN", title: "Associate Dean (Academics)", category: "Deanery", department: null, permissions: "Assists Dean Academics in daily course & examination management" },
    { roleKey: "ASSOCIATE_DEAN", title: "Associate Dean (R&D)", category: "Deanery", department: null, permissions: "Assists Dean R&D in innovation & industry collaborations" },

    // 3. Coordination
    { roleKey: "PURCHASE_COORDINATOR", title: "Institute Purchase Coordinator", category: "Coordination", department: null, permissions: "Tenders, centralized equipment procurement and vendor management" },

    // 4. Department Heads (HoD)
    ...DEFAULT_DEPARTMENTS.map(dept => ({
      roleKey: "HOD",
      title: `Head of Department - ${dept}`,
      category: "Departmental",
      department: dept,
      permissions: `Departmental leadership, course allocations, faculty appraisal review, and student grievances for ${dept}`
    })),

    // 5. Department Purchase Coordinators
    ...DEFAULT_DEPARTMENTS.slice(0, 6).map(dept => ({
      roleKey: "PURCHASE_COORDINATOR",
      title: `Department Purchase Coordinator - ${dept}`,
      category: "Coordination",
      department: dept,
      permissions: `Lab equipment, consumables and departmental purchase requisitions for ${dept}`
    }))
  ];

  for (const r of defaultRoles) {
    // Check if an active HOD is already marked in FacultyProfile
    let existingFacultyId = null;
    if (r.roleKey === "HOD" && r.department) {
      const hodProf = await prisma.facultyProfile.findFirst({
        where: { department: r.department, isHOD: true }
      });
      if (hodProf) existingFacultyId = hodProf.id;
    }

    const created = await (prisma as any).institutionalAuthority.create({
      data: {
        roleKey: r.roleKey,
        title: r.title,
        category: r.category,
        department: r.department,
        facultyId: existingFacultyId,
        status: existingFacultyId ? "Active" : "Vacant",
        permissions: r.permissions,
        assignedBy: userEmail || "System Seed",
        assignedAt: new Date()
      }
    });

    if (existingFacultyId) {
      await (prisma as any).authorityAuditLog.create({
        data: {
          authorityId: created.id,
          action: "ASSIGNED",
          roleTitle: r.title,
          department: r.department,
          performedBy: userEmail || "System",
          details: `Initial setup mapped from existing FacultyProfile HOD record`
        }
      });
    }
  }
};

// --- 1. Get All Institutional Authorities ---
export const getAllAuthorities = async (req: AuthRequest, res: Response) => {
  try {
    const userIdentifier = req.user ? `${req.user.role} (${req.user.userId})` : "Superadmin";
    await seedDefaultAuthoritiesIfEmpty(userIdentifier);

    const { category, department, status, search } = req.query;

    const where: any = {};
    if (category && category !== "All" && category !== "ALL") where.category = String(category);
    if (department && department !== "All" && department !== "ALL") where.department = String(department);
    if (status && status !== "All" && status !== "ALL") where.status = String(status);
    if (search) {
      const q = String(search).trim();
      where.OR = [
        { title: { contains: q, mode: "insensitive" } },
        { roleKey: { contains: q, mode: "insensitive" } },
        { department: { contains: q, mode: "insensitive" } },
        { faculty: { firstName: { contains: q, mode: "insensitive" } } },
        { faculty: { lastName: { contains: q, mode: "insensitive" } } },
        { faculty: { empId: { contains: q, mode: "insensitive" } } }
      ];
    }

    const authorities = await (prisma as any).institutionalAuthority.findMany({
      where,
      include: {
        faculty: {
          select: {
            id: true,
            empId: true,
            firstName: true,
            lastName: true,
            department: true,
            designation: true,
            photoUrl: true,
            contactNo: true,
            universityEmail: true,
            isHOD: true,
            user: { select: { email: true } }
          }
        },
        auditLogs: {
          orderBy: { timestamp: "desc" },
          take: 5
        }
      },
      orderBy: [
        { category: "asc" },
        { department: "asc" },
        { title: "asc" }
      ]
    });

    // Normalize for frontend
    const mapped = authorities.map((a: any) => {
      let parsedPermissions: string[] = [];
      if (Array.isArray(a.permissions)) {
        parsedPermissions = a.permissions;
      } else if (typeof a.permissions === 'string') {
        try {
          const parsed = JSON.parse(a.permissions);
          parsedPermissions = Array.isArray(parsed) ? parsed : [a.permissions];
        } catch {
          parsedPermissions = a.permissions.split(',').map((s: string) => s.trim()).filter(Boolean);
        }
      }
      return {
        ...a,
        permissions: parsedPermissions,
        facultyProfile: a.faculty ? {
          id: a.faculty.id,
          name: `${a.faculty.firstName} ${a.faculty.lastName}`.trim(),
          designation: a.faculty.designation,
          department: a.faculty.department,
          email: a.faculty.universityEmail || a.faculty.user?.email || "",
          photoUrl: a.faculty.photoUrl
        } : null
      };
    });

    // Summary stats
    const totalCount = mapped.length;
    const activeCount = mapped.filter((a: any) => a.facultyId && (a.status === "Active" || a.status === "ACTIVE")).length;
    const vacantCount = mapped.filter((a: any) => !a.facultyId || a.status === "Vacant" || a.status === "VACANT").length;
    const customCount = mapped.filter((a: any) => a.category === "Custom" || a.category === "CUSTOM" || a.roleKey === "CUSTOM").length;

    res.json({
      success: true,
      data: mapped,
      authorities: mapped,
      stats: {
        totalCount,
        activeCount,
        vacantCount,
        customCount
      }
    });
  } catch (error) {
    console.error("Error fetching institutional authorities:", error);
    res.status(500).json({ message: "Error fetching institutional authorities" });
  }
};

// --- 2. Create Custom Authority Role ---
export const createAuthority = async (req: AuthRequest, res: Response) => {
  try {
    const {
      roleKey,
      title,
      category,
      department,
      facultyId,
      termStartDate,
      termEndDate,
      permissions,
      notes
    } = req.body;

    if (!title) {
      return res.status(400).json({ message: "Title is required" });
    }

    const performer = req.user ? `${req.user.role} (${req.user.userId})` : "Superadmin";

    let facultyName = null;
    if (facultyId) {
      const prof = await prisma.facultyProfile.findUnique({ where: { id: facultyId } });
      if (prof) {
        facultyName = `${prof.firstName} ${prof.lastName}`;
        if (roleKey === "HOD" && department) {
          // Sync isHOD flag
          await prisma.facultyProfile.updateMany({
            where: { department, isHOD: true },
            data: { isHOD: false }
          });
          await prisma.facultyProfile.update({
            where: { id: facultyId },
            data: { isHOD: true }
          });
        }
      }
    }

    const permString = Array.isArray(permissions) ? JSON.stringify(permissions) : (typeof permissions === 'string' ? permissions : null);

    const authority = await (prisma as any).institutionalAuthority.create({
      data: {
        roleKey: roleKey || "CUSTOM",
        title,
        category: category || "Custom",
        department: department || null,
        facultyId: facultyId || null,
        termStartDate: termStartDate ? new Date(termStartDate) : null,
        termEndDate: termEndDate ? new Date(termEndDate) : null,
        status: facultyId ? "Active" : "Vacant",
        permissions: permString,
        notes: notes || null,
        assignedBy: performer,
        assignedAt: new Date()
      },
      include: {
        faculty: {
          select: {
            id: true,
            empId: true,
            firstName: true,
            lastName: true,
            department: true,
            designation: true,
            photoUrl: true,
            user: { select: { email: true } }
          }
        }
      }
    });

    // Create Audit Log
    await (prisma as any).authorityAuditLog.create({
      data: {
        authorityId: authority.id,
        action: "CREATED",
        roleTitle: title,
        facultyName,
        department: department || null,
        performedBy: performer,
        details: `Created authority designation ${title}${facultyName ? ` and assigned to ${facultyName}` : " (Vacant)"}`
      }
    });

    res.status(201).json({ message: "Authority designation created successfully", authority });
  } catch (error) {
    console.error("Error creating authority:", error);
    res.status(500).json({ message: "Error creating authority designation" });
  }
};

// --- 3. Update / Assign Authority Role ---
export const updateAuthority = async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    const {
      facultyId,
      title,
      category,
      department,
      termStartDate,
      termEndDate,
      status,
      permissions,
      notes
    } = req.body;

    const existing = await (prisma as any).institutionalAuthority.findUnique({
      where: { id },
      include: { faculty: true }
    });

    if (!existing) {
      return res.status(400).json({ message: "Authority role not found" });
    }

    const performer = req.user ? `${req.user.role} (${req.user.userId})` : "Superadmin";
    let newFacultyName = null;
    let oldFacultyName = existing.faculty ? `${existing.faculty.firstName} ${existing.faculty.lastName}` : "Vacant";

    // Handle Faculty Assignment
    if (facultyId) {
      const newProf = await prisma.facultyProfile.findUnique({ where: { id: facultyId } });
      if (newProf) {
        newFacultyName = `${newProf.firstName} ${newProf.lastName}`;

        // If assigning HOD role, sync isHOD flag
        if (existing.roleKey === "HOD" && (department || existing.department)) {
          const targetDept = department || existing.department;
          await prisma.facultyProfile.updateMany({
            where: { department: targetDept, isHOD: true },
            data: { isHOD: false }
          });
          await prisma.facultyProfile.update({
            where: { id: facultyId },
            data: { isHOD: true }
          });
        }
      }
    } else if (facultyId === null && existing.facultyId && existing.roleKey === "HOD") {
      // If unassigned HOD, remove isHOD flag
      await prisma.facultyProfile.update({
        where: { id: existing.facultyId },
        data: { isHOD: false }
      });
    }

    const updated = await (prisma as any).institutionalAuthority.update({
      where: { id },
      data: {
        ...(title && { title }),
        ...(category && { category }),
        department: department !== undefined ? department : existing.department,
        facultyId: facultyId !== undefined ? facultyId : existing.facultyId,
        termStartDate: termStartDate !== undefined ? (termStartDate ? new Date(termStartDate) : null) : existing.termStartDate,
        termEndDate: termEndDate !== undefined ? (termEndDate ? new Date(termEndDate) : null) : existing.termEndDate,
        status: status || (facultyId ? "Active" : facultyId === null ? "Vacant" : existing.status),
        ...(permissions !== undefined && { permissions: Array.isArray(permissions) ? JSON.stringify(permissions) : permissions }),
        ...(notes !== undefined && { notes }),
        assignedBy: performer,
        assignedAt: new Date()
      },
      include: {
        faculty: {
          select: {
            id: true,
            empId: true,
            firstName: true,
            lastName: true,
            department: true,
            designation: true,
            photoUrl: true,
            contactNo: true,
            universityEmail: true,
            isHOD: true,
            user: { select: { email: true } }
          }
        }
      }
    });

    // Record Audit Log
    const actionType = facultyId === null ? "REVOKED" : facultyId !== existing.facultyId ? "ASSIGNED" : "UPDATED";
    const auditDetail = actionType === "REVOKED"
      ? `Revoked designation from ${oldFacultyName}`
      : actionType === "ASSIGNED"
      ? `Reassigned ${updated.title} from ${oldFacultyName} to ${newFacultyName}`
      : `Updated details/terms for ${updated.title}`;

    await (prisma as any).authorityAuditLog.create({
      data: {
        authorityId: id,
        action: actionType,
        roleTitle: updated.title,
        facultyName: newFacultyName || oldFacultyName,
        department: updated.department || null,
        performedBy: performer,
        details: auditDetail
      }
    });

    res.json({ message: "Authority designation updated successfully", authority: updated });
  } catch (error) {
    console.error("Error updating authority:", error);
    res.status(500).json({ message: "Error updating authority designation" });
  }
};

// --- 4. Delete Custom Authority Role ---
export const deleteAuthority = async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    const existing = await (prisma as any).institutionalAuthority.findUnique({
      where: { id },
      include: { faculty: true }
    });

    if (!existing) {
      return res.status(404).json({ message: "Authority designation not found" });
    }

    const performer = req.user ? `${req.user.role} (${req.user.userId})` : "Superadmin";

    // If deleting an HOD, reset isHOD flag
    if (existing.facultyId && existing.roleKey === "HOD") {
      await prisma.facultyProfile.update({
        where: { id: existing.facultyId },
        data: { isHOD: false }
      });
    }

    await (prisma as any).institutionalAuthority.delete({ where: { id } });

    res.json({ message: `Designation "${existing.title}" deleted successfully` });
  } catch (error) {
    console.error("Error deleting authority:", error);
    res.status(500).json({ message: "Error deleting authority designation" });
  }
};

// --- 5. Get Audit Logs ---
export const getAuthorityAuditLogs = async (req: AuthRequest, res: Response) => {
  try {
    const { authorityId, limit } = req.query;
    const where: any = {};
    if (authorityId) where.authorityId = String(authorityId);

    const logs = await (prisma as any).authorityAuditLog.findMany({
      where,
      orderBy: { timestamp: "desc" },
      take: limit ? parseInt(String(limit)) : 50,
      include: {
        authority: {
          select: { title: true, category: true, department: true }
        }
      }
    });

    res.json({ success: true, data: logs, logs });
  } catch (error) {
    console.error("Error fetching audit logs:", error);
    res.status(500).json({ message: "Error fetching audit logs" });
  }
};
