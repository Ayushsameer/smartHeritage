// hooks/useSavedSites.js
// Reactive hook for saved / bookmarked destinations with cross-component synchronization

"use client";

import { useState, useEffect, useCallback } from "react";
import {
  getSavedSlugs,
  isSiteSaved,
  toggleSiteSaved,
  removeSavedSite,
  clearAllSavedSites,
} from "@/lib/savedSites";

export function useSavedSites(initialSlug = null) {
  const [savedSlugs, setSavedSlugs] = useState([]);
  const [isCurrentSaved, setIsCurrentSaved] = useState(false);

  // Sync state from localStorage & listen for changes
  useEffect(() => {
    const syncState = () => {
      const slugs = getSavedSlugs();
      setSavedSlugs(slugs);
      if (initialSlug) {
        setIsCurrentSaved(slugs.includes(initialSlug));
      }
    };

    syncState();

    // Sync from database if user is authenticated
    if (typeof window !== "undefined") {
      fetch("/api/user/saved-sites")
        .then((res) => res.json())
        .then((data) => {
          if (data.success && Array.isArray(data.savedSlugs) && data.savedSlugs.length > 0) {
            const current = getSavedSlugs();
            const merged = Array.from(new Set([...current, ...data.savedSlugs]));
            localStorage.setItem("heritage_saved_sites", JSON.stringify(merged));
            setSavedSlugs(merged);
            if (initialSlug) {
              setIsCurrentSaved(merged.includes(initialSlug));
            }
          }
        })
        .catch(() => {});
    }

    // Background sync with database for authenticated users
    fetch("/api/user/saved-sites")
      .then((res) => res.json())
      .then((data) => {
        if (data.success && Array.isArray(data.savedSlugs) && data.savedSlugs.length > 0) {
          const current = getSavedSlugs();
          const merged = Array.from(new Set([...current, ...data.savedSlugs]));
          try {
            localStorage.setItem("heritage_saved_sites", JSON.stringify(merged));
            setSavedSlugs(merged);
            if (initialSlug) {
              setIsCurrentSaved(merged.includes(initialSlug));
            }
          } catch (e) {}
        }
      })
      .catch(() => {});

    const handleCustomChange = (e) => {
      const slugs = e.detail?.savedSlugs || getSavedSlugs();
      setSavedSlugs(slugs);
      if (initialSlug) {
        setIsCurrentSaved(slugs.includes(initialSlug));
      }
    };

    window.addEventListener("heritage_saved_sites_changed", handleCustomChange);
    window.addEventListener("storage", syncState);

    return () => {
      window.removeEventListener("heritage_saved_sites_changed", handleCustomChange);
      window.removeEventListener("storage", syncState);
    };
  }, [initialSlug]);

  const toggle = useCallback(
    (targetSlug = initialSlug) => {
      if (!targetSlug) return false;
      const result = toggleSiteSaved(targetSlug);
      if (targetSlug === initialSlug) {
        setIsCurrentSaved(result);
      }
      return result;
    },
    [initialSlug]
  );

  const remove = useCallback((targetSlug) => {
    removeSavedSite(targetSlug);
  }, []);

  const clearAll = useCallback(() => {
    clearAllSavedSites();
  }, []);

  const checkIsSaved = useCallback(
    (slug) => {
      return savedSlugs.includes(slug);
    },
    [savedSlugs]
  );

  return {
    savedSlugs,
    savedCount: savedSlugs.length,
    isSaved: initialSlug ? isCurrentSaved : checkIsSaved,
    toggleSave: toggle,
    removeSave: remove,
    clearAll,
  };
}
