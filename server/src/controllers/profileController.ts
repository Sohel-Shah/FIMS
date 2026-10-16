// server/src/controllers/profileController.ts
import { Response } from "express";
import { AuthRequest } from "../middlewares/authMiddleware";
import { renameFileWithInitials } from "../utils/fileHelper"; // Import the helper

import prisma from "../lib/prisma";

// ==========================================
// 1. GET MY PROFILE
// ==========================================
export const getMyProfile = async (req: AuthRequest, res: Response) => {
  try {
    const profile = await prisma.facultyProfile.findUnique({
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

    if (!profile) {
      return res.status(404).json({ message: "Profile not found" });
    }
    res.json(profile);
  } catch (error) {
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

    let profile = await prisma.facultyProfile.findFirst({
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

    if (academicYear && typeof academicYear === 'string') {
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