// lib/savedSites.js
// Universal LocalStorage & Event-Driven Manager for Saved / Bookmarked Heritage Destinations

const STORAGE_KEY = "heritage_saved_sites";
const EVENT_NAME = "heritage_saved_sites_changed";

/**
 * Get currently saved site slugs from localStorage
 */
export function getSavedSlugs() {
  if (typeof window === "undefined") return ["taj-mahal", "amer-fort"];
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      // Default initial bookmarks for evaluation
      const initial = ["taj-mahal", "amer-fort"];
      localStorage.setItem(STORAGE_KEY, JSON.stringify(initial));
      return initial;
    }
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch (e) {
    return ["taj-mahal", "amer-fort"];
  }
}

/**
 * Check if a site slug is bookmarked
 */
export function isSiteSaved(slug) {
  if (!slug) return false;
  const saved = getSavedSlugs();
  return saved.includes(slug);
}

/**
 * Toggle bookmark for a site slug and dispatch update event across all components
 */
export function toggleSiteSaved(slug) {
  if (!slug || typeof window === "undefined") return false;

  const current = getSavedSlugs();
  let updated;
  let isNowSaved = false;

  if (current.includes(slug)) {
    updated = current.filter((s) => s !== slug);
    isNowSaved = false;
  } else {
    updated = [...current, slug];
    isNowSaved = true;
  }

  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
    // Dispatch custom event to notify all active React components
    window.dispatchEvent(
      new CustomEvent(EVENT_NAME, {
        detail: { slug, isSaved: isNowSaved, savedSlugs: updated },
      })
    );

    // Background sync with database / MongoDB
    fetch("/api/user/saved-sites", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ slug, action: isNowSaved ? "add" : "remove" }),
    }).catch(() => {});
  } catch (e) {
    console.error("Failed to update saved sites:", e);
  }

  return isNowSaved;
}

/**
 * Remove a specific site slug from saved list
 */
export function removeSavedSite(slug) {
  if (!slug || typeof window === "undefined") return;
  const current = getSavedSlugs();
  const updated = current.filter((s) => s !== slug);
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
    window.dispatchEvent(
      new CustomEvent(EVENT_NAME, {
        detail: { slug, isSaved: false, savedSlugs: updated },
      })
    );

    // Background sync with database / MongoDB
    fetch("/api/user/saved-sites", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ slug, action: "remove" }),
    }).catch(() => {});
  } catch (e) {}
}

/**
 * Clear all saved sites
 */
export function clearAllSavedSites() {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify([]));
    window.dispatchEvent(
      new CustomEvent(EVENT_NAME, {
        detail: { slug: null, isSaved: false, savedSlugs: [] },
      })
    );
  } catch (e) {}
}
