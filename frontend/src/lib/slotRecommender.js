// lib/slotRecommender.js
// Smart Time-Slot Multi-Objective Optimization Engine
// Evaluates and ranks time slots considering:
// 1. Time-of-day preferences (All Day, Morning, Afternoon, Evening)
// 2. Weather comfort & temperature optimization (Avoid Peak Heat)
// 3. Family-friendly conditions (lower crowd, mild weather, child-friendly hours, seat capacity)
// 4. Actual ticket inventory and destination operating hours (openingTime / closingTime)
//
// Formulation:
// Score = w_pref * preferenceMatch + w_crowd * (1 - normOccupancy) + w_weather * weatherComfort + w_seats * seatRatio

import { parseSlotTime } from "./slotTime.js";
import { getPredictiveCrowdForecast } from "./forecast.js";
import { getAllDestinations } from "./destinationService.js";

/**
 * Standard Multi-Objective Weights
 */
export const RECOMMENDER_WEIGHTS = {
  // Default weights when no specific preferences are selected (All Day, no toggles)
  default: {
    w_crowd: 0.45,   // 45% weight: Low predicted crowd density
    w_weather: 0.25, // 25% weight: Outdoor weather comfort
    w_seats: 0.20,   // 20% weight: Ticket availability margin
    w_pref: 0.10,    // 10% weight: Baseline operational affinity
  },
  // Targeted weights when user specifies active preferences (Morning/Afternoon/Evening, Avoid Heat, Family)
  targeted: {
    w_pref: 0.40,    // 40% weight: Explicit tourist preference alignment
    w_crowd: 0.25,   // 25% weight: Low predicted crowd density
    w_weather: 0.20, // 20% weight: Weather and temperature comfort
    w_seats: 0.15,   // 15% weight: Ticket availability margin
  },
};

/**
 * Converts formatted time string (e.g. "06:00 AM", "05:30 PM") into minutes from midnight.
 */
function timeToMinutes(timeStr) {
  if (!timeStr) return null;
  const parsed = parseSlotTime(timeStr);
  return parsed.hours * 60 + parsed.minutes;
}

/**
 * Categorizes a 24-hour hour index into time-of-day period:
 * - Morning: 06:00 to 11:59 (hours 6 through 11)
 * - Afternoon: 12:00 to 15:59 (hours 12 through 15)
 * - Evening: 16:00 onwards (hours 16 through 22)
 */
export function getTimeOfDayCategory(hour) {
  if (hour >= 6 && hour < 12) return "morning";
  if (hour >= 12 && hour < 16) return "afternoon";
  return "evening";
}

/**
 * Evaluates whether a slot falls strictly within destination operating hours.
 */
function checkOperatingHours(startTimeStr, endTimeStr, site = null) {
  if (!site) return { isOutsideHours: false, reason: null };

  const slotStartMin = timeToMinutes(startTimeStr);
  const openMin = timeToMinutes(site.openingTime);
  const closeMin = timeToMinutes(site.closingTime);

  // If slot begins significantly before monument gates open (with 15 min buffer)
  if (openMin !== null && slotStartMin !== null && slotStartMin < openMin - 15) {
    return {
      isOutsideHours: true,
      reason: `Opens at ${site.openingTime}`,
    };
  }

  // If slot begins at or after monument closing time
  if (closeMin !== null && slotStartMin !== null && slotStartMin >= closeMin) {
    return {
      isOutsideHours: true,
      reason: `Closes at ${site.closingTime}`,
    };
  }

  return { isOutsideHours: false, reason: null };
}

/**
 * Computes multi-factor preference match (0.0 to 1.0) incorporating:
 * - Time-of-day category matching (morning, afternoon, evening)
 * - Avoid Peak Heat (using hourly temperature & solar window from Open-Meteo)
 * - Family with Kids (moderate hours, comfortable weather, manageable crowd, seat inventory)
 */
function evaluatePreferenceMatch(slotHour, weatherHour, predictedOccupancyPercent, availableSeats, preferences = {}) {
  const { timeOfDay, avoidHeat, familyWithKids } = preferences;
  const slotPeriod = getTimeOfDayCategory(slotHour);

  // 1. Time-of-Day Match
  let timeMatch = 1.0;
  const hasTimePref = timeOfDay && timeOfDay !== "all";

  if (hasTimePref) {
    if (slotPeriod === timeOfDay) {
      timeMatch = 1.0;
      // Slight bonus for prime window within period
      if (timeOfDay === "morning" && slotHour >= 7 && slotHour <= 9) {
        timeMatch += 0.05; // Peaceful early morning
      } else if (timeOfDay === "afternoon" && slotHour >= 12 && slotHour <= 14) {
        timeMatch += 0.05; // Early afternoon window
      } else if (timeOfDay === "evening" && slotHour >= 16 && slotHour <= 17) {
        timeMatch += 0.05; // Golden hour
      }
    } else {
      // Slot does not match user's explicit time preference
      timeMatch = 0.02;
    }
  }

  // 2. Avoid Peak Heat Preference
  let heatMatch = 1.0;
  if (avoidHeat) {
    const temp = weatherHour?.temperature ?? 26;

    if (temp <= 24) {
      heatMatch = 1.0; // Cool & ideal
    } else if (temp <= 28) {
      heatMatch = 0.85; // Moderate
    } else if (temp <= 32) {
      heatMatch = 0.50; // Warm
    } else {
      heatMatch = 0.20; // High heat penalty
    }

    // Solar noon penalty: 12:00 PM – 03:00 PM has highest UV and thermal radiation
    if (slotHour >= 12 && slotHour <= 14) {
      heatMatch = Math.max(0.1, heatMatch - 0.25);
    } else if (slotHour < 10 || slotHour >= 16) {
      // Early morning or late afternoon sun angle is gentler
      heatMatch = Math.min(1.0, heatMatch + 0.15);
    }
  }

  // 3. Family with Kids Preference
  let familyMatch = 1.0;
  if (familyWithKids) {
    const temp = weatherHour?.temperature ?? 26;
    const rain = weatherHour?.rain ?? 0;

    // Crowd penalty: heavy crowds are stressful and hazardous for young children
    if (predictedOccupancyPercent <= 35) {
      familyMatch += 0.20;
    } else if (predictedOccupancyPercent > 60) {
      familyMatch -= 0.30;
    }

    // Weather & Temperature for children
    if (temp >= 19 && temp <= 27 && rain === 0) {
      familyMatch += 0.15;
    } else if (temp > 30) {
      familyMatch -= 0.25; // Heat exhaustion risk for kids
    }

    if (rain > 0) {
      familyMatch -= 0.35; // Wet walkways with kids
    }

    // Kid-friendly schedule: avoid harsh midday sun and late evenings
    if (slotHour >= 8 && slotHour <= 11) {
      familyMatch += 0.20; // Prime morning window for families
    } else if (slotHour >= 15 && slotHour <= 17) {
      familyMatch += 0.15; // Afternoon post-nap window
    } else if (slotHour >= 12 && slotHour <= 14) {
      familyMatch -= 0.25; // Peak noon sun
    } else if (slotHour >= 18) {
      familyMatch -= 0.20; // Late evening bedtime window
    }

    // Capacity: Families need multiple tickets
    if (availableSeats < 5) {
      familyMatch -= 0.20;
    }
  }

  // Composite Preference Product
  let combined = timeMatch;
  if (avoidHeat) combined *= heatMatch;
  if (familyWithKids) combined = combined * 0.7 + familyMatch * 0.3;

  return Math.max(0.01, Math.min(1.0, Math.round(combined * 100) / 100));
}

/**
 * Builds an authentic, data-grounded explanation explaining why a slot is recommended.
 */
function buildRecommendationReason({
  slotHour,
  slotPeriod,
  predictedOccupancyPercent,
  weatherHour,
  availableSeats,
  isGreenHour,
  preferences = {},
  site = null,
}) {
  const { timeOfDay, avoidHeat, familyWithKids } = preferences;
  const temp = weatherHour?.temperature ? Math.round(weatherHour.temperature) : 26;
  const weatherDesc = weatherHour?.description?.toLowerCase() || "pleasant";

  const components = [];

  // Crowd Context (honest assessment)
  if (predictedOccupancyPercent <= 35) {
    components.push(`Low crowd (${predictedOccupancyPercent}%)`);
  } else if (predictedOccupancyPercent <= 55) {
    components.push(`Moderate crowd (${predictedOccupancyPercent}%)`);
  } else {
    components.push(`Elevated footfall (${predictedOccupancyPercent}% expected)`);
  }

  // Weather & Temperature Context
  if (avoidHeat) {
    if (temp <= 25) {
      components.push(`cooler ${temp}°C outdoor temperature avoiding peak heat`);
    } else if (slotHour < 10 || slotHour >= 16) {
      components.push(`gentler sun angle and ${temp}°C conditions`);
    } else {
      components.push(`warmer midday (${temp}°C)`);
    }
  } else if (temp <= 26 && weatherHour?.rain === 0) {
    components.push(`comfortable ${temp}°C weather`);
  } else if (weatherHour?.rain > 0) {
    components.push(`potential light rain (${temp}°C)`);
  }

  // Family Context
  if (familyWithKids) {
    if (predictedOccupancyPercent <= 45 && temp <= 28) {
      components.push("ideal walking conditions for families with children");
    } else {
      components.push("manageable family entry window");
    }
  }

  // Time Period Specific Touch
  if (timeOfDay === "morning" && slotHour <= 9) {
    components.push("optimal morning photography light");
  } else if (timeOfDay === "afternoon") {
    if (temp > 30) {
      components.push("afternoon window; sunscreen and water recommended");
    } else {
      components.push("stable afternoon viewing corridor");
    }
  } else if (timeOfDay === "evening") {
    if (site?.closingTime) {
      components.push(`scenic golden hour before ${site.closingTime} closing`);
    } else {
      components.push("scenic golden hour before dusk");
    }
  }

  // Assemble into coherent narrative
  if (components.length >= 2) {
    return `${components[0]} and ${components.slice(1).join(", ")}.`;
  }
  return `${components[0] || "Standard operational entry window"} with ${availableSeats} tickets available.`;
}

/**
 * Scores and ranks time slots for a heritage destination.
 *
 * @param {Array} slots - Array of TimeSlot records (with capacity, booked)
 * @param {Object} forecastData - Predictive crowd forecast from lib/forecast.js
 * @param {Object} weatherData - Meteorological data from lib/weather.js
 * @param {Object} preferences - Tourist preferences { timeOfDay, avoidHeat, familyWithKids, site }
 * @param {Object} siteParam - Optional site object { openingTime, closingTime, maxCapacity, name }
 */
export function rankRecommendedSlots(slots, forecastData, weatherData, preferences = {}, siteParam = null) {
  if (!Array.isArray(slots) || slots.length === 0) return [];

  const site = siteParam || preferences.site || null;
  const hasTimePref = preferences.timeOfDay && preferences.timeOfDay !== "all";
  const hasExtraFilter = Boolean(preferences.avoidHeat) || Boolean(preferences.familyWithKids);
  const isTargeted = hasTimePref || hasExtraFilter;

  const weights = isTargeted ? RECOMMENDER_WEIGHTS.targeted : RECOMMENDER_WEIGHTS.default;
  const { w_crowd, w_seats, w_weather, w_pref } = weights;

  const scoredSlots = slots.map((slot) => {
    const startParsed = parseSlotTime(slot.startTime);
    const slotHour = startParsed.hours;
    const slotPeriod = getTimeOfDayCategory(slotHour);

    // 1. Operating Hours Verification
    const { isOutsideHours, reason: outsideReason } = checkOperatingHours(
      slot.startTime,
      slot.endTime,
      site
    );

    // 2. Predicted Occupancy
    const matchingForecast = forecastData?.forecast?.find((f) => f.hour === slotHour);
    const predictedOccupancyPercent = matchingForecast ? matchingForecast.percent : 50;
    const normOccupancy = predictedOccupancyPercent / 100;
    const crowdScore = Math.max(0, 1.0 - normOccupancy);

    // 3. Ticket Availability (Real Database Counts)
    const availableSeats = Math.max(0, slot.capacity - slot.booked);
    const isFull = availableSeats <= 0 || slot.booked >= slot.capacity;
    const seatRatio = slot.capacity > 0 ? availableSeats / slot.capacity : 0;

    // 4. Weather & Temperature Comfort
    const matchingWeather = weatherData?.hourly?.find((w) => w.hour === slotHour);
    const weatherComfort = matchingWeather ? matchingWeather.comfort : 0.8;
    const temperature = matchingWeather?.temperature ?? 26;

    // 5. Multi-factor Preference Matching
    const preferenceMatch = evaluatePreferenceMatch(
      slotHour,
      matchingWeather,
      predictedOccupancyPercent,
      availableSeats,
      preferences
    );

    // 6. Composite Linear Score
    // Closed or full slots get 0 recommendation score
    let compositeScore = 0;
    if (!isOutsideHours && !isFull) {
      compositeScore =
        w_pref * preferenceMatch +
        w_crowd * crowdScore +
        w_weather * weatherComfort +
        w_seats * seatRatio;
    }
    const roundedScore = Math.round(compositeScore * 100) / 100;

    // 7. Green Hours Check (occupancy <= 40%)
    const isGreenHour = !isOutsideHours && predictedOccupancyPercent <= 40;
    const peakForecastPercent = Math.max(
      ...(forecastData?.forecast?.map((f) => f.percent) || [75])
    );
    const crowdReduction = Math.max(15, peakForecastPercent - predictedOccupancyPercent);

    // 8. Recommendation Explanation
    const recommendationReason = buildRecommendationReason({
      slotHour,
      slotPeriod,
      predictedOccupancyPercent,
      weatherHour: matchingWeather,
      availableSeats,
      isGreenHour,
      preferences,
      site,
    });

    // Check if slot directly matches active preferences
    const matchesTimeOfDay = !hasTimePref || slotPeriod === preferences.timeOfDay;
    const matchesHeat = !preferences.avoidHeat || (temperature <= 28 && (slotHour < 12 || slotHour >= 15));
    const matchesFamily = !preferences.familyWithKids || (predictedOccupancyPercent <= 55 && temperature <= 29 && availableSeats >= 5);
    const matchesActivePreferences = matchesTimeOfDay && matchesHeat && matchesFamily && !isOutsideHours && !isFull;

    return {
      ...slot,
      slotHour,
      slotPeriod,
      timeOfDayCategory: slotPeriod,
      predictedOccupancyPercent,
      crowdLevel: matchingForecast ? matchingForecast.level : { label: "Moderate", badgeColor: "#f59e0b" },
      availableSeats,
      seatRatio: Math.round(seatRatio * 100),
      weatherComfort,
      temperature,
      score: roundedScore,
      isGreenHour,
      greenHourNudge: isGreenHour
        ? `Visiting at ${slot.startTime} is expected to be ${crowdReduction}% less crowded than peak hours.`
        : null,
      recommendationReason,
      isFull,
      isOutsideHours,
      outsideReason,
      matchesActivePreferences,
    };
  });

  // Sort slots by composite score descending
  scoredSlots.sort((a, b) => {
    // 1. Valid, non-full, open slots first
    if (a.isOutsideHours !== b.isOutsideHours) return a.isOutsideHours ? 1 : -1;
    if (a.isFull !== b.isFull) return a.isFull ? 1 : -1;

    // 2. If user selected a specific timeOfDay, matching slots come first
    if (hasTimePref) {
      const aMatches = a.slotPeriod === preferences.timeOfDay;
      const bMatches = b.slotPeriod === preferences.timeOfDay;
      if (aMatches !== bMatches) return aMatches ? -1 : 1;
    }

    // 3. By composite recommendation score
    return b.score - a.score;
  });

  // Assign Top Recommended badges
  // CRITICAL REQUIREMENT: If user selected Morning/Afternoon/Evening, top recommendations
  // MUST only be drawn from slots that match that timeOfDay!
  let rank = 1;
  return scoredSlots.map((slot) => {
    const matchesRequestedPeriod = !hasTimePref || slot.slotPeriod === preferences.timeOfDay;
    const isEligibleForTop = !slot.isFull && !slot.isOutsideHours && matchesRequestedPeriod && slot.score > 0.25;

    const isTopRecommended = isEligibleForTop && rank <= 3;
    if (isTopRecommended) rank++;

    return {
      ...slot,
      isRecommended: isTopRecommended,
      recommendationRank: isTopRecommended ? rank - 1 : null,
    };
  });
}

/**
 * Aggregates destination-specific visit window recommendations across all heritage sites.
 */
export async function getBestTimeToVisitRecommendations(targetDateStr = null, options = { skipAi: true }) {
  const sites = await getAllDestinations();

  const now = new Date();
  const todayStr = now.toISOString().split("T")[0];
  const dateStr = targetDateStr ? targetDateStr.trim().split("T")[0] : todayStr;
  const targetDate = new Date(`${dateStr}T12:00:00Z`);
  const dayOfWeek = targetDate.getUTCDay();
  const isWeekend = dayOfWeek === 0 || dayOfWeek === 6;

  const results = [];

  for (const site of sites) {
    try {
      const forecastData = await getPredictiveCrowdForecast(site.id, dateStr, options);
      if (!forecastData) continue;

      results.push({
        site: {
          id: site.id,
          slug: site.slug,
          name: site.name,
          city: site.city,
          state: site.state,
          category: site.category,
          openingTime: site.openingTime,
          closingTime: site.closingTime,
          maxCapacity: site.maxCapacity,
          imageUrl: site.imageUrl,
        },
        date: dateStr,
        dayName: forecastData.dayName,
        isWeekend,
        isClosed: forecastData.isClosed,
        closureReason: forecastData.closureReason,
        dataType: forecastData.dataType,
        confidence: forecastData.confidence,
        crowdLevel: forecastData.crowdLevel,
        avgOccupancyPercent: forecastData.avgOccupancyPercent,
        peakOccupancyPercent: forecastData.occupancyPercent,
        estimatedVisitorsRange: forecastData.estimatedVisitorsRange,
        capacity: forecastData.capacity,
        bestTime: forecastData.bestTime,
        alternativeWindow: forecastData.alternativeWindow,
        peakHours: forecastData.peakHours,
        advisory: forecastData.advisory,
        holiday: forecastData.holiday,
        weather: forecastData.weather,
      });
    } catch (err) {
      console.error(`Error computing best time for site ${site.slug}:`, err);
    }
  }

  return {
    date: dateStr,
    dayName: targetDate.toLocaleDateString("en-US", { weekday: "long", month: "short", day: "numeric", year: "numeric" }),
    isWeekend,
    totalDestinations: results.length,
    recommendations: results,
  };
}
