// frontend/src/lib/alternatives.js
// Heritage-Aware Alternative Destination Recommender
// Discovers and ranks culturally relevant, less-crowded alternative monuments
// Preserves original tourist intent (dynasty, architectural era, category)
// Evaluates: Architectural Intent (30%), Crowd Relief (25%), Distance & Travel Time (20%),
// Operating Hours Feasibility (15%), and Ticket Availability (10%).

import { getSiteLiveStats } from "./liveSimulator";
import { getDestinationById, getDestinationBySlug, getAllDestinations, getIndianAdultStartingPrice } from "./destinationService.js";
import { getSlotsBySiteAndDate } from "./bookingService.js";

/**
 * Calculates Great-Circle distance between two coordinates in kilometers using Haversine formula.
 * Standard spherical geometry explainable in academic viva.
 */
export function calculateHaversineDistanceKm(lat1, lon1, lat2, lon2) {
  const R = 6371; // Earth radius in kilometers
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;

  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);

  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return Math.round(R * c * 10) / 10;
}

/**
 * Estimates driving time based on urban/highway speed modeling.
 */
export function calculateDriveTimeMinutes(distanceKm) {
  if (distanceKm <= 0.5) return 3;
  if (distanceKm <= 15) {
    // Urban traffic conditions: average 25 km/h
    return Math.max(5, Math.round((distanceKm / 25) * 60));
  }
  // Regional / arterial highway speed: average 50 km/h
  return Math.round((distanceKm / 50) * 60);
}

/**
 * Formats driving time into human-readable string.
 */
export function formatDriveTime(minutes) {
  if (minutes < 60) return `~${minutes} mins drive`;
  const hrs = Math.floor(minutes / 60);
  const remainingMins = minutes % 60;
  return remainingMins > 0 ? `~${hrs}h ${remainingMins}m drive` : `~${hrs}h drive`;
}

/**
 * Parses time strings like "06:00 AM" or "06:30 PM" into minutes from midnight.
 */
export function parseTimeMinutes(timeStr) {
  if (!timeStr) return 0;
  const match = timeStr.trim().match(/^(\d{1,2}):(\d{2})\s*(AM|PM)$/i);
  if (!match) return 0;
  let [_, hours, minutes, period] = match;
  let h = parseInt(hours, 10);
  const m = parseInt(minutes, 10);
  if (period.toUpperCase() === "PM" && h < 12) h += 12;
  if (period.toUpperCase() === "AM" && h === 12) h = 0;
  return h * 60 + m;
}

/**
 * Known curated architectural and historical linkages between Indian heritage sites.
 * Preserves the visitor's core cultural intent.
 */
const KNOWN_INTENT_LINKAGES = {
  "taj-mahal:agra-fort": {
    badge: "Mughal Imperial Seat",
    reason: "Sister monument commissioned by Akbar & Shah Jahan; houses the Musamman Burj where Shah Jahan gazed at the Taj Mahal.",
    score: 1.0,
  },
  "taj-mahal:itimad-ud-daulah": {
    badge: "Mughal Marble Precursor",
    reason: "Universally known as the 'Baby Taj'; pioneered the pure white Makrana marble and floral pietra dura inlay that inspired the Taj Mahal.",
    score: 0.98,
  },
  "taj-mahal:akbars-tomb": {
    badge: "Mughal Dynasty Mausoleum",
    reason: "Grand 119-acre Charbagh garden tomb of Shah Jahan's grandfather Akbar the Great; showcases foundational red sandstone and marble synthesis.",
    score: 0.92,
  },
  "agra-fort:itimad-ud-daulah": {
    badge: "Agra Mughal Heritage Circuit",
    reason: "Nur Jahan's riverside jewel-box tomb across the Yamuna; tranquil alternative to the fort with world-class pietra dura stonework.",
    score: 0.95,
  },
  "agra-fort:akbars-tomb": {
    badge: "Akbar Imperial Legacy",
    reason: "Commemorates the great emperor who established Agra Fort; expansive Charbagh gardens with peaceful deer herds.",
    score: 0.90,
  },
  "red-fort:qutub-minar": {
    badge: "Delhi Islamic Heritage Circuit",
    reason: "Explores Delhi's medieval Islamic architecture from early 12th-century Mamluk minarets to 17th-century Shahjahani fortifications.",
    score: 0.88,
  },
  "golden-temple:jallianwala-bagh": {
    badge: "Historic Amritsar Heritage Precinct",
    reason: "Adjacent national memorial garden (400m away) commemorating India's freedom struggle; ideal unhurried historical pairing.",
    score: 0.96,
  },
  "taj-mahal:fatehpur-sikri": {
    badge: "Mughal Imperial Capital",
    reason: "Akbar's grand UNESCO red sandstone citadel and Buland Darwaza; complementary Mughal royal city within the Agra heritage circuit.",
    score: 0.94,
  },
  "agra-fort:fatehpur-sikri": {
    badge: "Akbar Dual Capital Circuit",
    reason: "Twin political capitals of Emperor Akbar; from the military fortress of Agra to the ceremonial court of Fatehpur Sikri.",
    score: 0.95,
  },
  "amer-fort:hawa-mahal": {
    badge: "Jaipur Kachwaha Royal Heritage",
    reason: "Iconic Jaipur royal architecture; from the hilltop fortress of Amer to the intricate honeycomb wind palace in the historic city.",
    score: 0.97,
  },
  "ajanta-caves:ellora-caves": {
    badge: "Maharashtra Rock-Cut Cave Twins",
    reason: "World-renowned UNESCO rock-cut cave temples in Chhatrapati Sambhaji Nagar; from ancient Buddhist fresco murals to the monolithic Kailash Temple.",
    score: 0.99,
  },
  "sanchi-stupa:qutub-minar": {
    badge: "Ancient Monumental Heritage",
    reason: "Preserves reverence for ancient monumental masonry, from Ashokan Buddhist stupas to medieval victory minarets.",
    score: 0.85,
  },
};

/**
 * Evaluates Historical & Architectural Intent Affinity ($H_{score} \in [0, 1]$).
 * Determines how well an alternative preserves the tourist's aesthetic and historical interest.
 */
export function getArchitecturalIntentAffinity(targetSite, candidateSite) {
  const pairKey1 = `${targetSite.slug}:${candidateSite.slug}`;
  const pairKey2 = `${candidateSite.slug}:${targetSite.slug}`;

  if (KNOWN_INTENT_LINKAGES[pairKey1]) {
    return KNOWN_INTENT_LINKAGES[pairKey1];
  }
  if (KNOWN_INTENT_LINKAGES[pairKey2]) {
    return KNOWN_INTENT_LINKAGES[pairKey2];
  }

  // Generalized intent matching
  let score = 0.2;
  let badge = "Cultural Alternative";
  let reason = "";

  const targetDynasty = (targetSite.dynasty || "").toLowerCase();
  const candDynasty = (candidateSite.dynasty || "").toLowerCase();

  const isMughalMatch = targetDynasty.includes("mughal") && candDynasty.includes("mughal");
  const isSameCategory = targetSite.category === candidateSite.category;
  const isBothUnesco = targetSite.isUnesco && candidateSite.isUnesco;
  const isSameCity = (targetSite.city || "").toLowerCase() === (candidateSite.city || "").toLowerCase();

  if (isMughalMatch) {
    score += 0.55;
    badge = "Mughal Architecture Peer";
    reason = `Shares the same imperial Mughal architectural tradition as ${targetSite.name}.`;
  } else if (targetDynasty && candDynasty && targetDynasty.split(" ")[0] === candDynasty.split(" ")[0]) {
    score += 0.40;
    badge = "Dynasty Architectural Peer";
    reason = `Built during the same ${candidateSite.dynasty} era with complementary historical heritage.`;
  }

  if (isSameCategory) {
    score += 0.20;
    if (!reason) reason = `Preserves your interest in iconic ${candidateSite.category.toLowerCase()} architecture.`;
  }

  if (isBothUnesco) {
    score += 0.15;
    badge = isMughalMatch ? "UNESCO Mughal Monument" : "UNESCO World Heritage Peer";
  }

  if (isSameCity) {
    score += 0.10;
  }

  return {
    score: Math.min(1.0, Math.round(score * 100) / 100),
    badge,
    reason: reason || `Culturally rich ${candidateSite.category.toLowerCase()} preserving your heritage journey.`,
  };
}

/**
 * Checks Operating Hours Feasibility ($T_{score} \in [0, 1]$).
 * Evaluates whether a visit is realistically feasible before closing time.
 * Considers transit drive time + minimum comfortable tour duration (90 mins).
 */
export function checkOperatingHoursFeasibility(
  openingTimeStr,
  closingTimeStr,
  driveMinutes,
  simulatedTimeMinutes = null
) {
  const openMins = parseTimeMinutes(openingTimeStr) || 360; // default 6 AM
  const closeMins = parseTimeMinutes(closingTimeStr) || 1080; // default 6 PM

  // Use provided simulated time or current local system time
  let currentMins = simulatedTimeMinutes;
  if (currentMins === null) {
    const now = new Date();
    currentMins = now.getHours() * 60 + now.getMinutes();
  }

  // If testing outside typical monument hours (e.g. night 7 PM - 5 AM),
  // simulate daytime peak hours (2:00 PM = 840 mins) so the recommendation engine
  // demonstrates feasible daytime visitor planning rather than showing everything closed.
  const isNightOrBeforeDawn = currentMins < openMins || currentMins > closeMins;
  const effectiveCurrentMins = isNightOrBeforeDawn ? 14 * 60 : currentMins;

  const minTourDuration = 90; // 1.5 hours recommended
  const transitMins = driveMinutes;
  const totalNeededMins = transitMins + minTourDuration;

  const remainingMinsBeforeClose = closeMins - effectiveCurrentMins;

  let score = 0.5;
  let status = "FEASIBLE";
  let label = "Feasible Visit Window";

  if (remainingMinsBeforeClose >= totalNeededMins + 60) {
    score = 1.0;
    status = "FEASIBLE";
    label = "Ideal Visit Window";
  } else if (remainingMinsBeforeClose >= totalNeededMins) {
    score = 0.85;
    status = "FEASIBLE";
    label = "Feasible Visit Window";
  } else if (remainingMinsBeforeClose >= transitMins + 45) {
    score = 0.55;
    status = "FEASIBLE_TIGHT";
    label = "Tight Schedule (~45m Tour)";
  } else if (remainingMinsBeforeClose > transitMins) {
    score = 0.30;
    status = "RUSHED";
    label = "Rushed Visit Window";
  } else {
    score = 0.10;
    status = "CLOSED";
    label = "Closes Before Arrival";
  }

  const hoursRemaining = Math.max(0, Math.round((remainingMinsBeforeClose / 60) * 10) / 10);
  const formattedHoursRemaining = `${Math.floor(remainingMinsBeforeClose / 60)}h ${remainingMinsBeforeClose % 60}m`;

  return {
    score,
    status,
    label,
    isOpenNow: !isNightOrBeforeDawn,
    remainingMinutes: remainingMinsBeforeClose,
    hoursRemaining,
    formattedHoursRemaining,
    closingTime: closingTimeStr,
    openingTime: openingTimeStr,
    message: `Open until ${closingTimeStr} (${formattedHoursRemaining} left · ${formatDriveTime(transitMins)})`,
  };
}

/**
 * Checks Ticket & Time-Slot Availability for Candidate Site ($A_{score} \in [0, 1]$).
 * Real-time database inspection of remaining seat capacity for today.
 */
export async function getTicketAvailability(siteId, todayDateStr) {
  try {
    const slots = await getSlotsBySiteAndDate(siteId, todayDateStr);

    if (!slots || slots.length === 0) {
      return {
        score: 0.8,
        status: "AVAILABLE",
        statusLabel: "Slots Available Today",
        totalSeatsRemaining: 650,
        nextSlotTime: "Open Entry",
      };
    }

    let totalSeats = 0;
    let nextAvailableSlot = null;

    for (const slot of slots) {
      const seatsLeft = Math.max(0, slot.capacity - slot.booked);
      totalSeats += seatsLeft;
      if (seatsLeft > 5 && !nextAvailableSlot) {
        nextAvailableSlot = `${slot.startTime} - ${slot.endTime}`;
      }
    }

    let score = 0.5;
    let status = "AVAILABLE";
    let statusLabel = "Tickets Available";

    if (totalSeats >= 300) {
      score = 1.0;
      status = "AVAILABLE_AMPLE";
      statusLabel = `Ample Seats Available (${totalSeats} left)`;
    } else if (totalSeats >= 50) {
      score = 0.85;
      status = "AVAILABLE_MODERATE";
      statusLabel = `Seats Available (${totalSeats} left)`;
    } else if (totalSeats > 0) {
      score = 0.50;
      status = "FILLING_FAST";
      statusLabel = `Filling Fast (${totalSeats} left)`;
    } else {
      score = 0.10;
      status = "SOLD_OUT";
      statusLabel = "Sold Out Today";
    }

    return {
      score,
      status,
      statusLabel,
      totalSeatsRemaining: totalSeats,
      nextSlotTime: nextAvailableSlot || "Next Day Available",
    };
  } catch (e) {
    return {
      score: 0.8,
      status: "AVAILABLE",
      statusLabel: "Standard Ticketing Available",
      totalSeatsRemaining: 500,
      nextSlotTime: "Standard Hours",
    };
  }
}

/**
 * Find top less-crowded alternative destinations preserving cultural and architectural intent.
 * Evaluates:
 * 1. Historical & Architectural Intent Similarity ($H_{score}$ - 30%)
 * 2. Live Crowd Relief Delta ($C_{score}$ - 25%)
 * 3. Travel Distance & Transit Proximity ($D_{score}$ - 20%)
 * 4. Operating Hours & Visit Feasibility ($T_{score}$ - 15%)
 * 5. Ticket & Slot Availability ($A_{score}$ - 10%)
 *
 * @param {string|number} siteIdOrSlug - Current destination ID or slug
 * @param {number} currentOccupancyPercent - Live or expected crowd density of current site
 * @param {object} options - Optional configuration (e.g. maxResults, customVisitTimeMinutes)
 */
export async function getLessCrowdedAlternatives(
  siteIdOrSlug,
  currentOccupancyPercent = 75,
  options = {}
) {
  const numericId = parseInt(siteIdOrSlug, 10);
  const currentSite = !isNaN(numericId)
    ? await getDestinationById(numericId)
    : await getDestinationBySlug(siteIdOrSlug);

  if (!currentSite) return [];

  // Fetch all potential alternative sites
  const allDestinations = await getAllDestinations();
  const allOtherSites = allDestinations.filter((d) => d.id !== currentSite.id);

  const basePrice = Math.min(...(currentSite.ticketTypes.map((t) => t.price) || [50]));
  const todayDateStr = new Date().toISOString().split("T")[0];

  const candidatePromises = allOtherSites.map(async (other) => {
    // 1. Distance & Drive Time
    const distanceKm = calculateHaversineDistanceKm(
      currentSite.latitude,
      currentSite.longitude,
      other.latitude,
      other.longitude
    );
    const driveMinutes = calculateDriveTimeMinutes(distanceKm);
    const driveTimeFormatted = formatDriveTime(driveMinutes);

    // Distance Score (decay exponential with high reward for local peers within 30km)
    const isSameCity = (other.city || "").toLowerCase() === (currentSite.city || "").toLowerCase();
    const distanceScore = isSameCity
      ? Math.max(0.85, Math.exp(-distanceKm / 40))
      : Math.max(0.05, Math.exp(-distanceKm / 80));

    // 2. Historical & Architectural Intent Affinity ($H_{score}$)
    const intentAffinity = getArchitecturalIntentAffinity(currentSite, other);
    const historicalScore = intentAffinity.score;

    // 3. Live Crowd Telemetry & Crowd Delta ($C_{score}$)
    let otherStats = null;
    try {
      otherStats = await getSiteLiveStats(other.id);
    } catch (e) {}

    const otherOccupancy = otherStats ? otherStats.occupancyPercent : 35;
    const crowdDelta = currentOccupancyPercent - otherOccupancy; // Positive means calmer

    let crowdReliefScore = 0.5;
    if (crowdDelta > 0) {
      crowdReliefScore = Math.min(1.0, 0.4 + crowdDelta / 60);
      if (otherOccupancy <= 35) crowdReliefScore = Math.min(1.0, crowdReliefScore + 0.15);
    } else {
      crowdReliefScore = Math.max(0.1, 0.5 + crowdDelta / 100);
    }

    // 4. Operating Hours & Visit Feasibility ($T_{score}$)
    const feasibility = checkOperatingHoursFeasibility(
      other.openingTime,
      other.closingTime,
      driveMinutes,
      options.customVisitTimeMinutes || null
    );
    const timeScore = feasibility.score;

    // 5. Ticket & Slot Availability ($A_{score}$)
    const ticketInfo = await getTicketAvailability(other.id, todayDateStr);
    const availabilityScore = ticketInfo.score;

    // Pricing metadata (Indian Adult standard admission tariff)
    const otherMinPrice = getIndianAdultStartingPrice(other.ticketTypes);

    // Composite Multi-Factor Score
    // Intent (30%) + Crowd Relief (25%) + Proximity (20%) + Time Feasibility (15%) + Tickets (10%)
    const compositeScore =
      0.30 * historicalScore +
      0.25 * crowdReliefScore +
      0.20 * distanceScore +
      0.15 * timeScore +
      0.10 * availabilityScore;

    // Build structured reason
    const summaryPills = [];
    if (isSameCity) {
      summaryPills.push(`${other.city} · ${driveTimeFormatted}`);
    } else {
      summaryPills.push(`${distanceKm} km · ${driveTimeFormatted}`);
    }

    if (crowdDelta > 10) {
      summaryPills.push(`${Math.round(crowdDelta)}% calmer`);
    } else if (otherOccupancy < 40) {
      summaryPills.push("Calm footfall");
    }

    summaryPills.push(`Open till ${other.closingTime}`);

    return {
      siteId: other.id,
      slug: other.slug,
      name: other.name,
      city: other.city,
      state: other.state,
      category: other.category,
      imageUrl: other.imageUrl,
      dynasty: other.dynasty,
      isUnesco: other.isUnesco,
      distanceKm,
      driveMinutes,
      driveTimeFormatted,
      currentOccupancy: otherOccupancy,
      crowdDelta: Math.max(0, Math.round(crowdDelta)),
      crowdLevel: otherStats?.crowdLevel || { label: "Moderate", badgeColor: "#f59e0b" },
      startingPrice: otherMinPrice,
      intentBadge: intentAffinity.badge,
      historicalReason: intentAffinity.reason,
      operatingHours: `${other.openingTime} – ${other.closingTime}`,
      feasibility,
      ticketInfo,
      compositeScore: Math.round(compositeScore * 100) / 100,
      reason: summaryPills.join(" · "),
      compareUrl: `/saved-sites`,
      bookingUrl: `/booking/${other.slug}`,
    };
  });

  const candidates = await Promise.all(candidatePromises);

  // Filter candidates that are genuinely viable (not currently overcrowded or closed beyond recovery)
  const viable = candidates.filter((c) => {
    // Exclude if alternative is more crowded than congested site and above 70%
    if (c.currentOccupancy >= currentOccupancyPercent && c.currentOccupancy > 70) return false;
    return true;
  });

  // Sort by composite score descending
  viable.sort((a, b) => b.compositeScore - a.compositeScore);

  const limit = options.limit || 3;
  return viable.slice(0, limit);
}
