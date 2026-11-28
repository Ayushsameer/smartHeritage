// frontend/src/lib/destinationProfiles.js
// Destination-Specific Crowd Intelligence Profiles for HeritageSmart
// Provides independent crowd baselines, diurnal hourly curves, weekly closure schedules,
// weekend multipliers, and seasonal factors for every heritage monument.
// Eliminates universal hardcoded occupancy percentages across destinations.

export const DESTINATION_PROFILES = {
  "taj-mahal": {
    slug: "taj-mahal",
    name: "Taj Mahal",
    city: "Agra",
    maxCapacity: 5000,
    dailyThroughputCapacity: 25000,
    baselineOccupancy: 58, // Typical operating footfall %
    weeklyClosureDay: 5,   // Friday (strictly closed for general tourism)
    closureReason: "Closed every Friday for prayers and monument maintenance by the Archaeological Survey of India (ASI).",
    weekendMultiplier: 1.38,
    sundayMultiplier: 1.44,
    // Diurnal percentage distribution across operating hours (8:00 AM to 6:00 PM)
    diurnalDistribution: {
      8: 38, // Sunrise early entry
      9: 58,
      10: 78,
      11: 88, // Peak noon
      12: 85,
      13: 72,
      14: 68,
      15: 74,
      16: 82, // Late afternoon & sunset viewing peak
      17: 76,
      18: 45,
    },
    peakVisitingHours: "10:00 AM – 12:00 PM",
    bestVisitingHours: "08:00 AM – 10:00 AM",
    bestVisitingReason: "Pleasant morning light on Makrana marble, low heat index, and shortest turnstile queues at East and West Gates.",
    peakVisitingReason: "Midday tour bus arrivals and combined visits from Delhi-Agra day-trippers.",
    seasonalMultiplier: {
      winterPeak: 1.32,  // Nov - Feb (pleasant cool weather)
      summerLow: 0.72,   // Apr - Jun (severe North Indian 42°C+ heat)
      monsoonMod: 0.88,  // Jul - Sep
      autumnMod: 1.10,   // Oct
      springMod: 1.05,   // Mar
    },
  },

  "agra-fort": {
    slug: "agra-fort",
    name: "Agra Fort (Red Fort of Agra)",
    city: "Agra",
    maxCapacity: 4000,
    dailyThroughputCapacity: 18000,
    baselineOccupancy: 46,
    weeklyClosureDay: null, // Open 7 days
    closureReason: null,
    weekendMultiplier: 1.32,
    sundayMultiplier: 1.38,
    diurnalDistribution: {
      8: 24,
      9: 38,
      10: 52,
      11: 68,
      12: 74,
      13: 78, // High afternoon crowd (visitors moving from Taj Mahal to Agra Fort)
      14: 76,
      15: 72,
      16: 62,
      17: 48,
      18: 28,
    },
    peakVisitingHours: "12:00 PM – 02:00 PM",
    bestVisitingHours: "08:00 AM – 10:00 AM",
    bestVisitingReason: "Serene morning exploration of Jahangiri Mahal and Diwan-i-Khas before Delhi-Agra group buses arrive.",
    peakVisitingReason: "Afternoon influx of tourists completing Taj Mahal morning visits and proceeding to Agra Fort.",
    seasonalMultiplier: {
      winterPeak: 1.28,
      summerLow: 0.74,
      monsoonMod: 0.86,
      autumnMod: 1.08,
      springMod: 1.02,
    },
  },

  "golden-temple": {
    slug: "golden-temple",
    name: "Golden Temple (Harmandir Sahib)",
    city: "Amritsar",
    maxCapacity: 8000,
    dailyThroughputCapacity: 45000,
    baselineOccupancy: 68,
    weeklyClosureDay: null, // Open 24x7
    closureReason: null,
    weekendMultiplier: 1.48,
    sundayMultiplier: 1.55,
    // Continuous 24/7 shrine, dual early-morning and evening devotion peaks
    diurnalDistribution: {
      8: 72, // Amrit Vela devotion
      9: 64,
      10: 58,
      11: 60,
      12: 66, // Midday Langar
      13: 62,
      14: 56,
      15: 60,
      16: 70,
      17: 84, // Rehras Sahib evening prayer
      18: 92, // Illuminated Sarovar night view
    },
    peakVisitingHours: "05:00 PM – 07:00 PM",
    bestVisitingHours: "10:00 AM – 12:00 PM",
    bestVisitingReason: "Moderate devotee transition between morning Amrit Vela prayers and afternoon Langar service.",
    peakVisitingReason: "Evening Rehras Sahib prayer assembly and spectacle of golden sanctum illumination over the Amrit Sarovar.",
    seasonalMultiplier: {
      winterPeak: 1.22,
      summerLow: 0.88, // Remains high year-round due to pilgrimage faith
      monsoonMod: 0.92,
      autumnMod: 1.15,
      springMod: 1.18, // Baisakhi festival in April
    },
  },

  "red-fort": {
    slug: "red-fort",
    name: "Red Fort (Lal Qila)",
    city: "Delhi",
    maxCapacity: 4500,
    dailyThroughputCapacity: 20000,
    baselineOccupancy: 48,
    weeklyClosureDay: 1, // Monday (Closed for weekly maintenance)
    closureReason: "Closed every Monday for Archaeological Survey of India (ASI) maintenance and garden upkeep.",
    weekendMultiplier: 1.42,
    sundayMultiplier: 1.50,
    diurnalDistribution: {
      8: 20,
      9: 34,
      10: 50,
      11: 66,
      12: 72,
      13: 70,
      14: 68,
      15: 75,
      16: 82, // Late afternoon exploration of sprawling Lahori Gate gardens
      17: 78,
      18: 42,
    },
    peakVisitingHours: "03:00 PM – 05:00 PM",
    bestVisitingHours: "08:00 AM – 10:00 AM",
    bestVisitingReason: "Quiet morning walks through Chatta Chowk and Diwan-i-Aam with minimal security gate delays.",
    peakVisitingReason: "Afternoon family outings, school tours, and visitors waiting for the evening Light and Sound show.",
    seasonalMultiplier: {
      winterPeak: 1.30,
      summerLow: 0.75,
      monsoonMod: 0.90, // August elevated due to Independence Day preparations
      autumnMod: 1.10,
      springMod: 1.05,
    },
  },

  "amer-fort": {
    slug: "amer-fort",
    name: "Amer Fort (Amber Palace)",
    city: "Jaipur",
    maxCapacity: 3800,
    dailyThroughputCapacity: 16000,
    baselineOccupancy: 50,
    weeklyClosureDay: null, // Open 7 days
    closureReason: null,
    weekendMultiplier: 1.36,
    sundayMultiplier: 1.42,
    diurnalDistribution: {
      8: 42,
      9: 76, // Elephant ride ascending surge (08:30 AM - 11:00 AM)
      10: 84,
      11: 78,
      12: 64,
      13: 56,
      14: 52,
      15: 60,
      16: 72,
      17: 80, // Evening panoramic sunset & Son-et-Lumiere rush
      18: 58,
    },
    peakVisitingHours: "09:00 AM – 11:00 AM",
    bestVisitingHours: "01:00 PM – 03:00 PM",
    bestVisitingReason: "Lull period between the morning elephant ride rush and late afternoon palace courtyard visits.",
    peakVisitingReason: "Surge of tourists queuing at Suraj Pol for traditional elephant ascendancy and guided palace tours.",
    seasonalMultiplier: {
      winterPeak: 1.35,
      summerLow: 0.68, // Severe Rajasthan desert summer heat
      monsoonMod: 0.84,
      autumnMod: 1.18,
      springMod: 1.10,
    },
  },

  "ajanta-caves": {
    slug: "ajanta-caves",
    name: "Ajanta Caves",
    city: "Chhatrapati Sambhaji Nagar",
    maxCapacity: 3000,
    dailyThroughputCapacity: 12000,
    baselineOccupancy: 30, // Calmer, conservation-focused cave complex
    weeklyClosureDay: 1,   // Monday (Closed for mural and rock conservation)
    closureReason: "Closed every Monday for Archaeological Survey of India (ASI) ancient fresco conservation and chemical cleaning.",
    weekendMultiplier: 1.35,
    sundayMultiplier: 1.42,
    diurnalDistribution: {
      8: 18,
      9: 32,
      10: 58,
      11: 76, // Midday cave interior exploration peak
      12: 80,
      13: 74,
      14: 68,
      15: 56,
      16: 40,
      17: 24,
      18: 12,
    },
    peakVisitingHours: "11:00 AM – 01:00 PM",
    bestVisitingHours: "08:00 AM – 10:00 AM",
    bestVisitingReason: "Cool morning mountain breeze across the Waghora gorge with uncrowded cave viewing.",
    peakVisitingReason: "Arrival of regional tourist coaches from Aurangabad/Jalgaon converging simultaneously.",
    seasonalMultiplier: {
      winterPeak: 1.25,
      summerLow: 0.70, // Extreme Deccan heat
      monsoonMod: 1.20, // Unique dual peak: lush monsoon waterfalls attract large regional crowds
      autumnMod: 1.05,
      springMod: 0.85,
    },
  },

  "ellora-caves": {
    slug: "ellora-caves",
    name: "Ellora Caves (Verul Leni)",
    city: "Chhatrapati Sambhaji Nagar",
    maxCapacity: 4000,
    dailyThroughputCapacity: 15000,
    baselineOccupancy: 35,
    weeklyClosureDay: 2, // Tuesday (Closed for monument preservation)
    closureReason: "Closed every Tuesday for Archaeological Survey of India (ASI) structural maintenance and rock-cut conservation.",
    weekendMultiplier: 1.40,
    sundayMultiplier: 1.46,
    diurnalDistribution: {
      8: 22,
      9: 36,
      10: 60,
      11: 78,
      12: 82, // Kailash Temple (Cave 16) peak
      13: 76,
      14: 70,
      15: 62,
      16: 48,
      17: 32,
      18: 16,
    },
    peakVisitingHours: "11:00 AM – 01:00 PM",
    bestVisitingHours: "08:00 AM – 10:00 AM",
    bestVisitingReason: "Direct morning access to Cave 16 (Kailash Temple) with optimal angled natural illumination for rock carvings.",
    peakVisitingReason: "Congestion inside monolithic Cave 16 and Jain cave group 30–34.",
    seasonalMultiplier: {
      winterPeak: 1.25,
      summerLow: 0.72,
      monsoonMod: 1.15, // Waterfall cascades at Cave 16
      autumnMod: 1.06,
      springMod: 0.90,
    },
  },

  "sanchi-stupa": {
    slug: "sanchi-stupa",
    name: "Great Stupa at Sanchi",
    city: "Sanchi",
    maxCapacity: 3000,
    dailyThroughputCapacity: 10000,
    baselineOccupancy: 24, // Serene, meditative, uncrowded Buddhist heritage
    weeklyClosureDay: null, // Open 7 days
    closureReason: null,
    weekendMultiplier: 1.25,
    sundayMultiplier: 1.30,
    diurnalDistribution: {
      8: 16,
      9: 26,
      10: 42,
      11: 56,
      12: 58, // Gentle peak
      13: 54,
      14: 48,
      15: 44,
      16: 38,
      17: 28,
      18: 14,
    },
    peakVisitingHours: "11:00 AM – 01:00 PM",
    bestVisitingHours: "08:00 AM – 10:00 AM",
    bestVisitingReason: "Deep peaceful quiet for circumambulation of the Great Stupa with gentle hilltop breezes.",
    peakVisitingReason: "Regional excursion groups arriving from Bhopal and Vidisha.",
    seasonalMultiplier: {
      winterPeak: 1.25,
      summerLow: 0.65, // Central MP dry summer heat
      monsoonMod: 0.90,
      autumnMod: 1.12, // Late Nov Chethiyagiri Vihara festival
      springMod: 0.95,
    },
  },

  "konark-sun-temple": {
    slug: "konark-sun-temple",
    name: "Konark Sun Temple",
    city: "Konark",
    maxCapacity: 3500,
    dailyThroughputCapacity: 14000,
    baselineOccupancy: 44,
    weeklyClosureDay: null,
    closureReason: null,
    weekendMultiplier: 1.34,
    sundayMultiplier: 1.40,
    diurnalDistribution: {
      8: 26, 9: 44, 10: 64, 11: 76, 12: 74, 13: 66,
      14: 64, 15: 70, 16: 78, 17: 68, 18: 32,
    },
    peakVisitingHours: "10:30 AM – 12:30 PM",
    bestVisitingHours: "08:00 AM – 10:00 AM",
    bestVisitingReason: "Sunrise ocean breeze and clear morning visibility of the giant 24 stone chariot wheels.",
    peakVisitingReason: "Tourist circuit arrivals traveling from Puri and Bhubaneswar.",
    seasonalMultiplier: { winterPeak: 1.30, summerLow: 0.72, monsoonMod: 0.82, autumnMod: 1.08, springMod: 1.00 },
  },

  "hampi": {
    slug: "hampi",
    name: "Group of Monuments at Hampi",
    city: "Vijayanagara",
    maxCapacity: 4000,
    dailyThroughputCapacity: 15000,
    baselineOccupancy: 38,
    weeklyClosureDay: null,
    closureReason: null,
    weekendMultiplier: 1.35,
    sundayMultiplier: 1.42,
    diurnalDistribution: {
      8: 30, 9: 50, 10: 68, 11: 74, 12: 66, 13: 52,
      14: 50, 15: 64, 16: 76, 17: 74, 18: 40,
    },
    peakVisitingHours: "10:00 AM – 12:00 PM",
    bestVisitingHours: "08:00 AM – 10:00 AM",
    bestVisitingReason: "Cool morning exploration of Vittala Temple stone chariot before granite boulders radiate intense heat.",
    peakVisitingReason: "Midday confluence of tourist groups exploring the Royal Enclosure and Virupaksha Temple.",
    seasonalMultiplier: { winterPeak: 1.32, summerLow: 0.68, monsoonMod: 0.86, autumnMod: 1.15, springMod: 0.96 },
  },

  "qutub-minar": {
    slug: "qutub-minar",
    name: "Qutub Minar",
    city: "New Delhi",
    maxCapacity: 3500,
    dailyThroughputCapacity: 15000,
    baselineOccupancy: 45,
    weeklyClosureDay: null,
    closureReason: null,
    weekendMultiplier: 1.38,
    sundayMultiplier: 1.45,
    diurnalDistribution: {
      8: 22, 9: 36, 10: 54, 11: 68, 12: 72, 13: 68,
      14: 66, 15: 72, 16: 78, 17: 64, 18: 35,
    },
    peakVisitingHours: "03:30 PM – 05:30 PM",
    bestVisitingHours: "08:00 AM – 10:00 AM",
    bestVisitingReason: "Shortest security queues at Mehrauli entrance and uncrowded photography of the Iron Pillar.",
    peakVisitingReason: "Evening leisure visitors enjoying illuminated minaret grounds.",
    seasonalMultiplier: { winterPeak: 1.30, summerLow: 0.74, monsoonMod: 0.88, autumnMod: 1.10, springMod: 1.05 },
  },

  "jallianwala-bagh": {
    slug: "jallianwala-bagh",
    name: "Jallianwala Bagh Memorial",
    city: "Amritsar",
    maxCapacity: 3000,
    dailyThroughputCapacity: 20000,
    baselineOccupancy: 52,
    weeklyClosureDay: null,
    closureReason: null,
    weekendMultiplier: 1.42,
    sundayMultiplier: 1.48,
    diurnalDistribution: {
      8: 28, 9: 46, 10: 64, 11: 74, 12: 78, 13: 72,
      14: 70, 15: 76, 16: 82, 17: 74, 18: 44,
    },
    peakVisitingHours: "03:00 PM – 05:00 PM",
    bestVisitingHours: "08:00 AM – 10:00 AM",
    bestVisitingReason: "Solemn, peaceful reflection at the Martyrs' Well before high afternoon Golden Temple spillover.",
    peakVisitingReason: "Afternoon influx of pilgrims exiting the nearby Golden Temple complex.",
    seasonalMultiplier: { winterPeak: 1.25, summerLow: 0.82, monsoonMod: 0.90, autumnMod: 1.12, springMod: 1.20 },
  },

  "itimad-ud-daulah": {
    slug: "itimad-ud-daulah",
    name: "Tomb of I'timad-ud-Daulah (Baby Taj)",
    city: "Agra",
    maxCapacity: 2000,
    dailyThroughputCapacity: 8000,
    baselineOccupancy: 28, // Tranquil riverfront jewel
    weeklyClosureDay: null,
    closureReason: null,
    weekendMultiplier: 1.30,
    sundayMultiplier: 1.36,
    diurnalDistribution: {
      8: 18, 9: 28, 10: 42, 11: 54, 12: 56, 13: 50,
      14: 48, 15: 56, 16: 64, 17: 52, 18: 22,
    },
    peakVisitingHours: "03:30 PM – 05:00 PM",
    bestVisitingHours: "08:30 AM – 10:30 AM",
    bestVisitingReason: "Peaceful riverside gardens with exquisite white marble craftsmanship free from tour bus crowds.",
    peakVisitingReason: "Late afternoon heritage circuit visitors crossing the Yamuna.",
    seasonalMultiplier: { winterPeak: 1.26, summerLow: 0.72, monsoonMod: 0.86, autumnMod: 1.08, springMod: 1.02 },
  },

  "akbars-tomb": {
    slug: "akbars-tomb",
    name: "Akbar's Tomb, Sikandra",
    city: "Agra",
    maxCapacity: 2500,
    dailyThroughputCapacity: 10000,
    baselineOccupancy: 25, // Expansive 119-acre peaceful garden
    weeklyClosureDay: null,
    closureReason: null,
    weekendMultiplier: 1.28,
    sundayMultiplier: 1.34,
    diurnalDistribution: {
      8: 16, 9: 26, 10: 38, 11: 50, 12: 52, 13: 46,
      14: 44, 15: 52, 16: 58, 17: 46, 18: 20,
    },
    peakVisitingHours: "03:00 PM – 05:00 PM",
    bestVisitingHours: "08:00 AM – 10:30 AM",
    bestVisitingReason: "Uncrowded red sandstone Charbagh gardens with resident blackbuck deer.",
    peakVisitingReason: "Tourists stopping on the Delhi-Agra highway corridor.",
    seasonalMultiplier: { winterPeak: 1.25, summerLow: 0.70, monsoonMod: 0.88, autumnMod: 1.08, springMod: 1.02 },
  },

  "fatehpur-sikri": {
    slug: "fatehpur-sikri",
    name: "Fatehpur Sikri",
    city: "Agra",
    maxCapacity: 4000,
    dailyThroughputCapacity: 16000,
    baselineOccupancy: 42,
    weeklyClosureDay: null,
    closureReason: null,
    weekendMultiplier: 1.35,
    sundayMultiplier: 1.42,
    diurnalDistribution: {
      8: 20, 9: 36, 10: 56, 11: 72, 12: 76, 13: 70,
      14: 64, 15: 62, 16: 54, 17: 38, 18: 18,
    },
    peakVisitingHours: "11:00 AM – 01:00 PM",
    bestVisitingHours: "08:30 AM – 10:30 AM",
    bestVisitingReason: "Early access through Buland Darwaza to the Jama Masjid and Salim Chishti tomb before heat sets in.",
    peakVisitingReason: "Day-excursion tour coaches arriving from Agra city (37 km west).",
    seasonalMultiplier: { winterPeak: 1.30, summerLow: 0.70, monsoonMod: 0.85, autumnMod: 1.10, springMod: 1.02 },
  },

  "hawa-mahal": {
    slug: "hawa-mahal",
    name: "Hawa Mahal (Palace of Winds)",
    city: "Jaipur",
    maxCapacity: 2500,
    dailyThroughputCapacity: 12000,
    baselineOccupancy: 48,
    weeklyClosureDay: null,
    closureReason: null,
    weekendMultiplier: 1.36,
    sundayMultiplier: 1.44,
    diurnalDistribution: {
      8: 34, 9: 56, 10: 72, 11: 76, 12: 70, 13: 62,
      14: 64, 15: 72, 16: 78, 17: 70, 18: 36,
    },
    peakVisitingHours: "10:00 AM – 12:00 PM",
    bestVisitingHours: "08:00 AM – 09:30 AM",
    bestVisitingReason: "Golden morning sun directly striking the 953 pink sandstone jharokhas with empty street front.",
    peakVisitingReason: "Midday Old City bazaar shoppers and walking tour groups.",
    seasonalMultiplier: { winterPeak: 1.34, summerLow: 0.70, monsoonMod: 0.85, autumnMod: 1.16, springMod: 1.08 },
  },
};

/**
 * Retrieves the destination crowd profile for a given slug or site name.
 * Falls back to a well-balanced historical baseline if unrecognized.
 */
export function getDestinationProfile(siteSlug) {
  if (!siteSlug) return getDefaultProfile();
  const normalized = siteSlug.toLowerCase().trim();
  return DESTINATION_PROFILES[normalized] || getDefaultProfile(siteSlug);
}

/**
 * Transparent fallback profile for destinations without custom calibrations.
 */
function getDefaultProfile(slug = "monument") {
  return {
    slug,
    name: "Heritage Monument",
    city: "India",
    maxCapacity: 3000,
    dailyThroughputCapacity: 12000,
    baselineOccupancy: 40,
    weeklyClosureDay: null,
    closureReason: null,
    weekendMultiplier: 1.32,
    sundayMultiplier: 1.38,
    diurnalDistribution: {
      8: 22, 9: 36, 10: 54, 11: 72, 12: 76, 13: 70,
      14: 64, 15: 60, 16: 52, 17: 38, 18: 22,
    },
    peakVisitingHours: "11:00 AM – 01:00 PM",
    bestVisitingHours: "08:00 AM – 10:00 AM",
    bestVisitingReason: "Cooler morning hours and shorter admission turnstile queues.",
    peakVisitingReason: "Midday tour group confluence.",
    seasonalMultiplier: { winterPeak: 1.25, summerLow: 0.75, monsoonMod: 0.88, autumnMod: 1.08, springMod: 1.02 },
  };
}
