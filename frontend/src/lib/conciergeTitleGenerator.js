// frontend/src/lib/conciergeTitleGenerator.js
// HERITAGESMART — DYNAMIC CHAT TITLE GENERATOR
// Automatically generates concise, readable, and meaningful conversation titles
// from the user's initial prompt or selected suggestion across English, Hindi, and Hinglish.

export const MONUMENT_CANONICAL_MAP = [
  { name: "Taj Mahal", keys: ["taj mahal", "tajmahal", "taj", "ताजमहल", "ताज महल"] },
  { name: "Red Fort", keys: ["red fort", "lal qila", "lal kila", "redfort", "लाल किला", "लालकिला"] },
  { name: "Qutub Minar", keys: ["qutub minar", "qutab minar", "qutub", "qutab", "iron pillar", "कुतुब मीनार", "कुतुबमीनार"] },
  { name: "Amer Fort", keys: ["amer fort", "amber fort", "amer palace", "amber palace", "sheesh mahal", "आमेर किला", "आमेर"] },
  { name: "Golden Temple", keys: ["golden temple", "harmandir sahib", "harmandir", "darbar sahib", "स्वर्ण मंदिर", "हरमंदिर साहिब"] },
  { name: "Jallianwala Bagh", keys: ["jallianwala bagh", "jallianwala", "bagh memorial", "जलियांवाला बाग", "जलियांवाला"] },
  { name: "Hampi", keys: ["hampi", "vijayanagara", "virupaksha", "vittala", "हम्पी"] },
  { name: "Konark Sun Temple", keys: ["konark sun temple", "konark", "sun temple", "black pagoda", "कोणार्क", "सूर्य मंदिर"] },
  { name: "Agra Fort", keys: ["agra fort", "red fort of agra", "आगरा किला"] },
  { name: "Tomb of I'timad-ud-Daulah", keys: ["itimad-ud-daulah", "baby taj", "itmad ud daulah", "एत्मादुद्दौला", "बेबी ताज"] },
  { name: "Akbar's Tomb", keys: ["akbar's tomb", "akbars tomb", "sikandra", "akbar tomb", "सिकंदरा", "अकबर का मकबरा"] },
  { name: "Fatehpur Sikri", keys: ["fatehpur sikri", "fatehpur", "buland darwaza", "फतेहपुर सीकरी", "फतेहपुर"] },
  { name: "Hawa Mahal", keys: ["hawa mahal", "palace of winds", "हवा महल", "हवामहल"] },
  { name: "Ajanta Caves", keys: ["ajanta caves", "ajanta", "अजंता गुफाएं", "अजंता"] },
  { name: "Ellora Caves", keys: ["ellora caves", "ellora", "kailasa temple", "kailash temple", "एलोरा गुफाएं", "एलोरा", "कैलाश मंदिर"] },
  { name: "Sanchi Stupa", keys: ["sanchi stupa", "great stupa", "sanchi", "सांची स्तूप", "सांची"] },
];

export const CITY_MAP = [
  { name: "Ludhiana", keys: ["ludhiana", "लुधियाना", "लधियाना"] },
  { name: "Jaipur", keys: ["jaipur", "जयपुर"] },
  { name: "Agra", keys: ["agra", "आगरा"] },
  { name: "Delhi", keys: ["delhi", "new delhi", "दिल्ली", "नई दिल्ली"] },
  { name: "Amritsar", keys: ["amritsar", "अमृतसर"] },
  { name: "Bhopal", keys: ["bhopal", "भोपाल"] },
  { name: "Aurangabad", keys: ["aurangabad", "chhatrapati sambhaji nagar", "औरंगाबाद"] },
];

/**
 * Extracts a destination name from text or existing destination state.
 */
export function extractDestinationName(text = "", fallbackDestination = null) {
  if (fallbackDestination?.name) {
    return fallbackDestination.name;
  }
  const clean = text.toLowerCase();
  for (const m of MONUMENT_CANONICAL_MAP) {
    for (const k of m.keys) {
      if (clean.includes(k)) {
        return m.name;
      }
    }
  }
  return null;
}

/**
 * Extracts a city name from text.
 */
export function extractCityName(text = "") {
  const clean = text.toLowerCase();
  for (const c of CITY_MAP) {
    for (const k of c.keys) {
      if (clean.includes(k)) {
        return c.name;
      }
    }
  }
  return null;
}

/**
 * Detects the core intent/purpose for title synthesis.
 */
export function detectTitleIntent(text = "") {
  const q = text.toLowerCase().trim();

  // 1. Ticket Pricing / Enquiry
  if (
    q.includes("price") ||
    q.includes("prices") ||
    q.includes("cost") ||
    q.includes("tariff") ||
    q.includes("rate") ||
    q.includes("fee") ||
    q.includes("charges") ||
    q.includes("how much") ||
    q.includes("kitne ki") ||
    q.includes("kitne ka") ||
    q.includes("kitne me") ||
    q.includes("टिकट दर") ||
    q.includes("प्रवेश शुल्क") ||
    q.includes("कितने का") ||
    q.includes("दर क्या है")
  ) {
    return "PRICING";
  }

  // 2. Ticket Booking
  if (
    q.includes("book ticket") ||
    q.includes("buy ticket") ||
    q.includes("book entry") ||
    q.includes("booking") ||
    q.includes("book") ||
    q.includes("reserve") ||
    q.includes("पास बुक") ||
    q.includes("टिकट बुक") ||
    q.includes("टिकट खरीदें") ||
    q.includes("ticket book") ||
    q.includes("booking karni")
  ) {
    return "BOOKING";
  }

  // 3. Slot Availability / Timing
  if (
    q.includes("available slot") ||
    q.includes("slots") ||
    q.includes("slot") ||
    q.includes("availability") ||
    q.includes("opening hour") ||
    q.includes("closing time") ||
    q.includes("timing") ||
    q.includes("timings") ||
    q.includes("स्लॉट") ||
    q.includes("समय") ||
    q.includes("कब खुलता") ||
    q.includes("kab khulta")
  ) {
    return "SLOTS";
  }

  // 4. Live Crowd Status
  if (
    q.includes("crowd") ||
    q.includes("crowded") ||
    q.includes("rush") ||
    q.includes("busy") ||
    q.includes("भीड़") ||
    q.includes("bheed")
  ) {
    return "CROWD";
  }

  // 5. Comparison
  if (
    q.includes("compare") ||
    q.includes(" vs ") ||
    q.includes("versus") ||
    q.includes("तुलना") ||
    q.includes("antar")
  ) {
    return "COMPARE";
  }

  // 6. General Visit Planning / Exploration
  return "PLANNING";
}

/**
 * Main export: Generates a short, readable, meaningful conversation title.
 * Examples:
 * - "Book tickets for Taj Mahal" -> "Taj Mahal Ticket Booking"
 * - "I want to visit Amer Fort" -> "Amer Fort Visit Planning"
 * - "Show ticket prices for Red Fort" -> "Red Fort Ticket Enquiry"
 * - "Check available slots at Hampi" -> "Hampi Slot Availability"
 * - "Book tickets for Qutub Minar" -> "Qutub Minar Ticket Booking"
 */
export function generateConversationTitle(message = "", fallbackDestination = null) {
  const text = (message || "").trim();
  if (!text) {
    return "Heritage Visit Planning";
  }

  const destination = extractDestinationName(text, fallbackDestination);
  const city = extractCityName(text);
  const intent = detectTitleIntent(text);

  // A. If destination is identified:
  if (destination) {
    switch (intent) {
      case "BOOKING":
        return `${destination} Ticket Booking`;
      case "PRICING":
        return `${destination} Ticket Enquiry`;
      case "SLOTS":
        return `${destination} Slot Availability`;
      case "CROWD":
        return `${destination} Crowd Status`;
      case "COMPARE":
        return `${destination} Comparison`;
      case "PLANNING":
      default:
        // Handle common date phrases
        if (text.toLowerCase().includes("tomorrow")) return `${destination} Tomorrow Tour`;
        if (text.toLowerCase().includes("weekend")) return `${destination} Weekend Tour`;
        return `${destination} Visit Planning`;
    }
  }

  // B. If city is identified:
  if (city) {
    if (intent === "BOOKING") return `${city} Monuments Booking`;
    if (intent === "PRICING") return `${city} Heritage Tariffs`;
    if (
      text.toLowerCase().includes("tell me about") ||
      text.toLowerCase().includes("explore") ||
      text.toLowerCase().includes("about") ||
      text.toLowerCase().includes("ke baare mein") ||
      text.toLowerCase().includes("के बारे में")
    ) {
      return `Exploring ${city}`;
    }
    return `${city} Visit Planning`;
  }

  // C. Suggestion-driven clean title generation:
  const lower = text.toLowerCase();
  if (lower.includes("heritage sites near me") || lower.includes("near me")) {
    return "Nearby Heritage Sites";
  }
  if (lower.includes("less crowded places") || lower.includes("avoid crowd")) {
    return "Low-Crowd Destinations";
  }
  if (lower.includes("5 hours in delhi")) {
    return "Delhi 5-Hour Heritage Tour";
  }
  if (lower.includes("palaces across india") || lower.includes("palaces")) {
    return "Royal Palaces Tour";
  }
  if (lower.includes("forts")) {
    return "Historic Forts Tour";
  }
  if (lower.includes("ancient temples") || lower.includes("temples")) {
    return "Ancient Temples Tour";
  }
  if (lower.includes("unesco")) {
    return "UNESCO Heritage Tour";
  }
  if (lower.includes("caves")) {
    return "Rock-Cut Caves Tour";
  }

  // D. Intent-based fallback when no specific monument is named
  switch (intent) {
    case "BOOKING":
      return "Heritage Ticket Booking";
    case "PRICING":
      return "Heritage Ticket Enquiry";
    case "SLOTS":
      return "Slot Availability Check";
    case "CROWD":
      return "Heritage Crowd Forecast";
    case "COMPARE":
      return "Monument Comparison";
    default: {
      // Clean first 4-5 words of custom text if present
      const words = text
        .replace(/[^\w\s\u0900-\u097F]/g, "")
        .split(/\s+/)
        .filter(Boolean)
        .slice(0, 4);

      if (words.length > 0) {
        const titleCandidate = words
          .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
          .join(" ");

        if (titleCandidate.length >= 4 && titleCandidate.length <= 32) {
          return `${titleCandidate} Planning`;
        }
      }
      return "Heritage Visit Planning";
    }
  }
}
