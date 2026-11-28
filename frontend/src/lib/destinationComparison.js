// frontend/src/lib/destinationComparison.js
// HERITAGESMART — SMART SAVED DESTINATIONS & CATEGORY-WISE COMPARISON ENGINE
// Provides authoritative category classification, multi-criteria data-backed evaluation,
// transparent winner recommendation reasoning, and genuine architectural insights.

export const CATEGORY_OPTIONS = [
  "All Categories",
  "Fort",
  "Monument",
  "Palace",
  "Temple",
  "Tomb",
  "Caves",
];

/**
 * Accurately determines the heritage category for a destination.
 * Uses verified database category and destination attributes without forcing.
 *
 * @param {object} site - Destination object
 * @returns {string} Clean category name
 */
export function getSiteCategory(site) {
  if (!site) return "Monument";

  const rawCat = (site.category || "").toUpperCase();
  const slug = (site.slug || "").toLowerCase();
  const name = (site.name || "").toLowerCase();

  // 1. Rock-cut Caves
  if (
    rawCat === "CAVES" ||
    slug.includes("cave") ||
    name.includes("cave") ||
    slug.includes("ajanta") ||
    slug.includes("ellora")
  ) {
    return "Caves";
  }

  // 2. Forts & Citadels
  if (
    rawCat === "FORT" ||
    slug.includes("fort") ||
    name.includes("fort") ||
    name.includes("qila")
  ) {
    return "Fort";
  }

  // 3. Temples & Sacred Shrines
  if (
    rawCat === "TEMPLE" ||
    slug.includes("temple") ||
    name.includes("temple") ||
    slug.includes("golden-temple") ||
    slug.includes("konark")
  ) {
    return "Temple";
  }

  // 4. Palaces & Royal Enclosures
  if (
    rawCat === "PALACE" ||
    slug.includes("palace") ||
    name.includes("palace") ||
    slug.includes("hawa-mahal") ||
    slug.includes("hampi")
  ) {
    return "Palace";
  }

  // 5. Tombs & Imperial Mausoleums
  if (
    rawCat === "TOMB" ||
    slug.includes("tomb") ||
    name.includes("tomb") ||
    slug.includes("taj-mahal") ||
    slug.includes("itimad") ||
    slug.includes("akbar")
  ) {
    return "Tomb";
  }

  // 6. Monuments, Memorials & Stupas
  if (
    rawCat === "MONUMENT" ||
    slug.includes("monument") ||
    slug.includes("stupa") ||
    slug.includes("minar") ||
    slug.includes("bagh") ||
    slug.includes("sikri")
  ) {
    return "Monument";
  }

  if (rawCat) {
    return rawCat.charAt(0).toUpperCase() + rawCat.slice(1).toLowerCase();
  }

  return "Monument";
}

/**
 * Authentic architectural highlights and uniqueness per destination.
 * Based on Archaeological Survey of India (ASI) and UNESCO dossiers.
 */
export const ARCHITECTURAL_DOSSIER = {
  "taj-mahal": {
    style: "Indo-Islamic Classical Mughal Architecture",
    uniqueness: "Flawless bilateral symmetry, translucent Makrana white marble, Parchin Kari pietra dura inlay with 28 varieties of semi-precious gems, and seismic-defensive outward-leaning minarets.",
    strengths: [
      "UNESCO World Heritage Site with premier global distinction",
      "Pristine Makrana white marble with intricate floral pietra dura",
      "Wheelchair access ramps and specialized senior assistance passes",
    ],
    limitations: [
      "Closed every Friday for ASI maintenance and prayers",
      "Strict security clearance requires 30-45m queue buffering during midday peaks",
    ],
  },
  "red-fort": {
    style: "Late Imperial Mughal Sandstone Architecture",
    uniqueness: "Massive octagonal red sandstone ramparts, iconic Lahori Gate, and the Diwan-i-Aam with Shah Jahan's marble canopy and Italian florentine micro-mosaic panels.",
    strengths: [
      "UNESCO World Heritage Site in the heart of Old Delhi",
      "Expansive public garden grounds accommodating high throughput",
      "Multilingual audio guides and museum complexes inside",
    ],
    limitations: [
      "Closed every Monday for ASI maintenance and upkeep",
      "Large walking distances between Lahore Gate and inner pavilions",
    ],
  },
  "qutub-minar": {
    style: "Afghano-Delhi Sultanate Architecture",
    uniqueness: "72.5m fluted red sandstone minaret with ornate Arabic calligraphy bands, projecting balconies supported by stalactite corbels, and the rust-resistant 1,600-year-old Gupta Iron Pillar.",
    strengths: [
      "UNESCO World Heritage Site with well-paved accessible paths",
      "Rich multi-era architectural ruins including Alai Darwaza",
      "Fast admission turnstile scanning with minimal wait",
    ],
    limitations: [
      "Interior tower ascent closed to visitors for preservation",
      "Limited ambient shade along midday courtyard walkways",
    ],
  },
  "amer-fort": {
    style: "Rajput-Mughal Defensive Palace Architecture",
    uniqueness: "Hilltop citadel overlooking Maota Lake, famous for the Sheesh Mahal (Mirror Palace) where a single candle illuminates the entire ceiling, and subterranean escape tunnels.",
    strengths: [
      "UNESCO World Heritage Hill Forts of Rajasthan",
      "Remarkable mirror glass craftsmanship and Ganesh Pol gateway",
      "Night illumination and cultural light-and-sound shows",
    ],
    limitations: [
      "Steep cobblestone ramp incline (jeep/elephant transit required for mobility-impaired)",
      "High afternoon heat index during summer months",
    ],
  },
  "golden-temple": {
    style: "Sikh Temple Architecture (Harmandir Sahib)",
    uniqueness: "Sanctum plated with pure gold leaf resting in the sacred Amrit Sarovar lake, accessible via four open doorways symbolizing universal human equality and 24/7 community service.",
    strengths: [
      "Free admission for all pilgrims and travelers 365 days a year",
      "Continuous extended darshan hours (03:00 AM – 11:59 PM)",
      "World's largest free community kitchen (Guru Ram Das Langar)",
    ],
    limitations: [
      "High devotee footfall and dense queues during evening Rehras Sahib prayers",
      "Strict head covering, shoe deposit, and foot bath protocol required at entrance",
    ],
  },
  "jallianwala-bagh": {
    style: "National Memorial Heritage Garden",
    uniqueness: "Preserved historical memorial grounds featuring original bullet-pocked brick walls from the 1919 massacre, the Martyr's Well, and the eternal Amar Jawan Jyoti flame.",
    strengths: [
      "Free admission and central pedestrian location adjacent to Golden Temple",
      "Profound national and historical significance with clean memorial park",
      "Smooth, level paved paths suitable for wheelchairs and strollers",
    ],
    limitations: [
      "Compact memorial space subject to high footfall surges on weekends",
      "Solely outdoor memorial with limited indoor exhibits",
    ],
  },
  "hampi": {
    style: "Vijayanagara Imperial Dravidian Granite Architecture",
    uniqueness: "Surreal boulder-strewn riverside landscape featuring the monolithic Stone Chariot at Vittala Temple, musical pillars, and the towering 50-meter gopuram of Virupaksha Temple.",
    strengths: [
      "UNESCO World Heritage Site with over 1,600 surviving monuments",
      "Unmatched historical magnitude and open-air archaeological landscape",
      "Low to moderate crowd density across vast spread-out complexes",
    ],
    limitations: [
      "Vast geographic spread across 41 sq km requires dedicated e-rickshaw or bicycle",
      "Uneven rocky terrain limits wheelchair accessibility across outer ruins",
    ],
  },
  "konark-sun-temple": {
    style: "Kalinga Classical Temple Architecture",
    uniqueness: "Conceived as a colossal stone chariot of Surya with 24 exquisitely carved stone sundial wheels pulled by seven horses, incorporating chlorite stone Natya Mandir dancer sculptures.",
    strengths: [
      "UNESCO World Heritage Site celebrating the pinnacle of Odishan sculptural art",
      "Scientific sundial wheels capable of reading time to the exact minute",
      "Beautiful landscaped coastal gardens and evening light shows",
    ],
    limitations: [
      "Main sanctum tower (Vimana) historically collapsed; only Jagamohana remains",
      "High humidity and coastal afternoon heat index",
    ],
  },
  "agra-fort": {
    style: "Mughal Imperial Red Sandstone & Marble Citadel",
    uniqueness: "Vast crescent-shaped fortress on the Yamuna river featuring Akbar's red sandstone Jahangiri Mahal and Shah Jahan's white marble Khas Mahal and Musamman Burj overlooking the Taj Mahal.",
    strengths: [
      "UNESCO World Heritage Site with rich dynastic transition history",
      "Extensive paved ramps throughout the entrance gates",
      "Convenient multi-monument pairing within 2.5 km of Taj Mahal",
    ],
    limitations: [
      "Only 25% of the fortress interior is open to public (75% utilized by Indian Military)",
      "Admissions close strictly at sunset (06:00 PM)",
    ],
  },
  "itimad-ud-daulah": {
    style: "Early Mughal Pietra Dura White Marble Architecture",
    uniqueness: "Known affectionately as the 'Baby Taj' or 'Jewel Box', this exquisite tomb of Mirza Ghiyas Beg was the very first Mughal monument built entirely of white marble with polychrome pietra dura.",
    strengths: [
      "Intimate, tranquil garden setting with consistently low crowd congestion",
      "Exceptional density of delicate stone inlays, lattice jali screens, and riverside views",
      "Ideal photography conditions with calm, uncrowded pavilions",
    ],
    limitations: [
      "Smaller physical scale compared to imperial imperial citadels",
      "Steep entrance gateway steps limit full wheelchair transit into upper platform",
    ],
  },
  "akbars-tomb": {
    style: "Tiered Mughal Sandstone & Marble Synthesis",
    uniqueness: "Sikandra's five-tiered pyramidical sandstone tomb blending Islamic arches, Buddhist chaitya roof elements, and Hindu chhatris, surrounded by an expansive deer-populated Charbagh park.",
    strengths: [
      "Extremely peaceful, serene monument with very low visitor congestion",
      "Magnificent south gate with four soaring white marble minarets",
      "Roam-friendly deer and peacock gardens ideal for relaxed visits",
    ],
    limitations: [
      "Located 10 km northwest of central Agra (requires separate cab/auto transit)",
      "Subdued interior lighting in the subterranean burial chamber",
    ],
  },
  "fatehpur-sikri": {
    style: "Akbari Classical Red Sandstone Imperial Architecture",
    uniqueness: "The short-lived 16th-century Mughal capital featuring the soaring 54-meter Buland Darwaza (Door of Victory), the white marble tomb of Sufi saint Salim Chishti, and Panch Mahal.",
    strengths: [
      "UNESCO World Heritage complex preserving a complete, unaltered imperial city",
      "Spectacular panoramic views across the Rajasthan-UP ridge",
      "Intricate mother-of-pearl and marble filigree jali lattice screens",
    ],
    limitations: [
      "Located 38 km from Agra city center (requires half-day excursion)",
      "High sun exposure across vast stone courtyards with minimal noon shade",
    ],
  },
  "hawa-mahal": {
    style: "Rajput-Mughal Fusion Sandstone Architecture",
    uniqueness: "The iconic five-story 'Palace of Winds' with a delicate honeycomb façade of 953 carved sandstone jharokha bay windows, designed with Venturi-effect natural cooling breezes.",
    strengths: [
      "Premier photographic landmark in central Jaipur's Pink City",
      "Fascinating architectural fluid-dynamics cooling system",
      "Surrounded by vibrant traditional craft bazaars (Johari & Bapu Bazaar)",
    ],
    limitations: [
      "Narrow spiral ramps and stairs inside without elevator or wheelchair access",
      "Very narrow interior chambers that experience brief queue bottlenecks",
    ],
  },
  "ajanta-caves": {
    style: "Classical Rock-Cut Buddhist Cave Architecture",
    uniqueness: "30 rock-cut caves carved out of a 75-meter volcanic basalt cliff gorge, housing the world's most celebrated classical Buddhist tempera fresco murals (Padmapani and Vajrapani).",
    strengths: [
      "UNESCO World Heritage Site with priceless ancient fresco paintings dating to 2nd C BCE",
      "Stunning horseshoe canyon setting along the Waghur River gorge",
      "Cave 19 and Cave 26 chaitya halls showcase pristine stupa relief carving",
    ],
    limitations: [
      "Closed every Monday for ASI conservation upkeep",
      "Cliffside stone staircases require moderate physical stamina (palanquin service available)",
      "Located 100 km from Chhatrapati Sambhaji Nagar (requires 2.5-hour highway drive)",
    ],
  },
  "ellora-caves": {
    style: "Rock-Cut Multi-Faith Monolithic Architecture",
    uniqueness: "34 rock-cut caves celebrating Hindu, Buddhist, and Jain harmony, crowned by Cave 16 (Kailash Temple) — the world's largest single monolithic rock excavation, carved top-down from 200,000 tonnes of basalt.",
    strengths: [
      "UNESCO World Heritage Site featuring the architectural marvel of Kailash Temple",
      "Three major Indian religions harmoniously side-by-side across 2 km of cliffs",
      "Open 6 days a week with battery-operated vehicles available across outer caves",
    ],
    limitations: [
      "Closed every Tuesday for ASI conservation",
      "Vast cliff complex requires 3–4 hours of walking and exploration",
    ],
  },
  "sanchi-stupa": {
    style: "Early Classical Buddhist Torana Architecture",
    uniqueness: "The oldest stone structure in India (commissioned by Emperor Ashoka), featuring four world-famous Torana gateway arches hand-carved with detailed narrative Jataka relief sculptures.",
    strengths: [
      "UNESCO World Heritage Site holding the purest cradle of early Buddhist art",
      "Extremely peaceful hilltop setting with low crowd density and pristine greenery",
      "Gentle paved walkways and ramps accessible for all visitor ages",
    ],
    limitations: [
      "Located 46 km northeast of Bhopal (requires dedicated regional excursion)",
      "Subtle architectural nuance requires guide or audio guide to fully decode Jataka friezes",
    ],
  },
};

/**
 * Retrieves architectural uniqueness and verified highlights for any destination.
 */
export function getArchitecturalHighlights(site) {
  if (!site) return null;
  const slug = (site.slug || "").toLowerCase();
  const dossier = ARCHITECTURAL_DOSSIER[slug];

  if (dossier) {
    return {
      style: dossier.style,
      uniqueness: dossier.uniqueness,
      strengths: dossier.strengths,
      limitations: dossier.limitations,
    };
  }

  // Fallback for custom or unlisted destination
  const style = site.dynasty ? `${site.dynasty} Architectural Style` : "Indian Heritage Architecture";
  const uniqueness = site.shortDescription || "Significant historical monument under Archaeological Survey of India preservation.";
  const strengths = [];
  if (site.isUnesco) strengths.push("UNESCO World Heritage Inscription");
  if (site.wheelchairAccess) strengths.push("Verified wheelchair accessibility");
  if (site.strollerFriendly) strengths.push("Family and stroller friendly facilities");

  const limitations = [];
  if (site.isClosed) limitations.push("Currently closed on scheduled day");

  return {
    style,
    uniqueness,
    strengths: strengths.length > 0 ? strengths : ["Historical monument in national conservation registry"],
    limitations: limitations.length > 0 ? limitations : ["Observe standard ASI heritage visiting regulations"],
  };
}

/**
 * Transparent, multi-criteria evaluation of destinations in a category.
 * Rules:
 * 1. Operates exclusively on user's saved destinations.
 * 2. Only evaluates destinations within the selected category.
 * 3. Never hardcodes scores; computes metrics from genuine data.
 * 4. Open status, crowd comfort, accessibility, UNESCO status, and data completeness are factored.
 * 5. Explains WHY the top destination was chosen in plain language.
 *
 * @param {Array<object>} savedSites - List of user's bookmarked site objects
 * @param {string} selectedCategory - Active category filter (e.g. "Fort", "All Categories")
 * @returns {object} Comparison results, enriched sites, and winner recommendation
 */
export function evaluateCategoryComparison(savedSites = [], selectedCategory = "All Categories") {
  if (!Array.isArray(savedSites) || savedSites.length === 0) {
    return {
      comparedSites: [],
      selectedCategory,
      count: 0,
      bestRecommendation: null,
    };
  }

  // 1. Filter by category
  const filtered =
    selectedCategory === "All Categories"
      ? savedSites
      : savedSites.filter((site) => getSiteCategory(site).toLowerCase() === selectedCategory.toLowerCase());

  const count = filtered.length;

  // 2. Enrich each compared site with real criteria
  const comparedSites = filtered.map((site) => {
    const arch = getArchitecturalHighlights(site);
    const category = getSiteCategory(site);
    const occupancy = site.occupancyPercent ?? site.occupancyPercentage;
    const hasValidCrowd = typeof occupancy === "number" && occupancy > 0;

    // Operational status
    const isOpen =
      site.operatingState === "OPEN" ||
      (!site.isClosed &&
        site.operatingState !== "TEMPORARILY_CLOSED" &&
        !site.operatingState?.startsWith("CLOSED_"));

    const operationalLabel = isOpen
      ? "Open Now"
      : site.operatingState === "CLOSING_SOON"
      ? "Closing Soon"
      : site.operatingState === "TEMPORARILY_CLOSED"
      ? "Temporarily Closed"
      : "Closed";

    // Best visiting window
    const bestWindow =
      site.predictionMetadata?.bestVisitingHours ||
      (site.schedule ? `${site.schedule.openingTime} – 10:30 AM` : "Morning (08:00 AM – 10:30 AM)");

    // Rating (actual or "Data Unavailable")
    const ratingDisplay =
      typeof site.avgRating === "number" && site.avgRating > 0
        ? `${site.avgRating.toFixed(1)} ★ (${site.reviewCount || 1} verified review${site.reviewCount !== 1 ? "s" : ""})`
        : "Data Unavailable";

    // Accessibility facilities display
    const accessibilityFacilities = [];
    if (site.wheelchairAccess) accessibilityFacilities.push("Wheelchair Accessible Ramps");
    if (site.strollerFriendly) accessibilityFacilities.push("Family / Stroller Friendly");
    if (site.hasAudioGuide) accessibilityFacilities.push("Multilingual Audio Guides");
    if (accessibilityFacilities.length === 0) {
      accessibilityFacilities.push("Data Unavailable");
    }

    // Historical significance summary
    const historicalSignificance = site.history
      ? site.history.slice(0, 240) + "..."
      : site.shortDescription || "Historical monument preserved by Archaeological Survey of India (ASI).";

    return {
      ...site,
      category,
      architecturalHighlights: arch.uniqueness,
      architecturalStyle: arch.style,
      strengths: arch.strengths,
      limitations: arch.limitations,
      operationalLabel,
      isOpen,
      occupancyDisplay: hasValidCrowd ? `${Math.round(occupancy)}% Footfall` : "Data Unavailable",
      crowdConditionLabel: site.crowdLevel?.label || (hasValidCrowd ? "Live Telemetry" : "Data Unavailable"),
      bestWindow,
      ratingDisplay,
      accessibilityDisplay: accessibilityFacilities,
      historicalSignificance,
    };
  });

  // 3. Compute Winner Recommendation if 2 or more exist in category
  let bestRecommendation = null;

  if (comparedSites.length >= 2) {
    const scored = comparedSites.map((dest) => {
      let score = 0;
      const reasons = [];

      // A. Operational readiness (Open = +25)
      if (dest.isOpen) {
        score += 25;
        reasons.push("is currently open for visitor admissions");
      }

      // B. Crowd comfort (Lower occupancy = more comfortable visiting experience)
      const occ = dest.occupancyPercent ?? dest.occupancyPercentage;
      if (typeof occ === "number" && occ > 0) {
        if (occ < 40) {
          score += 20;
          reasons.push(`enjoys tranquil low congestion (${Math.round(occ)}% crowd)`);
        } else if (occ < 70) {
          score += 12;
          reasons.push(`has manageable moderate footfall (${Math.round(occ)}% crowd)`);
        }
      }

      // C. UNESCO World Heritage global prominence (+15)
      if (dest.isUnesco) {
        score += 15;
        reasons.push("holds prestigious UNESCO World Heritage designation");
      }

      // D. Accessibility verified (+10 to +15)
      if (dest.wheelchairAccess && dest.strollerFriendly) {
        score += 15;
        reasons.push("features verified wheelchair access and family friendly amenities");
      } else if (dest.wheelchairAccess) {
        score += 10;
        reasons.push("features verified wheelchair accessible ramps");
      } else if (dest.strollerFriendly) {
        score += 8;
        reasons.push("provides stroller friendly paths");
      }

      // E. Information completeness and ticket types (+10)
      if (Array.isArray(dest.ticketTypes) && dest.ticketTypes.length > 0) {
        score += 10;
        reasons.push("offers ready digital pass reservations");
      }

      return {
        destination: dest,
        score,
        reasons,
      };
    });

    scored.sort((a, b) => b.score - a.score);

    const top = scored[0];
    const runnerUp = scored[1];

    if (top && top.score >= 20 && top.reasons.length > 0) {
      const catTitle = selectedCategory === "All Categories" ? "Heritage Destination" : selectedCategory;
      const title = `Best ${catTitle} Among Your Saved Destinations`;
      const reason = `${top.destination.name} is currently your strongest match because it ${top.reasons.slice(0, 3).join(", ")}.`;

      bestRecommendation = {
        winner: top.destination,
        title,
        reason,
        score: top.score,
      };
    } else {
      bestRecommendation = {
        winner: null,
        title: `Best ${selectedCategory} Among Your Saved Destinations`,
        reason: "Not enough verified information to determine a clear winner yet.",
        score: 0,
      };
    }
  }

  return {
    comparedSites,
    selectedCategory,
    count,
    bestRecommendation,
  };
}
