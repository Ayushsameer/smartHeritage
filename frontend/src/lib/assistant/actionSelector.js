// frontend/src/lib/assistant/actionSelector.js
// Centralized Action Selection & Strict Route Allowlist Validation
// Maps intents and resolved destinations to verified website navigation routes.

import { INTENTS } from "./intentDetector.js";

export const ALLOWED_ROUTE_PATTERNS = [
  /^\/$/,
  /^\/home$/,
  /^\/sites$/,
  /^\/sites\/[a-z0-9-]+(\?[a-zA-Z0-9_=&-]+)?(#[a-z0-9-]+)?$/,
  /^\/booking\/[0-9]+(\?[a-zA-Z0-9_=&-]+)?$/,
  /^\/planner(\?[a-zA-Z0-9_=&-]+)?$/,
  /^\/live-crowd(\?[a-zA-Z0-9_=&-]+)?(#[a-z0-9-]+)?$/,
  /^\/best-time(\?[a-zA-Z0-9_=&-]+)?(#[a-z0-9-]+)?$/,
  /^\/map(\?[a-zA-Z0-9_=&-]+)?$/,
  /^\/compare(\?[a-zA-Z0-9_=&-]+)?$/,
  /^\/my-bookings$/,
  /^\/saved-sites$/,
  /^\/login$/,
  /^\/register$/,
];

/**
 * Validates action href against strict allowlist.
 */
export function validateAction(action) {
  if (!action || typeof action !== "object" || !action.href) return null;
  const href = action.href.trim();
  const isAllowed = ALLOWED_ROUTE_PATTERNS.some((pattern) => pattern.test(href));
  if (!isAllowed) {
    console.warn(`[ActionSelector] Rejected unauthorized route: "${href}"`);
    return null;
  }
  return {
    label: action.label,
    href,
    icon: action.icon || "arrow-right",
    target: action.target || "_self",
  };
}

/**
 * Selects primary and secondary navigation actions based on user intent and resolved entities.
 *
 * @param {string} intent - Detected intent
 * @param {object} entities - { resolvedSite, compareSites, city, state, language }
 * @returns {{ action: object|null, secondaryAction: object|null }}
 */
export function selectNavigationActions(intent, entities = {}) {
  const { resolvedSite, compareSites, language = "en" } = entities;
  const isHi = language === "hi";
  const isHinglish = language === "hinglish";

  let primary = null;
  let secondary = null;

  switch (intent) {
    case INTENTS.TICKET_BOOKING:
      if (resolvedSite) {
        primary = {
          label: isHi
            ? `${resolvedSite.name} के टिकट बुक करें (₹${resolvedSite.startingPrice || 50})`
            : isHinglish
            ? `${resolvedSite.name} Tickets Book Karein (₹${resolvedSite.startingPrice || 50})`
            : `Book ${resolvedSite.name} Tickets (From ₹${resolvedSite.startingPrice || 50})`,
          href: `/booking/${resolvedSite.id}`,
          icon: "ticket",
        };
        secondary = {
          label: isHi
            ? `${resolvedSite.name} विवरण पृष्ठ देखें`
            : isHinglish
            ? `${resolvedSite.name} Detail Page Dekhein`
            : `Open ${resolvedSite.name} Detail Page`,
          href: `/sites/${resolvedSite.slug}`,
          icon: "info",
        };
      } else {
        primary = {
          label: isHi ? "सभी स्मारकों के टिकट देखें" : isHinglish ? "Sabhi Monuments ke Tickets Dekhein" : "Browse Monuments for Ticket Booking",
          href: "/sites",
          icon: "ticket",
        };
      }
      break;

    case INTENTS.LIVE_CROWD:
      if (resolvedSite) {
        primary = {
          label: isHi
            ? `${resolvedSite.name} की लाइव भीड़ स्थिति देखें`
            : isHinglish
            ? `${resolvedSite.name} ki Live Crowd Dekhein`
            : `View Live Crowd at ${resolvedSite.name}`,
          href: `/live-crowd?site=${resolvedSite.slug}#${resolvedSite.slug}`,
          icon: "users",
        };
        secondary = {
          label: isHi
            ? `${resolvedSite.name} घूमने का सबसे अच्छा समय`
            : isHinglish
            ? `${resolvedSite.name} Best Time to Visit`
            : `Best Time to Visit ${resolvedSite.name}`,
          href: `/best-time?site=${resolvedSite.slug}#${resolvedSite.slug}`,
          icon: "clock",
        };
      } else {
        primary = {
          label: isHi ? "लाइव भीड़ डैशबोर्ड खोलें" : isHinglish ? "Live Crowd Dashboard Kholein" : "Open Live Crowd Dashboard",
          href: "/live-crowd",
          icon: "users",
        };
      }
      break;

    case INTENTS.BEST_TIME:
      if (resolvedSite) {
        primary = {
          label: isHi
            ? `${resolvedSite.name} भ्रमण का सर्वोत्तम समय`
            : isHinglish
            ? `${resolvedSite.name} Best Time to Visit`
            : `Best Time to Visit ${resolvedSite.name}`,
          href: `/best-time?site=${resolvedSite.slug}#${resolvedSite.slug}`,
          icon: "clock",
        };
        secondary = {
          label: isHi
            ? `${resolvedSite.name} टिकट बुक करें`
            : isHinglish
            ? `${resolvedSite.name} Tickets Book Karein`
            : `Book ${resolvedSite.name} Tickets`,
          href: `/booking/${resolvedSite.id}`,
          icon: "ticket",
        };
      } else {
        primary = {
          label: isHi ? "भ्रमण का सर्वोत्तम समय विश्लेषण" : isHinglish ? "Best Visiting Hours Guide" : "Optimal Visiting Times Guide",
          href: "/best-time",
          icon: "clock",
        };
      }
      break;

    case INTENTS.MAP_DISCOVERY:
      if (resolvedSite) {
        primary = {
          label: isHi
            ? `${resolvedSite.name} को इंटरेक्टिव मैप पर देखें`
            : isHinglish
            ? `${resolvedSite.name} Map par Dekhein`
            : `Locate ${resolvedSite.name} on Interactive Map`,
          href: `/map?site=${resolvedSite.slug}`,
          icon: "map-pin",
        };
      } else {
        primary = {
          label: isHi ? "सभी धरोहर स्थल मैप पर देखें" : isHinglish ? "Sabhi Sites Map par Dekhein" : "Explore All Sites on GIS Map",
          href: "/map",
          icon: "map",
        };
      }
      secondary = {
        label: isHi ? "सभी 16 स्मारक सूची" : isHinglish ? "All 16 Monuments List" : "Browse All 16 Monuments",
        href: "/sites",
        icon: "compass",
      };
      break;

    case INTENTS.DESTINATION_DETAILS:
      if (resolvedSite) {
        primary = {
          label: isHi
            ? `${resolvedSite.name} विवरण व इतिहास पृष्ठ खोलें`
            : isHinglish
            ? `${resolvedSite.name} Detail Page Kholein`
            : `Open ${resolvedSite.name} Detail Page`,
          href: `/sites/${resolvedSite.slug}`,
          icon: "compass",
        };
        secondary = {
          label: isHi
            ? `${resolvedSite.name} के टिकट बुक करें`
            : isHinglish
            ? `${resolvedSite.name} Tickets Book Karein`
            : `Book ${resolvedSite.name} Tickets`,
          href: `/booking/${resolvedSite.id}`,
          icon: "ticket",
        };
      }
      break;

    case INTENTS.DESTINATION_COMPARISON:
      primary = {
        label: isHi ? "सहेजे गए स्थलों की तुलना करें" : isHinglish ? "Saved Destinations Compare Karein" : "Compare Saved Destinations",
        href: "/saved-sites",
        icon: "bookmark",
      };
      break;

    case INTENTS.USER_BOOKINGS:
      primary = {
        label: isHi ? "मेरी बुकिंग और डिजिटल पास देखें" : isHinglish ? "Meri Bookings & QR Pass Dekhein" : "View My Bookings & QR Passes",
        href: "/my-bookings",
        icon: "ticket",
      };
      break;

    case INTENTS.SAVED_DESTINATIONS:
      primary = {
        label: isHi ? "सहेजे गए पसंदीदा स्मारक (विशलिस्ट)" : isHinglish ? "Saved Wishlist Monuments Dekhein" : "View Saved Wishlist Destinations",
        href: "/saved-sites",
        icon: "bookmark",
      };
      break;

    case INTENTS.EVENT_AND_FESTIVAL_DISCOVERY:
      if (resolvedSite) {
        primary = {
          label: isHi
            ? `${resolvedSite.name} कार्यक्रम व उत्सव समय`
            : isHinglish
            ? `${resolvedSite.name} Events & Timings`
            : `${resolvedSite.name} Events & Schedule`,
          href: `/best-time?site=${resolvedSite.slug}#${resolvedSite.slug}`,
          icon: "calendar",
        };
      } else {
        primary = {
          label: isHi ? "धरोहर कार्यक्रम और समय अनुसूची" : isHinglish ? "Heritage Events & Timings Schedule" : "Explore Heritage Events & Timings",
          href: "/best-time",
          icon: "calendar",
        };
      }
      break;

    case INTENTS.DIGITAL_HERITAGE_PASSPORT:
      primary = {
        label: isHi ? "डिजिटल हेरिटेज पासपोर्ट व प्रवेश पास" : isHinglish ? "Digital Heritage Passport & Passes" : "Open Digital Heritage Passport",
        href: "/my-bookings",
        icon: "award",
      };
      break;

    case INTENTS.ALL_DESTINATIONS:
      primary = {
        label: isHi ? "सभी 16 यूनेस्को/एएसआई धरोहर स्थल देखें" : isHinglish ? "All 16 Heritage Destinations Dekhein" : "Explore All 16 Heritage Destinations",
        href: "/sites",
        icon: "compass",
      };
      secondary = {
        label: isHi ? "इंटरैक्टिव जीआईएस मैप देखें" : isHinglish ? "Interactive GIS Map Dekhein" : "View Interactive GIS Map",
        href: "/map",
        icon: "map",
      };
      break;

    case INTENTS.CITY_OR_REGION:
      primary = {
        label: isHi ? "भारत के 16 प्रमुख स्मारक देखें" : isHinglish ? "India ke 16 Heritage Sites Explore Karein" : "Explore India's Monitored Heritage Sites",
        href: "/sites",
        icon: "compass",
      };
      secondary = {
        label: isHi ? "राष्ट्रीय धरोहर मानचित्र खोलें" : isHinglish ? "National Heritage Map Kholein" : "Open National Heritage Map",
        href: "/map",
        icon: "map",
      };
      break;

    case INTENTS.CAPABILITIES:
      primary = {
        label: isHi ? "सभी धरोहर स्थल देखें" : isHinglish ? "All Monuments Dekhein" : "Explore All Destinations",
        href: "/sites",
        icon: "compass",
      };
      secondary = {
        label: isHi ? "लाइव भीड़ डैशबोर्ड" : isHinglish ? "Live Crowd Monitor" : "View Live Crowd Telemetry",
        href: "/live-crowd",
        icon: "users",
      };
      break;

    default:
      if (resolvedSite) {
        primary = {
          label: isHi ? `${resolvedSite.name} विवरण पृष्ठ खोलें` : isHinglish ? `${resolvedSite.name} Details Dekhein` : `Open ${resolvedSite.name} Detail Page`,
          href: `/sites/${resolvedSite.slug}`,
          icon: "info",
        };
      }
      break;
  }

  return {
    action: validateAction(primary),
    secondaryAction: validateAction(secondary),
  };
}
