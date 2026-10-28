// server/src/controllers/admissionController.ts
// Admission Management: staff-operated applicant intake through confirmation
// into a real StudentProfile + User, and public candidate intake portal.
import { Response } from "express";
import { AuthRequest } from "../middlewares/authMiddleware";
import { genPassword, hashPassword } from "../utils/authUtils";
import { getMyFacultyProfile } from "../utils/courseAccess";
import { getCurrentAcademicYear } from "../utils/academicYear";

import prisma from "../lib/prisma";

const parseDate = (d: any) => (d && d !== "" ? new Date(d) : null);

// ==========================================
// 1. PUBLIC CANDIDATE INTAKE APIS
// ==========================================

/**
 * Public portal admission submission - no authentication required.
 * Stores all 24+ fields from COEP Tech Admission Form.
 */
export const publicApplyAdmission = async (req: any, res: Response) => {
  try {
    const {
      candidateAppId, firstName, middleName, lastName, nameDevnagari, motherName,
      gender, dob, birthPlaceCity, birthPlaceState, birthPlaceCountry, bloodGroup, photoUrl,
      contactNo, personalEmail, address,
      parentName, parentMobile, parentAltMobile, parentEmail,
      addressTaluka, addressDistrict, addressState, addressPin,
      localGuardianName, localGuardianAddress, localGuardianContact,
      annualIncome, nationality, region, maritalStatus,
      department, program, admissionYear, admissionType, quota, seatType,
      isBackwardClass, category, religion, caste,
      isLinguisticMinority, motherTongue, isReligiousMinority, religiousMinorityType,
      isDisability, disabilityDetails,
      abcId, antiRaggingRefNo, entranceExamType, entranceRollNo, entranceScore, entrancePercentile, entranceRank,
      previousInstitute, previousPercentage, academicRecords,
      documents, checklist, pendingDocuments, undertakingDate, undertakingAgreed
    } = req.body;

    if (!firstName || !lastName || !department || !admissionYear) {
      return res.status(400).json({ message: "Candidate Name, Department, and Academic Year are required." });
    }

    const yearStart = (admissionYear.match(/^(\d{4})/) || [])[1] || String(new Date().getFullYear());
    const countThisYear = await prisma.admissionApplication.count({ where: { admissionYear } });
    const applicationNo = `ADM-${yearStart}-${String(countThisYear + 1).padStart(4, "0")}`;

    const application = await prisma.admissionApplication.create({
      data: {
        applicationNo,
        candidateAppId: candidateAppId || null,
        firstName: firstName.trim().toUpperCase(),
        middleName: middleName ? middleName.trim().toUpperCase() : null,
        lastName: lastName.trim().toUpperCase(),
        nameDevnagari: nameDevnagari ? nameDevnagari.trim() : null,
        motherName: motherName ? motherName.trim() : null,
        gender: gender || null,
        dob: parseDate(dob),
        birthPlaceCity: birthPlaceCity || null,
        birthPlaceState: birthPlaceState || null,
        birthPlaceCountry: birthPlaceCountry || "India",
        bloodGroup: bloodGroup || null,
        photoUrl: photoUrl || null,
        contactNo: contactNo || null,
        personalEmail: personalEmail ? personalEmail.trim().toLowerCase() : null,
        address: address || null,
        parentName: parentName || null,
        parentMobile: parentMobile || null,
        parentAltMobile: parentAltMobile || null,
        parentEmail: parentEmail || null,
        addressTaluka: addressTaluka || null,
        addressDistrict: addressDistrict || null,
        addressState: addressState || null,
        addressPin: addressPin || null,
        localGuardianName: localGuardianName || null,
        localGuardianAddress: localGuardianAddress || null,
        localGuardianContact: localGuardianContact || null,
        annualIncome: annualIncome ? parseFloat(annualIncome) : null,
        income: annualIncome ? parseFloat(annualIncome) : null,
        nationality: nationality || "Indian",
        region: region || null,
        maritalStatus: maritalStatus || "Unmarried",
        department,
        program: program || null,
        admissionYear,
        admissionType: admissionType || "Regular",
        quota: quota || "CAP",
        seatType: seatType || quota || "GOPEN",
        isBackwardClass: Boolean(isBackwardClass),
        category: category || "Open",
        religion: religion || null,
        caste: caste || null,
        isLinguisticMinority: Boolean(isLinguisticMinority),
        motherTongue: motherTongue || null,
        isReligiousMinority: Boolean(isReligiousMinority),
        religiousMinorityType: religiousMinorityType || null,
        isDisability: Boolean(isDisability),
        disabilityDetails: disabilityDetails || null,
        abcId: abcId || null,
        antiRaggingRefNo: antiRaggingRefNo || null,
        entranceExamType: entranceExamType || null,
        entranceExamName: entranceExamType || null,
        entranceRollNo: entranceRollNo || null,
        entranceExamScore: entranceScore !== undefined && entranceScore !== "" ? parseFloat(entranceScore) : null,
        entrancePercentile: entrancePercentile ? parseFloat(entrancePercentile) : null,
        meritRank: entranceRank ? parseInt(entranceRank) : null,
        previousInstitute: previousInstitute || null,
        previousPercentage: previousPercentage ? parseFloat(previousPercentage) : null,
        academicRecords: academicRecords ? (typeof academicRecords === "string" ? JSON.parse(academicRecords) : academicRecords) : null,
        checklist: checklist ? (typeof checklist === "string" ? JSON.parse(checklist) : checklist) : null,
        pendingDocuments: pendingDocuments || null,
        undertakingDate: parseDate(undertakingDate) || (undertakingAgreed ? new Date() : null),
        undertakingAgreed: Boolean(undertakingAgreed),
        status: "Submitted",
        documents: Array.isArray(documents) && documents.length > 0 ? {
          create: documents.map((doc: any) => ({
            docType: doc.docType || "Other",
            url: doc.url
          }))
        } : undefined
      },
      include: {
        documents: true
      }
    });

    res.status(201).json({
      success: true,
      message: "Admission application submitted successfully",
      applicationNo: application.applicationNo,
      id: application.id,
      application
    });
  } catch (error) {
    console.error("Public Apply Admission Error:", error);
    res.status(500).json({ message: "Error submitting admission application" });
  }
};

/**
 * Public document upload endpoint for applicant intake portal.
 */
export const publicUploadDocument = async (req: any, res: Response) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: "No file uploaded" });
    }
    const fileUrl = `/uploads/${req.file.filename}`;
    res.status(201).json({
      success: true,
      fileUrl,
      filename: req.file.filename,
      originalName: req.file.originalname,
      size: req.file.size
    });
  } catch (error) {
    console.error("Upload Document Error:", error);
    res.status(500).json({ message: "Error uploading document" });
  }
};

/**
 * Public configuration endpoint for applicant intake dropdowns.
 */
export const getPublicAdmissionConfig = async (req: any, res: Response) => {
  try {
    const academicYear = getCurrentAcademicYear();

    const departments = [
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

    const programs = [
      { name: "B.Tech Computer Engineering", department: "Computer Engineering", level: "UG" },
      { name: "B.Tech Mechanical Engineering", department: "Mechanical Engineering", level: "UG" },
      { name: "B.Tech Civil Engineering", department: "Civil Engineering", level: "UG" },
      { name: "B.Tech Electrical Engineering", department: "Electrical Engineering", level: "UG" },
      { name: "B.Tech Electronics & Telecommunication", department: "Electronics and Telecommunication", level: "UG" },
      { name: "B.Tech Instrumentation & Control", department: "Instrumentation and Control", level: "UG" },
      { name: "B.Tech Metallurgy & Materials", department: "Metallurgy and Materials Science", level: "UG" },
      { name: "B.Tech Production Engineering", department: "Production Engineering and Industrial Management", level: "UG" },
      { name: "M.Tech Mechanical - Design Engineering", department: "Mechanical Engineering", level: "PG" },
      { name: "M.Tech Mechanical - Thermal Engineering", department: "Mechanical Engineering", level: "PG" },
      { name: "M.Tech Mechanical - Automotive Engineering", department: "Mechanical Engineering", level: "PG" },
      { name: "M.Tech Computer Engineering", department: "Computer Engineering", level: "PG" },
      { name: "M.Tech Artificial Intelligence & Robotics", department: "Computer Engineering", level: "PG" },
      { name: "M.Tech VLSI & Embedded Systems", department: "Electronics and Telecommunication", level: "PG" },
      { name: "Ph.D. Engineering Research", department: "Mechanical Engineering", level: "Ph.D" }
    ];

    res.json({
      academicYear,
      departments,
      programs,
      quotas: ["CAP", "Institute Level", "NRI", "Management", "TFWS", "PIO/FN", "PMSSS", "J&K Migrant"],
      seatTypes: [
        "GOPEN", "LOPEN", "GSC", "LSC", "GST", "LST", "GOBC", "LOBC", "GVJ", "LVJ",
        "GNT1", "LNT1", "GNT2", "LNT2", "GNT3", "LNT3", "TFWS", "EWS",
        "DEF-1", "DEF-2", "DEF-3", "PWD-OPEN", "PWD-OBC", "PWD-SC", "PWD-ST",
        "NRI", "PIO", "FN", "PMSSS", "ACAP"
      ],
      categories: ["Open", "SC", "ST", "VJ-DT", "NT-A", "NT-B", "NT-C", "NT-D", "OBC", "SBC", "SEBC", "EWS", "TFWS"]
    });
  } catch (error) {
    console.error("Config Error:", error);
    res.status(500).json({ message: "Error fetching config" });
  }
};

// ==========================================
// 2. ADMIN APPLICATIONS - CRUD
// ==========================================

export const getApplications = async (req: AuthRequest, res: Response) => {
  try {
    const { department, academicYear, status, quota, category, search } = req.query;
    const where: any = {};
    const dept = department && department !== "ALL" && department !== "All Departments" ? String(department) : undefined;
    if (dept) where.department = dept;
    if (academicYear && academicYear !== "ALL" && academicYear !== "All Years") where.admissionYear = String(academicYear);
    if (status && status !== "ALL" && status !== "All Statuses") where.status = String(status);
    if (quota && quota !== "ALL" && quota !== "All Quotas") where.quota = String(quota);
    if (category && category !== "ALL" && category !== "All Categories") where.category = String(category);

    if (search) {
      const q = String(search).trim();
      where.OR = [
        { applicationNo: { contains: q, mode: "insensitive" } },
        { firstName: { contains: q, mode: "insensitive" } },
        { lastName: { contains: q, mode: "insensitive" } },
        { contactNo: { contains: q, mode: "insensitive" } },
        { personalEmail: { contains: q, mode: "insensitive" } },
        { nameDevnagari: { contains: q, mode: "insensitive" } },
        { program: { contains: q, mode: "insensitive" } },
        { allocatedRollNo: { contains: q, mode: "insensitive" } }
      ];
    }

    const applications = await prisma.admissionApplication.findMany({
      where,
      include: {
        documents: true,
        verifiedBy: { select: { firstName: true, lastName: true } },
        confirmedStudent: { select: { id: true, prn: true } }
      },
      orderBy: { createdAt: "desc" }
    });
    res.json(applications);
  } catch (error) {
    console.error("Error fetching applications:", error);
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
      firstName, middleName, lastName, nameDevnagari, motherName, gender, dob, contactNo, personalEmail, address,
      guardianName, guardianContact, department, program, admissionYear, admissionType,
      quota, seatType, category, income, annualIncome, previousInstitute, previousPercentage, entranceExamName, entranceExamScore,
      candidateAppId, bloodGroup, photoUrl, nationality, region, maritalStatus,
      addressTaluka, addressDistrict, addressState, addressPin,
      abcId, antiRaggingRefNo, entranceExamType, entranceRollNo, entrancePercentile, entranceRank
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
        candidateAppId: candidateAppId || null,
        firstName: firstName.trim().toUpperCase(),
        middleName: middleName ? middleName.trim().toUpperCase() : null,
        lastName: lastName.trim().toUpperCase(),
        nameDevnagari: nameDevnagari || null,
        motherName: motherName || null,
        gender: gender || null,
        dob: parseDate(dob),
        bloodGroup: bloodGroup || null,
        photoUrl: photoUrl || null,
        contactNo: contactNo || null,
        personalEmail: personalEmail ? personalEmail.trim().toLowerCase() : null,
        address: address || null,
        guardianName: guardianName || null,
        guardianContact: guardianContact || null,
        department: dept,
        program: program || null,
        admissionYear,
        admissionType: admissionType || "Regular",
        quota,
        seatType: seatType || quota,
        category: category || null,
        income: income !== undefined && income !== "" ? parseFloat(income) : (annualIncome ? parseFloat(annualIncome) : null),
        annualIncome: annualIncome !== undefined && annualIncome !== "" ? parseFloat(annualIncome) : (income ? parseFloat(income) : null),
        nationality: nationality || "Indian",
        region: region || null,
        maritalStatus: maritalStatus || "Unmarried",
        addressTaluka: addressTaluka || null,
        addressDistrict: addressDistrict || null,
        addressState: addressState || null,
        addressPin: addressPin || null,
        abcId: abcId || null,
        antiRaggingRefNo: antiRaggingRefNo || null,
        entranceExamType: entranceExamType || null,
        entranceRollNo: entranceRollNo || null,
        entranceExamName: entranceExamName || entranceExamType || null,
        entranceExamScore: entranceExamScore !== undefined && entranceExamScore !== "" ? parseFloat(entranceExamScore) : null,
        entrancePercentile: entrancePercentile ? parseFloat(entrancePercentile) : null,
        meritRank: entranceRank ? parseInt(entranceRank) : null,
        previousInstitute: previousInstitute || null,
        previousPercentage: previousPercentage !== undefined && previousPercentage !== "" ? parseFloat(previousPercentage) : null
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
      firstName, middleName, lastName, nameDevnagari, motherName, gender, dob, contactNo, personalEmail, address,
      guardianName, guardianContact, department, program, admissionYear, admissionType,
      quota, seatType, category, income, annualIncome, previousInstitute, previousPercentage, entranceExamName, entranceExamScore,
      candidateAppId, bloodGroup, photoUrl, nationality, region, maritalStatus,
      addressTaluka, addressDistrict, addressState, addressPin,
      abcId, antiRaggingRefNo, entranceExamType, entranceRollNo, entrancePercentile, entranceRank,
      pendingDocuments, undertakingDate, undertakingAgreed
    } = req.body;
    const dept = department;

    const updated = await prisma.admissionApplication.update({
      where: { id: existing.id },
      data: {
        firstName: firstName ? firstName.trim().toUpperCase() : undefined,
        middleName: middleName !== undefined ? (middleName ? middleName.trim().toUpperCase() : null) : undefined,
        lastName: lastName ? lastName.trim().toUpperCase() : undefined,
        nameDevnagari: nameDevnagari !== undefined ? nameDevnagari : undefined,
        motherName: motherName !== undefined ? motherName : undefined,
        gender: gender ?? undefined,
        dob: dob !== undefined ? parseDate(dob) : undefined,
        bloodGroup: bloodGroup !== undefined ? bloodGroup : undefined,
        photoUrl: photoUrl !== undefined ? photoUrl : undefined,
        contactNo: contactNo ?? undefined,
        personalEmail: personalEmail !== undefined ? (personalEmail ? personalEmail.trim().toLowerCase() : null) : undefined,
        address: address ?? undefined,
        guardianName: guardianName ?? undefined,
        guardianContact: guardianContact ?? undefined,
        department: dept ?? undefined,
        program: program ?? undefined,
        admissionYear: admissionYear ?? undefined,
        admissionType: admissionType ?? undefined,
        quota: quota ?? undefined,
        seatType: seatType ?? undefined,
        category: category ?? undefined,
        income: income !== undefined && income !== "" ? parseFloat(income) : undefined,
        annualIncome: annualIncome !== undefined && annualIncome !== "" ? parseFloat(annualIncome) : undefined,
        previousInstitute: previousInstitute ?? undefined,
        previousPercentage: previousPercentage !== undefined && previousPercentage !== "" ? parseFloat(previousPercentage) : undefined,
        entranceExamName: entranceExamName ?? undefined,
        entranceExamScore: entranceExamScore !== undefined && entranceExamScore !== "" ? parseFloat(entranceExamScore) : undefined,
        candidateAppId: candidateAppId !== undefined ? candidateAppId : undefined,
        nationality: nationality !== undefined ? nationality : undefined,
        region: region !== undefined ? region : undefined,
        maritalStatus: maritalStatus !== undefined ? maritalStatus : undefined,
        addressTaluka: addressTaluka !== undefined ? addressTaluka : undefined,
        addressDistrict: addressDistrict !== undefined ? addressDistrict : undefined,
        addressState: addressState !== undefined ? addressState : undefined,
        addressPin: addressPin !== undefined ? addressPin : undefined,
        abcId: abcId !== undefined ? abcId : undefined,
        antiRaggingRefNo: antiRaggingRefNo !== undefined ? antiRaggingRefNo : undefined,
        entranceExamType: entranceExamType !== undefined ? entranceExamType : undefined,
        entranceRollNo: entranceRollNo !== undefined ? entranceRollNo : undefined,
        entrancePercentile: entrancePercentile !== undefined ? (entrancePercentile ? parseFloat(entrancePercentile) : null) : undefined,
        meritRank: entranceRank !== undefined ? (entranceRank ? parseInt(entranceRank) : null) : undefined,
        pendingDocuments: pendingDocuments !== undefined ? pendingDocuments : undefined,
        undertakingDate: undertakingDate !== undefined ? parseDate(undertakingDate) : undefined,
        undertakingAgreed: undertakingAgreed !== undefined ? Boolean(undertakingAgreed) : undefined
      }
    });
    res.json(updated);
  } catch (error) {
    console.error("Update Application Error:", error);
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
// 3. DOCUMENTS
// ==========================================

export const addApplicationDocument = async (req: AuthRequest, res: Response) => {
  try {
    const application = await prisma.admissionApplication.findUnique({ where: { id: req.params.id } });
    if (!application) return res.status(404).json({ message: "Application not found" });
    const { docType } = req.body;
    if (!docType || !req.file) return res.status(400).json({ message: "docType and file are required" });

    const doc = await prisma.applicationDocument.create({
      data: {
        applicationId: application.id,
        docType,
        url: `/uploads/${req.file.filename}`
      }
    });
    res.status(201).json(doc);
  } catch (error) {
    res.status(500).json({ message: "Error uploading document" });
  }
};

export const deleteApplicationDocument = async (req: AuthRequest, res: Response) => {
  try {
    const existing = await prisma.applicationDocument.findUnique({
      where: { id: req.params.docId }
    });
    if (!existing) return res.status(404).json({ message: "Document not found" });
    await prisma.applicationDocument.delete({ where: { id: existing.id } });
    res.json({ message: "Document deleted" });
  } catch (error) {
    res.status(500).json({ message: "Error deleting document" });
  }
};

// ==========================================
// 4. WORKFLOW: VERIFY -> REJECT -> MERIT -> SEAT -> FEE -> CONFIRM
// ==========================================

export const verifyApplication = async (req: AuthRequest, res: Response) => {
  try {
    const application = await prisma.admissionApplication.findUnique({ where: { id: req.params.id } });
    if (!application) return res.status(404).json({ message: "Application not found" });
    const { verificationRemarks } = req.body;

    const faculty = await getMyFacultyProfile(req);

    const updated = await prisma.admissionApplication.update({
      where: { id: application.id },
      data: {
        status: "Verified",
        verifiedById: faculty?.id || null,
        verifiedAt: new Date(),
        verificationRemarks: verificationRemarks || "All documents verified."
      }
    });
    res.json(updated);
  } catch (error) {
    res.status(500).json({ message: "Error verifying application" });
  }
};

export const rejectApplication = async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    const { rejectionReason, verificationRemarks } = req.body;
    const application = await prisma.admissionApplication.findUnique({ where: { id } });
    if (!application) return res.status(404).json({ message: "Application not found" });

    const faculty = await getMyFacultyProfile(req);

    const updated = await prisma.admissionApplication.update({
      where: { id },
      data: {
        status: "Rejected",
        rejectionReason: rejectionReason || verificationRemarks || "Application rejected by admission cell",
        verificationRemarks: verificationRemarks || rejectionReason || null,
        verifiedById: faculty?.id || null,
        verifiedAt: new Date()
      }
    });

    res.json({ message: "Application rejected", application: updated });
  } catch (error) {
    console.error("Reject Application Error:", error);
    res.status(500).json({ message: "Error rejecting application" });
  }
};

export const setMerit = async (req: AuthRequest, res: Response) => {
  try {
    const application = await prisma.admissionApplication.findUnique({ where: { id: req.params.id } });
    if (!application) return res.status(404).json({ message: "Application not found" });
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
    const { allocatedDivision, allocatedRollNo } = req.body;
    if (!allocatedRollNo) return res.status(400).json({ message: "allocatedRollNo is required" });
    const updated = await prisma.admissionApplication.update({
      where: { id: application.id },
      data: {
        status: "SeatAllocated",
        allocatedDivision: allocatedDivision || null,
        allocatedRollNo
      }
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

/**
 * Approve & Admit Workflow:
 * Creates real User and StudentProfile in Student Directory.
 * Supports direct admission from Submitted / Verified / SeatAllocated.
 */
export const confirmAdmission = async (req: AuthRequest, res: Response) => {
  try {
    const application = await prisma.admissionApplication.findUnique({ where: { id: req.params.id } });
    if (!application) return res.status(404).json({ message: "Application not found" });
    if (application.status === "Confirmed" && application.confirmedStudentId) {
      return res.status(400).json({ message: "Application is already confirmed" });
    }

    const {
      allocatedRollNo: reqRollNo,
      rollNo,
      allocatedDivision: reqDivision,
      admissionFeeAmount: reqFee,
      admissionFeePaid: reqFeePaid
    } = req.body;

    const finalRollNo = (reqRollNo || rollNo || application.allocatedRollNo || "").trim();
    if (!finalRollNo) {
      return res.status(400).json({ message: "Official Roll Number / PRN is required to admit student" });
    }

    const email = (application.personalEmail || `${finalRollNo.toLowerCase()}@fims.local`).trim().toLowerCase();
    const finalDivision = reqDivision !== undefined ? reqDivision : (application.allocatedDivision || "A");

    // Check PRN collision
    const existingPrn = await prisma.studentProfile.findUnique({ where: { prn: finalRollNo } });
    if (existingPrn && existingPrn.id !== application.confirmedStudentId) {
      return res.status(400).json({ message: `A student with Roll Number / PRN "${finalRollNo}" already exists.` });
    }

    const existingUser = await prisma.user.findUnique({ where: { email } });
    const plainPassword = genPassword();
    const hashed = await hashPassword(plainPassword);
    const currentYear = application.admissionType === "Lateral Entry" ? "Second Year" : "First Year";

    const result = await prisma.$transaction(async (tx) => {
      let userId: string;
      if (!existingUser) {
        const newUser = await tx.user.create({
          data: { email, password: hashed, role: "STUDENT" }
        });
        userId = newUser.id;
      } else {
        userId = existingUser.id;
      }

      let student = existingPrn;
      if (!student) {
        student = await tx.studentProfile.create({
          data: {
            userId,
            prn: finalRollNo,
            firstName: application.firstName,
            middleName: application.middleName,
            lastName: application.lastName,
            nameDevnagari: application.nameDevnagari,
            motherName: application.motherName,
            bloodGroup: application.bloodGroup,
            photoUrl: application.photoUrl,
            gender: application.gender,
            dob: application.dob,
            contactNo: application.contactNo,
            personalEmail: email,
            address: application.address,
            guardianName: application.guardianName || application.parentName,
            guardianContact: application.guardianContact || application.parentMobile,
            department: application.department,
            program: application.program,
            admissionYear: application.admissionYear,
            currentYear,
            division: finalDivision,
            admissionType: application.admissionType || "Regular",
            status: "Active",
            dateOfAdmission: new Date(),
            abcId: application.abcId,
            antiRaggingRefNo: application.antiRaggingRefNo,
            category: application.category,
            caste: application.caste,
            religion: application.religion,
            seatType: application.seatType,
            quota: application.quota,
            annualIncome: application.annualIncome || application.income,
            nationality: application.nationality || "Indian",
            region: application.region,
            maritalStatus: application.maritalStatus,
            addressTaluka: application.addressTaluka,
            addressDistrict: application.addressDistrict,
            addressState: application.addressState,
            addressPin: application.addressPin,
            entranceExamName: application.entranceExamName || application.entranceExamType,
            entranceExamScore: application.entranceExamScore || application.entrancePercentile,
            entranceRank: application.meritRank,
            academicRecords: application.academicRecords || undefined,
            pendingDocuments: application.pendingDocuments,
            undertakingDate: application.undertakingDate
          }
        });
      } else {
        student = await tx.studentProfile.update({
          where: { id: student.id },
          data: {
            firstName: application.firstName,
            middleName: application.middleName,
            lastName: application.lastName,
            nameDevnagari: application.nameDevnagari || undefined,
            motherName: application.motherName || undefined,
            bloodGroup: application.bloodGroup || undefined,
            photoUrl: application.photoUrl || undefined,
            department: application.department,
            program: application.program,
            admissionYear: application.admissionYear,
            division: finalDivision || student.division,
            category: application.category || student.category,
            seatType: application.seatType || student.seatType,
            status: "Active"
          }
        });
      }

      const feeAmount = reqFee !== undefined && reqFee !== "" ? parseFloat(reqFee) : (application.admissionFeeAmount || 0);
      const isFeePaid = reqFeePaid !== undefined ? Boolean(reqFeePaid) : application.admissionFeePaid;

      await tx.admissionApplication.update({
        where: { id: application.id },
        data: {
          status: "Confirmed",
          confirmedStudentId: student.id,
          confirmedAt: new Date(),
          allocatedRollNo: finalRollNo,
          allocatedDivision: finalDivision,
          admissionFeeAmount: feeAmount > 0 ? feeAmount : undefined,
          admissionFeePaid: isFeePaid,
          admissionFeePaidAt: isFeePaid ? new Date() : undefined
        }
      });

      if (feeAmount > 0 && isFeePaid) {
        const yearStart = (application.admissionYear.match(/^(\d{4})/) || [])[1] || String(new Date().getFullYear());
        const countThisYear = await tx.feePayment.count({ where: { academicYear: application.admissionYear } });
        await tx.feePayment.create({
          data: {
            studentId: student.id,
            academicYear: application.admissionYear,
            semester: 1,
            receiptNo: `RCPT-${yearStart}-${String(countThisYear + 1).padStart(4, "0")}`,
            amount: feeAmount,
            type: "Payment",
            paymentMode: "Online",
            remarks: "Admission Confirmation Fee"
          }
        });
      }

      return { student, email, plainPassword };
    });

    res.json({
      message: "Student application approved and admitted successfully!",
      student: result.student,
      credentials: { email: result.email, password: plainPassword, prn: finalRollNo }
    });
  } catch (error) {
    console.error("Confirm Admission Error:", error);
    res.status(500).json({ message: "Error approving and admitting student" });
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
// 5. SEAT MATRIX & REPORTS
// ==========================================

export const getSeatMatrix = async (req: AuthRequest, res: Response) => {
  try {
    const { academicYear } = req.query;
    const department = req.query.department ? String(req.query.department) : undefined;
    const where: any = {};
    if (department && department !== "ALL" && department !== "All Departments") where.department = department;
    if (academicYear && academicYear !== "ALL" && academicYear !== "All Years") where.academicYear = String(academicYear);
    const rows = await prisma.seatMatrix.findMany({ where, orderBy: [{ department: "asc" }, { category: "asc" }] });
    res.json(rows);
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
