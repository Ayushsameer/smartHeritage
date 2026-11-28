// frontend/src/lib/assistant/destinationRecognizer.js
// Authoritative Destination Recognition, Pronoun Continuity & Context Resolution

export const SITES_REGISTRY = [
  {
    id: 68,
    slug: "taj-mahal",
    name: "Taj Mahal",
    city: "Agra",
    state: "Uttar Pradesh",
    isUnesco: true,
    startingPrice: 50,
    aliases: ["taj mahal", "taj", "tajmahal", "ताजमहल", "ताज महल", "mumtaz mahal tomb"],
    keywords: ["marble", "shah jahan", "mumtaz", "yamuna", "agra"],
  },
  {
    id: 69,
    slug: "group-of-monuments-at-hampi",
    name: "Group of Monuments at Hampi",
    city: "Vijayanagara",
    state: "Karnataka",
    isUnesco: true,
    startingPrice: 40,
    aliases: ["hampi", "vijayanagara", "हम्पी", "virupaksha", "vittala", "stone chariot"],
    keywords: ["krishnadevaraya", "tungabhadra", "boulder", "monolith", "ruins"],
  },
  {
    id: 70,
    slug: "red-fort-complex",
    name: "Red Fort Complex",
    city: "New Delhi",
    state: "Delhi",
    isUnesco: true,
    startingPrice: 35,
    aliases: ["red fort", "lal qila", "lal kila", "लाल किला", "delhi fort", "shahjahanabad"],
    keywords: ["lahori gate", "diwan-i-aam", "diwan-i-khas", "mughal", "delhi"],
  },
  {
    id: 71,
    slug: "agra-fort",
    name: "Agra Fort",
    city: "Agra",
    state: "Uttar Pradesh",
    isUnesco: true,
    startingPrice: 50,
    aliases: ["agra fort", "red fort of agra", "आगरा किला", "आगरा का किला", "badalgarh"],
    keywords: ["akbar", "jahangiri mahal", "sheesh mahal", "khas mahal", "musamman burj"],
  },
  {
    id: 72,
    slug: "qutb-minar-and-its-monuments",
    name: "Qutb Minar and its Monuments",
    city: "New Delhi",
    state: "Delhi",
    isUnesco: true,
    startingPrice: 35,
    aliases: ["qutub minar", "qutb minar", "कुतुब मीनार", "iron pillar", "alai darwaza"],
    keywords: ["qutb ud din aibak", "iltutmish", "minaret", "mehrauli"],
  },
  {
    id: 73,
    slug: "sun-temple-konarak",
    name: "Sun Temple, Konark",
    city: "Puri",
    state: "Odisha",
    isUnesco: true,
    startingPrice: 40,
    aliases: ["sun temple", "konark", "black pagoda", "कोणार्क", "कोणार्क सूर्य मंदिर"],
    keywords: ["narasimhadeva", "chariot wheels", "sundial", "kalinga architecture"],
  },
  {
    id: 74,
    slug: "ajanta-caves",
    name: "Ajanta Caves",
    city: "Chhatrapati Sambhaji Nagar",
    state: "Maharashtra",
    isUnesco: true,
    startingPrice: 40,
    aliases: ["ajanta", "ajanta caves", "अजंता", "अजंता गुफाएं"],
    keywords: ["buddhist murals", "rock-cut", "jataka tales", "waghora river"],
  },
  {
    id: 75,
    slug: "ellora-caves",
    name: "Ellora Caves",
    city: "Chhatrapati Sambhaji Nagar",
    state: "Maharashtra",
    isUnesco: true,
    startingPrice: 40,
    aliases: ["ellora", "ellora caves", "kailash temple", "एलोरा", "एलोरा गुफाएं"],
    keywords: ["kailash rock-cut", "rashtrakuta", "hindu jain buddhist caves"],
  },
  {
    id: 76,
    slug: "khajuraho-group-of-monuments",
    name: "Khajuraho Group of Monuments",
    city: "Chhatarpur",
    state: "Madhya Pradesh",
    isUnesco: true,
    startingPrice: 40,
    aliases: ["khajuraho", "खजुराहो", "kandariya mahadeva", "chandela temples"],
    keywords: ["chandela", "nagara architecture", "sculptures", "erotic art", "temples"],
  },
  {
    id: 77,
    slug: "fatehpur-sikri",
    name: "Fatehpur Sikri",
    city: "Agra",
    state: "Uttar Pradesh",
    isUnesco: true,
    startingPrice: 50,
    aliases: ["fatehpur sikri", "बुलंद दरवाजा", "buland darwaza", "salim chishti"],
    keywords: ["akbar capital", "panch mahal", "jama masjid sikri"],
  },
  {
    id: 78,
    slug: "amber-fort",
    name: "Amer Fort (Amber Palace)",
    city: "Jaipur",
    state: "Rajasthan",
    isUnesco: true,
    startingPrice: 100,
    aliases: ["amer fort", "amber fort", "आमेर का किला", "aamer", "sheesh mahal jaipur"],
    keywords: ["man singh", "maota lake", "rajput mughal architecture", "jaipur"],
  },
  {
    id: 79,
    slug: "buddhist-monuments-at-sanchi",
    name: "Great Stupa at Sanchi",
    city: "Raisen",
    state: "Madhya Pradesh",
    isUnesco: true,
    startingPrice: 40,
    aliases: ["sanchi", "sanchi stupa", "सांची", "सांची स्तूप"],
    keywords: ["ashoka", "torana gateways", "buddhist relic", "hemispherical dome"],
  },
  {
    id: 80,
    slug: "group-of-monuments-at-mahabalipuram",
    name: "Group of Monuments at Mahabalipuram",
    city: "Chengalpattu",
    state: "Tamil Nadu",
    isUnesco: true,
    startingPrice: 40,
    aliases: ["mahabalipuram", "mamallapuram", "महाबलीपुरम", "shore temple", "pancha rathas"],
    keywords: ["pallava", "coromandel coast", "arjuna penance", "rock cut relief"],
  },
  {
    id: 81,
    slug: "elephanta-caves",
    name: "Elephanta Caves",
    city: "Mumbai Harbour",
    state: "Maharashtra",
    isUnesco: true,
    startingPrice: 40,
    aliases: ["elephanta", "elephanta caves", "एलिफेंटा", "trimurti shiva cave"],
    keywords: ["gharapuri", "shiva trimurti", "mumbai harbour ferry", "rock-cut"],
  },
  {
    id: 82,
    slug: "kaziranga-national-park",
    name: "Kaziranga National Park",
    city: "Golaghat and Nagaon",
    state: "Assam",
    isUnesco: true,
    startingPrice: 100,
    aliases: ["kaziranga", "काजीरंगा", "one-horned rhino", "brahmaputra wildlife"],
    keywords: ["rhino", "assam", "brahmaputra", "safari", "unesco nature"],
  },
  {
    id: 83,
    slug: "akbars-tomb-sikandra",
    name: "Akbar's Tomb, Sikandra",
    city: "Agra",
    state: "Uttar Pradesh",
    isUnesco: false,
    startingPrice: 35,
    aliases: ["sikandra", "akbar tomb", "सिकंदरा", "अकबर का मकबरा"],
    keywords: ["minarets", "charbagh", "deer park", "jehangir", "agra"],
  },
];

export const PRONOUN_REFERENCE_REGEX =
  /\b(it|its|there|that place|this place|the monument|this monument|that monument|here|wahan|waha|us jagah|us monument|is monument|iske|iski|isko|uske|uski|usko|yahan|kal jana|visit it|visit tomorrow)\b/i;

/**
 * Recognizes all destinations mentioned explicitly in text.
 * @param {string} text - User message
 * @returns {Array} Array of matched site objects
 */
export function extractSitesFromText(text) {
  if (!text || typeof text !== "string") return [];
  const q = text.toLowerCase();
  const matched = [];

  for (const site of SITES_REGISTRY) {
    let hasMatch = false;
    for (const alias of site.aliases) {
      const escaped = alias.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      const regex = new RegExp(`(^|[^a-zA-Z0-9\u0900-\u097F])${escaped}([^a-zA-Z0-9\u0900-\u097F]|$)`, "i");
      if (regex.test(q)) {
        hasMatch = true;
        break;
      }
    }
    if (hasMatch && !matched.some((m) => m.id === site.id)) {
      matched.push(site);
    }
  }

  return matched;
}

/**
 * Resolves context destination accounting for:
 * 1. Direct explicit mention in current message.
 * 2. Multi-site comparisons.
 * 3. Pronoun / continuation continuity ("it", "there", "is it crowded?", "visit tomorrow").
 * 4. Active conversation focus / history fallback.
 *
 * @param {string} text - User message
 * @param {object} options - { siteId, history, activeSite }
 * @returns {{ resolvedSite: object|null, compareSites: Array, isPronounResolution: boolean }}
 */
export function resolveDestinationContext(text, options = {}) {
  const directMatches = extractSitesFromText(text);

  // 1. Multiple sites mentioned (e.g. "Compare Taj Mahal and Agra Fort")
  if (directMatches.length >= 2) {
    return {
      resolvedSite: directMatches[0],
      compareSites: directMatches.slice(0, 2),
      isPronounResolution: false,
    };
  }

  // 2. Single explicit site in current message
  if (directMatches.length === 1) {
    return {
      resolvedSite: directMatches[0],
      compareSites: [],
      isPronounResolution: false,
    };
  }

  // 3. Pronoun or continuation detection: user did not name a site, but referred to "it" or asked contextually
  const hasPronoun = PRONOUN_REFERENCE_REGEX.test(text);

  // Look up candidate from activeSite prop or siteId
  let candidateSite = null;
  if (options.activeSite && options.activeSite.id) {
    candidateSite = SITES_REGISTRY.find((s) => s.id === options.activeSite.id) || options.activeSite;
  } else if (options.siteId) {
    candidateSite = SITES_REGISTRY.find((s) => s.id === Number(options.siteId)) || null;
  }

  // Scan previous conversation history turns (most recent first) to find last discussed site
  if (!candidateSite && Array.isArray(options.history) && options.history.length > 0) {
    for (let i = options.history.length - 1; i >= 0; i--) {
      const turn = options.history[i];
      const foundInHistory = extractSitesFromText(turn.text || "");
      if (foundInHistory.length > 0) {
        candidateSite = foundInHistory[0];
        break;
      }
    }
  }

  // If pronoun was used or query is clearly destination-dependent ("is it crowded?", "book it", "visit tomorrow")
  if (candidateSite && (hasPronoun || /\b(crowd|ticket|book|visit|location|map|time to visit)\b/i.test(text))) {
    return {
      resolvedSite: candidateSite,
      compareSites: [],
      isPronounResolution: true,
    };
  }

  return {
    resolvedSite: null,
    compareSites: [],
    isPronounResolution: false,
  };
}

/**
 * Checks if query targets a specific city or state outside heritage monuments.
 * @param {string} text - User message
 * @returns {{ city: string|null, state: string|null }}
 */
export function resolveRegionalContext(text) {
  if (!text) return { city: null, state: null };
  const q = text.toLowerCase();

  let city = null;
  let state = null;

  if (/\bludhiana\b/i.test(q)) city = "Ludhiana";
  if (/\bjaipur\b/i.test(q)) city = "Jaipur";
  if (/\bamritsar\b/i.test(q)) city = "Amritsar";
  if (/\bagra\b/i.test(q)) city = "Agra";
  if (/\bdelhi\b/i.test(q)) city = "Delhi";
  if (/\bmumbai\b/i.test(q)) city = "Mumbai";
  if (/\bchandigarh\b/i.test(q)) city = "Chandigarh";

  if (/\bpunjab\b/i.test(q)) state = "Punjab";
  if (/\brajasthan\b/i.test(q)) state = "Rajasthan";
  if (/\bmaharashtra\b/i.test(q)) state = "Maharashtra";
  if (/\buttar pradesh|up\b/i.test(q)) state = "Uttar Pradesh";

  return { city, state };
}
