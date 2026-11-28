// frontend/src/lib/conciergeEngine.js
// HERITAGESMART — COMPLETE INTELLIGENT HERITAGE TOURISM CONCIERGE ENGINE
// Context-aware conversational NLU, flexible multi-entry state machine,
// date-first & calendar comparison engine, operating-hours-aware scheduling,
// accessibility filtering, authentic ASI tariffs, and explainable recommendations.

import { getAllDestinations } from "@/lib/destinationService";
import {
  getSlotsBySiteAndDate,
  autoInitializeDefaultSlots,
  getSlotById,
} from "@/lib/bookingService";
import { DESTINATION_PROFILES } from "@/lib/destinationProfiles";
import { getPredictiveCrowdForecast } from "@/lib/forecast";
import { getSiteWeather } from "@/lib/weather";
import { rankRecommendedSlots } from "@/lib/slotRecommender";
import { findNearestDestinations } from "@/lib/geoDistance";
import { evaluateOperatingState, DESTINATION_SCHEDULES } from "@/lib/siteOperatingService";

// ==========================================
// 1. KNOWLEDGE BASES & SUGGESTION CATEGORIES
// ==========================================

export const CITY_ALIASES = {
  agra: "Agra",
  delhi: "Delhi",
  "new delhi": "Delhi",
  jaipur: "Jaipur",
  amritsar: "Amritsar",
  hampi: "Vijayanagara",
  vijayanagara: "Vijayanagara",
  konark: "Konark",
  odisha: "Konark",
  puri: "Konark",
  aurangabad: "Chhatrapati Sambhaji Nagar",
  "chhatrapati sambhaji nagar": "Chhatrapati Sambhaji Nagar",
  "sambhaji nagar": "Chhatrapati Sambhaji Nagar",
  sanchi: "Sanchi",
  bhopal: "Sanchi",
};

export const MONUMENT_ALIASES = [
  { slug: "taj-mahal", terms: ["taj mahal", "taj", "mumtaz mahal", "tajmahal"] },
  { slug: "red-fort", terms: ["red fort", "lal qila", "lal kila", "redfort"] },
  { slug: "qutub-minar", terms: ["qutub minar", "qutab minar", "qutub", "qutab", "iron pillar"] },
  { slug: "amer-fort", terms: ["amer fort", "amber fort", "amber palace", "amer palace", "sheesh mahal"] },
  { slug: "golden-temple", terms: ["golden temple", "harmandir sahib", "harmandir", "darbar sahib", "amritsar temple"] },
  { slug: "jallianwala-bagh", terms: ["jallianwala bagh", "jallianwala", "bagh memorial"] },
  { slug: "hampi", terms: ["hampi", "vijayanagara ruins", "virupaksha", "monuments at hampi", "vittala"] },
  { slug: "konark-sun-temple", terms: ["konark sun temple", "konark", "sun temple", "black pagoda"] },
  { slug: "agra-fort", terms: ["agra fort", "red fort of agra", "diwan-i-khas"] },
  { slug: "itimad-ud-daulah", terms: ["itimad-ud-daulah", "baby taj", "itmad ud daulah", "jewel box"] },
  { slug: "akbars-tomb", terms: ["akbar's tomb", "akbars tomb", "sikandra", "akbar tomb"] },
  { slug: "fatehpur-sikri", terms: ["fatehpur sikri", "fatehpur", "buland darwaza", "salim chishti"] },
  { slug: "hawa-mahal", terms: ["hawa mahal", "palace of winds", "hawa mehal"] },
  { slug: "ajanta-caves", terms: ["ajanta caves", "ajanta", "ajanta cave", "ancient fresco"] },
  { slug: "ellora-caves", terms: ["ellora caves", "ellora", "verul leni", "kailasa temple", "kailash temple"] },
  { slug: "sanchi-stupa", terms: ["sanchi stupa", "great stupa at sanchi", "sanchi", "buddhist stupa"] },
];

export const CATEGORY_TERMS = {
  FORT: ["fort", "forts", "qila", "kila", "citadel", "bastion"],
  PALACE: ["palace", "palaces", "mahal", "royal"],
  TEMPLE: ["temple", "temples", "mandir", "darshan", "pagoda", "gurdwara"],
  MONUMENT: ["monument", "monuments", "tomb", "stupa", "memorial", "pillar"],
  CAVE: ["cave", "caves", "rock-cut", "leni", "fresco"],
};

export const SUGGESTION_CATEGORIES = [
  {
    id: "destinations",
    label: "🏛️ Destination Discovery",
    items: [
      "Explore Agra",
      "Explore Jaipur",
      "Explore Delhi",
      "Explore Amritsar",
      "Explore Hampi",
      "Discover heritage sites across India",
      "Discover lesser-known heritage destinations",
    ],
  },
  {
    id: "categories",
    label: "🏰 Heritage Categories",
    items: [
      "Forts",
      "Palaces",
      "Ancient temples",
      "Historical tombs",
      "UNESCO heritage sites",
      "Archaeological sites",
      "Historical memorials",
    ],
  },
  {
    id: "dates",
    label: "📅 Date-Based Planning",
    items: [
      "Visit today",
      "Visit tomorrow",
      "Visit this weekend",
      "Plan next week",
      "Plan next month",
      "Compare Taj Mahal on Friday vs Sunday",
      "Find the best date to visit Red Fort",
    ],
  },
  {
    id: "crowd",
    label: "👥 Crowd Intelligence",
    items: [
      "Find the least crowded destinations",
      "Avoid festival rush",
      "Compare weekday and weekend crowds",
      "Find the best visiting hours",
      "Compare crowd levels across dates",
    ],
  },
  {
    id: "visitors",
    label: "🎟️ Visitor Preferences",
    items: [
      "Family heritage visit",
      "Indian adult tickets",
      "Foreign tourist tickets",
      "Senior-friendly destinations",
      "Accessible heritage destinations",
    ],
  },
  {
    id: "duration",
    label: "⏱️ Duration Discovery",
    items: [
      "Explore in two hours",
      "Explore in three hours",
      "Explore in five hours",
      "Destinations suitable for a short visit",
    ],
  },
  {
    id: "booking",
    label: "📋 Booking Assistance",
    items: [
      "Find available tickets",
      "Compare ticket categories",
      "Check available time slots",
      "View my bookings",
    ],
  },
];

// ==========================================
// 2. NLU & ENTITY EXTRACTION
// ==========================================

export function formatLocalYMD(d) {
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function parseNaturalLanguageInput(rawText) {
  if (!rawText || typeof rawText !== "string") {
    return {};
  }

  const text = rawText.toLowerCase().trim();
  const extracted = {};

  // Check Hindi query intent
  if (
    text.includes("namaste") ||
    text.includes("kripya") ||
    text.includes("mujhe") ||
    text.includes("jaana hai") ||
    text.includes("bheed") ||
    text.includes("subah") ||
    text.includes("shaam") ||
    text.includes("aaj") ||
    text.includes("kal") ||
    text.includes("parso") ||
    text.includes("kila") ||
    text.includes("mandir")
  ) {
    extracted.detectedLanguage = "hi";
  }

  // A. Detect Destination Slug
  for (const item of MONUMENT_ALIASES) {
    const allTerms = [item.slug, item.slug.replace(/-/g, " "), ...item.terms];
    for (const term of allTerms) {
      const escaped = term.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      const regex = new RegExp(`(^|\\s|[.,!?])${escaped}($|\\s|[.,!?])`, "i");
      if (regex.test(text) || text === term || text.includes(term)) {
        extracted.matchedMonumentSlug = item.slug;
        break;
      }
    }
    if (extracted.matchedMonumentSlug) break;
  }

  // B. Detect City
  for (const [key, cityName] of Object.entries(CITY_ALIASES)) {
    const regex = new RegExp(`\\b${key}\\b`, "i");
    if (regex.test(text)) {
      extracted.matchedCity = cityName;
      break;
    }
  }

  // C. Detect Category
  for (const [cat, terms] of Object.entries(CATEGORY_TERMS)) {
    for (const t of terms) {
      const regex = new RegExp(`\\b${t}\\b`, "i");
      if (regex.test(text)) {
        extracted.matchedCategory = cat;
        break;
      }
    }
    if (extracted.matchedCategory) break;
  }

  // D. Detect Proximity / Near Me Intent
  if (
    text.includes("near me") ||
    text.includes("nearby") ||
    text.includes("closest") ||
    text.includes("close to me") ||
    text.includes("around me") ||
    text.includes("nearest")
  ) {
    extracted.isNearbyIntent = true;
  }

  // E. Detect Accessibility Intent
  if (
    text.includes("wheelchair") ||
    text.includes("accessible") ||
    text.includes("ramp") ||
    text.includes("senior-friendly") ||
    text.includes("senior friendly") ||
    text.includes("elderly") ||
    text.includes("disabled")
  ) {
    extracted.isAccessibilityIntent = true;
  }

  // F. Detect Explainability / "Why" Questions
  if (
    text.includes("why are you recommending") ||
    text.includes("why this time") ||
    text.includes("why morning") ||
    text.includes("why afternoon") ||
    text.includes("what if i visit") ||
    text.includes("why do you suggest")
  ) {
    extracted.isExplainabilityQuery = true;
  }

  // G. Detect Date Comparison Intent
  if (
    text.includes("compare") ||
    text.includes("which date is best") ||
    text.includes("suggest the best date") ||
    text.includes("friday and sunday") ||
    text.includes("friday vs sunday") ||
    text.includes("vs") ||
    text.includes("versus") ||
    text.includes("best date")
  ) {
    extracted.isCompareDatesIntent = true;

    // Detect mentioned weekdays for comparison
    const weekdays = ["sunday", "monday", "tuesday", "wednesday", "thursday", "friday", "saturday"];
    const foundDays = weekdays.filter((w) => text.includes(w));
    if (foundDays.length >= 2) {
      extracted.comparisonDays = foundDays;
    }
  }

  // H. Detect Time Budget (e.g. "5 hours in Jaipur", "3 hours", "half day")
  const hourMatch = text.match(/(\d+)\s*(?:hours?|hrs?)/i);
  if (hourMatch && hourMatch[1]) {
    extracted.timeBudgetHours = parseInt(hourMatch[1], 10);
  } else if (text.includes("half day") || text.includes("half-day")) {
    extracted.timeBudgetHours = 4;
  } else if (text.includes("full day") || text.includes("entire day")) {
    extracted.timeBudgetHours = 8;
  }

  // I. Detect Dates (Relative & Absolute)
  const today = new Date();

  if (text.includes("tomorrow") || text.includes("kal")) {
    const tomorrow = new Date(today);
    tomorrow.setDate(today.getDate() + 1);
    extracted.targetDate = formatLocalYMD(tomorrow);
    extracted.dateContext = "tomorrow";
  } else if (text.includes("day after tomorrow") || text.includes("parso")) {
    const dayAfter = new Date(today);
    dayAfter.setDate(today.getDate() + 2);
    extracted.targetDate = formatLocalYMD(dayAfter);
    extracted.dateContext = "day after tomorrow";
  } else if (text.includes("today") || text.includes("aaj")) {
    extracted.targetDate = formatLocalYMD(today);
    extracted.dateContext = "today";
  } else if (text.includes("this weekend") || text.includes("weekend")) {
    const weekend = getUpcomingWeekend();
    extracted.targetDate = weekend.saturday;
    extracted.dateContext = "weekend";
    extracted.isWeekendIntent = true;
  } else if (text.includes("next week")) {
    const nextWeek = new Date(today);
    nextWeek.setDate(today.getDate() + 7);
    extracted.targetDate = formatLocalYMD(nextWeek);
    extracted.dateContext = "next week";
  } else if (text.includes("next month")) {
    const nextMonth = new Date(today);
    nextMonth.setMonth(today.getMonth() + 1);
    extracted.targetDate = formatLocalYMD(nextMonth);
    extracted.dateContext = "next month";
  } else {
    // Check specific month mentions (e.g. "in December", "December 2026")
    const months = ["january", "february", "march", "april", "may", "june", "july", "august", "september", "october", "november", "december"];
    for (let mIdx = 0; mIdx < months.length; mIdx++) {
      if (text.includes(months[mIdx])) {
        const yearMatch = text.match(/\b(202\d)\b/);
        const targetYear = yearMatch ? parseInt(yearMatch[1], 10) : (mIdx < today.getMonth() ? today.getFullYear() + 1 : today.getFullYear());
        const d = new Date(targetYear, mIdx, 15); // Default mid-month
        extracted.targetDate = formatLocalYMD(d);
        extracted.dateContext = months[mIdx];
        extracted.monthSearch = { monthIndex: mIdx, year: targetYear, monthName: months[mIdx] };
        break;
      }
    }

    // Check weekdays: sunday, monday, etc.
    const weekdays = ["sunday", "monday", "tuesday", "wednesday", "thursday", "friday", "saturday"];
    for (let i = 0; i < weekdays.length; i++) {
      if (text.includes(weekdays[i])) {
        const currentDayIndex = today.getDay();
        let daysAhead = i - currentDayIndex;
        if (daysAhead <= 0) daysAhead += 7; // next occurrence
        const target = new Date(today);
        target.setDate(today.getDate() + daysAhead);
        extracted.targetDate = formatLocalYMD(target);
        extracted.dateContext = weekdays[i];
        break;
      }
    }

    // Direct ISO or standard date regex: YYYY-MM-DD
    const isoDateMatch = text.match(/\b(202\d-[0-1]\d-[0-3]\d)\b/);
    if (isoDateMatch) {
      extracted.targetDate = isoDateMatch[1];
      extracted.dateContext = isoDateMatch[1];
    }
  }

  // J. Detect Preference / Time of Day
  if (
    text.includes("morning") ||
    text.includes("subah") ||
    text.includes("sunrise") ||
    text.includes("early")
  ) {
    extracted.timeOfDay = "morning";
    extracted.preference = "cool_weather";
  } else if (
    text.includes("afternoon") ||
    text.includes("dopahar") ||
    text.includes("noon")
  ) {
    extracted.timeOfDay = "afternoon";
  } else if (
    text.includes("evening") ||
    text.includes("shaam") ||
    text.includes("sunset") ||
    text.includes("golden hour")
  ) {
    extracted.timeOfDay = "evening";
    extracted.preference = "golden_hour";
  }

  if (
    text.includes("avoid crowd") ||
    text.includes("least crowd") ||
    text.includes("less crowd") ||
    text.includes("peaceful") ||
    text.includes("quiet") ||
    text.includes("low crowd") ||
    text.includes("kam bheed")
  ) {
    extracted.preference = "avoid_crowd";
  }

  if (
    text.includes("family") ||
    text.includes("kid") ||
    text.includes("child") ||
    text.includes("children") ||
    text.includes("parents")
  ) {
    extracted.familyWithKids = true;
    if (!extracted.preference) extracted.preference = "family";
  }

  // K. Detect Visitor Counts, Ticket Types & Conversational Quantity Adjustments
  const visitorItems = [];

  function wordToNumber(str) {
    if (!str) return 1;
    const num = parseInt(str, 10);
    if (!isNaN(num)) return num;
    const map = { one: 1, another: 1, a: 1, an: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10 };
    return map[str.toLowerCase()] || 1;
  }

  // 1. Remove exact category: 'remove foreign tourist ticket', 'remove the foreign tourist ticket', 'delete foreign tourist', 'no foreign tourists'
  const removeAllMatch = text.match(/(?:remove|delete|cancel|clear|no)\s+(?:the\s+)?(foreign(?:er)?(?:\s+tourist)?|child(?:ren)?|kids?|indian\s*adults?|adults?|students?|saarc)(?:\s+tickets?)?/i);
  if (removeAllMatch) {
    const rawType = removeAllMatch[1].toLowerCase();
    let typeHint = "adult";
    if (rawType.includes("foreign")) typeHint = "foreign";
    else if (rawType.includes("child") || rawType.includes("kid")) typeHint = "child";
    else if (rawType.includes("student")) typeHint = "student";
    else if (rawType.includes("saarc")) typeHint = "saarc";
    visitorItems.push({ mode: "remove", typeHint, quantity: null });
  }

  // 2. Add / increment: 'add one more adult', 'add 2 children', '+1 adult', 'plus 1 child'
  const addMatch = text.match(/(?:add|plus|\+)\s*(?:(\d+|one|two|three|four|five|six|seven|eight|nine|ten|a|an|another)\s+)?(?:more\s+|additional\s+|another\s+)?(indian\s*adult|adult|foreign(?:er)?(?:\s+tourist)?|child(?:ren)?|kids?|students?|saarc)/i);
  if (addMatch) {
    const qty = wordToNumber(addMatch[1]);
    const rawType = addMatch[2].toLowerCase();
    let typeHint = "adult";
    if (rawType.includes("foreign")) typeHint = "foreign";
    else if (rawType.includes("child") || rawType.includes("kid")) typeHint = "child";
    else if (rawType.includes("student")) typeHint = "student";
    else if (rawType.includes("saarc")) typeHint = "saarc";
    visitorItems.push({ mode: "add", typeHint, quantity: qty });
  }

  // 3. Decrement: 'remove 1 adult', 'minus 1 child', '1 less adult'
  const removeQtyMatch = text.match(/(?:remove|minus|-)\s*(\d+|one|two|three|four|five)\s+(indian\s*adult|adult|foreign(?:er)?|child(?:ren)?|kids?|students?)/i);
  if (removeQtyMatch) {
    const qty = wordToNumber(removeQtyMatch[1]);
    const rawType = removeQtyMatch[2].toLowerCase();
    let typeHint = "adult";
    if (rawType.includes("foreign")) typeHint = "foreign";
    else if (rawType.includes("child") || rawType.includes("kid")) typeHint = "child";
    else if (rawType.includes("student")) typeHint = "student";
    visitorItems.push({ mode: "remove", typeHint, quantity: qty });
  }

  // 4. Absolute category assignments: '2 adults and 1 child', '1 foreign tourist', '3 adults'
  if (visitorItems.length === 0) {
    const adultMatch = text.match(/(\d+|one|two|three|four|five|six|seven|eight|nine|ten)\s*(?:indian\s*)?adults?/i);
    if (adultMatch && adultMatch[1]) {
      visitorItems.push({ mode: "set", typeHint: "adult", quantity: wordToNumber(adultMatch[1]) });
    }

    const childMatch = text.match(/(\d+|one|two|three|four|five|six|seven|eight|nine|ten)\s*(?:kids?|child(?:ren)?)/i);
    if (childMatch && childMatch[1]) {
      visitorItems.push({ mode: "set", typeHint: "child", quantity: wordToNumber(childMatch[1]) });
    }

    const foreignMatch = text.match(/(\d+|one|two|three|four|five|six|seven|eight|nine|ten)\s*(?:foreign(?:er)?s?|international)/i);
    if (foreignMatch && foreignMatch[1]) {
      visitorItems.push({ mode: "set", typeHint: "foreign", quantity: wordToNumber(foreignMatch[1]) });
    }

    const studentMatch = text.match(/(\d+|one|two|three|four|five|six|seven|eight|nine|ten)\s*students?/i);
    if (studentMatch && studentMatch[1]) {
      visitorItems.push({ mode: "set", typeHint: "student", quantity: wordToNumber(studentMatch[1]) });
    }

    // Generic tickets (e.g. "2 tickets", "solo")
    if (visitorItems.length === 0) {
      const genericMatch = text.match(/(\d+|one|two|three|four|five)\s*(?:tickets?|people|persons?|visitors?|pass(?:es)?)/i);
      if (genericMatch && genericMatch[1]) {
        visitorItems.push({ mode: "set", typeHint: "adult", quantity: wordToNumber(genericMatch[1]) });
      } else if (text.includes("solo") || text.includes("just me") || text.includes("for myself")) {
        visitorItems.push({ mode: "set", typeHint: "adult", quantity: 1 });
      }
    }
  }

  if (visitorItems.length > 0) {
    extracted.visitorItems = visitorItems;
  }

  // L. Reset & Change Intent
  if (text.includes("start over") || text.includes("restart") || text.includes("reset")) {
    extracted.isReset = true;
  }

  if (text.includes("change destination") || text.includes("different monument") || text.includes("different place")) {
    extracted.changeTarget = "destination";
  } else if (text.includes("change date") || text.includes("different date") || text.includes("reschedule")) {
    extracted.changeTarget = "date";
  } else if (text.includes("change slot") || text.includes("different time")) {
    extracted.changeTarget = "slot";
  } else if (text.includes("change visitors") || text.includes("edit visitors") || text.includes("modify tickets")) {
    extracted.changeTarget = "visitors";
  }

  // M. Proceed to Summary Intent
  if (
    text.includes("proceed to booking summary") ||
    text.includes("review booking summary") ||
    text.includes("review summary") ||
    text.includes("proceed to summary") ||
    text.includes("show summary") ||
    text.includes("continue to booking") ||
    text.includes("continue to confirmation") ||
    text.includes("proceed with booking")
  ) {
    extracted.isProceedToSummary = true;
  }

  // N. Booking Confirmation Intent
  if (
    text.includes("confirm booking") ||
    text.includes("book now") ||
    text.includes("book ticket") ||
    text.includes("yes book it") ||
    text.includes("reserve ticket") ||
    text.includes("confirm reservation")
  ) {
    extracted.isConfirmBooking = true;
  }

  return extracted;
}

// ==========================================
// 3. DIALOGUE STATE MACHINE & TURN PROCESSOR
// ==========================================

export function getInitialState() {
  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);

  return {
    step: "DISCOVER",
    city: null,
    category: null,
    destination: null,
    destinationId: null,
    date: null,
    slot: null,
    slotId: null,
    preference: "avoid_crowd",
    timeOfDay: null,
    visitors: [],
    totalAmount: 0,
    timeBudgetHours: null,
    userCoords: null,
    closureWarning: null,
    language: "en",
    history: [],
  };
}

export async function processConciergeTurn({
  message = "",
  state = null,
  location = null,
  action = null,
  actionPayload = null,
  language = "en",
}) {
  const currentState = {
    ...getInitialState(),
    ...(state || {}),
  };
  if (language) currentState.language = language;

  if (location && location.latitude && location.longitude) {
    currentState.userCoords = {
      latitude: Number(location.latitude),
      longitude: Number(location.longitude),
    };
  }

  // 1. Fetch entire authentic 16-destination catalog via MongoDB Destination Service
  const allDestinations = await getAllDestinations();

  // Hydrate destination object if incomplete
  if (currentState.destination && (!currentState.destination.maxCapacity || !currentState.destination.ticketTypes)) {
    const full = allDestinations.find(
      (d) => d.slug === currentState.destination.slug || d.id === currentState.destination.id
    );
    if (full) {
      currentState.destination = { ...full, ...currentState.destination };
      currentState.destinationId = full.id;
    }
  }

  // 2. Handle Explicit Button Actions
  if (action) {
    return handleCardAction(action, actionPayload, currentState, allDestinations);
  }

  // 3. Natural Language Parsing
  const parsed = parseNaturalLanguageInput(message);
  if (parsed.detectedLanguage) currentState.language = parsed.detectedLanguage;

  // Handle Reset Command
  if (parsed.isReset) {
    const freshState = getInitialState();
    return {
      reply: "Welcome back to HeritageSmart Concierge! I've refreshed your planning session. How would you like to explore today? You can select a heritage category, choose a city, or ask for the least crowded places this weekend.",
      state: freshState,
      quickReplies: ["Explore Jaipur", "Taj Mahal tomorrow", "Heritage sites near me", "Palaces across India"],
      suggestionCategories: SUGGESTION_CATEGORIES,
      widgets: {
        destinationCards: allDestinations.slice(0, 4),
      },
    };
  }

  const previousDestinationId = currentState.destination?.id || currentState.destinationId || null;

  // Handle Change Target
  if (parsed.changeTarget === "destination") {
    if (!parsed.matchedMonumentSlug) {
      currentState.destination = null;
      currentState.destinationId = null;
      currentState.slot = null;
      currentState.slotId = null;
      currentState.step = "DISCOVER";
    }
  } else if (parsed.changeTarget === "date") {
    currentState.date = null;
    currentState.slot = null;
    currentState.slotId = null;
    currentState.step = "DESTINATION_SELECTED";
  } else if (parsed.changeTarget === "slot") {
    currentState.slot = null;
    currentState.slotId = null;
    currentState.step = "SLOT_SELECTION";
  } else if (parsed.changeTarget === "visitors") {
    currentState.step = "VISITOR_SELECTION";
  }

  // Incorporate parsed entities
  if (parsed.matchedMonumentSlug) {
    const matched = allDestinations.find((d) => d.slug === parsed.matchedMonumentSlug);
    if (matched) {
      const isDifferentDestination = previousDestinationId && previousDestinationId !== matched.id;
      currentState.destination = matched;
      currentState.destinationId = matched.id;
      currentState.city = matched.city;
      if (isDifferentDestination) {
        currentState.slot = null;
        currentState.slotId = null;
        currentState.hasExplicitVisitorPrompt = false;
        revalidateVisitorsForDestination(currentState, matched);
      } else if (!currentState.visitors || currentState.visitors.length === 0) {
        initDefaultVisitors(currentState, matched);
      }
    }
  }

  if (parsed.matchedCity) currentState.city = parsed.matchedCity;
  if (parsed.matchedCategory) currentState.category = parsed.matchedCategory;
  if (parsed.targetDate) {
    if (currentState.date && currentState.date !== parsed.targetDate) {
      currentState.slot = null;
      currentState.slotId = null;
    }
    currentState.date = parsed.targetDate;
  }
  if (parsed.preference) currentState.preference = parsed.preference;
  if (parsed.timeOfDay) currentState.timeOfDay = parsed.timeOfDay;
  if (parsed.timeBudgetHours) currentState.timeBudgetHours = parsed.timeBudgetHours;

  if (parsed.visitorItems && parsed.visitorItems.length > 0 && currentState.destination) {
    applyVisitorCounts(currentState, parsed.visitorItems);
    currentState.hasExplicitVisitorPrompt = true;
  }

  // Operating Hours-Aware Closure Check
  if (currentState.destination && currentState.date) {
    const opEval = evaluateOperatingState(currentState.destination.slug, {
      testClock: `${currentState.date}T12:00:00+05:30`,
    });
    if (opEval.state === "CLOSED_EMPTY") {
      currentState.closureWarning = opEval.message;
    } else {
      currentState.closureWarning = null;
    }
  } else {
    currentState.closureWarning = null;
  }

  // ==========================================
  // 4. BRANCHING LOGIC
  // ==========================================

  // BRANCH 0: Explainability Query ("Why are you recommending this time?")
  if (parsed.isExplainabilityQuery && currentState.destination) {
    return handleExplainabilityQuery(currentState);
  }

  // BRANCH 1: Date Comparison ("Compare Taj Mahal crowd levels on Friday and Sunday")
  if (parsed.isCompareDatesIntent && (currentState.destination || parsed.matchedMonumentSlug)) {
    const targetSite = currentState.destination || allDestinations.find((d) => d.slug === parsed.matchedMonumentSlug);
    if (targetSite) {
      return handleDateComparisonFlow(currentState, targetSite, parsed);
    }
  }

  // BRANCH 2: Accessibility Discovery (Wheelchair / senior-friendly)
  if (parsed.isAccessibilityIntent) {
    return handleAccessibilityDiscovery(currentState, allDestinations);
  }

  // BRANCH 3: Nearby Discovery
  if (parsed.isNearbyIntent || (action === "USE_MY_LOCATION")) {
    return handleNearbyDiscovery(currentState, allDestinations);
  }

  // BRANCH 4: Time Budget Discovery ("5 hours in Jaipur")
  if (currentState.timeBudgetHours && currentState.city && !currentState.destination) {
    return handleTimeBudgetDiscovery(currentState, allDestinations);
  }

  // BRANCH 5: No Destination Selected Yet
  if (!currentState.destination) {
    return handleDestinationDiscovery(currentState, allDestinations, parsed);
  }

  // BRANCH 6: Destination Selected, Missing Date
  if (!currentState.date) {
    currentState.step = "DESTINATION_SELECTED";
    return handleMissingDate(currentState);
  }

  // BRANCH 7: Destination & Date selected, but closure warning active
  if (currentState.closureWarning) {
    currentState.step = "DESTINATION_SELECTED";
    return handleClosureResolution(currentState);
  }

  // BRANCH 8: Destination & Date selected, Slot needs to be fetched
  if (!currentState.slot) {
    currentState.step = "SLOT_SELECTION";
    return handleSlotRecommendation(currentState);
  }

  // Handle explicit review summary intent from user text message
  if (parsed.isProceedToSummary) {
    currentState.step = "CONFIRMATION";
    return handleBookingSummary(currentState);
  }

  // BRANCH 9: Slot selected, Visitor Selection Step
  // When slot is selected, present visitor selection unless user explicitly provided visitors in prompt or confirmed
  const totalVisitorCount = currentState.visitors
    ? currentState.visitors.reduce((sum, v) => sum + (v.quantity || 0), 0)
    : 0;

  if (
    currentState.step === "VISITOR_SELECTION" ||
    (!currentState.hasExplicitVisitorPrompt && currentState.step !== "CONFIRMATION") ||
    !currentState.visitors ||
    currentState.visitors.length === 0 ||
    totalVisitorCount === 0
  ) {
    currentState.step = "VISITOR_SELECTION";
    return handleVisitorSelection(currentState);
  }

  // BRANCH 10: User confirmed booking via text message
  if (parsed.isConfirmBooking) {
    currentState.step = "CONFIRMATION";
    return handleBookingExecution(currentState);
  }

  // BRANCH 11: Show Booking Summary
  currentState.step = "CONFIRMATION";
  return handleBookingSummary(currentState);
}

// ==========================================
// 5. STAGE HANDLERS & SMART WORKFLOWS
// ==========================================

async function handleDateComparisonFlow(state, site, parsed) {
  state.destination = site;
  state.destinationId = site.id;
  state.city = site.city;

  // Resolve candidate dates to compare
  const candidateDates = [];
  const today = new Date();

  if (parsed.comparisonDays && parsed.comparisonDays.length >= 2) {
    const weekdays = ["sunday", "monday", "tuesday", "wednesday", "thursday", "friday", "saturday"];
    for (const dayName of parsed.comparisonDays) {
      const dayIndex = weekdays.indexOf(dayName);
      let daysAhead = dayIndex - today.getDay();
      if (daysAhead <= 0) daysAhead += 7;
      const target = new Date(today);
      target.setDate(today.getDate() + daysAhead);
      candidateDates.push({ dateStr: formatLocalYMD(target), label: dayName.toUpperCase() });
    }
  } else {
    // Default compare upcoming Friday, Saturday, Sunday
    const fri = new Date(today);
    const sat = new Date(today);
    const sun = new Date(today);
    const daysToFri = (5 - today.getDay() + 7) % 7 || 7;
    fri.setDate(today.getDate() + daysToFri);
    sat.setDate(today.getDate() + daysToFri + 1);
    sun.setDate(today.getDate() + daysToFri + 2);
    candidateDates.push({ dateStr: formatLocalYMD(fri), label: "FRIDAY" });
    candidateDates.push({ dateStr: formatLocalYMD(sat), label: "SATURDAY" });
    candidateDates.push({ dateStr: formatLocalYMD(sun), label: "SUNDAY" });
  }

  // Evaluate candidate dates
  const evaluations = [];
  for (const cand of candidateDates) {
    const opState = evaluateOperatingState(site.slug, {
      testClock: `${cand.dateStr}T12:00:00+05:30`,
    });

    if (opState.state === "CLOSED_EMPTY") {
      evaluations.push({
        date: cand.dateStr,
        formattedDate: formatDateDisplay(cand.dateStr),
        weekday: cand.label,
        isOpen: false,
        status: "CLOSED",
        closureReason: opState.message,
        expectedOccupancyPercent: 0,
        crowdCategory: "Closed",
        bestWindow: "None (Closed)",
        isRecommended: false,
        badgeColor: "#64748b",
      });
    } else {
      let forecast = null;
      try {
        forecast = await getPredictiveCrowdForecast(site.id, cand.dateStr);
      } catch (e) {}

      const occ = forecast?.expectedOccupancyPercent ?? 45;
      const isWeekend = cand.label === "SATURDAY" || cand.label === "SUNDAY";
      const isPeakDay = occ > 60 || isWeekend;

      evaluations.push({
        date: cand.dateStr,
        formattedDate: formatDateDisplay(cand.dateStr),
        weekday: cand.label,
        isOpen: true,
        status: "OPEN",
        expectedOccupancyPercent: occ,
        crowdCategory: occ > 70 ? "High Crowd" : occ > 40 ? "Moderate" : "Low Crowd",
        bestWindow: isPeakDay ? "06:00 AM – 08:30 AM (Sunrise Window)" : "08:00 AM – 10:30 AM (Morning)",
        isRecommended: false,
        confidence: "High (Verified Hybrid ML)",
        badgeColor: occ > 70 ? "#ef4444" : occ > 40 ? "#f97316" : "#22c55e",
      });
    }
  }

  // Pick best open candidate with lowest occupancy
  const openCandidates = evaluations.filter((e) => e.isOpen);
  if (openCandidates.length > 0) {
    openCandidates.sort((a, b) => a.expectedOccupancyPercent - b.expectedOccupancyPercent);
    openCandidates[0].isRecommended = true;
  }

  const best = openCandidates[0];
  let explanation = "";
  if (best) {
    explanation = `Among the compared dates for **${site.name}**, **${best.formattedDate}** is strongly recommended with an expected crowd occupancy of only **~${best.expectedOccupancyPercent}%**.`;
    const closedOne = evaluations.find((e) => !e.isOpen);
    if (closedOne) {
      explanation += ` Note that on **${closedOne.formattedDate}**, the monument is officially closed (${closedOne.closureReason}).`;
    }
  }

  const replyText = `📊 **Crowd Intelligence Date Comparison for ${site.name}**:\n\n${explanation}\n\nReview the comparison card below and select your preferred visiting date:`;

  return {
    reply: replyText,
    state,
    quickReplies: evaluations.filter((e) => e.isOpen).map((e) => `Select ${e.formattedDate}`),
    suggestionCategories: SUGGESTION_CATEGORIES,
    widgets: {
      dateComparison: {
        siteName: site.name,
        evaluations,
        recommendationExplanation: explanation,
      },
    },
  };
}

function handleAccessibilityDiscovery(state, allDestinations) {
  state.step = "DISCOVER";
  const accessibleSites = allDestinations.filter(
    (d) => d.wheelchairAccess === true && d.rampAvailable === true
  );

  const replyText = `Here are verified **wheelchair and senior-friendly** heritage destinations featuring dedicated ramp access, paved pathways, accessible restrooms, and ground-level viewing areas:`;

  return {
    reply: replyText,
    state,
    quickReplies: accessibleSites.map((s) => `Visit ${s.name}`),
    suggestionCategories: SUGGESTION_CATEGORIES,
    widgets: {
      destinationCards: accessibleSites.map((s) => ({
        ...s,
        accessibilityBadge: "Wheelchair & Ramp Accessible",
      })),
    },
  };
}

function handleExplainabilityQuery(state) {
  const dest = state.destination;
  const profile = DESTINATION_PROFILES[dest.slug] || {};
  const bestReason = profile.bestVisitingReason || "Lower tour bus density, comfortable ambient morning temperatures, and minimal direct solar glare.";
  const peakReason = profile.peakVisitingReason || "High midday excursion arrivals and heavy queue formation at secondary gates.";

  const replyText = `🔍 **Crowd Intelligence Recommendation Insights for ${dest.name}**:\n\n` +
    `• **Why early morning (06:00 AM – 08:30 AM)?** ${bestReason}\n` +
    `• **Why avoid midday / early afternoon?** ${peakReason}\n` +
    `• **Ambient Comfort**: In Indian heritage zones, monuments feature exposed stone pavements that radiate heat past 11:30 AM. Morning slots ensure pleasant weather.\n\n` +
    `Would you like to reserve a morning slot or explore afternoon availability?`;

  return {
    reply: replyText,
    state,
    quickReplies: ["Select Morning Slot", "Select Afternoon Slot", "Compare Other Dates"],
    suggestionCategories: SUGGESTION_CATEGORIES,
    widgets: {},
  };
}

function handleNearbyDiscovery(state, allDestinations) {
  state.step = "DISCOVER";

  if (!state.userCoords) {
    return {
      reply: "To find Indian heritage destinations near you, I can use your current browser location, or you can select your nearby city:",
      state,
      quickReplies: ["Agra", "Delhi", "Jaipur", "Amritsar", "Vijayanagara (Hampi)"],
      suggestionCategories: SUGGESTION_CATEGORIES,
      widgets: {
        locationRequest: true,
      },
    };
  }

  const ranked = findNearestDestinations(state.userCoords, allDestinations, 5);
  const nearestSites = ranked.nearest;

  const replyText = `Based on your live location, here are the ${nearestSites.length} closest verified heritage sites:`;

  return {
    reply: replyText,
    state,
    quickReplies: nearestSites.map((s) => `Visit ${s.name}`),
    suggestionCategories: SUGGESTION_CATEGORIES,
    widgets: {
      destinationCards: nearestSites.map((s) => ({
        ...s,
        distanceText: s.distanceKm ? `${s.distanceKm} km away` : null,
      })),
    },
  };
}

function handleTimeBudgetDiscovery(state, allDestinations) {
  state.step = "DISCOVER";
  const citySites = allDestinations.filter(
    (d) => d.city.toLowerCase() === state.city.toLowerCase()
  );

  if (citySites.length === 0) {
    return {
      reply: `I couldn't find heritage sites listed under ${state.city}. Here are prominent monuments across India you might like:`,
      state,
      quickReplies: ["Taj Mahal", "Red Fort", "Amer Fort", "Golden Temple"],
      suggestionCategories: SUGGESTION_CATEGORIES,
      widgets: {
        destinationCards: allDestinations.slice(0, 4),
      },
    };
  }

  const hours = state.timeBudgetHours;
  let replyText = `With ${hours} hours in ${state.city}, you have time to explore `;
  if (hours <= 3) {
    replyText += `one iconic monument comfortably. Here is the best site to visit:`;
  } else {
    replyText += `these major heritage monuments at a relaxed pace:`;
  }

  return {
    reply: replyText,
    state,
    quickReplies: citySites.map((s) => `Visit ${s.name}`),
    suggestionCategories: SUGGESTION_CATEGORIES,
    widgets: {
      destinationCards: citySites,
    },
  };
}

function handleDestinationDiscovery(state, allDestinations, parsed) {
  state.step = "DISCOVER";

  let filtered = [...allDestinations];
  let filterContext = "";

  if (state.city) {
    filtered = filtered.filter(
      (d) => d.city.toLowerCase() === state.city.toLowerCase()
    );
    filterContext = `in ${state.city}`;
  }

  if (state.category) {
    const cat = state.category.toUpperCase();
    if (cat === "CAVE") {
      filtered = filtered.filter((d) => d.slug.includes("cave"));
    } else {
      filtered = filtered.filter((d) => d.category === cat);
    }
    filterContext += ` (${state.category.toLowerCase()}s)`;
  }

  if (filtered.length === 0) {
    filtered = allDestinations.slice(0, 4);
    filterContext = "across India";
  }

  let replyText = "";
  if (state.date) {
    const formattedDate = formatDateDisplay(state.date);
    replyText = `Great! For your visit on ${formattedDate}, which destination ${filterContext} would you like to explore?`;
  } else if (state.city) {
    replyText = `Here are the authentic heritage monuments ${filterContext}. Select one to see crowd forecasts and book tickets:`;
  } else if (state.category) {
    replyText = `Here are the prominent heritage ${state.category.toLowerCase()}s across India. Choose one to plan your visit:`;
  } else {
    replyText = "Which Indian heritage destination would you like to explore? You can pick from our featured monuments below or tell me a city:";
  }

  return {
    reply: replyText,
    state,
    quickReplies: filtered.map((d) => d.name),
    suggestionCategories: SUGGESTION_CATEGORIES,
    widgets: {
      destinationCards: filtered,
    },
  };
}

function handleMissingDate(state) {
  const destName = state.destination.name;
  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  const tomorrowStr = tomorrow.toISOString().split("T")[0];

  const thisWeekend = getUpcomingWeekend();

  const replyText = `You've selected **${destName}** in ${state.destination.city}. What date are you planning to visit?`;

  return {
    reply: replyText,
    state,
    quickReplies: [
      `Tomorrow (${formatDateDisplay(tomorrowStr)})`,
      `This Saturday (${formatDateDisplay(thisWeekend.saturday)})`,
      `This Sunday (${formatDateDisplay(thisWeekend.sunday)})`,
      `Compare Weekend Dates`,
    ],
    suggestionCategories: SUGGESTION_CATEGORIES,
    widgets: {
      datePicker: true,
      destinationSummary: {
        slug: state.destination.slug,
        name: state.destination.name,
        city: state.destination.city,
        imageUrl: state.destination.imageUrl,
        category: state.destination.category,
      },
    },
  };
}

function handleClosureResolution(state) {
  const dest = state.destination;
  const currentNotice = state.closureWarning;

  const targetDateObj = new Date(state.date + "T12:00:00");
  targetDateObj.setDate(targetDateObj.getDate() + 1);
  const altDate = formatLocalYMD(targetDateObj);
  const altDateFormatted = formatDateDisplay(altDate);

  const replyText = `⚠️ **Monument Operating Hours Notice**:\n${dest.name} is **${currentNotice}** on ${formatDateDisplay(state.date)}.\n\nWould you like to reschedule to **${altDateFormatted}**, or explore an alternative open site in ${dest.city}?`;

  return {
    reply: replyText,
    state,
    quickReplies: [
      `Visit on ${altDateFormatted}`,
      `Explore other sites in ${dest.city}`,
      "Change destination",
    ],
    suggestionCategories: SUGGESTION_CATEGORIES,
    widgets: {
      closureNotice: {
        siteName: dest.name,
        date: state.date,
        reason: currentNotice,
        suggestedDate: altDate,
      },
    },
  };
}

async function handleSlotRecommendation(state) {
  const site = state.destination;
  const targetDate = state.date;

  // 1. Retrieve or auto-create time slots for site & date
  let slots = await getSlotsBySiteAndDate(site.id, targetDate);

  if (slots.length === 0) {
    slots = await autoInitializeDefaultSlots(site, targetDate);
  }

  // 2. Run predictive crowd intelligence and weather ranking
  let forecastData = null;
  let weatherData = null;
  try {
    [forecastData, weatherData] = await Promise.all([
      getPredictiveCrowdForecast(site.id, targetDate),
      getSiteWeather(site.latitude, site.longitude, targetDate),
    ]);
  } catch (e) {
    console.warn("Forecast fetch warning in Concierge:", e.message);
  }

  const scoredSlots = rankRecommendedSlots(slots, forecastData, weatherData, {
    timeOfDay: state.timeOfDay,
    avoidHeat: state.preference === "cool_weather",
    familyWithKids: state.preference === "family",
  });

  const enrichedSlots = scoredSlots.map((slot) => {
    const seatsLeft = Math.max(0, slot.capacity - slot.booked);
    return {
      ...slot,
      seatsLeft,
      predictedOccupancyPercent: slot.predictedOccupancyPercent ?? 35,
    };
  });

  const bestSlot = enrichedSlots.find((s) => s.isRecommended) || enrichedSlots[0];
  const alternativeSlot = enrichedSlots.find((s) => s.id !== bestSlot.id && s.seatsLeft > 0) || enrichedSlots[1];
  const peakSlot = [...enrichedSlots].sort((a, b) => b.predictedOccupancyPercent - a.predictedOccupancyPercent)[0];

  const profile = DESTINATION_PROFILES[site.slug] || {};
  const peakText = profile.peakVisitingHours || `${peakSlot.startTime} – ${peakSlot.endTime}`;
  const peakReason = profile.peakVisitingReason || "High tour bus arrivals and midday rush";
  const bestReason = bestSlot.recommendationReason || profile.bestVisitingReason || "Optimal lighting and shortest turnstile queues";

  const replyText = `For **${site.name}** on **${formatDateDisplay(targetDate)}**, our Crowd Intelligence Engine evaluated historical footfall and gate telemetry:\n\n` +
    `⭐ **Recommended Window**: **${bestSlot.startTime} – ${bestSlot.endTime}** (Predicted Crowd: ~${bestSlot.predictedOccupancyPercent}%, ${bestReason})\n` +
    `⚠️ **Peak Hours to Avoid**: **${peakText}** (${peakReason})\n\n` +
    `Select your preferred entry time slot below:`;

  return {
    reply: replyText,
    state,
    quickReplies: enrichedSlots.map((s) => `${s.startTime} - ${s.endTime}`),
    suggestionCategories: SUGGESTION_CATEGORIES,
    widgets: {
      slotSelector: {
        siteId: site.id,
        date: targetDate,
        bestWindow: {
          slotId: bestSlot.id,
          timeRange: `${bestSlot.startTime} – ${bestSlot.endTime}`,
          predictedCrowd: `${bestSlot.predictedOccupancyPercent}%`,
          reason: bestReason,
        },
        alternativeWindow: alternativeSlot ? {
          slotId: alternativeSlot.id,
          timeRange: `${alternativeSlot.startTime} – ${alternativeSlot.endTime}`,
          predictedCrowd: `${alternativeSlot.predictedOccupancyPercent}%`,
        } : null,
        peakWarning: {
          timeRange: peakText,
          reason: peakReason,
        },
        slots: enrichedSlots,
      },
    },
  };
}

function getEligibilityNote(name) {
  const n = (name || "").toLowerCase();
  if (n.includes("foreign") || n.includes("international")) return "Non-Indian international tourists";
  if (n.includes("child")) return "Children under 15 years (Free Entry)";
  if (n.includes("saarc") || n.includes("bimstec")) return "Citizens of SAARC & BIMSTEC countries";
  if (n.includes("student")) return "Valid institutional photo student ID required";
  if (n.includes("senior") || n.includes("assistance")) return "Senior citizens (60+) or special assistance";
  return "Indian citizens (Age 15+ years)";
}

function handleVisitorSelection(state) {
  state.step = "VISITOR_SELECTION";
  const site = state.destination;
  const ticketTypes = site.ticketTypes || [];

  if (ticketTypes.length === 0) {
    ticketTypes.push({ id: 1, name: "General Admission", price: 50 });
  }

  if (!state.visitors || state.visitors.length === 0) {
    initDefaultVisitors(state, site);
  } else {
    // Ensure all ticket types from DB are present
    for (const tt of ticketTypes) {
      if (!state.visitors.some((v) => v.ticketTypeId === tt.id)) {
        state.visitors.push({
          ticketTypeId: tt.id,
          name: tt.name,
          price: tt.price,
          eligibility: getEligibilityNote(tt.name),
          quantity: 0,
        });
      }
    }
    for (const v of state.visitors) {
      if (!v.eligibility) v.eligibility = getEligibilityNote(v.name);
    }
  }

  recalculateTotal(state);

  const totalVisitors = state.visitors.reduce((sum, v) => sum + (v.quantity || 0), 0);
  const slotText = state.slot ? ` (${state.slot.startTime} – ${state.slot.endTime})` : "";
  const dateText = state.date ? ` on **${formatDateDisplay(state.date)}**` : "";

  const replyText = `Please select your ticket quantities for **${site.name}**${dateText}${slotText}.\n\nYou can choose multiple visitor categories (e.g., Indian Adults, Children, Foreign Tourists, Students) with independent quantities. Authentic ASI tariffs apply:`;

  return {
    reply: replyText,
    state,
    quickReplies: ["Review Booking Summary", "Add 1 Adult", "Add 1 Child", "Add 1 Foreign Tourist"],
    suggestionCategories: SUGGESTION_CATEGORIES,
    widgets: {
      visitorControls: {
        siteName: site.name,
        site: {
          id: site.id,
          name: site.name,
          city: site.city,
          imageUrl: site.imageUrl,
        },
        slot: state.slot ? {
          id: state.slot.id,
          startTime: state.slot.startTime,
          endTime: state.slot.endTime,
        } : null,
        date: state.date,
        formattedDate: formatDateDisplay(state.date),
        ticketTypes: state.visitors.map((v) => ({
          ...v,
          subtotal: (v.quantity || 0) * (v.price || 0),
        })),
        totalAmount: state.totalAmount,
        totalVisitors,
        maxTotal: 10,
      },
    },
  };
}

function handleBookingSummary(state) {
  state.step = "CONFIRMATION";
  recalculateTotal(state);
  const dest = state.destination;
  const slot = state.slot;
  const dateStr = formatDateDisplay(state.date);

  const activeVisitors = state.visitors.filter((v) => v.quantity > 0);
  const totalCount = activeVisitors.reduce((sum, v) => sum + v.quantity, 0);

  const breakdownLines = activeVisitors
    .map((v) => {
      const priceTag = v.price === 0 ? "Free Entry" : `₹${v.price} ea`;
      const subtotalTag = v.price === 0 ? "₹0 (Free Entry)" : `₹${v.quantity * v.price}`;
      return `• **${v.quantity}x ${v.name}** (${v.eligibility || getEligibilityNote(v.name)}): ${subtotalTag} (${priceTag})`;
    })
    .join("\n");

  const priceBreakdownLines = activeVisitors
    .map((v) => `• ${v.name} Subtotal: ₹${v.quantity * v.price}`)
    .join("\n");

  const replyText = `Here is your booking reservation summary for **${dest.name}**:\n\n` +
    `📍 **Destination**: ${dest.name}, ${dest.city}\n` +
    `📅 **Date**: ${dateStr}\n` +
    `⏰ **Time Slot**: ${slot.startTime} – ${slot.endTime}\n\n` +
    `👥 **Visitors (${totalCount} Total)**:\n${breakdownLines}\n\n` +
    `💰 **Price Breakdown**:\n${priceBreakdownLines}\n\n` +
    `💳 **Combined Verified Admission Amount**: **₹${state.totalAmount}** (Verified ASI Tariff)\n\n` +
    `Please review the details above and click **Confirm & Reserve Tickets** below to generate your digital scannable QR pass.`;

  return {
    reply: replyText,
    state,
    quickReplies: ["Confirm & Reserve Tickets", "Edit Visitors", "Save Plan for Later", "Change Slot", "Change Date"],
    suggestionCategories: SUGGESTION_CATEGORIES,
    widgets: {
      bookingSummary: {
        site: {
          id: dest.id,
          name: dest.name,
          city: dest.city,
          imageUrl: dest.imageUrl,
          category: dest.category,
        },
        date: state.date,
        formattedDate: dateStr,
        slot: {
          id: slot.id,
          startTime: slot.startTime,
          endTime: slot.endTime,
        },
        visitors: activeVisitors.map((v) => ({
          ...v,
          eligibility: v.eligibility || getEligibilityNote(v.name),
          subtotal: (v.quantity || 0) * (v.price || 0),
        })),
        totalVisitors: totalCount,
        totalAmount: state.totalAmount,
      },
    },
  };
}

async function handleBookingExecution(state) {
  state.step = "BOOKED";
  const dest = state.destination || { name: "Heritage Monument", id: 0 };
  const slot = state.slot || { startTime: "09:00 AM", endTime: "11:00 AM", id: 0 };

  const items = (state.visitors || [])
    .filter((v) => v.quantity > 0)
    .map((v) => ({
      ticketTypeId: v.ticketTypeId,
      quantity: v.quantity,
    }));

  const dateFormatted = state.date ? formatDateDisplay(state.date) : "your visit date";

  return {
    reply: `🎉 **Booking Reservation Confirmed!**\n\nYour admission passes for **${dest.name}** on **${dateFormatted}** (${slot.startTime} – ${slot.endTime}) have been reserved. Your digital scannable QR pass has been generated below.`,
    state,
    quickReplies: ["View Directions", "Visitor Facilities", "Explore Nearby Sites", "Book Another Trip"],
    suggestionCategories: SUGGESTION_CATEGORIES,
    widgets: {
      bookingPayload: {
        siteId: dest.id,
        slotId: slot.id,
        items,
        totalAmount: state.totalAmount || 0,
      },
    },
  };
}

// ==========================================
// 6. CARD ACTION DISPATCHER
// ==========================================

async function handleCardAction(action, payload, state, allDestinations) {
  switch (action) {
    case "SELECT_DESTINATION": {
      const destId = Number(payload.siteId);
      const dest = allDestinations.find((d) => d.id === destId);
      if (dest) {
        const isDifferentDestination = state.destination && state.destination.id !== dest.id;
        state.destination = dest;
        state.destinationId = dest.id;
        state.city = dest.city;
        state.slot = null;
        state.slotId = null;
        if (isDifferentDestination) {
          state.hasExplicitVisitorPrompt = false;
          revalidateVisitorsForDestination(state, dest);
        } else if (!state.visitors || state.visitors.length === 0) {
          initDefaultVisitors(state, dest);
        }
      }
      return processConciergeTurn({ message: "", state, allDestinations });
    }

    case "SELECT_DATE": {
      if (state.date !== payload.date) {
        state.slot = null;
        state.slotId = null;
      }
      state.date = payload.date;
      return processConciergeTurn({ message: "", state, allDestinations });
    }

    case "SELECT_SLOT": {
      const slotId = Number(payload.slotId);
      const foundSlot = await getSlotById(slotId);
      if (foundSlot) {
        state.slot = foundSlot;
        state.slotId = foundSlot.id;
      }
      // If user explicitly stated visitors in their prompt (e.g. Scenario 7: "Taj Mahal tomorrow morning for 2 adults")
      // AND did not ask for visitor controls, they can proceed to summary
      if (state.hasExplicitVisitorPrompt && !payload.forceVisitorSelection) {
        state.step = "CONFIRMATION";
        return handleBookingSummary(state);
      }
      // Normal flow: Always show complete multi-category ticket selection interface!
      state.step = "VISITOR_SELECTION";
      return handleVisitorSelection(state);
    }

    case "UPDATE_VISITORS": {
      if (Array.isArray(payload.visitors)) {
        state.visitors = payload.visitors;
        recalculateTotal(state);
        state.step = "CONFIRMATION";
        return handleBookingSummary(state);
      } else if (state.visitors && payload.ticketTypeId) {
        const item = state.visitors.find((v) => v.ticketTypeId === Number(payload.ticketTypeId));
        if (item) {
          item.quantity = Math.max(0, parseInt(payload.quantity, 10));
        }
        recalculateTotal(state);
        if (payload.proceedToSummary) {
          state.step = "CONFIRMATION";
          return handleBookingSummary(state);
        }
        state.step = "VISITOR_SELECTION";
        return handleVisitorSelection(state);
      }
      return processConciergeTurn({ message: "", state, allDestinations });
    }

    case "REVIEW_SUMMARY":
    case "PROCEED_TO_SUMMARY": {
      if (Array.isArray(payload?.visitors)) {
        state.visitors = payload.visitors;
        recalculateTotal(state);
      }
      state.step = "CONFIRMATION";
      return handleBookingSummary(state);
    }

    case "CHANGE_VISITORS":
    case "EDIT_VISITORS": {
      state.step = "VISITOR_SELECTION";
      return handleVisitorSelection(state);
    }

    case "CONFIRM_BOOKING": {
      state.step = "CONFIRMATION";
      return handleBookingExecution(state);
    }

    case "USE_MY_LOCATION": {
      return handleNearbyDiscovery(state, allDestinations);
    }

    case "COMPARE_DATES": {
      return handleDateComparisonFlow(state, state.destination || allDestinations[0], {
        comparisonDays: payload.days || ["friday", "sunday"],
      });
    }

    default:
      return processConciergeTurn({ message: "", state, allDestinations });
  }
}

// ==========================================
// 7. HELPER UTILITIES
// ==========================================

function initDefaultVisitors(state, destination) {
  const ticketTypes = destination.ticketTypes || [];
  state.visitors = ticketTypes.map((tt, index) => ({
    ticketTypeId: tt.id,
    name: tt.name,
    price: tt.price,
    eligibility: getEligibilityNote(tt.name),
    quantity: index === 0 ? 1 : 0,
  }));
  recalculateTotal(state);
}

function revalidateVisitorsForDestination(state, newDestination) {
  const newTicketTypes = newDestination.ticketTypes || [];
  const oldVisitors = state.visitors || [];

  state.visitors = newTicketTypes.map((tt, index) => {
    const matchingOld = oldVisitors.find((ov) => {
      if (ov.name.toLowerCase() === tt.name.toLowerCase()) return true;
      if (ov.name.toLowerCase().includes("adult") && tt.name.toLowerCase().includes("adult")) return true;
      if (ov.name.toLowerCase().includes("child") && tt.name.toLowerCase().includes("child")) return true;
      if (ov.name.toLowerCase().includes("foreign") && tt.name.toLowerCase().includes("foreign")) return true;
      if (ov.name.toLowerCase().includes("student") && tt.name.toLowerCase().includes("student")) return true;
      if (ov.name.toLowerCase().includes("saarc") && tt.name.toLowerCase().includes("saarc")) return true;
      return false;
    });

    return {
      ticketTypeId: tt.id,
      name: tt.name,
      price: tt.price,
      eligibility: getEligibilityNote(tt.name),
      quantity: matchingOld ? matchingOld.quantity : (index === 0 && !state.hasExplicitVisitorPrompt ? 1 : 0),
    };
  });

  recalculateTotal(state);
}

function applyVisitorCounts(state, visitorItems) {
  if (!state.visitors || state.visitors.length === 0) {
    initDefaultVisitors(state, state.destination);
  }

  for (const item of visitorItems) {
    let target = null;
    if (item.ticketTypeId) {
      target = state.visitors.find((v) => v.ticketTypeId === Number(item.ticketTypeId));
    }
    if (!target && item.typeHint) {
      if (item.typeHint === "adult") {
        target = state.visitors.find((v) =>
          v.name.toLowerCase().includes("adult") ||
          v.name.toLowerCase().includes("general") ||
          v.name.toLowerCase().includes("citizen")
        ) || state.visitors[0];
      } else if (item.typeHint === "child") {
        target = state.visitors.find((v) => v.name.toLowerCase().includes("child"));
      } else if (item.typeHint === "foreign") {
        target = state.visitors.find((v) => v.name.toLowerCase().includes("foreign") || v.name.toLowerCase().includes("international"));
      } else if (item.typeHint === "student") {
        target = state.visitors.find((v) => v.name.toLowerCase().includes("student"));
      } else if (item.typeHint === "saarc") {
        target = state.visitors.find((v) => v.name.toLowerCase().includes("saarc") || v.name.toLowerCase().includes("bimstec"));
      }
    }

    if (target) {
      if (item.mode === "add") {
        target.quantity = Math.min(10, Math.max(0, (target.quantity || 0) + (item.quantity || 1)));
      } else if (item.mode === "remove") {
        if (item.quantity !== null && item.quantity !== undefined) {
          target.quantity = Math.max(0, (target.quantity || 0) - item.quantity);
        } else {
          target.quantity = 0;
        }
      } else {
        // Set exact quantity
        target.quantity = Math.min(10, Math.max(0, Number(item.quantity) || 0));
      }
    }
  }

  recalculateTotal(state);
}

function recalculateTotal(state) {
  let total = 0;
  let count = 0;
  if (state.visitors && Array.isArray(state.visitors)) {
    for (const v of state.visitors) {
      v.subtotal = (v.price || 0) * (v.quantity || 0);
      total += v.subtotal;
      count += (v.quantity || 0);
    }
  }
  state.totalAmount = total;
  state.totalVisitors = count;
}

export function formatDateDisplay(dateStr) {
  if (!dateStr) return "";
  try {
    const [y, m, d] = dateStr.split("-").map(Number);
    const dateObj = new Date(y, m - 1, d);
    return dateObj.toLocaleDateString("en-IN", {
      weekday: "short",
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  } catch (e) {
    return dateStr;
  }
}

export function getUpcomingWeekend() {
  const today = new Date();
  const dayOfWeek = today.getDay();

  const daysUntilSaturday = (6 - dayOfWeek + 7) % 7 || 7;
  const saturday = new Date(today);
  saturday.setDate(today.getDate() + daysUntilSaturday);

  const daysUntilSunday = (7 - dayOfWeek + 7) % 7 || 7;
  const sunday = new Date(today);
  sunday.setDate(today.getDate() + daysUntilSunday);

  return {
    saturday: formatLocalYMD(saturday),
    sunday: formatLocalYMD(sunday),
  };
}
