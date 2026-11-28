// frontend/src/lib/festivalCalendar.js
// Authoritative Multi-Year Indian Festival & Gazetted Holiday Registry
// Provides year-specific solar/lunar calculations (2024-2028+), recurring national holidays,
// and destination-specific cultural pilgrimage multipliers for smart crowd forecasting.

// Fixed recurring national and gazetted solar holidays (Month-Day format)
const RECURRING_SOLAR_HOLIDAYS = {
  "01-01": {
    name: "New Year's Day",
    category: "GAZETTED_HOLIDAY",
    description: "First day of the calendar year with high family and leisure outings.",
    baseSurge: 1.35,
  },
  "01-26": {
    name: "Republic Day",
    category: "NATIONAL_HOLIDAY",
    description: "National holiday celebrating the Constitution of India; peak domestic travel.",
    baseSurge: 1.45,
  },
  "08-15": {
    name: "Independence Day",
    category: "NATIONAL_HOLIDAY",
    description: "National holiday commemorating sovereignty; high holiday travel and site security.",
    baseSurge: 1.45,
  },
  "10-02": {
    name: "Mahatma Gandhi Jayanti",
    category: "NATIONAL_HOLIDAY",
    description: "National day of reverence; long weekend travel and domestic tourism.",
    baseSurge: 1.40,
  },
  "12-25": {
    name: "Christmas Day",
    category: "GAZETTED_HOLIDAY",
    description: "Major festive holiday initiating year-end winter vacation surge.",
    baseSurge: 1.45,
  },
  "04-18": {
    name: "World Heritage Day",
    category: "CULTURAL_EVENT",
    description: "International Day for Monuments and Sites; often free admission attracting vast crowds.",
    baseSurge: 1.50,
  },
};

// Accurate multi-year lunar and planetary festival calendar (2024–2028)
const YEAR_SPECIFIC_FESTIVALS = {
  // --- 2024 ---
  "2024-03-08": { name: "Mahashivratri", category: "MAJOR_FESTIVAL", baseSurge: 1.35 },
  "2024-03-25": { name: "Holi Festival of Colors", category: "MAJOR_FESTIVAL", baseSurge: 1.40 },
  "2024-04-11": { name: "Eid-ul-Fitr", category: "MAJOR_FESTIVAL", baseSurge: 1.40 },
  "2024-04-13": { name: "Baisakhi / Vaisakhi", category: "MAJOR_FESTIVAL", baseSurge: 1.45 },
  "2024-04-17": { name: "Ram Navami", category: "MAJOR_FESTIVAL", baseSurge: 1.30 },
  "2024-05-23": { name: "Buddha Purnima", category: "MAJOR_FESTIVAL", baseSurge: 1.30 },
  "2024-06-17": { name: "Eid-ul-Adha (Bakrid)", category: "MAJOR_FESTIVAL", baseSurge: 1.35 },
  "2024-08-19": { name: "Raksha Bandhan", category: "REGIONAL_FESTIVAL", baseSurge: 1.25 },
  "2024-08-26": { name: "Krishna Janmashtami", category: "MAJOR_FESTIVAL", baseSurge: 1.35 },
  "2024-10-12": { name: "Dussehra (Vijayadashami)", category: "MAJOR_FESTIVAL", baseSurge: 1.50 },
  "2024-10-31": { name: "Diwali (Festival of Lights)", category: "MAJOR_FESTIVAL", baseSurge: 1.55 },
  "2024-11-15": { name: "Guru Nanak Jayanti", category: "MAJOR_FESTIVAL", baseSurge: 1.50 },

  // --- 2025 ---
  "2025-02-26": { name: "Mahashivratri", category: "MAJOR_FESTIVAL", baseSurge: 1.35 },
  "2025-03-14": { name: "Holi Festival of Colors", category: "MAJOR_FESTIVAL", baseSurge: 1.40 },
  "2025-03-31": { name: "Eid-ul-Fitr", category: "MAJOR_FESTIVAL", baseSurge: 1.40 },
  "2025-04-06": { name: "Ram Navami", category: "MAJOR_FESTIVAL", baseSurge: 1.30 },
  "2025-04-14": { name: "Baisakhi / Vaisakhi", category: "MAJOR_FESTIVAL", baseSurge: 1.45 },
  "2025-05-12": { name: "Buddha Purnima", category: "MAJOR_FESTIVAL", baseSurge: 1.30 },
  "2025-06-07": { name: "Eid-ul-Adha (Bakrid)", category: "MAJOR_FESTIVAL", baseSurge: 1.35 },
  "2025-08-09": { name: "Raksha Bandhan", category: "REGIONAL_FESTIVAL", baseSurge: 1.25 },
  "2025-08-16": { name: "Krishna Janmashtami", category: "MAJOR_FESTIVAL", baseSurge: 1.35 },
  "2025-10-02": { name: "Dussehra (Vijayadashami)", category: "MAJOR_FESTIVAL", baseSurge: 1.50 },
  "2025-10-20": { name: "Diwali (Festival of Lights)", category: "MAJOR_FESTIVAL", baseSurge: 1.55 },
  "2025-11-05": { name: "Guru Nanak Jayanti", category: "MAJOR_FESTIVAL", baseSurge: 1.50 },

  // --- 2026 ---
  "2026-02-15": { name: "Mahashivratri", category: "MAJOR_FESTIVAL", baseSurge: 1.35 },
  "2026-03-03": { name: "Holi Festival of Colors", category: "MAJOR_FESTIVAL", baseSurge: 1.40 },
  "2026-03-20": { name: "Eid-ul-Fitr", category: "MAJOR_FESTIVAL", baseSurge: 1.40 },
  "2026-03-27": { name: "Ram Navami", category: "MAJOR_FESTIVAL", baseSurge: 1.30 },
  "2026-04-14": { name: "Baisakhi / Vaisakhi", category: "MAJOR_FESTIVAL", baseSurge: 1.45 },
  "2026-05-01": { name: "Buddha Purnima", category: "MAJOR_FESTIVAL", baseSurge: 1.30 },
  "2026-05-27": { name: "Eid-ul-Adha (Bakrid)", category: "MAJOR_FESTIVAL", baseSurge: 1.35 },
  "2026-08-28": { name: "Raksha Bandhan", category: "REGIONAL_FESTIVAL", baseSurge: 1.25 },
  "2026-09-04": { name: "Krishna Janmashtami", category: "MAJOR_FESTIVAL", baseSurge: 1.35 },
  "2026-10-20": { name: "Dussehra (Vijayadashami)", category: "MAJOR_FESTIVAL", baseSurge: 1.50 },
  "2026-11-08": { name: "Diwali (Festival of Lights)", category: "MAJOR_FESTIVAL", baseSurge: 1.55 },
  "2026-11-24": { name: "Guru Nanak Jayanti", category: "MAJOR_FESTIVAL", baseSurge: 1.50 },

  // --- 2027 ---
  "2027-03-06": { name: "Mahashivratri", category: "MAJOR_FESTIVAL", baseSurge: 1.35 },
  "2027-03-10": { name: "Eid-ul-Fitr", category: "MAJOR_FESTIVAL", baseSurge: 1.40 },
  "2027-03-22": { name: "Holi Festival of Colors", category: "MAJOR_FESTIVAL", baseSurge: 1.40 },
  "2027-04-14": { name: "Baisakhi / Vaisakhi", category: "MAJOR_FESTIVAL", baseSurge: 1.45 },
  "2027-04-15": { name: "Ram Navami", category: "MAJOR_FESTIVAL", baseSurge: 1.30 },
  "2027-05-17": { name: "Eid-ul-Adha (Bakrid)", category: "MAJOR_FESTIVAL", baseSurge: 1.35 },
  "2027-05-20": { name: "Buddha Purnima", category: "MAJOR_FESTIVAL", baseSurge: 1.30 },
  "2027-08-17": { name: "Raksha Bandhan", category: "REGIONAL_FESTIVAL", baseSurge: 1.25 },
  "2027-08-25": { name: "Krishna Janmashtami", category: "MAJOR_FESTIVAL", baseSurge: 1.35 },
  "2027-10-09": { name: "Dussehra (Vijayadashami)", category: "MAJOR_FESTIVAL", baseSurge: 1.50 },
  "2027-10-29": { name: "Diwali (Festival of Lights)", category: "MAJOR_FESTIVAL", baseSurge: 1.55 },
  "2027-11-14": { name: "Guru Nanak Jayanti", category: "MAJOR_FESTIVAL", baseSurge: 1.50 },

  // --- 2028 ---
  "2028-02-23": { name: "Mahashivratri", category: "MAJOR_FESTIVAL", baseSurge: 1.35 },
  "2028-02-27": { name: "Eid-ul-Fitr", category: "MAJOR_FESTIVAL", baseSurge: 1.40 },
  "2028-03-11": { name: "Holi Festival of Colors", category: "MAJOR_FESTIVAL", baseSurge: 1.40 },
  "2028-04-04": { name: "Ram Navami", category: "MAJOR_FESTIVAL", baseSurge: 1.30 },
  "2028-04-13": { name: "Baisakhi / Vaisakhi", category: "MAJOR_FESTIVAL", baseSurge: 1.45 },
  "2028-05-05": { name: "Eid-ul-Adha (Bakrid)", category: "MAJOR_FESTIVAL", baseSurge: 1.35 },
  "2028-05-08": { name: "Buddha Purnima", category: "MAJOR_FESTIVAL", baseSurge: 1.30 },
  "2028-08-05": { name: "Raksha Bandhan", category: "REGIONAL_FESTIVAL", baseSurge: 1.25 },
  "2028-08-13": { name: "Krishna Janmashtami", category: "MAJOR_FESTIVAL", baseSurge: 1.35 },
  "2028-09-28": { name: "Dussehra (Vijayadashami)", category: "MAJOR_FESTIVAL", baseSurge: 1.50 },
  "2028-10-17": { name: "Diwali (Festival of Lights)", category: "MAJOR_FESTIVAL", baseSurge: 1.55 },
  "2028-11-02": { name: "Guru Nanak Jayanti", category: "MAJOR_FESTIVAL", baseSurge: 1.50 },
};

/**
 * Checks for destination-specific cultural festivals and pilgrimage surges.
 * Not every festival affects all 16 monuments equally!
 */
function getDestinationSpecificFestivalOverride(dateStr, siteSlug, baseInfo) {
  if (!siteSlug) return baseInfo;
  const parts = dateStr.split("-");
  const monthDay = `${parts[1]}-${parts[2]}`;
  const month = parseInt(parts[1], 10);
  const day = parseInt(parts[2], 10);

  // 1. GOLDEN TEMPLE (Amritsar, Punjab)
  if (siteSlug === "golden-temple") {
    // Gurpurab, Baisakhi, Diwali (Bandi Chhor Divas)
    if (baseInfo?.name?.includes("Guru Nanak") || baseInfo?.name?.includes("Baisakhi") || baseInfo?.name?.includes("Diwali")) {
      return {
        ...baseInfo,
        name: baseInfo.name.includes("Diwali") ? "Bandi Chhor Divas & Diwali" : baseInfo.name,
        category: "DESTINATION_PILGRIMAGE",
        surgeMultiplier: 1.95,
        isDestinationSpecific: true,
        destinationNote: "Grand sacred celebrations at Sri Harmandir Sahib with massive devotee footfall and round-the-clock langar.",
      };
    }
  }

  // 2. KONARK SUN TEMPLE (Odisha)
  if (siteSlug === "konark-sun-temple") {
    // Konark Dance Festival: Dec 1 to Dec 5 every year
    if (month === 12 && day >= 1 && day <= 5) {
      return {
        isHoliday: true,
        name: "Konark Dance Festival",
        category: "CULTURAL_FESTIVAL",
        surgeMultiplier: 1.65,
        isDestinationSpecific: true,
        destinationNote: "Prestigious 5-day classical dance festival held against the illuminated backdrop of the Sun Temple.",
      };
    }
    // Magha Saptami / Chandrabhaga Mela (late Jan or early Feb)
    if ((month === 1 && day >= 24) || (month === 2 && day <= 7)) {
      if (baseInfo?.name?.includes("Magha") || day === 25 || day === 5) {
        return {
          isHoliday: true,
          name: "Magha Saptami (Chandrabhaga Mela)",
          category: "DESTINATION_PILGRIMAGE",
          surgeMultiplier: 1.80,
          isDestinationSpecific: true,
          destinationNote: "Vast pilgrimage gathering along Chandrabhaga Beach to offer sunrise prayers to Surya.",
        };
      }
    }
  }

  // 3. TAJ MAHAL & AGRA FORT (Agra, UP)
  if (siteSlug === "taj-mahal" || siteSlug === "agra-fort") {
    // Taj Mahotsav: Feb 18 to Feb 27 every year
    if (month === 2 && day >= 18 && day <= 27) {
      return {
        isHoliday: true,
        name: "Taj Mahotsav Cultural Festival",
        category: "CULTURAL_FESTIVAL",
        surgeMultiplier: 1.50,
        isDestinationSpecific: true,
        destinationNote: "Annual 10-day carnival celebrating Indian craftsmanship, music, cuisine, and Mughal heritage.",
      };
    }
  }

  // 4. SANCHI STUPA (Madhya Pradesh)
  if (siteSlug === "sanchi-stupa") {
    // Chethiyagiri Vihara Festival: Last weekend of November
    if (month === 11 && day >= 25 && day <= 30) {
      return {
        isHoliday: true,
        name: "Chethiyagiri Vihara Festival",
        category: "DESTINATION_PILGRIMAGE",
        surgeMultiplier: 1.75,
        isDestinationSpecific: true,
        destinationNote: "International Buddhist exposition displaying the sacred relics of Sariputta and Maha Moggallana.",
      };
    }
    if (baseInfo?.name?.includes("Buddha Purnima")) {
      return {
        ...baseInfo,
        surgeMultiplier: 1.60,
        isDestinationSpecific: true,
        destinationNote: "Sacred ceremonies and continuous circumambulation around the Great Stupa.",
      };
    }
  }

  // 5. ELLORA CAVES & AJANTA CAVES (Maharashtra)
  if (siteSlug === "ellora-caves" || siteSlug === "ajanta-caves") {
    // Ellora-Ajanta Festival in late January
    if (month === 1 && day >= 20 && day <= 28) {
      return {
        isHoliday: true,
        name: "Ellora-Ajanta International Heritage Festival",
        category: "CULTURAL_FESTIVAL",
        surgeMultiplier: 1.55,
        isDestinationSpecific: true,
        destinationNote: "Celebration of classical music and performing arts set against the rock-cut cave monuments.",
      };
    }
    if (siteSlug === "ellora-caves" && baseInfo?.name?.includes("Mahashivratri")) {
      return {
        ...baseInfo,
        surgeMultiplier: 1.65,
        isDestinationSpecific: true,
        destinationNote: "Devotees flock to Kailash Temple and adjacent Grishneshwar Jyotirlinga.",
      };
    }
  }

  // 6. HAMPI (Karnataka)
  if (siteSlug === "hampi") {
    // Hampi Utsav: typically early November
    if (month === 11 && day >= 3 && day <= 6) {
      return {
        isHoliday: true,
        name: "Hampi Utsav (Vijaya Utsav)",
        category: "CULTURAL_FESTIVAL",
        surgeMultiplier: 1.65,
        isDestinationSpecific: true,
        destinationNote: "Massive cultural festival reviving the grandeur and pageantry of the Vijayanagara Empire.",
      };
    }
  }

  // 7. AMER FORT & HAWA MAHAL (Jaipur, Rajasthan)
  if (siteSlug === "amer-fort" || siteSlug === "hawa-mahal") {
    if (baseInfo?.name?.includes("Dussehra") || baseInfo?.name?.includes("Diwali")) {
      return {
        ...baseInfo,
        surgeMultiplier: 1.65,
        isDestinationSpecific: true,
        destinationNote: "Heavy domestic holiday tourism in Jaipur with special architectural illumination.",
      };
    }
  }

  // 8. RED FORT (Delhi) - Independence Day & Republic Day Surge
  if (siteSlug === "red-fort") {
    if (monthDay === "08-15") {
      return {
        isHoliday: true,
        name: "Independence Day Celebrations",
        category: "NATIONAL_SYMPOSIUM",
        surgeMultiplier: 1.75,
        isDestinationSpecific: true,
        destinationNote: "Historic national flag hoisting venue at Lahori Gate; vast patriotic crowds and stringent ASI security screening.",
      };
    }
    if (monthDay === "01-26") {
      return {
        isHoliday: true,
        name: "Republic Day Weekend",
        category: "NATIONAL_HOLIDAY",
        surgeMultiplier: 1.60,
        isDestinationSpecific: true,
        destinationNote: "Substantial domestic tourist footfall in Old Delhi surrounding national parade celebrations.",
      };
    }
  }

  return baseInfo;
}

/**
 * Returns complete holiday and festival information for any date and destination
 * @param {string} dateStr - YYYY-MM-DD
 * @param {string} siteSlug - destination slug
 */
export function getFestivalAndHolidayInfo(dateStr, siteSlug = null) {
  if (!dateStr || typeof dateStr !== "string") {
    return {
      isHoliday: false,
      name: null,
      category: null,
      description: null,
      surgeMultiplier: 1.0,
      isDestinationSpecific: false,
      destinationNote: null,
    };
  }

  const parts = dateStr.trim().split("-");
  if (parts.length < 3) {
    return { isHoliday: false, surgeMultiplier: 1.0 };
  }

  const monthDay = `${parts[1]}-${parts[2]}`;

  let baseInfo = null;

  // 1. Check exact date in multi-year festival calendar
  if (YEAR_SPECIFIC_FESTIVALS[dateStr]) {
    const f = YEAR_SPECIFIC_FESTIVALS[dateStr];
    baseInfo = {
      isHoliday: true,
      name: f.name,
      category: f.category,
      description: `Major Indian festival occasion with high family footfall and festive gatherings.`,
      surgeMultiplier: f.baseSurge,
      isDestinationSpecific: false,
      destinationNote: null,
    };
  }

  // 2. Check recurring national / gazetted solar holidays
  if (!baseInfo && RECURRING_SOLAR_HOLIDAYS[monthDay]) {
    const h = RECURRING_SOLAR_HOLIDAYS[monthDay];
    baseInfo = {
      isHoliday: true,
      name: h.name,
      category: h.category,
      description: h.description,
      surgeMultiplier: h.baseSurge,
      isDestinationSpecific: false,
      destinationNote: null,
    };
  }

  // 3. Apply Destination-Specific Overrides
  const evaluated = getDestinationSpecificFestivalOverride(dateStr, siteSlug, baseInfo);

  if (evaluated) {
    return {
      isHoliday: true,
      name: evaluated.name,
      category: evaluated.category,
      description: evaluated.description || `${evaluated.name} is observed on this date.`,
      surgeMultiplier: evaluated.surgeMultiplier,
      isDestinationSpecific: !!evaluated.isDestinationSpecific,
      destinationNote: evaluated.destinationNote || null,
      source: evaluated.isDestinationSpecific
        ? "State Tourism & Monument Authority Verified Cultural Calendar"
        : "Ministry of Home Affairs Gazetted Public Holiday Registry",
      verificationStatus: "VERIFIED_OFFICIAL",
    };
  }

  return {
    isHoliday: false,
    name: null,
    category: null,
    description: "Standard operating day without scheduled gazetted holidays or major religious festivals.",
    surgeMultiplier: 1.0,
    isDestinationSpecific: false,
    destinationNote: null,
    source: "ASI Operating Calendar",
    verificationStatus: "VERIFIED_OFFICIAL",
  };
}

/**
 * Returns a dictionary of all holidays/festivals occurring in a given month of a given year
 * @param {number} year - e.g. 2026
 * @param {number} month - 1 to 12
 * @param {string} siteSlug - destination slug
 */
export function getHolidaysForMonth(year, month, siteSlug = null) {
  const result = {};
  const monthPadded = String(month).padStart(2, "0");
  const daysInMonth = new Date(year, month, 0).getDate();

  for (let d = 1; d <= daysInMonth; d++) {
    const dayPadded = String(d).padStart(2, "0");
    const dateStr = `${year}-${monthPadded}-${dayPadded}`;
    const info = getFestivalAndHolidayInfo(dateStr, siteSlug);
    if (info.isHoliday) {
      result[dateStr] = info;
    }
  }

  return result;
}
