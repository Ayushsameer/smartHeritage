// frontend/src/lib/siteOperatingService.js
// HERITAGESMART — CENTRAL SITE OPERATING STATE MACHINE & VISITOR CLEARANCE ENGINE
// Provides authoritative operating schedules, time calculations in Asia/Kolkata,
// 6-state site lifecycle tracking, ledger-based occupancy reconciliation, and staff clearance controls.

import { DESTINATION_PROFILES } from "./destinationProfiles.js";
import { createEntryLog, countEntryLogs } from "./crowdService.js";

// ==========================================
// 1. DESTINATION-SPECIFIC OPERATING SCHEDULES
// ==========================================

export const SLUG_TO_ID = {
  "taj-mahal": 68,
  "red-fort": 69,
  "qutub-minar": 70,
  "amer-fort": 71,
  "golden-temple": 72,
  "jallianwala-bagh": 73,
  "hampi": 74,
  "konark-sun-temple": 75,
  "agra-fort": 76,
  "itimad-ud-daulah": 77,
  "akbars-tomb": 78,
  "fatehpur-sikri": 79,
  "hawa-mahal": 80,
  "ajanta-caves": 81,
  "ellora-caves": 82,
  "sanchi-stupa": 83,
};

export const ID_TO_SLUG = Object.fromEntries(Object.entries(SLUG_TO_ID).map(([k, v]) => [v, k]));

export const DESTINATION_SCHEDULES = {
  "taj-mahal": {
    slug: "taj-mahal",
    name: "Taj Mahal",
    city: "Agra",
    openingTime: "06:00 AM",
    closingTime: "06:30 PM",
    admissionCutoffMinutes: 30, // Admissions stop 30m prior to closing (06:00 PM)
    clearanceWindowMinutes: 60, // Clearance active until 07:30 PM
    weeklyClosureDay: 5,        // Friday (ASI Weekly Closure for Prayers)
    closureReason: "Closed every Friday for prayers and monument maintenance by the Archaeological Survey of India (ASI).",
  },
  "red-fort": {
    slug: "red-fort",
    name: "Red Fort (Lal Qila)",
    city: "Delhi",
    openingTime: "07:00 AM",
    closingTime: "05:30 PM",
    admissionCutoffMinutes: 30, // Admissions stop at 05:00 PM
    clearanceWindowMinutes: 60, // Clearance active until 06:30 PM
    weeklyClosureDay: 1,        // Monday (ASI Maintenance)
    closureReason: "Closed every Monday for Archaeological Survey of India (ASI) maintenance and garden upkeep.",
  },
  "qutub-minar": {
    slug: "qutub-minar",
    name: "Qutub Minar",
    city: "New Delhi",
    openingTime: "07:00 AM",
    closingTime: "06:00 PM",
    admissionCutoffMinutes: 30,
    clearanceWindowMinutes: 60,
    weeklyClosureDay: null,
    closureReason: null,
  },
  "amer-fort": {
    slug: "amer-fort",
    name: "Amer Fort (Amber Palace)",
    city: "Jaipur",
    openingTime: "08:00 AM",
    closingTime: "06:00 PM",
    admissionCutoffMinutes: 30,
    clearanceWindowMinutes: 60,
    weeklyClosureDay: null,
    closureReason: null,
  },
  "golden-temple": {
    slug: "golden-temple",
    name: "Golden Temple (Harmandir Sahib)",
    city: "Amritsar",
    openingTime: "03:00 AM",
    closingTime: "11:59 PM",
    admissionCutoffMinutes: 0,
    clearanceWindowMinutes: 0,
    weeklyClosureDay: null,
    closureReason: null,
  },
  "jallianwala-bagh": {
    slug: "jallianwala-bagh",
    name: "Jallianwala Bagh Memorial",
    city: "Amritsar",
    openingTime: "06:30 AM",
    closingTime: "07:30 PM",
    admissionCutoffMinutes: 30,
    clearanceWindowMinutes: 60,
    weeklyClosureDay: null,
    closureReason: null,
  },
  "hampi": {
    slug: "hampi",
    name: "Group of Monuments at Hampi",
    city: "Vijayanagara",
    openingTime: "06:00 AM",
    closingTime: "06:00 PM",
    admissionCutoffMinutes: 30,
    clearanceWindowMinutes: 60,
    weeklyClosureDay: null,
    closureReason: null,
  },
  "konark-sun-temple": {
    slug: "konark-sun-temple",
    name: "Konark Sun Temple",
    city: "Konark",
    openingTime: "06:00 AM",
    closingTime: "08:00 PM",
    admissionCutoffMinutes: 30,
    clearanceWindowMinutes: 60,
    weeklyClosureDay: null,
    closureReason: null,
  },
  "agra-fort": {
    slug: "agra-fort",
    name: "Agra Fort (Red Fort of Agra)",
    city: "Agra",
    openingTime: "06:00 AM",
    closingTime: "06:00 PM",
    admissionCutoffMinutes: 30,
    clearanceWindowMinutes: 60,
    weeklyClosureDay: null,
    closureReason: null,
  },
  "itimad-ud-daulah": {
    slug: "itimad-ud-daulah",
    name: "Tomb of I'timad-ud-Daulah (Baby Taj)",
    city: "Agra",
    openingTime: "06:00 AM",
    closingTime: "06:00 PM",
    admissionCutoffMinutes: 30,
    clearanceWindowMinutes: 60,
    weeklyClosureDay: null,
    closureReason: null,
  },
  "akbars-tomb": {
    slug: "akbars-tomb",
    name: "Akbar's Tomb, Sikandra",
    city: "Agra",
    openingTime: "06:00 AM",
    closingTime: "06:00 PM",
    admissionCutoffMinutes: 30,
    clearanceWindowMinutes: 60,
    weeklyClosureDay: null,
    closureReason: null,
  },
  "fatehpur-sikri": {
    slug: "fatehpur-sikri",
    name: "Fatehpur Sikri",
    city: "Agra",
    openingTime: "06:00 AM",
    closingTime: "06:00 PM",
    admissionCutoffMinutes: 30,
    clearanceWindowMinutes: 60,
    weeklyClosureDay: null,
    closureReason: null,
  },
  "hawa-mahal": {
    slug: "hawa-mahal",
    name: "Hawa Mahal (Palace of Winds)",
    city: "Jaipur",
    openingTime: "09:00 AM",
    closingTime: "05:00 PM",
    admissionCutoffMinutes: 30,
    clearanceWindowMinutes: 60,
    weeklyClosureDay: null,
    closureReason: null,
  },
  "ajanta-caves": {
    slug: "ajanta-caves",
    name: "Ajanta Caves",
    city: "Chhatrapati Sambhaji Nagar",
    openingTime: "09:00 AM",
    closingTime: "05:30 PM",
    admissionCutoffMinutes: 30,
    clearanceWindowMinutes: 60,
    weeklyClosureDay: 1,        // Monday
    closureReason: "Closed every Monday for Archaeological Survey of India (ASI) ancient fresco conservation and chemical cleaning.",
  },
  "ellora-caves": {
    slug: "ellora-caves",
    name: "Ellora Caves (Verul Leni)",
    city: "Chhatrapati Sambhaji Nagar",
    openingTime: "06:00 AM",
    closingTime: "06:00 PM",
    admissionCutoffMinutes: 30,
    clearanceWindowMinutes: 60,
    weeklyClosureDay: 2,        // Tuesday
    closureReason: "Closed every Tuesday for Archaeological Survey of India (ASI) structural maintenance and rock-cut conservation.",
  },
  "sanchi-stupa": {
    slug: "sanchi-stupa",
    name: "Great Stupa at Sanchi",
    city: "Sanchi",
    openingTime: "06:30 AM",
    closingTime: "06:30 PM",
    admissionCutoffMinutes: 30,
    clearanceWindowMinutes: 60,
    weeklyClosureDay: null,
    closureReason: null,
  },
};

// ==========================================
// 2. TEMPORARY CLOSURE & STAFF CLEARANCE REGISTRY
// ==========================================

// In-memory runtime state for fast resolution + database synchronization
const runtimeTemporaryClosures = new Map(); // siteId -> { isClosed: true, reason: string, timestamp: Date, author: string }
const runtimeStaffClearances = new Map();   // `${siteId}_${dateStr}` -> { clearedAt: Date, clearedBy: string, remaining: 0, notes: string }

export function getTemporaryClosure(siteIdOrSlug) {
  if (siteIdOrSlug === undefined || siteIdOrSlug === null) return null;
  if (typeof siteIdOrSlug === "number" || (!isNaN(siteIdOrSlug) && Number(siteIdOrSlug) > 0)) {
    const id = Number(siteIdOrSlug);
    const slug = ID_TO_SLUG[id];
    return runtimeTemporaryClosures.get(id) || (slug ? runtimeTemporaryClosures.get(slug) : null) || null;
  }
  const slug = String(siteIdOrSlug).toLowerCase();
  const id = SLUG_TO_ID[slug];
  return runtimeTemporaryClosures.get(slug) || (id ? runtimeTemporaryClosures.get(id) : null) || null;
}

export function setTemporaryClosure({ siteId, slug, isClosed, reason = "", author = "Admin" }) {
  let numericId = Number(siteId) || null;
  let siteSlug = slug || null;

  if (numericId && !siteSlug) {
    siteSlug = ID_TO_SLUG[numericId] || null;
  }
  if (siteSlug && !numericId) {
    numericId = SLUG_TO_ID[siteSlug] || null;
  }

  if (isClosed) {
    const record = {
      isClosed: true,
      reason: reason || "Administrative maintenance closure.",
      timestamp: new Date(),
      author,
    };
    if (numericId) runtimeTemporaryClosures.set(numericId, record);
    if (siteSlug) runtimeTemporaryClosures.set(siteSlug, record);
  } else {
    if (numericId) runtimeTemporaryClosures.delete(numericId);
    if (siteSlug) runtimeTemporaryClosures.delete(siteSlug);
  }
}

export function getStaffClearance(siteIdOrSlug, dateStr) {
  if (!siteIdOrSlug && siteIdOrSlug !== 0) return null;
  let id = Number(siteIdOrSlug);
  let slug = "";
  if (!id && typeof siteIdOrSlug === "string") {
    slug = siteIdOrSlug.toLowerCase();
    id = SLUG_TO_ID[slug] || 0;
  } else if (id && ID_TO_SLUG[id]) {
    slug = ID_TO_SLUG[id];
  }
  return (id ? runtimeStaffClearances.get(`${id}_${dateStr}`) : null) ||
         (slug ? runtimeStaffClearances.get(`${slug}_${dateStr}`) : null) ||
         null;
}

export async function confirmStaffClearance({ siteId, userId, userName, userRole, notes = "", testClock = null }) {
  if (userRole !== "ADMIN" && userRole !== "VOLUNTEER") {
    throw new Error("Unauthorized. Only gate staff or administrators can confirm site clearance.");
  }

  const numericSiteId = Number(siteId) || (typeof siteId === "string" ? (SLUG_TO_ID[siteId.toLowerCase()] || 0) : 0);
  const siteSlug = (typeof siteId === "string" && isNaN(siteId)) ? siteId.toLowerCase() : (ID_TO_SLUG[numericSiteId] || "");
  const now = testClock ? new Date(testClock) : new Date();
  const dateStr = getKolkataDateString(now);

  const clearanceRecord = {
    siteId: numericSiteId,
    slug: siteSlug,
    date: dateStr,
    clearedAt: now,
    clearedBy: userName || `User #${userId}`,
    clearedById: userId,
    remaining: 0,
    notes: notes || "Final visitor clearance confirmed by authorized gate marshal.",
  };

  if (numericSiteId) runtimeStaffClearances.set(`${numericSiteId}_${dateStr}`, clearanceRecord);
  if (siteSlug) runtimeStaffClearances.set(`${siteSlug}_${dateStr}`, clearanceRecord);

  // Log in EntryLog for permanent database auditability
  try {
    await createEntryLog({
      siteId: numericSiteId,
      type: "EXIT",
      source: "STAFF_CLEARANCE",
      gate: "Authorized Post-Closing Clearance",
      timestamp: now,
    });
  } catch (err) {
    console.warn("Notice: Failed to record clearance event in EntryLog:", err.message);
  }

  return clearanceRecord;
}

// ==========================================
// 3. TIMEZONE & TIME CONVERSION UTILITIES
// ==========================================

export function parseTimeToMinutes(timeStr) {
  if (!timeStr || typeof timeStr !== "string") return 0;
  const match = timeStr.trim().match(/^(\d{1,2}):(\d{2})\s*(AM|PM)$/i);
  if (!match) return 0;

  let hours = parseInt(match[1], 10);
  const minutes = parseInt(match[2], 10);
  const period = match[3].toUpperCase();

  if (period === "PM" && hours < 12) hours += 12;
  if (period === "AM" && hours === 12) hours = 0;

  return hours * 60 + minutes;
}

export function minutesToTimeString(totalMinutes) {
  const norm = ((totalMinutes % 1440) + 1440) % 1440;
  let hours = Math.floor(norm / 60);
  const minutes = norm % 60;
  const period = hours >= 12 ? "PM" : "AM";

  const displayHours = hours % 12 === 0 ? 12 : hours % 12;
  const displayMinutes = String(minutes).padStart(2, "0");

  return `${String(displayHours).padStart(2, "0")}:${displayMinutes} ${period}`;
}

export function getKolkataTime(inputDate = new Date()) {
  const d = new Date(inputDate);
  // Use Intl.DateTimeFormat to reliably extract parts in Asia/Kolkata
  const formatter = new Intl.DateTimeFormat("en-US", {
    timeZone: "Asia/Kolkata",
    year: "numeric",
    month: "numeric",
    day: "numeric",
    weekday: "short",
    hour: "numeric",
    minute: "numeric",
    second: "numeric",
    hour12: false,
  });

  const parts = formatter.formatToParts(d);
  const partMap = {};
  for (const p of parts) {
    partMap[p.type] = p.value;
  }

  const hour = parseInt(partMap.hour, 10) === 24 ? 0 : parseInt(partMap.hour, 10);
  const minute = parseInt(partMap.minute, 10);
  const second = parseInt(partMap.second, 10);
  const day = parseInt(partMap.day, 10);
  const month = parseInt(partMap.month, 10);
  const year = parseInt(partMap.year, 10);

  // Day of week index (0=Sun, 1=Mon, ..., 6=Sat)
  const weekdayNames = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
  const dayOfWeek = weekdayNames.indexOf(partMap.weekday);

  const totalMinutes = hour * 60 + minute;
  const dateString = `${year}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`;

  return {
    year,
    month,
    day,
    hour,
    minute,
    second,
    dayOfWeek,
    totalMinutes,
    dateString,
    rawDate: d,
  };
}

export function getKolkataDateString(date = new Date()) {
  return getKolkataTime(date).dateString;
}

// ==========================================
// 4. OPERATING STATE MACHINE EVALUATION
// ==========================================

/**
 * Evaluates the authoritative operating state for a destination at a given moment.
 *
 * Supported States:
 * - TEMPORARILY_CLOSED: Emergency / maintenance closure active.
 * - OPEN: Normal visiting hours; admissions allowed.
 * - CLOSING_SOON: Within 30 minutes of closing; new admissions cutoff approaching.
 * - CLOSED_CLEARANCE: Official closing time passed; admissions stopped; visitor clearance in progress.
 * - CLOSED_EMPTY: Closed; remaining visitors verified as 0.
 * - CLOSED_UNVERIFIED: Closed; clearance window expired, but unconfirmed visitor balance remains (> 0).
 *
 * @param {object|string|number} siteOrSlug - Destination database record, slug, or ID
 * @param {object} options - Optional execution controls (testClock, verifiedOccupancy, etc.)
 */
export function evaluateOperatingState(siteOrSlug, options = {}) {
  // Determine site schedule
  let slug = "";
  let openingTime = "06:00 AM";
  let closingTime = "06:00 PM";
  let admissionCutoffMinutes = 30;
  let clearanceWindowMinutes = 60;
  let weeklyClosureDay = null;
  let closureReason = null;
  let siteId = 0;
  let siteName = "";

  if (typeof siteOrSlug === "string") {
    slug = siteOrSlug.toLowerCase();
    siteId = SLUG_TO_ID[slug] || (!isNaN(slug) ? Number(slug) : 0);
  } else if (typeof siteOrSlug === "number") {
    siteId = siteOrSlug;
    slug = ID_TO_SLUG[siteId] || "";
  } else if (typeof siteOrSlug === "object" && siteOrSlug !== null) {
    slug = siteOrSlug.slug || "";
    siteId = siteOrSlug.id || SLUG_TO_ID[slug] || 0;
    siteName = siteOrSlug.name || "";
    openingTime = siteOrSlug.openingTime || openingTime;
    closingTime = siteOrSlug.closingTime || closingTime;
  }

  const predefinedSchedule = DESTINATION_SCHEDULES[slug] || {};
  openingTime = predefinedSchedule.openingTime || openingTime;
  closingTime = predefinedSchedule.closingTime || closingTime;
  admissionCutoffMinutes = predefinedSchedule.admissionCutoffMinutes ?? admissionCutoffMinutes;
  clearanceWindowMinutes = predefinedSchedule.clearanceWindowMinutes ?? clearanceWindowMinutes;
  weeklyClosureDay = predefinedSchedule.weeklyClosureDay ?? null;
  closureReason = predefinedSchedule.closureReason ?? null;
  siteName = siteName || predefinedSchedule.name || slug;

  // Resolve current time in Asia/Kolkata
  const effectiveTime = options.testClock ? new Date(options.testClock) : new Date();
  const kolkata = getKolkataTime(effectiveTime);
  const nowMinutes = kolkata.totalMinutes;
  const dateStr = kolkata.dateString;

  // 1. Check for Active Temporary Closure
  const tempClosure = getTemporaryClosure(siteId) || (slug ? getTemporaryClosure(slug) : null);
  if (tempClosure && tempClosure.isClosed) {
    return {
      state: "TEMPORARILY_CLOSED",
      label: "Temporarily Closed",
      isAdmissionsOpen: false,
      isExitsMonitored: true,
      message: `TEMPORARILY CLOSED — ${tempClosure.reason || "Administrative maintenance closure"}`,
      openingTime,
      closingTime,
      admissionCutoffTime: minutesToTimeString(parseTimeToMinutes(closingTime) - admissionCutoffMinutes),
      closureReason: tempClosure.reason,
      badgeColor: "#ef4444",
      allowNewAdmissions: false,
      date: dateStr,
    };
  }

  // 2. Check for Weekly Scheduled Closure (e.g. Taj Mahal on Friday, Red Fort on Monday)
  const isWeeklyClosed = weeklyClosureDay !== null && kolkata.dayOfWeek === weeklyClosureDay;
  if (isWeeklyClosed) {
    const verifiedOccupancy = options.verifiedOccupancy ?? 0;
    const hasClearance = Boolean(getStaffClearance(siteId, dateStr) || (slug ? getStaffClearance(slug, dateStr) : null));

    if (verifiedOccupancy === 0 || hasClearance) {
      return {
        state: "CLOSED_EMPTY",
        label: "Closed Today",
        isAdmissionsOpen: false,
        isExitsMonitored: true,
        message: `CLOSED — 0 verified visitors (${closureReason || "Scheduled weekly closure"})`,
        openingTime,
        closingTime,
        admissionCutoffTime: closingTime,
        closureReason,
        badgeColor: "#64748b",
        allowNewAdmissions: false,
        date: dateStr,
      };
    } else {
      return {
        state: "CLOSED_CLEARANCE",
        label: "Closed — Clearance",
        isAdmissionsOpen: false,
        isExitsMonitored: true,
        message: `CLOSED — ${verifiedOccupancy} visitors awaiting clearance (${closureReason || "Scheduled weekly closure"})`,
        openingTime,
        closingTime,
        admissionCutoffTime: closingTime,
        closureReason,
        badgeColor: "#eab308",
        allowNewAdmissions: false,
        date: dateStr,
      };
    }
  }

  // 3. Normal Daily Operating Schedule Timeline
  const openMinutes = parseTimeToMinutes(openingTime);
  const closeMinutes = parseTimeToMinutes(closingTime);
  const cutoffMinutes = closeMinutes - admissionCutoffMinutes;
  const closingSoonStartMinutes = closeMinutes - 30; // 30 minutes prior to closing
  const clearanceEndMinutes = closeMinutes + clearanceWindowMinutes;

  const admissionCutoffTimeString = minutesToTimeString(cutoffMinutes);

  // A. Before Opening
  if (nowMinutes < openMinutes) {
    return {
      state: "CLOSED_EMPTY",
      label: "Closed (Opens Soon)",
      isAdmissionsOpen: false,
      isExitsMonitored: true,
      message: `CLOSED — 0 verified visitors (Opens today at ${openingTime})`,
      openingTime,
      closingTime,
      admissionCutoffTime: admissionCutoffTimeString,
      badgeColor: "#64748b",
      allowNewAdmissions: false,
      date: dateStr,
    };
  }

  // B. Normal OPEN Hours (openMinutes <= nowMinutes < closingSoonStartMinutes)
  if (nowMinutes >= openMinutes && nowMinutes < closingSoonStartMinutes) {
    return {
      state: "OPEN",
      label: "Open Now",
      isAdmissionsOpen: true,
      isExitsMonitored: true,
      message: `OPEN — Normal admissions active (Open until ${closingTime})`,
      openingTime,
      closingTime,
      admissionCutoffTime: admissionCutoffTimeString,
      badgeColor: "#22c55e",
      allowNewAdmissions: true,
      date: dateStr,
    };
  }

  // C. CLOSING_SOON (closingSoonStartMinutes <= nowMinutes < closeMinutes)
  if (nowMinutes >= closingSoonStartMinutes && nowMinutes < closeMinutes) {
    const isPastCutoff = nowMinutes >= cutoffMinutes;
    return {
      state: "CLOSING_SOON",
      label: isPastCutoff ? "Admissions Closed (Closing Soon)" : "Closing Soon",
      isAdmissionsOpen: !isPastCutoff,
      isExitsMonitored: true,
      message: isPastCutoff
        ? `CLOSING SOON — New admissions stopped at cutoff (${admissionCutoffTimeString}). Closes at ${closingTime}`
        : `CLOSING SOON — Monument closes at ${closingTime}. Admissions cutoff at ${admissionCutoffTimeString}`,
      openingTime,
      closingTime,
      admissionCutoffTime: admissionCutoffTimeString,
      isPastAdmissionCutoff: isPastCutoff,
      badgeColor: "#f97316",
      allowNewAdmissions: !isPastCutoff,
      date: dateStr,
    };
  }

  // D. POST-CLOSING (nowMinutes >= closeMinutes)
  // Check verified occupancy and staff clearance
  const verifiedOccupancy = options.verifiedOccupancy ?? 0;
  const staffClearance = getStaffClearance(siteId, dateStr) || (slug ? getStaffClearance(slug, dateStr) : null);
  const isVerifiedClear = staffClearance !== null || verifiedOccupancy === 0;

  // Case 1: Cleared to zero
  if (isVerifiedClear) {
    return {
      state: "CLOSED_EMPTY",
      label: "Closed (Clearance Complete)",
      isAdmissionsOpen: false,
      isExitsMonitored: true,
      message: "CLOSED — 0 verified visitors",
      openingTime,
      closingTime,
      admissionCutoffTime: admissionCutoffTimeString,
      badgeColor: "#64748b",
      allowNewAdmissions: false,
      clearanceDetails: staffClearance,
      date: dateStr,
    };
  }

  // Case 2: During Clearance Window (closeMinutes <= nowMinutes < clearanceEndMinutes)
  if (nowMinutes < clearanceEndMinutes) {
    return {
      state: "CLOSED_CLEARANCE",
      label: "Closed (Clearance Active)",
      isAdmissionsOpen: false,
      isExitsMonitored: true,
      message: `CLOSED — ${verifiedOccupancy} visitors awaiting clearance`,
      openingTime,
      closingTime,
      admissionCutoffTime: admissionCutoffTimeString,
      badgeColor: "#eab308",
      allowNewAdmissions: false,
      date: dateStr,
      clearanceRemainingMinutes: Math.max(0, clearanceEndMinutes - nowMinutes),
    };
  }

  // Case 3: Clearance window expired, but visitors > 0 and no staff clearance confirmation
  return {
    state: "CLOSED_UNVERIFIED",
    label: "Closed (Clearance Unconfirmed)",
    isAdmissionsOpen: false,
    isExitsMonitored: true,
    message: `CLOSED — Last verified occupancy: ${verifiedOccupancy}. Clearance unconfirmed.`,
    openingTime,
    closingTime,
    admissionCutoffTime: admissionCutoffTimeString,
    badgeColor: "#dc2626",
    allowNewAdmissions: false,
    date: dateStr,
    requiresStaffReconciliation: true,
  };
}

// ==========================================
// 5. OCCUPANCY LEDGER RECONCILIATION
// ==========================================

/**
 * Calculates current occupancy using the authoritative ledger formula:
 * Current Occupancy = Verified Entries - Verified Exits
 *
 * Evaluates entry and exit records for the active calendar day in Asia/Kolkata.
 * Integrates staff clearance confirmations to ensure zero balance when reconciled.
 */
export async function calculateOccupancyLedger(siteId, options = {}) {
  const numericId = Number(siteId);
  const effectiveTime = options.testClock ? new Date(options.testClock) : new Date();
  const kolkata = getKolkataTime(effectiveTime);
  const dateStr = kolkata.dateString;

  // Start of day in Asia/Kolkata (midnight)
  const [y, m, d] = dateStr.split("-").map(Number);
  // Construct UTC timestamp representing 00:00:00 Asia/Kolkata (IST is UTC + 5:30)
  const startOfDayUtc = new Date(Date.UTC(y, m - 1, d, 0, 0, 0) - 5.5 * 3600 * 1000);

  // 1. Fetch Verified Entries & Exits for today
  const verifiedEntries = await countEntryLogs({
    siteId: numericId,
    type: "ENTRY",
    source: { $ne: "SIMULATED" },
    timestamp: { $gte: startOfDayUtc, $lte: effectiveTime },
  });

  const verifiedExits = await countEntryLogs({
    siteId: numericId,
    type: "EXIT",
    source: { $ne: "SIMULATED" },
    timestamp: { $gte: startOfDayUtc, $lte: effectiveTime },
  });

  // 2. Simulated Entries & Exits for today
  const simulatedEntries = await countEntryLogs({
    siteId: numericId,
    type: "ENTRY",
    source: "SIMULATED",
    timestamp: { $gte: startOfDayUtc, $lte: effectiveTime },
  });

  const simulatedExits = await countEntryLogs({
    siteId: numericId,
    type: "EXIT",
    source: "SIMULATED",
    timestamp: { $gte: startOfDayUtc, $lte: effectiveTime },
  });

  // 3. Check for Staff Clearance confirmation today
  const staffClearance = getStaffClearance(numericId, dateStr);

  let rawVerifiedInside = Math.max(0, verifiedEntries - verifiedExits);
  let verifiedInside = rawVerifiedInside;

  if (staffClearance !== null) {
    verifiedInside = 0; // Staff explicitly confirmed zero balance
  }

  return {
    siteId: numericId,
    date: dateStr,
    verifiedEntries,
    verifiedExits,
    simulatedEntries,
    simulatedExits,
    rawVerifiedInside,
    verifiedInside,
    staffClearance,
    hasClearanceConfirmed: staffClearance !== null,
  };
}
