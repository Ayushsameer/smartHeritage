// lib/leastCrowdedFilter.js
// HERITAGESMART — UNIFIED LEAST CROWDED DESTINATION ELIGIBILITY & RANKING ENGINE
// Single source of truth for both homepage and sidebar destination filtering and ranking.
//
// Core Architectural Principles:
// 1. SEPARATE OPERATIONAL STATUS FROM CROWD LEVEL:
//    - Operational Status: Open, Closed, Temporarily Closed, Opening Soon.
//    - Crowd Status: Low, Moderate, High, Very High, Unavailable.
//    - An open destination can have HIGH or VERY HIGH crowd and MUST still be displayed.
//    - High crowd never causes an otherwise open destination to disappear.
// 2. EXCLUSION RULES:
//    - Exclude if destination is closed or past admission cutoff.
//    - Exclude if destination is temporarily closed or marked unavailable by admin.
//    - Exclude if crowd occupancy is exactly 0% or negative (never treat 0% as open).
//    - Exclude if crowd data is missing, null, or stale without fallback.
// 3. RANKING & EMPTY STATE INTEGRITY:
//    - Rank eligible open destinations in ascending order of occupancy percentage.
//    - If all open destinations have High/Very High crowd, display the lowest among them.
//    - Distinguish between "all destinations closed" vs "open destinations exist but crowd is unavailable".

/**
 * Extracts and sanitizes the numeric occupancy percentage from a destination object.
 * Returns null if data is missing, non-numeric, or invalid.
 * Never defaults missing data to 0.
 *
 * @param {object} site - Destination or crowd state object
 * @returns {number|null} Sanitized occupancy number or null
 */
export function extractOccupancyPercent(site) {
  if (!site || typeof site !== "object") return null;

  const raw = site.occupancyPercent ?? site.occupancyPercentage;
  if (raw === null || raw === undefined || raw === "") return null;

  const num = Number(raw);
  if (isNaN(num)) return null;

  return num;
}

/**
 * Validates whether a destination is currently operationally OPEN.
 * Evaluates schedule, operational state machine, and administrative closure flags.
 * Completely independent of crowd levels or footfall percentages.
 *
 * @param {object} site - Destination or crowd state object
 * @returns {boolean} True if operationally open, false otherwise
 */
export function isDestinationOperationallyOpen(site) {
  if (!site || typeof site !== "object") return false;

  // 1. Operating State Machine Validation
  const opState = typeof site.operatingState === "string" ? site.operatingState.toUpperCase() : null;

  if (opState) {
    // Exclude administrative temporary closures
    if (opState === "TEMPORARILY_CLOSED") return false;

    // Exclude all closed states (CLOSED_EMPTY, CLOSED_CLEARANCE, CLOSED_UNVERIFIED, CLOSED)
    if (opState.startsWith("CLOSED_") || opState === "CLOSED") return false;

    // Destination is operational if OPEN or CLOSING_SOON
    if (opState === "OPEN" || opState === "CLOSING_SOON") return true;
  }

  // 2. Admissions & Closure Safeguards
  if (site.isClosed === true) return false;

  // If crowdCategory specifically marked as CLOSED
  const categoryKey = (site.crowdCategory?.key || site.crowdLevel?.key || "").toUpperCase();
  if (categoryKey === "CLOSED") return false;

  // If admissions are flagged closed and state is not explicitly open
  if (site.allowNewAdmissions === false && site.isAdmissionsOpen === false && opState !== "OPEN") {
    return false;
  }

  return true;
}

export const isDestinationOpen = isDestinationOperationallyOpen;

/**
 * Validates whether a destination has valid, verified crowd occupancy data.
 *
 * Rules:
 * - Crowd occupancy must be strictly greater than 0% and <= 100%.
 * - Missing or null crowd data is never interpreted as 0%.
 * - Stale crowd data without a valid fallback is excluded.
 *
 * @param {object} site - Destination or crowd state object
 * @returns {boolean} True if crowd data is available and valid
 */
export function hasValidCrowdData(site) {
  const occupancy = extractOccupancyPercent(site);

  // Must have valid crowd information: cannot be null, undefined, or NaN
  if (occupancy === null || isNaN(occupancy)) return false;

  // Crowd occupancy must be strictly greater than 0%
  // A 0% occupancy indicates a closed site or unverified zero-sensor state
  if (occupancy <= 0) return false;

  // Must be within realistic physical bounds (1% to 100%)
  if (occupancy > 100) return false;

  // Data Freshness & Quality Safeguard:
  // Exclude if telemetry is stale without any valid verified or simulated fallback
  if (
    site.isStale === true &&
    !site.isActualDataValid &&
    site.estimatedOccupancy === null &&
    !site.currentInside &&
    !site.currentVisitors
  ) {
    return false;
  }

  return true;
}

/**
 * Validates whether a destination is eligible for crowd ranking.
 * Requires that the destination is operationally OPEN and has valid crowd telemetry.
 *
 * @param {object} site - Destination or crowd state object
 * @returns {boolean} True if eligible, false otherwise
 */
export function isDestinationEligibleForLeastCrowded(site) {
  return isDestinationOperationallyOpen(site) && hasValidCrowdData(site);
}

/**
 * Comprehensive open destination evaluator and crowd ranker.
 * Returns:
 * - destinations: Top N open destinations sorted in ascending order of occupancy percentage.
 * - hasOpenDestinations: Boolean indicating whether ANY destination is currently operationally OPEN.
 * - allClosed: True ONLY if all monitored destinations are operationally CLOSED.
 * - crowdUnavailable: True if open destinations exist, but crowd information is currently unavailable.
 *
 * @param {Array<object>} sites - Array of destination/crowd state objects
 * @param {number} limit - Maximum number of destinations to return (default: 3)
 * @returns {object} Evaluated destination states and ranked array
 */
export function getOpenDestinationsWithCrowd(sites, limit = 3) {
  if (!Array.isArray(sites) || sites.length === 0) {
    return {
      destinations: [],
      hasOpenDestinations: false,
      allClosed: true,
      crowdUnavailable: false,
    };
  }

  // Step 1: Identify all destinations that are currently operationally OPEN
  const openSites = sites.filter(isDestinationOperationallyOpen);
  const hasOpenDestinations = openSites.length > 0;

  if (!hasOpenDestinations) {
    return {
      destinations: [],
      hasOpenDestinations: false,
      allClosed: true,
      crowdUnavailable: false,
    };
  }

  // Step 2: From open destinations, filter those with valid, verified crowd data
  const eligibleWithCrowd = openSites.filter(hasValidCrowdData);

  // Step 3: Sort ascending by occupancy percentage (lowest footfall first)
  // Even if all open destinations have High or Very High crowds, display the lowest among them!
  eligibleWithCrowd.sort((a, b) => {
    const occA = extractOccupancyPercent(a) ?? 100;
    const occB = extractOccupancyPercent(b) ?? 100;
    return occA - occB;
  });

  const ranked = eligibleWithCrowd.slice(0, Math.max(1, limit));

  return {
    destinations: ranked,
    hasOpenDestinations: true,
    allClosed: false,
    crowdUnavailable: ranked.length === 0 && hasOpenDestinations,
  };
}

/**
 * Backwards-compatible helper returning an array of top eligible least crowded open destinations.
 *
 * @param {Array<object>} sites - Array of destination/crowd state objects
 * @param {number} limit - Maximum number of destinations to return (default: 3)
 * @returns {Array<object>} Top eligible destinations sorted by lowest occupancy
 */
export function getEligibleLeastCrowded(sites, limit = 3) {
  return getOpenDestinationsWithCrowd(sites, limit).destinations;
}
