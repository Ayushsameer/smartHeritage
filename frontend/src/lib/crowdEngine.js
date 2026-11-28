// lib/crowdEngine.js
// Crowd Prediction & Classification Engine
// Implements occupancy-based crowd thresholds, weekend impact factors,
// and optimal visit window algorithms for academic demonstration.

import { getDestinationProfile } from "./destinationProfiles.js";

/**
 * Crowd level thresholds and styling metadata.
 * CLOSED: Scheduled closure / weekly observance
 * < 30%: LOW (green #22c55e)
 * 30% - 60%: MODERATE (yellow #eab308)
 * 60% - 85%: HIGH (orange #f97316)
 * > 85%: VERY HIGH (red #ef4444)
 */
export function getCrowdLevel(occupancyPercent, isClosed = false, closureReason = null) {
  if (isClosed) {
    return {
      key: "CLOSED",
      label: "Closed Today",
      badgeColor: "#64748b",
      textColor: "text-slate-700 dark:text-slate-300",
      bgColor: "bg-slate-100 dark:bg-slate-800",
      borderColor: "border-slate-300 dark:border-slate-600",
      description: closureReason || "Destination closed today for scheduled maintenance or weekly observance.",
    };
  }

  const pct = Math.max(0, Math.min(100, Math.round(Number(occupancyPercent) || 0)));

  if (pct < 30) {
    return {
      key: "LOW",
      label: "Low Crowd",
      badgeColor: "#22c55e",
      textColor: "text-emerald-300 dark:text-emerald-300 font-bold",
      bgColor: "bg-emerald-950/90 dark:bg-emerald-950/90 backdrop-blur-xs",
      borderColor: "border-emerald-500/70 dark:border-emerald-500/70",
      description: "Quick entry, minimal wait times, ideal for photography.",
    };
  } else if (pct < 60) {
    return {
      key: "MODERATE",
      label: "Moderate",
      badgeColor: "#eab308",
      textColor: "text-amber-300 dark:text-amber-300 font-bold",
      bgColor: "bg-amber-950/90 dark:bg-amber-950/90 backdrop-blur-xs",
      borderColor: "border-amber-500/70 dark:border-amber-500/70",
      description: "Steady footfall, short queues at popular viewpoints.",
    };
  } else if (pct <= 85) {
    return {
      key: "HIGH",
      label: "High Crowd",
      badgeColor: "#f97316",
      textColor: "text-orange-300 dark:text-orange-300 font-bold",
      bgColor: "bg-orange-950/90 dark:bg-orange-950/90 backdrop-blur-xs",
      borderColor: "border-orange-500/70 dark:border-orange-500/70",
      description: "Heavy footfall, expected queues at security and ticket gates.",
    };
  } else {
    return {
      key: "VERY_HIGH",
      label: "Very High",
      badgeColor: "#ef4444",
      textColor: "text-rose-300 dark:text-rose-300 font-bold",
      bgColor: "bg-rose-950/90 dark:bg-rose-950/90 backdrop-blur-xs",
      borderColor: "border-rose-500/70 dark:border-rose-500/70",
      description: "Site operating near capacity. Entry may be regulated.",
    };
  }
}

/**
 * Generate 8 AM to 6 PM hourly crowd forecast.
 *
 * Algorithm Explanation:
 * 1. Base Curve: Tourism footfall follows an inverted U-curve peaking around noon (11:00 - 14:00).
 * 2. Day-of-Week Multiplier: Saturdays and Sundays experience ~1.4x higher footfall due to weekend travelers.
 * 3. Seeded Noise: Slight deterministic fluctuation based on date characters to simulate realistic daily variance.
 * 4. Best 2-Hour Window: Computes rolling 2-hour window with lowest average occupancy.
 */
export function generateHourlyForecast(dateStr, maxCapacity = 2000, siteSlug = null) {
  // Parse date or fallback to today
  const targetDate = dateStr ? new Date(dateStr) : new Date();
  const dayOfWeek = targetDate.getDay(); // 0 is Sunday, 6 is Saturday
  const isWeekend = dayOfWeek === 0 || dayOfWeek === 6;

  const profile = getDestinationProfile(siteSlug);
  const weekendMultiplier = isWeekend ? (profile?.weekendMultiplier || 1.35) : 1.0;

  // Simple string hash to generate consistent pseudo-random variance for a given date
  const dateHash = (dateStr || "today")
    .split("")
    .reduce((acc, char) => acc + char.charCodeAt(0), 0);

  // Destination-specific or baseline occupancy percentages (8:00 AM to 6:00 PM)
  const hourlyTemplate = [8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18].map((h) => {
    const label = `${h % 12 === 0 ? 12 : h % 12} ${h >= 12 ? "PM" : "AM"}`;
    const basePct = profile?.diurnalDistribution?.[h] ?? 40;
    return { hour: h, label, basePct };
  });

  const forecast = hourlyTemplate.map((slot, index) => {
    // Generate pseudo-random noise between -5% and +5%
    const noise = (((dateHash + index * 17) % 11) - 5);
    const calculatedOccupancy = Math.min(
      96,
      Math.max(12, Math.round(slot.basePct * weekendMultiplier + noise))
    );

    const levelInfo = getCrowdLevel(calculatedOccupancy);
    const estimatedVisitors = Math.round((calculatedOccupancy / 100) * maxCapacity);

    return {
      hour: slot.hour,
      timeLabel: slot.label,
      occupancyPercent: calculatedOccupancy,
      estimatedVisitors,
      crowdLevel: levelInfo.key,
      crowdLabel: levelInfo.label,
      badgeColor: levelInfo.badgeColor,
    };
  });

  // Calculate best 2-hour window (lowest sum of two consecutive hours)
  let minSum = Infinity;
  let bestWindowIndex = 0;

  for (let i = 0; i < forecast.length - 1; i++) {
    const sum = forecast[i].occupancyPercent + forecast[i + 1].occupancyPercent;
    if (sum < minSum) {
      minSum = sum;
      bestWindowIndex = i;
    }
  }

  const bestWindow = {
    startTime: forecast[bestWindowIndex].timeLabel,
    endTime: forecast[bestWindowIndex + 1].timeLabel,
    avgOccupancy: Math.round(minSum / 2),
    reason: `Lowest crowd density (${Math.round(minSum / 2)}% avg occupancy) with cooler temperatures.`,
  };

  return {
    date: dateStr,
    isWeekend,
    bestWindow,
    hourlyData: forecast,
  };
}
