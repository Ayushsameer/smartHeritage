// frontend/src/lib/assistant/intentDetector.js
// Intent Classification Engine for HeritageSmart AI Assistant
// Distinguishes between General Conversational AI questions and Smart Tourism platform features.

export const INTENTS = {
  // Smart Tourism Website Navigation Intents
  TICKET_BOOKING: "TICKET_BOOKING",
  LIVE_CROWD: "LIVE_CROWD",
  BEST_TIME: "BEST_TIME",
  MAP_DISCOVERY: "MAP_DISCOVERY",
  DESTINATION_DETAILS: "DESTINATION_DETAILS",
  DESTINATION_COMPARISON: "DESTINATION_COMPARISON",
  USER_BOOKINGS: "USER_BOOKINGS",
  SAVED_DESTINATIONS: "SAVED_DESTINATIONS",
  EVENT_AND_FESTIVAL_DISCOVERY: "EVENT_AND_FESTIVAL_DISCOVERY",
  DIGITAL_HERITAGE_PASSPORT: "DIGITAL_HERITAGE_PASSPORT",
  ALL_DESTINATIONS: "ALL_DESTINATIONS",
  CAPABILITIES: "CAPABILITIES",

  // General Conversational AI Intents
  CITY_OR_REGION: "CITY_OR_REGION",
  GENERAL_CONVERSATION: "GENERAL_CONVERSATION",
};

/**
 * Detect user intention from input query, considering previous conversation context.
 * @param {string} text - Raw user query
 * @param {object} context - Context { resolvedSite, history, activeSite }
 * @returns {{ intent: string, confidence: number, isMultiIntent: boolean, secondaryIntent?: string }}
 */
export function detectUserIntent(text, context = {}) {
  if (!text || typeof text !== "string") {
    return { intent: INTENTS.GENERAL_CONVERSATION, confidence: 0.1, isMultiIntent: false };
  }

  const q = text.toLowerCase().trim();

  // 1. Comparison Intent (Check first because it mentions multiple entities)
  if (
    /\b(compare|versus|vs\.?|difference between|antar|tulna|dono me|dono mein)\b/i.test(q)
  ) {
    return { intent: INTENTS.DESTINATION_COMPARISON, confidence: 0.95, isMultiIntent: false };
  }

  // 2. Capabilities Intent
  if (
    /\b(what can you do|kya kar sakte|help me with|features|capabilities|tum kya ho|who are you|introduce yourself)\b/i.test(q)
  ) {
    return { intent: INTENTS.CAPABILITIES, confidence: 0.95, isMultiIntent: false };
  }

  // 3. User Bookings / Passport / Saved Wishlist
  if (
    /\b(my booking|my bookings|meri booking|booked ticket|show bookings|booking status|mera ticket|my tickets)\b/i.test(q)
  ) {
    return { intent: INTENTS.USER_BOOKINGS, confidence: 0.95, isMultiIntent: false };
  }

  if (
    /\b(passport|heritage passport|digital passport|stamp pass)\b/i.test(q)
  ) {
    return { intent: INTENTS.DIGITAL_HERITAGE_PASSPORT, confidence: 0.95, isMultiIntent: false };
  }

  if (
    /\b(saved|wishlist|bookmark|saved sites|saved destinations|shortlist)\b/i.test(q)
  ) {
    return { intent: INTENTS.SAVED_DESTINATIONS, confidence: 0.95, isMultiIntent: false };
  }

  // 4. Ticket Booking Intent
  const bookingRegex = /\b(book|booking|ticket|tickets|entry fee|entry tariff|pass reserve|reserve|darshan ticket|visit it tomorrow|visit tomorrow|kal jana|jana hai)\b/i;
  const isBooking = bookingRegex.test(q);

  // 5. Live Crowd Intent
  const crowdRegex = /\b(crowd|crowded|rush|bheed|occupancy|density|sensor|turnstile count|kitna bheed|kitni bheed)\b/i;
  const isCrowd = crowdRegex.test(q);

  // 6. Best Time to Visit Intent
  const bestTimeRegex = /\b(best time|optimal time|kab jana|good time|weather|golden hour|peak hours|shant samay|season|best season)\b/i;
  const isBestTime = bestTimeRegex.test(q);

  // 7. Map / Location Intent
  const mapRegex = /\b(map|naksha|location|direction|where is|kahan hai|gis|route|gps)\b/i;
  const isMap = mapRegex.test(q);

  // 8. Events and Festivals Intent
  const eventRegex = /\b(event|events|festival|festivals|sound and light|light show|uthsav|utsav|sunrise opening|spectacle)\b/i;
  const isEvent = eventRegex.test(q);

  // 9. All Destinations Discovery
  const allDestinationsRegex = /\b(all destinations|explore destinations|show all|monuments list|list of monuments|saare monuments|saari destinations)\b/i;
  const isAllDestinations = allDestinationsRegex.test(q);

  // Multi-intent handling: e.g. "Book Taj Mahal tickets and check crowd"
  if (isBooking && isCrowd) {
    return {
      intent: INTENTS.TICKET_BOOKING,
      secondaryIntent: INTENTS.LIVE_CROWD,
      confidence: 0.92,
      isMultiIntent: true,
    };
  }
  if (isBooking && isBestTime) {
    return {
      intent: INTENTS.TICKET_BOOKING,
      secondaryIntent: INTENTS.BEST_TIME,
      confidence: 0.92,
      isMultiIntent: true,
    };
  }

  if (isBooking) {
    return { intent: INTENTS.TICKET_BOOKING, confidence: 0.9, isMultiIntent: false };
  }
  if (isCrowd) {
    return { intent: INTENTS.LIVE_CROWD, confidence: 0.9, isMultiIntent: false };
  }
  if (isBestTime) {
    return { intent: INTENTS.BEST_TIME, confidence: 0.9, isMultiIntent: false };
  }
  if (isMap) {
    return { intent: INTENTS.MAP_DISCOVERY, confidence: 0.9, isMultiIntent: false };
  }
  if (isEvent) {
    return { intent: INTENTS.EVENT_AND_FESTIVAL_DISCOVERY, confidence: 0.9, isMultiIntent: false };
  }
  if (isAllDestinations) {
    return { intent: INTENTS.ALL_DESTINATIONS, confidence: 0.9, isMultiIntent: false };
  }

  // 10. Specific City or Regional Inquiry (e.g. "Tell me about Ludhiana", "What is special about Punjab?")
  const cityOrRegionRegex = /\b(ludhiana|punjab|jaipur|amritsar|agra|delhi|mumbai|rajasthan|bengaluru|kolkata|varanasi|chandigarh)\b/i;
  if (cityOrRegionRegex.test(q) && !context.resolvedSite) {
    return { intent: INTENTS.CITY_OR_REGION, confidence: 0.88, isMultiIntent: false };
  }

  // 11. Destination Details (if query explicitly targets a monument or architectural question)
  if (
    context.resolvedSite &&
    /\b(tell me about|history|architecture|about|vaastukala|itihas|explore|details|guide)\b/i.test(q)
  ) {
    return { intent: INTENTS.DESTINATION_DETAILS, confidence: 0.88, isMultiIntent: false };
  }

  // 12. General Conversational AI Fallback (e.g. "Tell me a joke", "Explain AI", "Explain Indian history in Hindi")
  return { intent: INTENTS.GENERAL_CONVERSATION, confidence: 0.85, isMultiIntent: false };
}
