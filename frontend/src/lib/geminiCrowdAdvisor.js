// frontend/src/lib/geminiCrowdAdvisor.js
// Contextual Intelligence Layer Powered by Google Gemini
// Provides natural-language crowd advisories, cultural event context, and visiting recommendations.
//
// STRICT SAFETY & TRANSPARENCY CONSTRAINTS:
// 1. Gemini acts ONLY as a contextual explanation layer, NEVER as a source of numerical measurements.
// 2. Numerical visitor forecasts are computed by the deterministic engine; Gemini explains the WHY.
// 3. If Gemini is unavailable, offline, or times out, the system seamlessly serves authentic
//    deterministic rule-based advisories without failing.

import { callGemini, hasConfiguredGeminiKey } from "./gemini.js";

/**
 * Deterministic rule-based fallback advisory when Gemini is unavailable or skipped.
 */
export function getDeterministicAdvisory({
  siteName,
  isClosed,
  closureReason,
  crowdLevel,
  occupancyPercent,
  bestTime,
  holiday,
  isWeekend,
  weather,
  seasonalFactor,
}) {
  if (isClosed) {
    return {
      summary: `${siteName} is scheduled to be closed on this date. ${closureReason || "Routine weekly maintenance."}`,
      demandDrivers: [closureReason || "Scheduled weekly closure day."],
      visitingTip: "Please reschedule your visit for the following operational day or select an alternative nearby heritage site.",
      eventContext: null,
      isAiGenerated: false,
      source: "Deterministic Heritage Advisory Engine",
    };
  }

  const drivers = [];
  if (holiday?.isHoliday) {
    drivers.push(
      holiday.destinationNote ||
      `Elevated visitor demand associated with ${holiday.name} (${holiday.category || "Gazetted Event"}).`
    );
  }
  if (isWeekend) {
    drivers.push("Weekend family outings and domestic excursion circuits significantly elevate midday visitor arrivals.");
  } else {
    drivers.push("Mid-week operational schedule offers calmer viewing corridors and shorter turnstile security queues.");
  }
  if (seasonalFactor?.isPeak) {
    drivers.push(`${seasonalFactor.label}: Peak tourism season with favorable outdoor climate across the region.`);
  }
  if (weather?.isRain) {
    drivers.push("Anticipated rain showers dampen casual outdoor monument walking and plaza congestion.");
  }

  const tip = bestTime?.timeSlot
    ? `For the lowest turnstile wait times and optimal viewing comfort, arrive between ${bestTime.timeSlot}.`
    : "Early morning visits (08:00 AM – 10:00 AM) consistently experience the shortest admission queues.";

  const eventExplanation = holiday?.isHoliday
    ? `${holiday.name}: ${holiday.destinationNote || holiday.description || "Official observance with higher anticipated regional pilgrimage or leisure footfall."}`
    : "No major gazetted festivals recorded on this date; footfall follows seasonal and day-of-week baselines.";

  return {
    summary: `Predicted ${crowdLevel?.label?.toLowerCase() || "moderate"} crowd level (${occupancyPercent}% peak occupancy) driven by ${isWeekend ? "weekend travel" : "weekday patterns"}${holiday?.isHoliday ? ` and ${holiday.name}` : ""}.`,
    demandDrivers: drivers,
    visitingTip: tip,
    eventContext: eventExplanation,
    isAiGenerated: false,
    source: "Deterministic Heritage Advisory Engine",
  };
}

/**
 * Generates an enriched contextual advisory using Google Gemini with reliable deterministic fallback.
 *
 * @param {object} contextData - Validated deterministic prediction context
 * @returns {Promise<object>} Structured advisory
 */
export async function generateCrowdAdvisory(contextData, { skipAi = false } = {}) {
  const {
    siteName,
    siteSlug,
    targetDate,
    dayName,
    isWeekend,
    isClosed,
    closureReason,
    crowdLevel,
    occupancyPercent,
    bestTime,
    peakHours,
    holiday,
    weather,
    seasonalFactor,
  } = contextData;

  // Immediate deterministic return if site is closed or skipAi flag is set
  if (isClosed || skipAi || contextData.skipAi) {
    return getDeterministicAdvisory(contextData);
  }

  // Check if at least one Gemini API key is configured
  if (!hasConfiguredGeminiKey()) {
    return getDeterministicAdvisory(contextData);
  }

  const prompt = `You are HeritageSmart's Cultural Contextual Intelligence Layer.
Analyze this verified heritage destination crowd forecast and produce a tourist-friendly advisory.

DESTINATION: ${siteName} (${siteSlug})
TARGET DATE: ${targetDate} (${dayName})
WEEKEND: ${isWeekend ? "Yes" : "No"}
PREDICTED PEAK OCCUPANCY: ${occupancyPercent}% (${crowdLevel?.label || "Moderate"})
RECOMMENDED GREEN WINDOW: ${bestTime?.timeSlot || "08:00 AM – 10:00 AM"}
PEAK CONGESTION WINDOW: ${peakHours?.timeSlot || "12:00 PM – 02:00 PM"}
HOLIDAY / FESTIVAL: ${holiday?.isHoliday ? `${holiday.name} (${holiday.category || "Festival"})` : "None"}
FESTIVAL NOTE: ${holiday?.destinationNote || "None"}
SEASON: ${seasonalFactor?.label || "Standard"} (${seasonalFactor?.isPeak ? "Peak Tourism" : "Normal"})
WEATHER: ${weather?.description || "Pleasant"}, Temp: ${weather?.temperature ?? 24}°C, Rain: ${weather?.isRain ? "Yes" : "No"}

CRITICAL CONSTRAINTS:
1. Do NOT invent new numbers, percentages, or statistics.
2. Return strictly valid JSON with no markdown wrapping and no backticks.
3. Follow this exact JSON schema:
{
  "summary": "1 concise sentence explaining the predicted crowd level and its primary cause.",
  "demandDrivers": ["2-3 specific historical, cultural, or meteorological reasons explaining footfall."],
  "visitingTip": "1 practical actionable tip for tourists (e.g. entry gates, clothing, best hour).",
  "eventContext": "Brief 1-sentence cultural explanation of the festival or season."
}`;

  try {
    const rawResponse = await callGemini(prompt, {
      temperature: 0.2, // Low temperature for factual consistency
      systemInstruction: "You are an authoritative Indian heritage tourism intelligence engine. Return strictly valid JSON only.",
    });

    // Parse structured JSON
    let cleaned = rawResponse.trim();
    if (cleaned.startsWith("```json")) {
      cleaned = cleaned.replace(/^```json\s*/i, "").replace(/```$/, "").trim();
    } else if (cleaned.startsWith("```")) {
      cleaned = cleaned.replace(/^```\s*/, "").replace(/```$/, "").trim();
    }

    const parsed = JSON.parse(cleaned);

    if (parsed.summary && Array.isArray(parsed.demandDrivers)) {
      return {
        summary: parsed.summary,
        demandDrivers: parsed.demandDrivers,
        visitingTip: parsed.visitingTip || getDeterministicAdvisory(contextData).visitingTip,
        eventContext: parsed.eventContext || getDeterministicAdvisory(contextData).eventContext,
        isAiGenerated: true,
        source: "Google Gemini Contextual Intelligence (gemini-3.8-flash)",
      };
    }
    return getDeterministicAdvisory(contextData);
  } catch (err) {
    console.warn(`[Gemini Crowd Advisor] Context generation fallback: ${err.message}`);
    return getDeterministicAdvisory(contextData);
  }
}
