// server/src/controllers/mouController.ts
import { Response } from "express";
import { AuthRequest } from "../middlewares/authMiddleware";
import { resolveFacultyProfile, isAuthorizedForFaculty } from "../utils/facultyHelper";
import { renameFileWithInitials } from "../utils/fileHelper";
import prisma from "../lib/prisma";

const parseDate = (d: any) => (d && d !== "null" && d !== "" && d !== "undefined") ? new Date(d) : null;
const parseFloatOrNull = (v: any) => {
  if (v === undefined || v === null || v === "" || v === "null") return null;
  const num = parseFloat(v);
  return isNaN(num) ? null : num;
};
const parseIntOrZero = (v: any) => {
  if (v === undefined || v === null || v === "" || v === "null") return 0;
  const num = parseInt(v);
  return isNaN(num) || num < 0 ? 0 : num;
};

// ==========================================
// 1. GET ALL MoUs (For Self or Target Faculty)
// ==========================================
export const getMous = async (req: AuthRequest, res: Response) => {
  try {
    const profile = await resolveFacultyProfile(req);
    if (!profile) return res.status(404).json({ message: "Profile not found" });

    const mous = await prisma.mou.findMany({
      where: { facultyId: profile.id },
      orderBy: { createdAt: "desc" }
    });
    res.json(mous);
  } catch (error) {
    console.error("Error fetching MoUs:", error);
    res.status(500).json({ message: "Error fetching MoUs" });
  }
};

// ==========================================
// 2. ADD MoU
// ==========================================
export const addMou = async (req: AuthRequest, res: Response) => {
  try {
    const profile = await resolveFacultyProfile(req);
    if (!profile) return res.status(400).json({ message: "Profile not found" });

    const {
      academicYear,
      facultyCoordinator,
      coFacultyCoordinator,
      organizationType,
      collaboratingOrg,
      signingDate,
      validityDuration,
      expiryDate,
      description,
      scope,
      financialCommitment,
      actualFundsReceived,
      contactPerson,
      contactPersonDesignation,
      contactEmail,
      contactPhone,
      status,
      studentsBenefited,
      facultyBenefited,
      reportUrlsText
    } = req.body;

    if (!collaboratingOrg || collaboratingOrg.trim() === "") {
      return res.status(400).json({ message: "Name of Collaborating Organization is required" });
    }

    const files = req.files as { [fieldname: string]: Express.Multer.File[] } | undefined;

    let signedMouUrl: string | null = null;
    if (files?.signedMou?.[0]) {
      signedMouUrl = renameFileWithInitials(files.signedMou[0], profile, "Signed_MoU");
    } else if (req.body.signedMouUrl) {
      signedMouUrl = req.body.signedMouUrl;
    }

    const activityReportUrls: string[] = [];
    if (files?.activityReports && files.activityReports.length > 0) {
      files.activityReports.forEach((f) => {
        activityReportUrls.push(renameFileWithInitials(f, profile, "MoU_Report"));
      });
    }
    if (reportUrlsText) {
      const textUrls = String(reportUrlsText)
        .split(/[\n,]+/)
        .map(u => u.trim())
        .filter(u => u.length > 0);
      activityReportUrls.push(...textUrls);
    }
    if (req.body.existingActivityReportUrls) {
      const existing = Array.isArray(req.body.existingActivityReportUrls)
        ? req.body.existingActivityReportUrls
        : [req.body.existingActivityReportUrls];
      activityReportUrls.push(...existing);
    }

    const newMou = await prisma.mou.create({
      data: {
        facultyId: profile.id,
        academicYear: academicYear || null,
        facultyCoordinator: facultyCoordinator || null,
        coFacultyCoordinator: coFacultyCoordinator || null,
        organizationType: organizationType || null,
        collaboratingOrg: collaboratingOrg.trim(),
        signingDate: parseDate(signingDate),
        validityDuration: validityDuration || null,
        expiryDate: parseDate(expiryDate),
        description: description || null,
        scope: scope || null,
        financialCommitment: parseFloatOrNull(financialCommitment),
        actualFundsReceived: parseFloatOrNull(actualFundsReceived),
        contactPerson: contactPerson || null,
        contactPersonDesignation: contactPersonDesignation || null,
        contactEmail: contactEmail || null,
        contactPhone: contactPhone || null,
        status: status || "Active",
        studentsBenefited: parseIntOrZero(studentsBenefited),
        facultyBenefited: parseIntOrZero(facultyBenefited),
        signedMouUrl,
        activityReportUrls
      }
    });

    res.json(newMou);
  } catch (error) {
    console.error("Error adding MoU:", error);
    res.status(500).json({ message: "Error adding MoU" });
  }
};

// ==========================================
// 3. UPDATE MoU
// ==========================================
export const updateMou = async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    const item = await prisma.mou.findUnique({ where: { id } });
    if (!item) return res.status(404).json({ message: "Record not found" });

    const profile = await resolveFacultyProfile(req);
    if (!profile) return res.status(400).json({ message: "Profile not found" });

    if (!isAuthorizedForFaculty(req, item.facultyId)) {
      if (item.facultyId !== profile.id) {
        return res.status(403).json({ message: "Unauthorized" });
      }
    }

    const {
      academicYear,
      facultyCoordinator,
      coFacultyCoordinator,
      organizationType,
      collaboratingOrg,
      signingDate,
      validityDuration,
      expiryDate,
      description,
      scope,
      financialCommitment,
      actualFundsReceived,
      contactPerson,
      contactPersonDesignation,
      contactEmail,
      contactPhone,
      status,
      studentsBenefited,
      facultyBenefited,
      reportUrlsText
    } = req.body;

    if (!collaboratingOrg || collaboratingOrg.trim() === "") {
      return res.status(400).json({ message: "Name of Collaborating Organization is required" });
    }

    const files = req.files as { [fieldname: string]: Express.Multer.File[] } | undefined;

    // 1. Signed MoU Copy logic (New file upload -> Replace, Remove flag / empty url -> Clear, else retain)
    let signedMouUrl = item.signedMouUrl;
    if (files?.signedMou?.[0]) {
      signedMouUrl = renameFileWithInitials(files.signedMou[0], profile, "Signed_MoU");
    } else if (
      req.body.removeSignedMou === "true" ||
      req.body.signedMouUrl === "" ||
      req.body.signedMouUrl === "null" ||
      req.body.signedMouUrl === null
    ) {
      signedMouUrl = null;
    } else if (req.body.signedMouUrl !== undefined) {
      signedMouUrl = req.body.signedMouUrl || null;
    }

    // 2. Activity Report / Evidence logic (Retain filtered list, Clear, or add newly uploaded / URL items)
    let activityReportUrls: string[] = [];
    if (req.body.retainedActivityReports !== undefined) {
      try {
        const parsed = typeof req.body.retainedActivityReports === "string"
          ? JSON.parse(req.body.retainedActivityReports)
          : req.body.retainedActivityReports;
        activityReportUrls = Array.isArray(parsed) ? parsed.filter(Boolean) : (parsed ? [parsed] : []);
      } catch {
        activityReportUrls = req.body.retainedActivityReports ? [req.body.retainedActivityReports] : [];
      }
    } else if (req.body.clearActivityReports === "true") {
      activityReportUrls = [];
    } else {
      activityReportUrls = [...item.activityReportUrls];
    }

    if (files?.activityReports && files.activityReports.length > 0) {
      files.activityReports.forEach((f) => {
        activityReportUrls.push(renameFileWithInitials(f, profile, "MoU_Report"));
      });
    }

    if (reportUrlsText) {
      const textUrls = String(reportUrlsText)
        .split(/[\n,]+/)
        .map(u => u.trim())
        .filter(u => u.length > 0);
      activityReportUrls.push(...textUrls);
    }

    const updated = await prisma.mou.update({
      where: { id },
      data: {
        academicYear: academicYear || null,
        facultyCoordinator: facultyCoordinator || null,
        coFacultyCoordinator: coFacultyCoordinator || null,
        organizationType: organizationType || null,
        collaboratingOrg: collaboratingOrg.trim(),
        signingDate: parseDate(signingDate),
        validityDuration: validityDuration || null,
        expiryDate: parseDate(expiryDate),
        description: description || null,
        scope: scope || null,
        financialCommitment: parseFloatOrNull(financialCommitment),
        actualFundsReceived: parseFloatOrNull(actualFundsReceived),
        contactPerson: contactPerson || null,
        contactPersonDesignation: contactPersonDesignation || null,
        contactEmail: contactEmail || null,
        contactPhone: contactPhone || null,
        status: status || "Active",
        studentsBenefited: parseIntOrZero(studentsBenefited),
        facultyBenefited: parseIntOrZero(facultyBenefited),
        signedMouUrl,
        activityReportUrls
      }
    });

    res.json(updated);
  } catch (error) {
    console.error("Error updating MoU:", error);
    res.status(500).json({ message: "Error updating MoU" });
  }
};

// ==========================================
// 4. DELETE MoU
// ==========================================
export const deleteMou = async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    const item = await prisma.mou.findUnique({ where: { id } });
    if (!item) return res.status(404).json({ message: "Record not found" });

    if (!isAuthorizedForFaculty(req, item.facultyId)) {
      const profile = await prisma.facultyProfile.findUnique({ where: { userId: req.user!.userId } });
      if (!profile || item.facultyId !== profile.id) {
        return res.status(403).json({ message: "Unauthorized" });
      }
    }

    await prisma.mou.delete({ where: { id } });
    res.json({ message: "Deleted" });
  } catch (error) {
    console.error("Error deleting MoU:", error);
    res.status(500).json({ message: "Error deleting MoU" });
  }
};
