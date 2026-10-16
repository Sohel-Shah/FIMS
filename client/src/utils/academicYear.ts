// client/src/utils/academicYear.ts
import { useState, useEffect, useCallback } from 'react';
import axios from 'axios';

export interface AcademicYearData {
  id: string;
  year: string;
  startDate?: string | null;
  endDate?: string | null;
  isActive: boolean;
  isArchived: boolean;
  description?: string | null;
  createdBy?: string | null;
  createdAt?: string | Date;
  updatedAt?: string | Date;
}

const STORAGE_KEY_YEARS = 'fims_central_academic_years';
const STORAGE_KEY_ACTIVE = 'fims_central_active_year';
const EVENT_YEAR_CHANGED = 'fims_academic_year_changed';

// Compute fallback current academic year (June to May)
export function getComputedDefaultAcademicYear(): string {
  const now = new Date();
  const y = now.getFullYear();
  return now.getMonth() > 5 ? `${y}-${y + 1}` : `${y - 1}-${y}`;
}

// In-memory cache
let inMemoryYears: string[] = [];
let inMemoryActiveYear: string | null = null;
let inMemoryFullRecords: AcademicYearData[] = [];

// Initialize cache from localStorage
try {
  const savedActive = localStorage.getItem(STORAGE_KEY_ACTIVE);
  if (savedActive) inMemoryActiveYear = savedActive;

  const savedYears = localStorage.getItem(STORAGE_KEY_YEARS);
  if (savedYears) {
    const parsed = JSON.parse(savedYears);
    if (Array.isArray(parsed) && parsed.length > 0) {
      inMemoryYears = parsed;
    }
  }
} catch {
  // Ignore storage read error
}

/**
 * Returns the currently active institutional academic year.
 * Checks central database cache first, falling back to date-based calculation.
 */
export function getCurrentAcademicYear(): string {
  if (inMemoryActiveYear) return inMemoryActiveYear;
  return getComputedDefaultAcademicYear();
}

export interface RelativeYearMeta {
  year: string;
  badge: string; // "CAY", "CAY-m1", "CAY-m2", "CAY-m3", "CAY-m4", "Upcoming"
  fullLabel: string; // "2026-2027 (CAY)", "2025-2026 (CAY-m1)", "2027-2028 (Upcoming)"
  isCAY: boolean;
  isUpcoming: boolean;
  isHistorical: boolean;
  offset: number; // 0 for CAY, -1 for CAY-m1, 1 for Upcoming
  badgeBg: string;
  badgeColor: string;
  badgeBorder: string;
}

/**
 * Extracts the starting 4-digit year from an academic year string (e.g. "2026-2027" -> 2026).
 */
export function parseAcademicStartYear(yearStr: string): number {
  if (!yearStr) return 0;
  const match = String(yearStr).match(/\b(19\d\d|20\d\d)\b/);
  return match ? parseInt(match[1], 10) : 0;
}

/**
 * Computes relative offsets and formatting metadata relative to the Current Active Year (CAY).
 * Standardized system-wide:
 * - CAY: e.g. 2026-2027 (CAY)
 * - 1 Year Prior: e.g. 2025-2026 (CAY-m1)
 * - 2 Years Prior: e.g. 2024-2025 (CAY-m2)
 * - 3 Years Prior: e.g. 2023-2024 (CAY-m3)
 * - 4 Years Prior & Older: e.g. 2022-2023 (CAY-m4)
 * - Future / Upcoming Years: e.g. 2027-2028 (Upcoming)
 */
export function getRelativeYearMeta(yearStr: string, activeYearStr?: string): RelativeYearMeta {
  const raw = String(yearStr || '').trim();
  // Strip any existing trailing relative labels like "(CAY)" or "(CAY-m1)"
  const cleanYear = raw.replace(/\s*\([^)]*\)$/, '').trim();
  const cay = (activeYearStr || inMemoryActiveYear || getCurrentAcademicYear()).replace(/\s*\([^)]*\)$/, '').trim();

  const cayStart = parseAcademicStartYear(cay);
  const targetStart = parseAcademicStartYear(cleanYear);

  const diff = targetStart && cayStart ? targetStart - cayStart : 0;

  if (diff === 0 || (cleanYear && cleanYear === cay)) {
    return {
      year: cleanYear,
      badge: 'CAY',
      fullLabel: `${cleanYear} (CAY)`,
      isCAY: true,
      isUpcoming: false,
      isHistorical: false,
      offset: 0,
      badgeBg: '#15803d',
      badgeColor: '#ffffff',
      badgeBorder: '#16a34a'
    };
  }

  if (diff > 0) {
    return {
      year: cleanYear,
      badge: 'Upcoming',
      fullLabel: `${cleanYear} (Upcoming)`,
      isCAY: false,
      isUpcoming: true,
      isHistorical: false,
      offset: diff,
      badgeBg: '#4338ca',
      badgeColor: '#ffffff',
      badgeBorder: '#6366f1'
    };
  }

  // diff < 0 (Past years): CAY-m1, CAY-m2, CAY-m3, CAY-m4, ...
  const m = Math.abs(diff);
  const badgeLabel = `CAY-m${m}`;

  let bg = '#f8fafc';
  let color = '#475569';
  let border = '#cbd5e1';

  if (m === 1) {
    bg = '#eff6ff';
    color = '#1d4ed8';
    border = '#93c5fd';
  } else if (m === 2) {
    bg = '#f0fdf4';
    color = '#047857';
    border = '#86efac';
  } else if (m === 3) {
    bg = '#fefce8';
    color = '#a16207';
    border = '#fde047';
  }

  return {
    year: cleanYear,
    badge: badgeLabel,
    fullLabel: `${cleanYear} (${badgeLabel})`,
    isCAY: false,
    isUpcoming: false,
    isHistorical: true,
    offset: diff,
    badgeBg: bg,
    badgeColor: color,
    badgeBorder: border
  };
}

/**
 * Formats an academic year string into its standardized relative dropdown/table label.
 * e.g. "2026-2027" -> "2026-2027 (CAY)"
 * e.g. "2025-2026" -> "2025-2026 (CAY-m1)"
 * e.g. "2027-2028" -> "2027-2028 (Upcoming)"
 */
export function formatAcademicYearRelative(yearStr: string, activeYearStr?: string): string {
  if (!yearStr || yearStr === 'All Years' || yearStr === 'ALL') return yearStr;
  return getRelativeYearMeta(yearStr, activeYearStr).fullLabel;
}

/**
 * Returns a list of all active academic years for dropdowns.
 * Uses centrally managed academic years from DB if available,
 * merged with descending standard years.
 */
export function getAcademicYears(yearsBack: number = 15): string[] {
  if (inMemoryYears.length > 0) {
    return inMemoryYears;
  }

  // Fallback generation
  const years: string[] = [];
  const current = new Date().getFullYear();
  for (let i = -2; i < yearsBack; i++) {
    years.push(`${current - i}-${current - i + 1}`);
  }
  return years;
}

/**
 * Global API call to synchronize centrally stored academic years from the server.
 */
export async function fetchCentralAcademicYears(token?: string): Promise<{
  activeYear: string;
  years: string[];
  records: AcademicYearData[];
}> {
  try {
    const headers = token ? { Authorization: `Bearer ${token}` } : {};
    const res = await axios.get('/api/academic-years', { headers });

    if (res.data?.success && Array.isArray(res.data?.data)) {
      const records: AcademicYearData[] = res.data.data;
      const unarchived = records.filter(r => !r.isArchived);
      const yearStrings = unarchived.map(r => r.year);
      const activeObj = records.find(r => r.isActive);
      const activeYear = activeObj ? activeObj.year : (res.data.activeYear || yearStrings[0] || getComputedDefaultAcademicYear());

      inMemoryYears = yearStrings;
      inMemoryActiveYear = activeYear;
      inMemoryFullRecords = records;

      try {
        localStorage.setItem(STORAGE_KEY_YEARS, JSON.stringify(yearStrings));
        localStorage.setItem(STORAGE_KEY_ACTIVE, activeYear);
      } catch {
        // Ignore storage error
      }

      // Notify any mounted components
      if (typeof window !== 'undefined') {
        window.dispatchEvent(new Event(EVENT_YEAR_CHANGED));
      }

      return { activeYear, years: yearStrings, records };
    }
  } catch (err) {
    console.warn('Central academic years sync notice:', err);
  }

  const fallback = getAcademicYears();
  const fallbackActive = getCurrentAcademicYear();
  return { activeYear: fallbackActive, years: fallback, records: inMemoryFullRecords };
}

/**
 * Custom React Hook for components to dynamically read and react to central academic years.
 */
export function useAcademicYears() {
  const [academicYears, setAcademicYears] = useState<string[]>(() => getAcademicYears());
  const [activeYear, setActiveYear] = useState<string>(() => getCurrentAcademicYear());
  const [records, setRecords] = useState<AcademicYearData[]>(() => inMemoryFullRecords);
  const [loading, setLoading] = useState(false);

  const refresh = useCallback(async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem('token') || '';
      const data = await fetchCentralAcademicYears(token);
      setAcademicYears(data.years);
      setActiveYear(data.activeYear);
      setRecords(data.records);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refresh();

    const handleUpdate = () => {
      setAcademicYears(getAcademicYears());
      setActiveYear(getCurrentAcademicYear());
      setRecords(inMemoryFullRecords);
    };

    window.addEventListener(EVENT_YEAR_CHANGED, handleUpdate);
    return () => window.removeEventListener(EVENT_YEAR_CHANGED, handleUpdate);
  }, [refresh]);

  return { academicYears, activeYear, records, loading, refresh };
}
