// frontend/src/lib/forecast.js
// Advanced Multi-Factor Crowd Prediction & Historical Intelligence Engine
// Integrates:
// 1. Destination-Specific Crowd Intelligence Profiles (Diurnal curves, baselines, weekly closure schedules)
// 2. Year-Specific Indian Festival & Cultural Calendar with Destination Pilgrimage Overrides
// 3. Official Published ASI & Ministry of Tourism Visitor Statistics
// 4. Exact Archival Records from CrowdHistory
// 5. Real-Time Meteorological Forecasts (<14d) & Climate Estimates (>14d)
// 6. Contextual Intelligence Layer with Google Gemini (Advisories & demand drivers)
// 7. Transparent Multi-Factor Breakdown & Dynamic Confidence Band Scoring

import {
  getCrowdHistoryBySiteAndDate,
  getCrowdHistoryBySiteAndDayOfWeek,
} from "./crowdService.js";
import { getDestinationById } from "./destinationService.js";
import { getCrowdLevel } from "./crowdEngine.js";
import { getSiteWeather, calculateWeatherComfort } from "./weather.js";
import { getFestivalAndHolidayInfo } from "./festivalCalendar.js";
import { getDestinationProfile } from "./destinationProfiles.js";
import { getVerifiedHistoricalData } from "./historicalVisitorData.js";
import { generateCrowdAdvisory } from "./geminiCrowdAdvisor.js";
import { parseSlotTime } from "./slotTime.js";

// Backward-compatible export
export const INDIAN_HOLIDAYS = {
  "01-26": "Republic Day",
  "08-15": "Independence Day",
  "10-02": "Gandhi Jayanti",
  "12-25": "Christmas Day",
  "01-01": "New Year's Day",
  "03-25": "Holi Festival",
  "10-12": "Dussehra",
  "10-31": "Diwali Festival of Lights",
  "04-11": "Eid-ul-Fitr",
};

/**
 * Checks if a given YYYY-MM-DD date is an Indian holiday or festival for a destination.
 */
export function isNationalHoliday(dateStr, siteSlug = null) {
  const info = getFestivalAndHolidayInfo(dateStr, siteSlug);
  return {
    isHoliday: info.isHoliday,
    name: info.name,
    category: info.category,
    description: info.description,
    surgeMultiplier: info.surgeMultiplier,
    isDestinationSpecific: info.isDestinationSpecific,
    destinationNote: info.destinationNote,
    source: info.source,
    verificationStatus: info.verificationStatus,
  };
}

/**
 * Computes destination-aware seasonal tourist multipliers.
 */
export function getDestinationSeasonalFactor(siteSlug, month) {
  const slug = (siteSlug || "").toLowerCase();

  // 1. DECCAN & WESTERN GHATS (Ajanta & Ellora Caves, Maharashtra)
  if (slug.includes("ajanta") || slug.includes("ellora")) {
    if (month >= 6 && month <= 8) {
      return {
        season: "MONSOON_LUSH",
        label: "Monsoon Greenery Season",
        multiplier: 1.18,
        isPeak: false,
        description: "Spectacular waterfall flow at Ellora Cave 16 and lush green canyon vistas at Ajanta.",
      };
    } else if (month >= 9 || month <= 1) {
      return {
        season: "WINTER_PEAK",
        label: "Winter Peak Season",
        multiplier: 1.25,
        isPeak: true,
        description: "Optimal mild temperatures for extensive walking across rock-cut cave complexes.",
      };
    } else {
      return {
        season: "SUMMER_LOW",
        label: "Summer Off-Season",
        multiplier: 0.72,
        isPeak: false,
        description: "High daytime outdoor temperatures reduce casual tourist footfall.",
      };
    }
  }

  // 2. COASTAL ODISHA (Konark Sun Temple)
  if (slug.includes("konark")) {
    if (month >= 10 || month <= 1) {
      return {
        season: "WINTER_PEAK",
        label: "Winter Coastal Peak",
        multiplier: 1.30,
        isPeak: true,
        description: "Pleasant coastal weather and peak cultural tourism in eastern India.",
      };
    } else if (month >= 3 && month <= 5) {
      return {
        season: "SUMMER_HUMID",
        label: "Summer High Humidity",
        multiplier: 0.72,
        isPeak: false,
        description: "Intense coastal heat and humidity lower afternoon monument exploration.",
      };
    } else {
      return {
        season: "MONSOON_COASTAL",
        label: "Monsoon Season",
        multiplier: 0.82,
        isPeak: false,
        description: "Frequent coastal rain squalls and sea storms moderate tourist traffic.",
      };
    }
  }

  // 3. SOUTHERN KARNATAKA (Hampi)
  if (slug.includes("hampi")) {
    if (month >= 10 || month <= 1) {
      return {
        season: "WINTER_PEAK",
        label: "Winter Heritage Peak",
        multiplier: 1.32,
        isPeak: true,
        description: "Ideal cool weather for exploring extensive open-air boulder and temple ruins.",
      };
    } else if (month >= 2 && month <= 5) {
      return {
        season: "SUMMER_ROCKY_HEAT",
        label: "Summer Off-Season",
        multiplier: 0.68,
        isPeak: false,
        description: "Intense granite heat radiation makes afternoon ruin exploration challenging.",
      };
    } else {
      return {
        season: "MONSOON_RIVER",
        label: "Monsoon Moderate",
        multiplier: 0.86,
        isPeak: false,
        description: "Swollen Tungabhadra river and green landscapes with moderate showers.",
      };
    }
  }

  // 4. CENTRAL INDIA (Sanchi Stupa, MP)
  if (slug.includes("sanchi")) {
    if (month >= 9 || month <= 1) {
      return {
        season: "WINTER_PEAK",
        label: "Winter Buddhist Pilgrimage Peak",
        multiplier: 1.25,
        isPeak: true,
        description: "Pleasant hilltop breezes and major annual Buddhist relic exposition.",
      };
    } else if (month >= 3 && month <= 5) {
      return {
        season: "SUMMER_DRY",
        label: "Summer Heat Wave",
        multiplier: 0.65,
        isPeak: false,
        description: "Dry plateau heat with daytime temperatures exceeding 42°C.",
      };
    } else {
      return {
        season: "MONSOON_HILL",
        label: "Monsoon Season",
        multiplier: 0.90,
        isPeak: false,
        description: "Lush hilltop vegetation surrounds the Great Stupa with moderate tourist presence.",
      };
    }
  }

  // 5. NORTH INDIA & GOLDEN TRIANGLE (Agra, Delhi, Jaipur, Amritsar)
  if (month >= 9 || month <= 1) {
    return {
      season: "WINTER_PEAK",
      label: "Winter Peak Tourism",
      multiplier: 1.30,
      isPeak: true,
      description: "Comfortable cool weather draws high international and domestic tourist volume.",
    };
  } else if (month >= 3 && month <= 5) {
    return {
      season: "SUMMER_HEAT",
      label: "Summer Low Footfall",
      multiplier: 0.74,
      isPeak: false,
      description: "Severe North Indian summer heat (40°C–45°C) significantly dampens midday visits.",
    };
  } else {
    return {
      season: "MONSOON_MODERATE",
      label: "Monsoon Season",
      multiplier: 0.88,
      isPeak: false,
      description: "Occasional rain showers and humid conditions moderate tourist traffic.",
    };
  }
}

export function getSeasonalMultiplier(month) {
  return getDestinationSeasonalFactor("taj-mahal", month).multiplier;
}

export function formatHourLabel(h) {
  const period = h >= 12 ? "PM" : "AM";
  const num = h % 12 === 0 ? 12 : h % 12;
  return `${String(num).padStart(2, "0")}:00 ${period}`;
}

function calculateStdDev(values, mean) {
  if (!values || values.length <= 1) return 8.0;
  const variance =
    values.reduce((sum, val) => sum + Math.pow(val - mean, 2), 0) /
    (values.length - 1);
  return Math.sqrt(variance);
}

/**
 * Generate destination-aware predictive crowd intelligence for any destination and date.
 */
export async function getPredictiveCrowdForecast(siteId, targetDateStr = null, options = {}) {
  const numericId = parseInt(siteId, 10);
  if (isNaN(numericId)) throw new Error("Invalid siteId");

  const site = await getDestinationById(numericId);

  if (!site) return null;

  // Load destination profile and verified historical records
  const profile = getDestinationProfile(site.slug);
  const verifiedDataset = getVerifiedHistoricalData(site.slug);

  // Normalize date
  const now = new Date();
  const todayStr = now.toISOString().split("T")[0];
  const dateStr = targetDateStr ? targetDateStr.trim().split("T")[0] : todayStr;

  const targetDate = new Date(`${dateStr}T12:00:00Z`);
  const dayOfWeek = targetDate.getUTCDay(); // 0 = Sun, 1 = Mon, ... 6 = Sat
  const isWeekend = dayOfWeek === 0 || dayOfWeek === 6;
  const month = targetDate.getUTCMonth();
  const year = targetDate.getUTCFullYear();

  // Past / today / future determination
  const isPastDate = dateStr < todayStr;
  const isToday = dateStr === todayStr;
  const isFutureDate = dateStr > todayStr;

  const diffTime = targetDate.getTime() - new Date(`${todayStr}T12:00:00Z`).getTime();
  const diffDays = Math.round(diffTime / (1000 * 60 * 60 * 24));

  // Check Weekly Closure Day (e.g. Taj Mahal on Friday, Red Fort on Monday, Ellora on Tuesday)
  const isClosedDay = profile.weeklyClosureDay !== null && dayOfWeek === profile.weeklyClosureDay;

  // 1. Evaluate Festival & Public Holiday
  const holidayInfo = isNationalHoliday(dateStr, site.slug);

  // 2. Evaluate Destination Seasonal Factor
  const seasonalFactor = getDestinationSeasonalFactor(site.slug, month);

  // 3. Check for EXACT historical recorded records in MongoDB Atlas
  const exactHistoryRecords = await getCrowdHistoryBySiteAndDate(numericId, dateStr);

  const hasExactHistory = exactHistoryRecords.length >= 8;

  // 4. Fetch Weather: live forecast if within 14 days, or seasonal historical estimate if beyond
  let weather = null;
  let isWeatherEstimate = false;

  try {
    if (diffDays >= -1 && diffDays <= 14) {
      weather = await getSiteWeather(site.latitude, site.longitude, dateStr);
      isWeatherEstimate = weather?.isFallback || false;
    } else {
      isWeatherEstimate = true;
      let estTemp = 24;
      let estRain = 0;
      let comfort = 0.85;

      if (month >= 3 && month <= 5) {
        estTemp = 36;
        comfort = 0.55;
      } else if (month >= 6 && month <= 8) {
        estTemp = 30;
        estRain = 3.5;
        comfort = 0.65;
      } else if (month >= 9 && month <= 1) {
        estTemp = 21;
        estRain = 0;
        comfort = 0.95;
      }

      weather = {
        temperature: estTemp,
        description: estRain > 0 ? "Seasonal Monsoon Showers (Historical Climate Estimate)" : "Clear Seasonal Skies (Historical Climate Estimate)",
        comfort,
        isRain: estRain > 0,
        rainMm: estRain,
        isHistoricalEstimate: true,
      };
    }
  } catch (e) {
    weather = {
      temperature: 24,
      description: "Typical Seasonal Conditions (Historical Estimate)",
      comfort: 0.85,
      isRain: false,
      rainMm: 0,
      isHistoricalEstimate: true,
    };
    isWeatherEstimate = true;
  }

  // 5. Fetch general historical records for this day of week
  const dayOfWeekHistory = await getCrowdHistoryBySiteAndDayOfWeek(numericId, dayOfWeek);

  const historyByHour = new Map();
  for (const rec of dayOfWeekHistory) {
    if (!historyByHour.has(rec.hour)) {
      historyByHour.set(rec.hour, []);
    }
    historyByHour.get(rec.hour).push(rec.occupancyPercent);
  }

  // Destination-specific multipliers
  const weekendMultiplier = dayOfWeek === 0
    ? (profile.sundayMultiplier || profile.weekendMultiplier * 1.05)
    : dayOfWeek === 6
    ? profile.weekendMultiplier
    : 1.0;

  const holidayMultiplier = holidayInfo.isHoliday ? (holidayInfo.surgeMultiplier || 1.40) : 1.0;
  const seasonalMultiplier = seasonalFactor.multiplier;

  // Determine Confidence Level
  let confidenceScore = 80;
  let confidenceLabel = "Medium";

  if (hasExactHistory) {
    confidenceScore = 98;
    confidenceLabel = "Historical Recorded";
  } else if (isClosedDay) {
    confidenceScore = 100;
    confidenceLabel = "Scheduled Closure";
  } else if (isToday || (diffDays > 0 && diffDays <= 7)) {
    confidenceScore = 92;
    confidenceLabel = "High";
  } else if (diffDays > 7 && diffDays <= 14) {
    confidenceScore = 86;
    confidenceLabel = "High";
  } else if (diffDays > 14 && diffDays <= 60) {
    confidenceScore = 78;
    confidenceLabel = "Medium";
  } else if (diffDays > 60 && diffDays <= 180) {
    confidenceScore = 70;
    confidenceLabel = "Moderate";
  } else {
    confidenceScore = 60;
    confidenceLabel = "Estimated Model";
  }

  // 6. Generate Hourly Breakdown respecting site opening and closing hours
  const openTimeParsed = parseSlotTime(site.openingTime || "08:00 AM");
  const closeTimeParsed = parseSlotTime(site.closingTime || "06:00 PM");
  const openHour = openTimeParsed.hours;
  const closeHour = closeTimeParsed.hours;
  const closeDecimal = closeTimeParsed.hours + (closeTimeParsed.minutes / 60);

  // Clamped operating analysis hours (must respect site opening and closing bounds)
  const minOperatingHour = Math.max(openHour, 6);
  const maxOperatingHour = Math.min(closeHour, 19);

  const operatingHours = [];
  for (let h = minOperatingHour; h <= maxOperatingHour; h++) {
    operatingHours.push(h);
  }
  if (operatingHours.length === 0) {
    operatingHours.push(8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18);
  }

  const forecast = [];

  for (const hour of operatingHours) {
    let finalPercent = 0;
    let estimatedInside = 0;
    let minPercent = 0;
    let maxPercent = 0;
    let rainExpected = false;
    let comfortScore = weather.comfort;

    // SCENARIO 0: Site is closed on this day of week
    if (isClosedDay) {
      finalPercent = 0;
      estimatedInside = 0;
      minPercent = 0;
      maxPercent = 0;
    }
    // SCENARIO A: Exact historical records exist in database
    else if (hasExactHistory) {
      const exactRow = exactHistoryRecords.find((r) => r.hour === hour);
      if (exactRow) {
        finalPercent = exactRow.occupancyPercent;
        estimatedInside = exactRow.occupancy;
        rainExpected = exactRow.rain > 0;
      } else {
        finalPercent = profile.diurnalDistribution[hour] || profile.baselineOccupancy;
        estimatedInside = Math.round((finalPercent / 100) * site.maxCapacity);
      }
      minPercent = Math.max(5, finalPercent - 4);
      maxPercent = Math.min(98, finalPercent + 4);
    }
    // SCENARIO B: Multi-factor predictive modeling
    else {
      const pastValues = historyByHour.get(hour) || [];
      const diurnalCurve = profile.diurnalDistribution[hour] ?? (
        hour < 8
          ? Math.max(12, Math.round(profile.baselineOccupancy * (hour === 6 ? 0.40 : 0.60)))
          : hour > 18
          ? Math.max(15, Math.round(profile.baselineOccupancy * 0.45))
          : profile.baselineOccupancy
      );

      let baselineMean = diurnalCurve;
      if (pastValues.length > 0) {
        const sum = pastValues.reduce((a, b) => a + b, 0);
        const histMean = Math.round(sum / pastValues.length);
        // Anchor to destination's specific diurnal curve while incorporating historical mean
        baselineMean = Math.round(0.70 * diurnalCurve + 0.30 * histMean);
      }

      // Normalized multi-factor combination to avoid runaway multiplier compounding
      const seasonDelta = (seasonalMultiplier - 1.0) * 0.55;
      const holidayDelta = holidayInfo.isHoliday ? (holidayMultiplier - 1.0) : 0;
      const weekendDelta = isWeekend ? (weekendMultiplier - 1.0) : 0;
      const combinedFactor = 1.0 + seasonDelta + holidayDelta + weekendDelta;

      let predicted = baselineMean * combinedFactor;

      // Weather adjustment
      if (weather.isRain) {
        predicted = predicted * Math.max(0.65, 1.0 - (weather.rainMm || 1.5) * 0.1);
        rainExpected = true;
      }

      // Summer afternoon heat dampener
      if (month >= 3 && month <= 5 && hour >= 12 && hour <= 15) {
        predicted = predicted * 0.80;
      }

      finalPercent = Math.min(98, Math.max(8, Math.round(predicted)));
      estimatedInside = Math.round((finalPercent / 100) * site.maxCapacity);

      const stdDev = calculateStdDev(pastValues, baselineMean);
      const margin = Math.round(1.645 * stdDev);
      minPercent = Math.max(5, finalPercent - margin);
      maxPercent = Math.min(98, finalPercent + margin);
    }

    const level = isClosedDay
      ? { key: "CLOSED", label: "Closed", badgeColor: "#64748b", description: profile.closureReason }
      : getCrowdLevel(finalPercent);

    forecast.push({
      hour,
      timeLabel: formatHourLabel(hour),
      percent: finalPercent,
      estimatedInside,
      minPercent,
      maxPercent,
      confidence: confidenceLabel,
      level,
      rainExpected,
      comfortScore,
      source: isClosedDay ? "SCHEDULED_CLOSURE" : hasExactHistory ? "RECORDED_ARCHIVE" : "PREDICTED",
    });
  }

  // 7. Calculate Day's Overall Average & Peak Occupancy
  const avgOccupancy = isClosedDay
    ? 0
    : Math.round(forecast.reduce((sum, h) => sum + h.percent, 0) / forecast.length);

  const peakHourItem = isClosedDay
    ? null
    : [...forecast].sort((a, b) => b.percent - a.percent)[0];

  const peakOccupancy = isClosedDay ? 0 : peakHourItem ? peakHourItem.percent : avgOccupancy;
  const overallCrowdLevel = isClosedDay
    ? { key: "CLOSED", label: "Closed", badgeColor: "#64748b", description: profile.closureReason }
    : getCrowdLevel(peakOccupancy);

  // Expected visitor count throughout the day (turnstile daily aggregate estimation based on daily throughput capacity)
  const dailyCapacity = profile.dailyThroughputCapacity || Math.round(site.maxCapacity * 3.5);
  const estDailyVisitors = Math.round((avgOccupancy / 100) * dailyCapacity);
  const estDailyVisitorsMin = isClosedDay ? 0 : Math.round(estDailyVisitors * 0.88);
  const estDailyVisitorsMax = isClosedDay ? 0 : Math.round(estDailyVisitors * 1.12);

  // 8. Compute Candidate 2-Hour Windows strictly within Valid Operating Hours
  const candidateWindows = [];
  if (!isClosedDay && forecast.length >= 2) {
    for (let i = 0; i < forecast.length - 1; i++) {
      const hStart = forecast[i].hour;
      const hEnd = hStart + 2;
      // Window must start >= openHour and end <= closeDecimal
      if (hStart >= openHour && hEnd <= closeDecimal + 0.15) {
        const nextHourItem = forecast.find((f) => f.hour === hStart + 1);
        if (nextHourItem) {
          const avgPct = Math.round((forecast[i].percent + nextHourItem.percent) / 2);
          candidateWindows.push({
            startHour: hStart,
            endHour: hEnd,
            avgPercent: avgPct,
            timeSlot: `${formatHourLabel(hStart)} – ${formatHourLabel(hEnd)}`,
          });
        }
      }
    }
  }

  // Sort candidate windows by crowd ascending (lowest crowd first)
  const sortedByCrowd = [...candidateWindows].sort((a, b) => a.avgPercent - b.avgPercent);

  // If destination profile has an explicit bestVisitingHours that aligns with open hours and is reasonably low, prefer it
  let primaryBest = sortedByCrowd[0] || null;
  if (profile.bestVisitingHours && candidateWindows.length > 0) {
    const profilePreferred = candidateWindows.find((w) => w.timeSlot === profile.bestVisitingHours);
    if (profilePreferred && profilePreferred.avgPercent <= (sortedByCrowd[0].avgPercent + 8)) {
      primaryBest = profilePreferred;
    }
  }

  const bestWindowStart = primaryBest ? primaryBest.startHour : openHour;
  const bestWindowEnd = primaryBest ? primaryBest.endHour : openHour + 2;
  const bestTimeStr = isClosedDay
    ? "Closed All Day"
    : primaryBest?.timeSlot || `${formatHourLabel(bestWindowStart)} – ${formatHourLabel(bestWindowEnd)}`;
  const avgCrowdInBestWindow = isClosedDay ? 0 : (primaryBest?.avgPercent || avgOccupancy);

  // Alternative Lower-Crowd Window (non-overlapping with primary best window: diff >= 2 hours)
  const alternativeCandidate = sortedByCrowd.find(
    (w) => primaryBest && Math.abs(w.startHour - primaryBest.startHour) >= 2
  ) || null;

  const altTimeStr = isClosedDay
    ? "Closed All Day"
    : alternativeCandidate?.timeSlot || "Not Applicable";
  const altCrowdPercent = isClosedDay ? 0 : (alternativeCandidate?.avgPercent || 0);

  // 9. Compute Peak 2-Hour Window (Highest Consecutive Crowd)
  const sortedPeak = [...candidateWindows].sort((a, b) => b.avgPercent - a.avgPercent);
  let primaryPeak = sortedPeak[0] || null;
  if (profile.peakVisitingHours && candidateWindows.length > 0) {
    const profilePeak = candidateWindows.find((w) => w.timeSlot === profile.peakVisitingHours);
    if (profilePeak) {
      primaryPeak = profilePeak;
    }
  }

  const peakWindowStart = primaryPeak ? primaryPeak.startHour : 12;
  const peakWindowEnd = primaryPeak ? primaryPeak.endHour : 14;
  const peakTimeStr = isClosedDay
    ? "Closed All Day"
    : primaryPeak?.timeSlot || `${formatHourLabel(peakWindowStart)} – ${formatHourLabel(peakWindowEnd)}`;
  const peakAvgOccupancy = isClosedDay ? 0 : (primaryPeak?.avgPercent || peakOccupancy);

  // 10. Multi-Factor Breakdown Parameters
  const factors = {
    dayOfWeek: {
      name: targetDate.toLocaleDateString("en-US", { weekday: "long" }),
      isWeekend,
      multiplier: isClosedDay ? 0 : weekendMultiplier,
      impactLabel: isClosedDay
        ? "0% (Weekly Maintenance Closure)"
        : isWeekend
        ? `+${Math.round((weekendMultiplier - 1) * 100)}% (Weekend Surge)`
        : "Standard Mid-Week Period",
      status: isClosedDay ? "CLOSED" : isWeekend ? "HIGH_IMPACT" : "CALM",
    },
    festival: {
      isHoliday: holidayInfo.isHoliday,
      name: holidayInfo.name || "None",
      category: holidayInfo.category || "STANDARD_DAY",
      multiplier: holidayMultiplier,
      impactLabel: holidayInfo.isHoliday
        ? `+${Math.round((holidayMultiplier - 1) * 100)}% (${holidayInfo.name})`
        : "Standard non-holiday operating day",
      isDestinationSpecific: holidayInfo.isDestinationSpecific,
      destinationNote: holidayInfo.destinationNote,
      source: holidayInfo.source,
      verificationStatus: holidayInfo.verificationStatus,
      status: holidayInfo.isHoliday ? "PEAK_EVENT" : "NORMAL",
    },
    season: {
      seasonName: seasonalFactor.label,
      multiplier: seasonalFactor.multiplier,
      isPeak: seasonalFactor.isPeak,
      impactLabel: seasonalFactor.isPeak
        ? `+${Math.round((seasonalFactor.multiplier - 1) * 100)}% (${seasonalFactor.label})`
        : `${Math.round((seasonalFactor.multiplier - 1) * 100)}% (${seasonalFactor.label})`,
      description: seasonalFactor.description,
      status: seasonalFactor.isPeak ? "PEAK_SEASON" : "MODERATE_SEASON",
    },
    historicalBaseline: {
      sampleRecordsCount: hasExactHistory ? exactHistoryRecords.length : dayOfWeekHistory.length,
      historicalRecorded: hasExactHistory,
      baselineOccupancy: profile.baselineOccupancy,
      description: hasExactHistory
        ? `Derived directly from ${exactHistoryRecords.length} hourly turnstile records on this exact date.`
        : `Constructed from destination-specific baseline (${profile.baselineOccupancy}%) and ${dayOfWeekHistory.length} historical ${targetDate.toLocaleDateString("en-US", { weekday: "long" })} records.`,
      verifiedDataset: verifiedDataset ? {
        source: verifiedDataset.officialSource,
        citation: verifiedDataset.citation,
        annualAverage: verifiedDataset.averageDailyVisitors,
        verificationStatus: verifiedDataset.verificationStatus,
      } : null,
    },
    weather: {
      temperature: weather.temperature,
      isRain: weather.isRain,
      comfortScore: weather.comfort,
      description: weather.description,
      isEstimate: isWeatherEstimate,
      impactLabel: weather.isRain
        ? "Rain expected: lowers outdoor tourist density by ~25%"
        : weather.temperature > 34
        ? "Afternoon heat: reduces footfall during 12 PM - 3 PM"
        : "Pleasant climate: optimal viewing comfort",
    },
  };

  // 11. Generate Contextual AI / Deterministic Advisory
  const advisory = await generateCrowdAdvisory({
    siteName: site.name,
    siteSlug: site.slug,
    targetDate: dateStr,
    dayName: targetDate.toLocaleDateString("en-US", { weekday: "long" }),
    isWeekend,
    isClosed: isClosedDay,
    closureReason: profile.closureReason,
    crowdLevel: overallCrowdLevel,
    occupancyPercent: peakOccupancy,
    bestTime: { timeSlot: bestTimeStr },
    peakHours: { timeSlot: peakTimeStr },
    holiday: holidayInfo,
    weather,
    seasonalFactor,
    estDailyVisitorsMin,
    estDailyVisitorsMax,
  }, options);

  // 12. Alternative Lower-Crowd Dates
  const alternativeDates = [];
  if (!isPastDate) {
    for (let offset = -4; offset <= 4; offset++) {
      if (offset === 0) continue;
      const altD = new Date(targetDate);
      altD.setUTCDate(altD.getUTCDate() + offset);
      const altDateStr = altD.toISOString().split("T")[0];
      if (altDateStr < todayStr) continue;

      const altDayOfWeek = altD.getUTCDay();
      // Skip if alternate day is destination's weekly closure day
      if (profile.weeklyClosureDay !== null && altDayOfWeek === profile.weeklyClosureDay) {
        continue;
      }

      const altIsWeekend = altDayOfWeek === 0 || altDayOfWeek === 6;
      const altHoliday = isNationalHoliday(altDateStr, site.slug);
      const altSeasonal = getDestinationSeasonalFactor(site.slug, altD.getUTCMonth());

      const altWeekendMult = altDayOfWeek === 0
        ? (profile.sundayMultiplier || profile.weekendMultiplier * 1.05)
        : altDayOfWeek === 6
        ? profile.weekendMultiplier
        : 1.0;

      const altHolidayMult = altHoliday.isHoliday ? (altHoliday.surgeMultiplier || 1.40) : 1.0;

      const altEstimatedPeak = Math.min(
        95,
        Math.max(12, Math.round(profile.baselineOccupancy * altWeekendMult * altHolidayMult * altSeasonal.multiplier))
      );

      // Recommend if crowd is lower or if target date was closed
      if (isClosedDay || altEstimatedPeak < peakOccupancy - 6) {
        const delta = isClosedDay
          ? 100
          : Math.round(((peakOccupancy - altEstimatedPeak) / peakOccupancy) * 100);

        alternativeDates.push({
          dateStr: altDateStr,
          dayName: altD.toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" }),
          occupancyPercent: altEstimatedPeak,
          crowdLevel: getCrowdLevel(altEstimatedPeak),
          calmerPercent: delta,
          reason: isClosedDay
            ? "Open operational day"
            : altIsWeekend
            ? "Moderate weekend schedule"
            : "Calmer mid-week day",
        });
      }
    }
  }

  alternativeDates.sort((a, b) => a.occupancyPercent - b.occupancyPercent);

  // Data authenticity classification
  const dataType = isClosedDay ? "SCHEDULED_CLOSURE" : (hasExactHistory ? "ACTUAL" : "PREDICTED");

  return {
    siteId: site.id,
    siteName: site.name,
    siteSlug: site.slug,
    date: dateStr,
    dayName: targetDate.toLocaleDateString("en-US", { weekday: "long" }),
    year,
    month: month + 1,
    isPastDate,
    isToday,
    isFutureDate,
    isWeekend,
    isClosed: isClosedDay,
    closureReason: isClosedDay ? profile.closureReason : null,
    isHistoricalRecorded: hasExactHistory,
    dataType,
    confidence: {
      score: confidenceScore,
      label: confidenceLabel,
      description: hasExactHistory
        ? "Derived from actual recorded ASI turnstile telemetry."
        : isClosedDay
        ? "Scheduled weekly maintenance closure."
        : diffDays <= 14
        ? "High confidence combining live meteorological forecast, gazetted calendar, and historical time-series."
        : "Estimated model based on historical seasonal cycles and regional festival calendars.",
    },
    crowdLevel: overallCrowdLevel,
    occupancyPercent: peakOccupancy,
    avgOccupancyPercent: avgOccupancy,
    estimatedVisitorsRange: {
      min: estDailyVisitorsMin,
      max: estDailyVisitorsMax,
      formatted: isClosedDay ? "0 (Closed)" : `~${estDailyVisitorsMin.toLocaleString()} – ${estDailyVisitorsMax.toLocaleString()} visitors`,
    },
    capacity: {
      maxSimultaneousCapacity: site.maxCapacity,
      dailyThroughputCapacity: profile.dailyThroughputCapacity || Math.round(site.maxCapacity * 2.5),
    },
    bestTime: {
      timeSlot: bestTimeStr,
      avgPercent: avgCrowdInBestWindow,
      crowdLevel: isClosedDay ? overallCrowdLevel : getCrowdLevel(avgCrowdInBestWindow),
      reason: isClosedDay ? profile.closureReason : profile.bestVisitingReason,
    },
    alternativeWindow: {
      timeSlot: altTimeStr,
      avgPercent: altCrowdPercent,
      crowdLevel: isClosedDay ? overallCrowdLevel : getCrowdLevel(altCrowdPercent),
      reason: isClosedDay
        ? profile.closureReason
        : alternativeCandidate
        ? "Alternative lower-crowd window providing comfortable viewing with reduced queues."
        : "Single optimal operating window recommended for this destination schedule.",
    },
    peakHours: {
      timeSlot: peakTimeStr,
      occupancyPercent: peakAvgOccupancy,
      reason: isClosedDay ? profile.closureReason : profile.peakVisitingReason,
    },
    factors,
    advisory,
    explanation: advisory.summary,
    alternativeDates: alternativeDates.slice(0, 3),
    forecast,
    weather: {
      temperature: weather.temperature,
      description: weather.description,
      comfort: weather.comfort,
      isRain: weather.isRain,
      isEstimate: isWeatherEstimate,
      source: isWeatherEstimate ? "CLIMATE_ESTIMATE" : "FORECAST_EXTERNAL",
    },
    holiday: holidayInfo,
    verifiedDataset: verifiedDataset ? {
      officialSource: verifiedDataset.officialSource,
      citation: verifiedDataset.citation,
      averageDailyVisitors: verifiedDataset.averageDailyVisitors,
      peakDayVisitors: verifiedDataset.peakDayVisitors,
      verificationStatus: verifiedDataset.verificationStatus,
    } : null,
    modelSummary: {
      type: hasExactHistory ? "Archival Grounded Record" : "Destination-Calibrated Multi-Factor Intelligence Engine",
      dataTransparency: hasExactHistory
        ? "Historical records from ASI database."
        : "Future crowd densities are statistical estimates based on verified factors, not live entry turnstile stock.",
    },
    generatedAt: new Date().toISOString(),
  };
}
