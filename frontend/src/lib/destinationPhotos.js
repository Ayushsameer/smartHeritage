// frontend/src/lib/destinationPhotos.js
// Centralized Source of Truth for HeritageSmart Destination Photography
// Manages official batch-processed professional photographs and scalable mappings
// for all 16 Indian heritage destinations.

export const DEFAULT_FALLBACK_IMAGE = "/images/destinations/11dp.png"; // Taj Mahal
export const DEFAULT_FALLBACK_ALT = "Heritage destination in India – Archaeological Survey of India";

/**
 * Authoritative Destination Photography Registry
 * Batch 1 (1dp.png – 8dp.png) & Batch 2 (9dp.png – 16dp.png)
 * Exactly matched to official catalog records:
 * 1. Agra Fort -> 1dp.png
 * 2. Great Stupa, Sanchi -> 2dp.png
 * 3. Golden Temple -> 3dp.png
 * 4. Fatehpur Sikri -> 4dp.png
 * 5. Ellora Caves -> 5dp.png
 * 6. Amer Fort -> 6dp.png
 * 7. Ajanta Caves -> 7dp.png
 * 8. Akbar's Tomb, Sikandra -> 8dp.png
 * 9. Group of Monuments at Hampi -> 9dp.png
 * 10. Tomb of I'timad-ud-Daulah -> 10dp.png
 * 11. Taj Mahal -> 11dp.png
 * 12. Red Fort -> 12dp.png
 * 13. Qutub Minar -> 13dp.png
 * 14. Konark Sun Temple -> 14dp.png
 * 15. Jallianwala Bagh Memorial -> 15dp.png
 * 16. Hawa Mahal -> 16dp.png
 */
export const DESTINATION_PHOTOGRAPHY = {
  // ==========================================
  // BATCH 1 — OFFICIAL DESTINATION PHOTOGRAPHY
  // ==========================================
  "agra-fort": {
    id: 76,
    slug: "agra-fort",
    name: "Agra Fort (Red Fort of Agra)",
    shortName: "Agra Fort",
    imagePath: "/images/destinations/1dp.png",
    alt: "Agra Fort, Uttar Pradesh – Historic UNESCO World Heritage Mughal red sandstone fortress ramparts and grand gateway",
    caption: "Agra Fort, Uttar Pradesh",
    batch: 1,
    aspectRatio: "16/9",
  },
  "sanchi-stupa": {
    id: 83,
    slug: "sanchi-stupa",
    name: "Great Stupa at Sanchi",
    shortName: "Great Stupa, Sanchi",
    imagePath: "/images/destinations/2dp.png",
    alt: "Great Stupa, Sanchi – Ancient hemispherical Buddhist dome and carved stone torana ceremonial gateways",
    caption: "Great Stupa, Sanchi",
    batch: 1,
    aspectRatio: "16/9",
  },
  "golden-temple": {
    id: 72,
    slug: "golden-temple",
    name: "Golden Temple (Harmandir Sahib)",
    shortName: "Golden Temple",
    imagePath: "/images/destinations/3dp.png",
    alt: "Golden Temple, Amritsar – Sacred gilded sanctum reflecting upon the holy Amrit Sarovar waters at golden hour",
    caption: "Golden Temple, Amritsar",
    batch: 1,
    aspectRatio: "16/9",
  },
  "fatehpur-sikri": {
    id: 79,
    slug: "fatehpur-sikri",
    name: "Fatehpur Sikri",
    shortName: "Fatehpur Sikri",
    imagePath: "/images/destinations/4dp.png",
    alt: "Fatehpur Sikri, Uttar Pradesh – Grand ceremonial courtyard, Panch Mahal, and Mughal imperial palaces",
    caption: "Fatehpur Sikri, Uttar Pradesh",
    batch: 1,
    aspectRatio: "16/9",
  },
  "ellora-caves": {
    id: 82,
    slug: "ellora-caves",
    name: "Ellora Caves (Verul Leni)",
    shortName: "Ellora Caves",
    imagePath: "/images/destinations/5dp.png",
    alt: "Ellora Caves, Maharashtra – Monolithic rock-cut Kailash temple carved from a single basalt cliff",
    caption: "Ellora Caves, Maharashtra",
    batch: 1,
    aspectRatio: "16/9",
  },
  "amer-fort": {
    id: 71,
    slug: "amer-fort",
    name: "Amer Fort (Amber Palace)",
    shortName: "Amer Fort",
    imagePath: "/images/destinations/6dp.png",
    alt: "Amer Fort, Jaipur – Historic hilltop Rajput fortress complex overlooking the tranquil Maota Lake",
    caption: "Amer Fort, Jaipur",
    batch: 1,
    aspectRatio: "16/9",
  },
  "ajanta-caves": {
    id: 81,
    slug: "ajanta-caves",
    name: "Ajanta Caves",
    shortName: "Ajanta Caves",
    imagePath: "/images/destinations/7dp.png",
    alt: "Ajanta Caves, Maharashtra – Ancient Buddhist rock-cut monasteries along the curved Waghora River gorge",
    caption: "Ajanta Caves, Maharashtra",
    batch: 1,
    aspectRatio: "16/9",
  },
  "akbars-tomb": {
    id: 78,
    slug: "akbars-tomb",
    name: "Akbar's Tomb, Sikandra",
    shortName: "Akbar's Tomb, Sikandra",
    imagePath: "/images/destinations/8dp.png",
    alt: "Akbar's Tomb at Sikandra, Agra – Symmetrical Mughal mausoleum gateway with intricate geometric marble inlays",
    caption: "Akbar's Tomb, Sikandra",
    batch: 1,
    aspectRatio: "16/9",
  },

  // ==========================================
  // BATCH 2 — OFFICIAL DESTINATION PHOTOGRAPHY
  // ==========================================
  "hampi": {
    id: 74,
    slug: "hampi",
    name: "Group of Monuments at Hampi",
    shortName: "Hampi",
    imagePath: "/images/destinations/9dp.png",
    alt: "Hampi, Karnataka – Legendary stone chariot, Vijaya Vittala temple complex, and boulder-strewn heritage landscape",
    caption: "Group of Monuments at Hampi",
    batch: 2,
    aspectRatio: "16/9",
  },
  "itimad-ud-daulah": {
    id: 77,
    slug: "itimad-ud-daulah",
    name: "Tomb of I'timad-ud-Daulah (Baby Taj)",
    shortName: "Itimad-ud-Daulah",
    imagePath: "/images/destinations/10dp.png",
    alt: "Tomb of I'timad-ud-Daulah, Agra – Exquisite white marble riverside mausoleum with delicate jali lattice screens and floral pietra dura",
    caption: "Tomb of I'timad-ud-Daulah, Agra",
    batch: 2,
    aspectRatio: "16/9",
  },
  "taj-mahal": {
    id: 68,
    slug: "taj-mahal",
    name: "Taj Mahal",
    shortName: "Taj Mahal",
    imagePath: "/images/destinations/11dp.png",
    alt: "Taj Mahal, Agra – Symmetrical white Makrana marble mausoleum reflecting in the central charbagh waterpool",
    caption: "Taj Mahal, Agra",
    batch: 2,
    aspectRatio: "16/9",
  },
  "red-fort": {
    id: 69,
    slug: "red-fort",
    name: "Red Fort (Lal Qila)",
    shortName: "Red Fort",
    imagePath: "/images/destinations/12dp.png",
    alt: "Red Fort, Delhi – Majestic red sandstone ramparts, Lahore Gate, and historic tricolor flag bastion",
    caption: "Red Fort, Delhi",
    batch: 2,
    aspectRatio: "16/9",
  },
  "qutub-minar": {
    id: 70,
    slug: "qutub-minar",
    name: "Qutub Minar",
    shortName: "Qutub Minar",
    imagePath: "/images/destinations/13dp.png",
    alt: "Qutub Minar, New Delhi – Towering 73-meter fluted red sandstone minaret with the iron pillar and ancient ruins",
    caption: "Qutub Minar, New Delhi",
    batch: 2,
    aspectRatio: "16/9",
  },
  "konark-sun-temple": {
    id: 75,
    slug: "konark-sun-temple",
    name: "Konark Sun Temple",
    shortName: "Konark Sun Temple",
    imagePath: "/images/destinations/14dp.png",
    alt: "Konark Sun Temple, Odisha – Colossal 13th-century stone chariot dedicated to Surya with intricate wheel carvings and galloping horses",
    caption: "Konark Sun Temple, Odisha",
    batch: 2,
    aspectRatio: "16/9",
  },
  "jallianwala-bagh": {
    id: 73,
    slug: "jallianwala-bagh",
    name: "Jallianwala Bagh Memorial",
    shortName: "Jallianwala Bagh",
    imagePath: "/images/destinations/15dp.png",
    alt: "Jallianwala Bagh Memorial, Amritsar – Iconic flame-shaped national memorial monument surrounded by peaceful heritage gardens",
    caption: "Jallianwala Bagh Memorial, Amritsar",
    batch: 2,
    aspectRatio: "16/9",
  },
  "hawa-mahal": {
    id: 80,
    slug: "hawa-mahal",
    name: "Hawa Mahal (Palace of Winds)",
    shortName: "Hawa Mahal",
    imagePath: "/images/destinations/16dp.png",
    alt: "Hawa Mahal, Jaipur – Iconic five-story pink sandstone honeycomb facade with 953 carved jharokha casements",
    caption: "Hawa Mahal, Jaipur",
    batch: 2,
    aspectRatio: "16/9",
  },
};

// ID to slug reverse index
const ID_TO_SLUG = Object.entries(DESTINATION_PHOTOGRAPHY).reduce((acc, [slug, data]) => {
  acc[data.id] = slug;
  return acc;
}, {});

/**
 * Resolves destination photo metadata by site object, slug, or ID.
 */
export function getDestinationPhoto(target) {
  if (!target) {
    return {
      imagePath: DEFAULT_FALLBACK_IMAGE,
      alt: DEFAULT_FALLBACK_ALT,
      caption: "Heritage Monument",
      batch: 0,
      isOfficialPhoto: false,
    };
  }

  // Target is object with slug or id
  let slug = null;
  if (typeof target === "object") {
    slug = target.slug;
    if (!slug && target.id && ID_TO_SLUG[target.id]) {
      slug = ID_TO_SLUG[target.id];
    }
  } else if (typeof target === "string") {
    slug = target.toLowerCase().trim();
  } else if (typeof target === "number" && ID_TO_SLUG[target]) {
    slug = ID_TO_SLUG[target];
  }

  if (slug && DESTINATION_PHOTOGRAPHY[slug]) {
    const item = DESTINATION_PHOTOGRAPHY[slug];
    return {
      ...item,
      isOfficialPhoto: true, // All 16 destinations are verified official photography
    };
  }

  // If target object already has an imageUrl, honor it
  if (typeof target === "object" && target.imageUrl) {
    return {
      imagePath: target.imageUrl,
      alt: target.name || DEFAULT_FALLBACK_ALT,
      caption: target.name || "Heritage Monument",
      batch: 0,
      isOfficialPhoto: false,
    };
  }

  return {
    imagePath: DEFAULT_FALLBACK_IMAGE,
    alt: DEFAULT_FALLBACK_ALT,
    caption: "Heritage Monument",
    batch: 0,
    isOfficialPhoto: false,
  };
}

/**
 * Returns just the image path string for a destination.
 */
export function getDestinationPhotoPath(target) {
  return getDestinationPhoto(target).imagePath;
}

/**
 * Returns accessible alt text for a destination.
 */
export function getDestinationAlt(target) {
  return getDestinationPhoto(target).alt;
}
