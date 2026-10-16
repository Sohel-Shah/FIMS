// server/src/controllers/academicYearController.ts
import { Response } from "express";
import { AuthRequest } from "../middlewares/authMiddleware";
import prisma from "../lib/prisma";
import crypto from "crypto";

export interface AcademicYearRecord {
  id: string;
  year: string;
  startDate: Date | string | null;
  endDate: Date | string | null;
  isActive: boolean;
  isArchived: boolean;
  description: string | null;
  createdBy: string | null;
  createdAt: Date | string;
  updatedAt: Date | string;
}

// Compute standard current academic year (June to May convention)
const getComputedAcademicYear = (): string => {
  const now = new Date();
  const y = now.getFullYear();
  return now.getMonth() > 5 ? `${y}-${y + 1}` : `${y - 1}-${y}`;
};

// Seed standard academic years if table is empty
export const seedDefaultAcademicYearsIfEmpty = async () => {
  try {
    const existing = await (prisma as any).$queryRawUnsafe(`SELECT count(*)::int as cnt FROM "AcademicYear"`);
    const count = existing?.[0]?.cnt ?? 0;
    if (count > 0) return;

    const currentYear = getComputedAcademicYear();
    const currentStartYear = parseInt(currentYear.split("-")[0], 10) || new Date().getFullYear();

    // Seed from 6 years back to 2 years ahead
    const yearsToSeed: string[] = [];
    for (let offset = -2; offset <= 6; offset++) {
      const start = currentStartYear - offset;
      yearsToSeed.push(`${start}-${start + 1}`);
    }

    // Sort descending
    yearsToSeed.sort().reverse();

    for (const yr of yearsToSeed) {
      const id = crypto.randomUUID();
      const isActive = yr === currentYear;
      const startYear = parseInt(yr.split("-")[0], 10);
      const endYear = parseInt(yr.split("-")[1], 10) || startYear + 1;
      const startDate = new Date(`${startYear}-06-01T00:00:00Z`);
      const endDate = new Date(`${endYear}-05-31T23:59:59Z`);

      await (prisma as any).$executeRawUnsafe(
        `INSERT INTO "AcademicYear" ("id", "year", "startDate", "endDate", "isActive", "isArchived", "description", "createdBy", "createdAt", "updatedAt")
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, NOW(), NOW())
         ON CONFLICT ("year") DO NOTHING`,
        id,
        yr,
        startDate,
        endDate,
        isActive,
        false,
        isActive ? "Current Active Academic Year" : `Academic Cycle ${yr}`,
        "SYSTEM_SEED"
      );
    }
  } catch (err) {
    console.error("Error seeding default academic years:", err);
  }
};

/**
 * GET /api/academic-years
 * Returns all centrally managed academic years
 */
export const getAllAcademicYears = async (req: AuthRequest, res: Response) => {
  try {
    await seedDefaultAcademicYearsIfEmpty();

    const includeArchived = req.query.includeArchived === "true";
    let rows: AcademicYearRecord[];

    if (includeArchived) {
      rows = await (prisma as any).$queryRawUnsafe(
        `SELECT * FROM "AcademicYear" ORDER BY "year" DESC`
      );
    } else {
      rows = await (prisma as any).$queryRawUnsafe(
        `SELECT * FROM "AcademicYear" WHERE "isArchived" = false ORDER BY "year" DESC`
      );
    }

    const activeItem = rows.find(r => r.isActive);
    const activeYear = activeItem ? activeItem.year : (rows[0]?.year || getComputedAcademicYear());

    return res.status(200).json({
      success: true,
      count: rows.length,
      activeYear,
      data: rows
    });
  } catch (err: any) {
    console.error("Failed to fetch academic years:", err);
    return res.status(500).json({
      success: false,
      message: "Failed to retrieve academic years",
      error: err.message
    });
  }
};

/**
 * GET /api/academic-years/active
 * Returns the currently active institutional academic year
 */
export const getActiveAcademicYear = async (_req: AuthRequest, res: Response) => {
  try {
    await seedDefaultAcademicYearsIfEmpty();

    const rows: AcademicYearRecord[] = await (prisma as any).$queryRawUnsafe(
      `SELECT * FROM "AcademicYear" WHERE "isActive" = true LIMIT 1`
    );

    if (rows && rows.length > 0) {
      return res.status(200).json({
        success: true,
        data: rows[0]
      });
    }

    // Fallback: active not explicitly set, compute fallback
    const computedYear = getComputedAcademicYear();
    return res.status(200).json({
      success: true,
      data: {
        id: "default",
        year: computedYear,
        isActive: true,
        isArchived: false,
        description: "Default computed active year"
      }
    });
  } catch (err: any) {
    console.error("Failed to fetch active academic year:", err);
    return res.status(500).json({
      success: false,
      message: "Failed to retrieve active academic year",
      error: err.message
    });
  }
};

/**
 * POST /api/academic-years
 * Creates a new academic year (Superadmin only)
 */
export const createAcademicYear = async (req: AuthRequest, res: Response) => {
  try {
    const { year, startDate, endDate, description, isActive } = req.body;

    if (!year || typeof year !== "string" || !year.trim()) {
      return res.status(400).json({
        success: false,
        message: "Academic year identifier is required (e.g. '2026-2027')."
      });
    }

    const cleanYear = year.trim();

    // Check duplicate
    const existing: any[] = await (prisma as any).$queryRawUnsafe(
      `SELECT "id" FROM "AcademicYear" WHERE "year" = $1 LIMIT 1`,
      cleanYear
    );

    if (existing && existing.length > 0) {
      return res.status(409).json({
        success: false,
        message: `Academic year '${cleanYear}' already exists.`
      });
    }

    const id = crypto.randomUUID();
    const shouldBeActive = Boolean(isActive);

    // If marked active, unset existing active years
    if (shouldBeActive) {
      await (prisma as any).$executeRawUnsafe(
        `UPDATE "AcademicYear" SET "isActive" = false WHERE "isActive" = true`
      );
    }

    const sDate = startDate ? new Date(startDate) : null;
    const eDate = endDate ? new Date(endDate) : null;
    const desc = description ? String(description).trim() : null;
    const creator = req.user?.userId || req.user?.role || "SUPERADMIN";

    await (prisma as any).$executeRawUnsafe(
      `INSERT INTO "AcademicYear" ("id", "year", "startDate", "endDate", "isActive", "isArchived", "description", "createdBy", "createdAt", "updatedAt")
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, NOW(), NOW())`,
      id,
      cleanYear,
      sDate,
      eDate,
      shouldBeActive,
      false,
      desc,
      creator
    );

    const inserted: AcademicYearRecord[] = await (prisma as any).$queryRawUnsafe(
      `SELECT * FROM "AcademicYear" WHERE "id" = $1`,
      id
    );

    return res.status(201).json({
      success: true,
      message: `Academic year '${cleanYear}' created successfully.`,
      data: inserted[0]
    });
  } catch (err: any) {
    console.error("Failed to create academic year:", err);
    return res.status(500).json({
      success: false,
      message: "Failed to create academic year",
      error: err.message
    });
  }
};

/**
 * PUT /api/academic-years/:id
 * Updates an academic year (Superadmin only)
 */
export const updateAcademicYear = async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    const { year, startDate, endDate, description, isArchived } = req.body;

    const existing: AcademicYearRecord[] = await (prisma as any).$queryRawUnsafe(
      `SELECT * FROM "AcademicYear" WHERE "id" = $1 LIMIT 1`,
      id
    );

    if (!existing || existing.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Academic year record not found."
      });
    }

    const currentRecord = existing[0];
    const newYear = year ? String(year).trim() : currentRecord.year;

    // Check conflict if year name was modified
    if (newYear !== currentRecord.year) {
      const conflict: any[] = await (prisma as any).$queryRawUnsafe(
        `SELECT "id" FROM "AcademicYear" WHERE "year" = $1 AND "id" != $2 LIMIT 1`,
        newYear,
        id
      );
      if (conflict && conflict.length > 0) {
        return res.status(409).json({
          success: false,
          message: `Academic year '${newYear}' already exists.`
        });
      }
    }

    const sDate = startDate !== undefined ? (startDate ? new Date(startDate) : null) : currentRecord.startDate;
    const eDate = endDate !== undefined ? (endDate ? new Date(endDate) : null) : currentRecord.endDate;
    const desc = description !== undefined ? (description ? String(description).trim() : null) : currentRecord.description;
    const archived = isArchived !== undefined ? Boolean(isArchived) : currentRecord.isArchived;

    // Prevent archiving the currently active year
    if (archived && currentRecord.isActive) {
      return res.status(400).json({
        success: false,
        message: "Cannot archive the currently active academic year. Please activate another year first."
      });
    }

    await (prisma as any).$executeRawUnsafe(
      `UPDATE "AcademicYear"
       SET "year" = $1, "startDate" = $2, "endDate" = $3, "description" = $4, "isArchived" = $5, "updatedAt" = NOW()
       WHERE "id" = $6`,
      newYear,
      sDate,
      eDate,
      desc,
      archived,
      id
    );

    const updated: AcademicYearRecord[] = await (prisma as any).$queryRawUnsafe(
      `SELECT * FROM "AcademicYear" WHERE "id" = $1`,
      id
    );

    return res.status(200).json({
      success: true,
      message: `Academic year updated successfully.`,
      data: updated[0]
    });
  } catch (err: any) {
    console.error("Failed to update academic year:", err);
    return res.status(500).json({
      success: false,
      message: "Failed to update academic year",
      error: err.message
    });
  }
};

/**
 * PUT /api/academic-years/:id/set-active
 * Sets this academic year as active institutional-wide (Superadmin only)
 */
export const setActiveAcademicYear = async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;

    const existing: AcademicYearRecord[] = await (prisma as any).$queryRawUnsafe(
      `SELECT * FROM "AcademicYear" WHERE "id" = $1 LIMIT 1`,
      id
    );

    if (!existing || existing.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Academic year not found."
      });
    }

    const targetYear = existing[0];

    // Cannot set an archived year as active
    if (targetYear.isArchived) {
      return res.status(400).json({
        success: false,
        message: `Cannot activate an archived academic year ('${targetYear.year}'). Please unarchive it first.`
      });
    }

    // Deactivate all, activate selected
    await (prisma as any).$executeRawUnsafe(
      `UPDATE "AcademicYear" SET "isActive" = false WHERE "isActive" = true`
    );

    await (prisma as any).$executeRawUnsafe(
      `UPDATE "AcademicYear" SET "isActive" = true, "updatedAt" = NOW() WHERE "id" = $1`,
      id
    );

    const updated: AcademicYearRecord[] = await (prisma as any).$queryRawUnsafe(
      `SELECT * FROM "AcademicYear" WHERE "id" = $1`,
      id
    );

    return res.status(200).json({
      success: true,
      message: `Academic year '${targetYear.year}' is now the institution-wide active academic year.`,
      data: updated[0]
    });
  } catch (err: any) {
    console.error("Failed to activate academic year:", err);
    return res.status(500).json({
      success: false,
      message: "Failed to activate academic year",
      error: err.message
    });
  }
};

/**
 * PUT /api/academic-years/:id/archive
 * Toggles the archived state (Superadmin only)
 */
export const toggleArchiveAcademicYear = async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;

    const existing: AcademicYearRecord[] = await (prisma as any).$queryRawUnsafe(
      `SELECT * FROM "AcademicYear" WHERE "id" = $1 LIMIT 1`,
      id
    );

    if (!existing || existing.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Academic year not found."
      });
    }

    const targetYear = existing[0];

    // Cannot archive if currently active
    if (!targetYear.isArchived && targetYear.isActive) {
      return res.status(400).json({
        success: false,
        message: "Cannot archive the active academic year. Activate another year first."
      });
    }

    const nextArchivedState = !targetYear.isArchived;

    await (prisma as any).$executeRawUnsafe(
      `UPDATE "AcademicYear" SET "isArchived" = $1, "updatedAt" = NOW() WHERE "id" = $2`,
      nextArchivedState,
      id
    );

    return res.status(200).json({
      success: true,
      message: nextArchivedState
        ? `Academic year '${targetYear.year}' has been archived.`
        : `Academic year '${targetYear.year}' has been restored.`,
      isArchived: nextArchivedState
    });
  } catch (err: any) {
    console.error("Failed to toggle archive status:", err);
    return res.status(500).json({
      success: false,
      message: "Failed to update archive status",
      error: err.message
    });
  }
};

/**
 * DELETE /api/academic-years/:id
 * Safely deletes an academic year record (Superadmin only).
 * Note: Historical records tagged with this year string in other tables remain intact!
 */
export const deleteAcademicYear = async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;

    const existing: AcademicYearRecord[] = await (prisma as any).$queryRawUnsafe(
      `SELECT * FROM "AcademicYear" WHERE "id" = $1 LIMIT 1`,
      id
    );

    if (!existing || existing.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Academic year not found."
      });
    }

    const targetYear = existing[0];

    if (targetYear.isActive) {
      return res.status(400).json({
        success: false,
        message: `Cannot delete '${targetYear.year}' because it is currently set as the active academic year. Please activate another year first.`
      });
    }

    // Determine CAY start year to enforce historical protection
    const activeRows: any[] = await (prisma as any).$queryRawUnsafe(
      `SELECT "year" FROM "AcademicYear" WHERE "isActive" = true LIMIT 1`
    );
    const activeYearStr = activeRows?.[0]?.year || getComputedAcademicYear();
    const activeStartYear = parseInt(activeYearStr.split("-")[0], 10) || new Date().getFullYear();
    const targetStartYear = parseInt(targetYear.year.split("-")[0], 10) || 0;

    // Permanently protect past cycles & CAY
    if (targetStartYear <= activeStartYear) {
      return res.status(403).json({
        success: false,
        message: `Academic year '${targetYear.year}' is a historical institutional cycle (or CAY). Past academic years are permanently protected and cannot be deleted.`
      });
    }

    // Check if future year has any linked records in system
    let linkedCount = 0;
    try {
      const pubCnt: any[] = await (prisma as any).$queryRawUnsafe(`SELECT count(*)::int as cnt FROM "Publication" WHERE "academicYear" = $1`, targetYear.year);
      linkedCount += pubCnt?.[0]?.cnt || 0;
    } catch {}
    try {
      const patCnt: any[] = await (prisma as any).$queryRawUnsafe(`SELECT count(*)::int as cnt FROM "Patent" WHERE "academicYear" = $1`, targetYear.year);
      linkedCount += patCnt?.[0]?.cnt || 0;
    } catch {}
    try {
      const projCnt: any[] = await (prisma as any).$queryRawUnsafe(`SELECT count(*)::int as cnt FROM "ResearchProject" WHERE "academicYear" = $1`, targetYear.year);
      linkedCount += projCnt?.[0]?.cnt || 0;
    } catch {}

    if (linkedCount > 0) {
      return res.status(409).json({
        success: false,
        message: `Academic cycle '${targetYear.year}' has ${linkedCount} linked records and cannot be deleted.`
      });
    }

    await (prisma as any).$executeRawUnsafe(
      `DELETE FROM "AcademicYear" WHERE "id" = $1`,
      id
    );

    return res.status(200).json({
      success: true,
      message: `Unused future academic cycle '${targetYear.year}' deleted successfully.`
    });
  } catch (err: any) {
    console.error("Failed to delete academic year:", err);
    return res.status(500).json({
      success: false,
      message: "Failed to delete academic year",
      error: err.message
    });
  }
};
