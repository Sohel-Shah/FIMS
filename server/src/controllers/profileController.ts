// server/src/controllers/profileController.ts
import { Response } from "express";
import { AuthRequest } from "../middlewares/authMiddleware";
import { renameFileWithInitials } from "../utils/fileHelper"; // Import the helper
import { hashPassword } from "../utils/authUtils";

import prisma from "../lib/prisma";

// ==========================================
// 1. GET MY PROFILE
// ==========================================
export const getMyProfile = async (req: AuthRequest, res: Response) => {
  try {
    let profile: any = null;
    try {
      profile = await prisma.facultyProfile.findUnique({
        where: { userId: req.user?.userId },
        include: {
          qualifications: true,
          experiences: true,
          publications: true,
          projects: true,
          patents: true,
          events: true,
          thesis: true,
          memberships: true,
          awards: true,
          moocRecords: true,
          industryCollaborations: true,
          mous: true,
          user: { select: { id: true, email: true, role: true } }
        }
      });
    } catch (dbErr: any) {
      // Graceful schema drift fallback (e.g. Mou column mismatch P2022)
      if (dbErr.code === 'P2022' || String(dbErr?.message).includes('Mou')) {
        let healed = false;
        try {
          await prisma.$executeRawUnsafe(`ALTER TABLE "Mou" ADD COLUMN IF NOT EXISTS "academicYear" TEXT;`);
          profile = await prisma.facultyProfile.findUnique({
            where: { userId: req.user?.userId },
            include: {
              qualifications: true,
              experiences: true,
              publications: true,
              projects: true,
              patents: true,
              events: true,
              thesis: true,
              memberships: true,
              awards: true,
              moocRecords: true,
              industryCollaborations: true,
              mous: true,
              user: { select: { id: true, email: true, role: true } }
            }
          });
          healed = true;
        } catch {}

        if (!healed) {
          profile = await prisma.facultyProfile.findUnique({
            where: { userId: req.user?.userId },
            include: {
              qualifications: true,
              experiences: true,
              publications: true,
              projects: true,
              patents: true,
              events: true,
              thesis: true,
              memberships: true,
              awards: true,
              moocRecords: true,
              industryCollaborations: true,
              mous: false,
              user: { select: { id: true, email: true, role: true } }
            }
          });
          if (profile) profile.mous = [];
        }
      } else {
        throw dbErr;
      }
    }

    if (!profile) {
      return res.status(404).json({ message: "Profile not found" });
    }
    res.json(profile);
  } catch (error) {
    console.error("Error fetching my profile:", error);
    res.status(500).json({ message: "Server Error" });
  }
};

// ==========================================
// 1B. GET PROFILE BY ID (For Superadmin / Admin / Self)
// ==========================================
export const getProfileById = async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    const isElevated = req.user?.role === "SUPERADMIN" || req.user?.role === "ADMIN";

    let profile: any = null;
    try {
      profile = await prisma.facultyProfile.findFirst({
        where: {
          OR: [
            { id },
            { userId: id }
          ]
        },
        include: {
          qualifications: true,
          experiences: true,
          publications: true,
          projects: true,
          patents: true,
          events: true,
          thesis: true,
          memberships: true,
          awards: true,
          moocRecords: true,
          industryCollaborations: true,
          mous: true,
          user: { select: { id: true, email: true, role: true } }
        }
      });
    } catch (dbErr: any) {
      // Graceful schema drift fallback (e.g. Mou column mismatch P2022)
      if (dbErr.code === 'P2022' || String(dbErr?.message).includes('Mou')) {
        let healed = false;
        try {
          await prisma.$executeRawUnsafe(`ALTER TABLE "Mou" ADD COLUMN IF NOT EXISTS "academicYear" TEXT;`);
          profile = await prisma.facultyProfile.findFirst({
            where: {
              OR: [
                { id },
                { userId: id }
              ]
            },
            include: {
              qualifications: true,
              experiences: true,
              publications: true,
              projects: true,
              patents: true,
              events: true,
              thesis: true,
              memberships: true,
              awards: true,
              moocRecords: true,
              industryCollaborations: true,
              mous: true,
              user: { select: { id: true, email: true, role: true } }
            }
          });
          healed = true;
        } catch {}

        if (!healed) {
          profile = await prisma.facultyProfile.findFirst({
            where: {
              OR: [
                { id },
                { userId: id }
              ]
            },
            include: {
              qualifications: true,
              experiences: true,
              publications: true,
              projects: true,
              patents: true,
              events: true,
              thesis: true,
              memberships: true,
              awards: true,
              moocRecords: true,
              industryCollaborations: true,
              mous: false,
              user: { select: { id: true, email: true, role: true } }
            }
          });
          if (profile) profile.mous = [];
        }
      } else {
        throw dbErr;
      }
    }

    if (!profile) {
      return res.status(404).json({ message: "Profile not found" });
    }

    if (!isElevated && profile.userId !== req.user?.userId) {
      return res.status(403).json({ message: "Access denied" });
    }

    res.json(profile);
  } catch (error) {
    console.error("Error fetching profile by ID:", error);
    res.status(500).json({ message: "Server Error fetching profile" });
  }
};

// ==========================================
// 2. CREATE OR UPDATE PROFILE
// ==========================================
export const updateProfile = async (req: AuthRequest, res: Response) => {
  try {
    const isElevated = req.user?.role === "SUPERADMIN" || req.user?.role === "ADMIN";
    const targetParamId = req.params.id;
    const targetFacultyId = isElevated ? (targetParamId || req.body.facultyId) : null;
    const targetUserId = isElevated ? req.body.userId : null;

    let existingProfile = null;
    let targetUserDbId = req.user!.userId;

    if (targetFacultyId) {
      existingProfile = await prisma.facultyProfile.findFirst({
        where: {
          OR: [
            { id: targetFacultyId },
            { userId: targetFacultyId }
          ]
        }
      });
      if (existingProfile) {
        targetUserDbId = existingProfile.userId;
      }
    } else if (targetUserId) {
      existingProfile = await prisma.facultyProfile.findUnique({ where: { userId: targetUserId } });
      if (existingProfile) {
        targetUserDbId = existingProfile.userId;
      } else {
        targetUserDbId = targetUserId;
      }
    } else {
      existingProfile = await prisma.facultyProfile.findUnique({ where: { userId: targetUserDbId } });
    }

    // 1. Destructure ALL fields from request body
    const {
      // Identity
      firstName, middleName, lastName, spouseName, motherName,
      gender, caste, maritalStatus, bloodGroup, dob,

      // Contact
      phone, // Frontend might still send 'phone', map to 'contactNo'
      contactNo, intercomNo, universityEmail, gmailAccount,
      presentAddress, permanentAddress, address,

      // IDs & Docs
      empId, misNo, aicteId, dteId, gpfNo,
      aadharNo, panNo, epicNo, passportNo, apaarId,

      // Professional
      department, designation, isHOD, areaOfSpecialization,
      highestQualification, highestQualYear, payScale,

      // Dates
      initialDateOfJoining, dateOfJoining, dateOfRetirement,
      promotionDate, dateDesignatedAsProfessor, dateOfLeaving,
      dateOfJoiningDepartment,

      // Association
      designationAtJoining, natureOfAssociation, contractType, currentlyAssociated
    } = req.body;

    // 2. Helper to safely parse dates
    const parseDate = (dateStr: any) => {
      if (!dateStr || dateStr === "" || dateStr === "null") return null;
      const d = new Date(dateStr);
      if (isNaN(d.getTime())) {
        return null;
      }
      return d;
    };

    // 3. Prepare Data Object
    const profileData: any = {
      // Identity
      firstName, middleName, lastName, spouseName, motherName,
      gender, caste, maritalStatus, bloodGroup,
      dob: parseDate(dob),

      // Contact
      contactNo: contactNo || phone,
      intercomNo, universityEmail, gmailAccount,
      presentAddress, permanentAddress, address,

      // IDs
      empId, misNo, aicteId, dteId, gpfNo,
      aadharNo, panNo, epicNo, passportNo, apaarId,

      // Professional
      department, designation,
      isHOD: isHOD === true || isHOD === "true",
      areaOfSpecialization,
      highestQualification, highestQualYear, payScale,

      // Dates
      initialDateOfJoining: parseDate(initialDateOfJoining),
      dateOfJoining: dateOfJoining ? parseDate(dateOfJoining) : undefined,
      dateOfRetirement: parseDate(dateOfRetirement),
      promotionDate: parseDate(promotionDate),

      // Association & NBA
      designationAtJoining,
      natureOfAssociation,
      contractType: natureOfAssociation === 'Regular' ? null : contractType,
      currentlyAssociated,
      dateDesignatedAsProfessor: parseDate(dateDesignatedAsProfessor),
      dateOfJoiningDepartment: parseDate(dateOfJoiningDepartment),
      dateOfLeaving: parseDate(dateOfLeaving)
    };

    // 4. FILE UPLOAD & RENAMING LOGIC
    const files = req.files as { [fieldname: string]: Express.Multer.File[] };

    const nameSource = {
      firstName: firstName || existingProfile?.firstName || 'User',
      middleName: middleName || existingProfile?.middleName || '',
      lastName: lastName || existingProfile?.lastName || ''
    };

    if (!existingProfile) {
      const missingFields = [];
      if (!firstName) missingFields.push('firstName');
      if (!lastName) missingFields.push('lastName');
      if (!department) missingFields.push('department');
      if (!designation) missingFields.push('designation');

      if (missingFields.length > 0) {
        return res.status(400).json({
          message: "Please save your Personal Information (Name, Department, Designation) BEFORE uploading files.",
          missingFields
        });
      }
    }

    if (files) {
      if (files.photoUrl?.[0]) {
        profileData.photoUrl = renameFileWithInitials(files.photoUrl[0], nameSource, "Photo");
      }
      if (files.aadharUrl?.[0]) {
        profileData.aadharUrl = renameFileWithInitials(files.aadharUrl[0], nameSource, "Aadhar");
      }
      if (files.panUrl?.[0]) {
        profileData.panUrl = renameFileWithInitials(files.panUrl[0], nameSource, "PAN");
      }
    }

    // 5. Upsert (Update if exists, Create if not)
    const profile = await prisma.facultyProfile.upsert({
      where: { userId: targetUserDbId },
      update: profileData,
      create: {
        userId: targetUserDbId,
        dateOfJoining: profileData.dateOfJoining || new Date(),
        ...profileData
      }
    });

    res.json(profile);
  } catch (error) {
    console.error("❌ Update Profile Error:", error);
    res.status(500).json({ message: "Error updating profile" });
  }
};

// ==========================================
// 3. SEARCH ALL PROFILES (Directory + Year Filter)
// ==========================================
export const getAllProfiles = async (req: AuthRequest, res: Response) => {
  try {
    const { query, academicYear } = req.query;

    const whereClause: any = {
      OR: [
        { firstName: { contains: String(query || ''), mode: 'insensitive' as const } },
        { lastName: { contains: String(query || ''), mode: 'insensitive' as const } },
        { department: { contains: String(query || ''), mode: 'insensitive' as const } }
      ]
    };

    if (
      academicYear &&
      typeof academicYear === 'string' &&
      !['ALL', 'ALL YEARS'].includes(academicYear.trim().toUpperCase())
    ) {
      const [startYearStr] = academicYear.split('-');
      const startYear = parseInt(startYearStr);

      if (!isNaN(startYear)) {
        const yearStart = new Date(`${startYear}-06-01`);
        const yearEnd = new Date(`${startYear + 1}-05-31`);

        whereClause.AND = [
          { dateOfJoining: { lte: yearEnd } },
          {
            OR: [
              { dateOfLeaving: null },
              { dateOfLeaving: { gte: yearStart } }
            ]
          }
        ];
      }
    }

    const profiles = await prisma.facultyProfile.findMany({
      where: whereClause,
      select: {
        id: true,
        userId: true,
        empId: true,
        firstName: true,
        middleName: true,
        lastName: true,
        designation: true,
        department: true,
        isHOD: true,
        photoUrl: true,
        contactNo: true,
        highestQualification: true,
        highestQualYear: true,
        areaOfSpecialization: true,
        natureOfAssociation: true,
        status: true,
        user: { select: { id: true, email: true, role: true } },
        dateOfJoining: true,
        dateOfJoiningDepartment: true,
        dateOfLeaving: true,
        qualifications: {
          select: {
            id: true,
            degree: true,
            specialization: true,
            university: true,
            yearOfPassing: true
          }
        },
        _count: {
          select: {
            publications: true,
            projects: true,
            patents: true,
            events: true,
            thesis: true,
            awards: true
          }
        }
      },
      orderBy: { firstName: 'asc' }
    });

    res.json(profiles);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Error fetching profiles" });
  }
};

// ==========================================
// 4. CREATE FACULTY / STAFF PROFILE (ADMIN ONLY)
// ==========================================
export const createStaffProfile = async (req: AuthRequest, res: Response) => {
  try {
    if (req.user?.role !== "ADMIN" && req.user?.role !== "SUPERADMIN") {
      return res.status(403).json({ message: "Access denied: Admins only" });
    }

    const body = req.body || {};
    const firstName = String(body.firstName || "").trim();
    const middleName = String(body.middleName || "").trim();
    const lastName = String(body.lastName || "").trim();
    const email = String(body.email || "").trim().toLowerCase();
    const contactNo = String(body.contactNo || "").trim();
    const empId = String(body.empId || "").trim();
    const staffCategory = String(body.staffCategory || "").trim();
    const designation = String(body.designation || "").trim();
    const department = String(body.department || "").trim();
    const gender = String(body.gender || "").trim();
    const academicYear = String(body.academicYear || "").trim();
    const dateOfJoiningRaw = String(body.dateOfJoining || "").trim();

    const errors: Record<string, string> = {};

    if (!firstName || /[0-9]/.test(firstName)) {
      errors.firstName = "Valid First Name is required (letters only).";
    }
    if (!lastName || /[0-9]/.test(lastName)) {
      errors.lastName = "Valid Last Name is required (letters only).";
    }
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      errors.email = "Valid Official Email address is required.";
    }
    const contactDigits = contactNo.replace(/\D/g, "");
    if (!contactNo || contactDigits.length < 10 || contactDigits.length > 15) {
      errors.contactNo = "Valid 10-digit Mobile / Contact Number is required.";
    }
    if (!empId || empId.length < 2) {
      errors.empId = "Employee / MIS ID is required.";
    }
    if (!["TEACHING", "NON_TEACHING", "Teaching Staff", "Non-Teaching Staff"].includes(staffCategory)) {
      errors.staffCategory = "Staff Category (Teaching Staff or Non-Teaching Staff) is required.";
    }
    if (!designation) {
      errors.designation = "Designation is required.";
    }
    if (!department || department === "All Departments") {
      errors.department = "Department is required.";
    }
    if (!gender) {
      errors.gender = "Gender is required.";
    }
    if (!academicYear) {
      errors.academicYear = "Active / Joining Academic Year is required.";
    }

    const parsedJoiningDate = dateOfJoiningRaw ? new Date(dateOfJoiningRaw) : null;
    if (!dateOfJoiningRaw || !parsedJoiningDate || isNaN(parsedJoiningDate.getTime())) {
      errors.dateOfJoining = "Valid Date of Joining is required.";
    }

    if (Object.keys(errors).length > 0) {
      const firstMsg = Object.values(errors)[0];
      return res.status(400).json({ message: firstMsg, errors });
    }

    const existingUser = await prisma.user.findFirst({
      where: { email: { equals: email, mode: "insensitive" } }
    });
    if (existingUser) {
      return res.status(400).json({
        message: "An account with this official email already exists.",
        errors: { email: "Official email is already registered." }
      });
    }

    const existingEmp = await prisma.facultyProfile.findFirst({
      where: { empId: { equals: empId, mode: "insensitive" } }
    });
    if (existingEmp) {
      return res.status(400).json({
        message: "An employee with this Employee / MIS ID already exists.",
        errors: { empId: "Employee / MIS ID is already in use." }
      });
    }

    const tempPassword = `Coep@${Math.random().toString(36).slice(-6)}`;
    const hashedPassword = await hashPassword(tempPassword);

    const created = await prisma.$transaction(async (tx) => {
      const user = await tx.user.create({
        data: {
          email,
          password: hashedPassword,
          role: "FACULTY"
        }
      });

      const profile = await tx.facultyProfile.create({
        data: {
          userId: user.id,
          empId,
          misNo: empId,
          firstName,
          middleName: middleName || null,
          lastName,
          gender,
          contactNo,
          universityEmail: email,
          department,
          designation,
          dateOfJoining: parsedJoiningDate as Date,
          dateOfJoiningDepartment: parsedJoiningDate as Date,
          status: "Active"
        },
        include: {
          user: { select: { id: true, email: true, role: true } }
        }
      });

      return profile;
    });

    return res.status(201).json({
      message: "Faculty / Staff profile created successfully.",
      profile: created,
      credentials: { email, password: tempPassword }
    });
  } catch (error: any) {
    console.error("Create staff profile error:", error);
    return res.status(500).json({ message: error?.message || "Server error creating staff profile" });
  }
};