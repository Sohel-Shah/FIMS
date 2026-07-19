// server/src/controllers/profileController.ts
import { Response } from "express";
import { PrismaClient } from "@prisma/client";
import { AuthRequest } from "../middlewares/authMiddleware";
import { renameFileWithInitials } from "../utils/fileHelper"; // Import the helper

const prisma = new PrismaClient();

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
        events: true,
        thesis: true,
        memberships: true,
        awards: true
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
// 2. CREATE OR UPDATE PROFILE (Debug Version)
// ==========================================
export const updateProfile = async (req: AuthRequest, res: Response) => {
  try {
    // --- DEBUG LOG 1: Confirm Request Reached Server ---
    console.log("-------------------------------------------------");
    console.log("🔥 DEBUG: updateProfile Controller HIT");
    console.log("User ID:", req.user?.userId);

    const userId = req.user!.userId;

    // Fetch existing profile to handle logic (e.g. creating vs updating)
    const existingProfile = await prisma.facultyProfile.findUnique({ where: { userId } });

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
      department, designation, areaOfSpecialization,
      highestQualification, highestQualYear, payScale,

      // Dates
      initialDateOfJoining, dateOfJoining, dateOfRetirement,
      promotionDate, dateDesignatedAsProfessor, dateOfLeaving,

      // Association
      designationAtJoining, natureOfAssociation, contractType, currentlyAssociated
    } = req.body;

    // --- DEBUG LOG 2: Check Names for Renaming Logic ---
    console.log(`Incoming Names: First=${firstName}, Middle=${middleName}, Last=${lastName}`);

    // 2. Helper to safely parse dates
    const parseDate = (dateStr: any) => {
      if (!dateStr || dateStr === "" || dateStr === "null") return null;
      const d = new Date(dateStr);
      // Check if date is valid
      if (isNaN(d.getTime())) {
        console.warn(`⚠️ Invalid Date received: ${dateStr}`);
        return null;
      }
      return d;
    };

    // 3. Prepare Data Object
    // We explicitly map 'phone' (from legacy frontend code) to 'contactNo' (new DB schema)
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
      department, designation, areaOfSpecialization,
      highestQualification, highestQualYear, payScale,

      // Dates
      initialDateOfJoining: parseDate(initialDateOfJoining),
      dateOfJoining: dateOfJoining ? parseDate(dateOfJoining) : undefined, // Keep undefined if missing so DB doesn't complain on update
      dateOfRetirement: parseDate(dateOfRetirement),
      promotionDate: parseDate(promotionDate),

      // Association & NBA
      designationAtJoining,
      natureOfAssociation,
      contractType: natureOfAssociation === 'Regular' ? null : contractType,
      currentlyAssociated,
      dateDesignatedAsProfessor: parseDate(dateDesignatedAsProfessor),
      dateOfLeaving: parseDate(dateOfLeaving)
    };

    // ==========================================
    // 4. FILE UPLOAD & RENAMING LOGIC
    // ==========================================
    const files = req.files as { [fieldname: string]: Express.Multer.File[] };

    // --- DEBUG LOG 3: Check Files ---
    if (files) {
      console.log("📂 Files Object Keys:", Object.keys(files));
    } else {
      console.log("⚠️ No 'files' object found in request.");
    }

    // Construct a "Name Source" object to generate initials.
    // Priority: New Name in Request Body > Existing Name in DB > Placeholder
    const nameSource = {
      firstName: firstName || existingProfile?.firstName || 'User',
      middleName: middleName || existingProfile?.middleName || '',
      lastName: lastName || existingProfile?.lastName || ''
    };

    // CRITICAL FIX: If profile doesn't exist, we MUST have basic details to create it.
    // Otherwise, Prisma will throw 500 because required fields (firstName, lastName, department) are missing.
    if (!existingProfile) {
      const missingFields = [];
      if (!firstName) missingFields.push('firstName');
      if (!lastName) missingFields.push('lastName');
      if (!department) missingFields.push('department');
      if (!designation) missingFields.push('designation');

      if (missingFields.length > 0) {
        console.warn("⚠️ Attempted to create profile without required fields:", missingFields);
        return res.status(400).json({
          message: "Please save your Personal Information (Name, Department, Designation) BEFORE uploading files.",
          missingFields
        });
      }
    }

    if (files) {
      // Handle Photo
      if (files.photoUrl?.[0]) {
        console.log("📸 Processing Photo...");
        profileData.photoUrl = renameFileWithInitials(files.photoUrl[0], nameSource, "Photo");
      }

      // Handle Aadhar
      if (files.aadharUrl?.[0]) {
        console.log("📄 Processing Aadhar...");
        profileData.aadharUrl = renameFileWithInitials(files.aadharUrl[0], nameSource, "Aadhar");
      }

      // Handle PAN
      if (files.panUrl?.[0]) {
        console.log("💳 Processing PAN...");
        profileData.panUrl = renameFileWithInitials(files.panUrl[0], nameSource, "PAN");
      }
    }

    // 5. Upsert (Update if exists, Create if not)
    const profile = await prisma.facultyProfile.upsert({
      where: { userId },
      update: profileData,
      create: {
        userId,
        // Ensure required fields like dateOfJoining are present for creation
        dateOfJoining: profileData.dateOfJoining || new Date(),
        ...profileData
      }
    });

    console.log("✅ Profile Saved Successfully");
    console.log("-------------------------------------------------");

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

    // 1. Base Search (Name or Department) 
    const whereClause: any = {
      OR: [
        { firstName: { contains: String(query || ''), mode: 'insensitive' as const } },
        { lastName: { contains: String(query || ''), mode: 'insensitive' as const } },
        { department: { contains: String(query || ''), mode: 'insensitive' as const } }
      ]
    };

    // 2. Academic Year Filter Logic (The Time Machine)
    // Example: "2023-2024" means we look for faculty active between June 1, 2023 and May 31, 2024
    if (academicYear && typeof academicYear === 'string') {
      const [startYearStr] = academicYear.split('-');
      const startYear = parseInt(startYearStr);

      if (!isNaN(startYear)) {
        // Define Academic Year Boundaries
        const yearStart = new Date(`${startYear}-06-01`); // June 1st of start year
        const yearEnd = new Date(`${startYear + 1}-05-31`); // May 31st of next year

        // LOGIC:
        // 1. They must have joined ON or BEFORE the end of this academic year.
        // 2. AND they must have left AFTER the start of this academic year (or be currently active).
        whereClause.AND = [
          { dateOfJoining: { lte: yearEnd } },
          {
            OR: [
              { dateOfLeaving: null },              // Still working
              { dateOfLeaving: { gte: yearStart } } // Left after the year started
            ]
          }
        ];
      }
    }

    const profiles = await prisma.facultyProfile.findMany({
      where: whereClause,
      select: {
        id: true,
        firstName: true,
        lastName: true,
        designation: true,
        department: true,
        photoUrl: true,
        contactNo: true,
        user: { select: { email: true } },
        // Fetch dates to help frontend debugging or status display
        dateOfJoining: true,
        dateOfLeaving: true
      },
      orderBy: { firstName: 'asc' }
    });

    res.json(profiles);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Error fetching profiles" });
  }
};