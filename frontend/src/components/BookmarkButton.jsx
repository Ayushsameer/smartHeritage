// components/BookmarkButton.jsx
// Interactive Bookmark / Wishlist Button with instant state feedback and animated states

"use client";

import React, { useState } from "react";
import { Bookmark, Check } from "lucide-react";
import { useSavedSites } from "@/hooks/useSavedSites";

export function BookmarkButton({
  slug,
  siteName = "monument",
  variant = "floating", // "floating" | "compact" | "button"
  className = "",
  showToast = false,
}) {
  const { isSaved, toggleSave } = useSavedSites(slug);
  const [justToggled, setJustToggled] = useState(false);

  const handleClick = (e) => {
    e.preventDefault();
    e.stopPropagation();

    toggleSave(slug);
    setJustToggled(true);
    setTimeout(() => setJustToggled(false), 1200);
  };

  // 1. Full Button Variant (For Monument Detail Header & Modals)
  if (variant === "button") {
    return (
      <button
        type="button"
        onClick={handleClick}
        title={isSaved ? "Remove from Saved Destinations" : "Save to Wishlist"}
        aria-label={isSaved ? `Remove ${siteName} from saved` : `Save ${siteName} to wishlist`}
        className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-bold transition-all duration-200 active:scale-95 shadow-xs border ${
          isSaved
            ? "bg-amber-500/15 border-amber-500/50 text-amber-600 dark:text-amber-400 hover:bg-amber-500/25"
            : "bg-white/90 dark:bg-stone-800/90 border-sandstone-300 dark:border-stone-700 text-stone-700 dark:text-stone-300 hover:border-amber-500 hover:text-amber-600"
        } ${className}`}
      >
        <Bookmark
          className={`w-4 h-4 transition-transform duration-200 ${
            justToggled ? "scale-125" : "scale-100"
          } ${
            isSaved
              ? "fill-amber-500 text-amber-500"
              : "text-current"
          }`}
        />
        <span>{isSaved ? "Saved to Wishlist" : "Save Destination"}</span>
        {justToggled && isSaved && <Check className="w-3.5 h-3.5 text-emerald-600 animate-in zoom-in" />}
      </button>
    );
  }

  // 2. Compact Icon Button (For Card Footers)
  if (variant === "compact") {
    return (
      <button
        type="button"
        onClick={handleClick}
        title={isSaved ? "Saved to Wishlist (Click to remove)" : "Save to Wishlist"}
        aria-label={isSaved ? `Remove ${siteName} from saved` : `Save ${siteName} to wishlist`}
        className={`p-1.5 rounded-lg border transition-all duration-200 active:scale-90 ${
          isSaved
            ? "bg-amber-50 dark:bg-amber-950/60 border-amber-300 dark:border-amber-800 text-amber-600 dark:text-amber-400 shadow-xs"
            : "border-sandstone-200 dark:border-stone-700 text-stone-400 hover:text-amber-600 hover:border-amber-300 hover:bg-sandstone-50 dark:hover:bg-stone-800"
        } ${className}`}
      >
        <Bookmark
          className={`w-3.5 h-3.5 transition-transform duration-200 ${
            justToggled ? "scale-125" : "scale-100"
          } ${
            isSaved ? "fill-amber-500 text-amber-500" : "text-current"
          }`}
        />
      </button>
    );
  }

  // 3. Floating Glassmorphic Pill (Default: On Image Card Overlay)
  return (
    <button
      type="button"
      onClick={handleClick}
      title={isSaved ? "Saved to Wishlist (Click to remove)" : "Save to Wishlist"}
      aria-label={isSaved ? `Remove ${siteName} from saved` : `Save ${siteName} to wishlist`}
      className={`p-2 rounded-full backdrop-blur-md transition-all duration-300 shadow-md active:scale-90 z-20 flex items-center justify-center ${
        isSaved
          ? "bg-amber-500 text-stone-950 hover:bg-amber-400 ring-2 ring-white/40 shadow-amber-500/20"
          : "bg-stone-900/70 hover:bg-stone-900 text-white/90 hover:text-amber-400 border border-white/20"
      } ${className}`}
    >
      <Bookmark
        className={`w-3.5 h-3.5 transition-transform duration-200 ${
          justToggled ? "scale-125" : "scale-100"
        } ${
          isSaved ? "fill-stone-950 text-stone-950" : "text-current"
        }`}
      />
    </button>
  );
}
