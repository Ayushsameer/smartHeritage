// components/MonumentQuickViewModal.jsx
// Interactive Quick View Popup Modal for Indian Heritage Destinations
// Displays comprehensive monument snapshot: photo, live crowd, timings, tariffs, and accessibility

"use client";

import React, { useEffect } from "react";
import Link from "next/link";
import {
  X,
  MapPin,
  Clock,
  Ticket,
  Award,
  Sparkles,
  ShieldCheck,
  Compass,
  ArrowRight,
  Baby,
  Users,
  Calendar,
} from "lucide-react";
import { Button } from "./ui/Button";
import { CrowdBadge } from "./CrowdBadge";
import { BookmarkButton } from "./BookmarkButton";
import { getDestinationPhoto, DEFAULT_FALLBACK_IMAGE } from "@/lib/destinationPhotos";

export function MonumentQuickViewModal({ site, isOpen, onClose }) {
  // Handle ESC key and scroll locking
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === "Escape") onClose();
    };
    if (isOpen) {
      document.body.style.overflow = "hidden";
      window.addEventListener("keydown", handleKeyDown);
    } else {
      document.body.style.overflow = "auto";
    }
    return () => {
      document.body.style.overflow = "auto";
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen, onClose]);

  if (!isOpen || !site) return null;

  const photo = getDestinationPhoto(site);

  const startingPrice =
    site.startingPrice !== undefined
      ? site.startingPrice
      : site.ticketTypes?.length > 0
      ? Math.min(...site.ticketTypes.map((t) => t.price))
      : 50;

  return (
    <div
      className="fixed inset-0 z-50 bg-black/70 backdrop-blur-xs flex items-center justify-center p-4 sm:p-6 animate-in fade-in duration-200"
      onClick={onClose}
    >
      <div
        className="bg-white dark:bg-stone-900 rounded-3xl max-w-2xl w-full overflow-hidden shadow-2xl border border-sandstone-200 dark:border-stone-800 flex flex-col max-h-[92vh] animate-in zoom-in-95 duration-200"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Header Image with Vignette & Close Button */}
        <div className="relative h-56 sm:h-64 bg-stone-950 overflow-hidden shrink-0">
          <img
            src={photo.imagePath}
            alt={photo.alt}
            className="w-full h-full object-cover"
            onError={(e) => {
              e.currentTarget.src = DEFAULT_FALLBACK_IMAGE;
            }}
          />
          <div className="absolute inset-0 bg-gradient-to-t from-stone-950 via-stone-950/40 to-transparent" />

          {/* Top-Right Action Controls (Bookmark & Close) */}
          <div className="absolute top-4 right-4 z-20 flex items-center gap-2">
            <BookmarkButton
              slug={site.slug}
              siteName={site.name}
              variant="floating"
            />
            <button
              type="button"
              onClick={onClose}
              aria-label="Close modal"
              className="w-9 h-9 rounded-full bg-black/50 hover:bg-black/80 text-white backdrop-blur-xs flex items-center justify-center transition border border-white/20 shadow-md"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Overlay Tags */}
          <div className="absolute bottom-4 inset-x-6 z-10 flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-2">
              {site.isUnesco && (
                <span className="inline-flex items-center gap-1 bg-amber-500/90 text-stone-950 text-xs font-bold px-2.5 py-0.5 rounded-full uppercase tracking-wider shadow-xs">
                  <Award className="w-3.5 h-3.5" /> UNESCO Heritage
                </span>
              )}
              <span className="bg-white/20 backdrop-blur-xs text-white text-xs font-bold px-2.5 py-0.5 rounded-full uppercase tracking-wider border border-white/20">
                {site.category || "MONUMENT"}
              </span>
            </div>

            {site.crowdLevel && (
              <CrowdBadge
                occupancyPercent={site.occupancyPercent ?? 0}
                level={site.crowdLevel}
                size="sm"
              />
            )}
          </div>
        </div>

        {/* Modal Scrollable Body */}
        <div className="p-6 sm:p-7 overflow-y-auto space-y-5">
          {/* Title & Location */}
          <div>
            <div className="flex items-center gap-1.5 text-xs text-stone-500 dark:text-stone-400 font-medium mb-1">
              <MapPin className="w-3.5 h-3.5 text-terracotta-600 shrink-0" />
              <span>
                {site.city}, {site.state}
              </span>
              {site.builtYear && (
                <span>· Built {site.builtYear}</span>
              )}
              {site.dynasty && (
                <span>({site.dynasty})</span>
              )}
            </div>

            <h2 className="font-serif font-bold text-2xl sm:text-3xl text-stone-900 dark:text-stone-100">
              {site.name}
            </h2>

            <p className="text-xs sm:text-sm text-stone-600 dark:text-stone-300 mt-2 leading-relaxed">
              {site.shortDescription}
            </p>
          </div>

          {/* Quick Metrics Bar */}
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-xs">
            {/* Timings */}
            <div className="p-3 bg-sandstone-50 dark:bg-stone-800/60 rounded-xl border border-sandstone-100 dark:border-stone-800">
              <span className="text-[11px] text-stone-400 uppercase tracking-wider block mb-0.5">
                Operating Hours
              </span>
              <span className="font-bold text-stone-900 dark:text-stone-100 flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5 text-terracotta-600" />
                {site.openingTime || "06:00 AM"} – {site.closingTime || "06:00 PM"}
              </span>
            </div>

            {/* Capacity */}
            <div className="p-3 bg-sandstone-50 dark:bg-stone-800/60 rounded-xl border border-sandstone-100 dark:border-stone-800">
              <span className="text-[11px] text-stone-400 uppercase tracking-wider block mb-0.5">
                Turnstile Capacity
              </span>
              <span className="font-bold text-stone-900 dark:text-stone-100 flex items-center gap-1.5">
                <Users className="w-3.5 h-3.5 text-terracotta-600" />
                {site.maxCapacity ? `${site.maxCapacity} simultaneous` : "ASI Monitored"}
              </span>
            </div>

            {/* Admission Price */}
            <div className="p-3 bg-sandstone-50 dark:bg-stone-800/60 rounded-xl border border-sandstone-100 dark:border-stone-800 col-span-2 sm:col-span-1">
              <span className="text-[11px] text-stone-400 uppercase tracking-wider block mb-0.5">
                Starting Price
              </span>
              <span className="font-bold text-emerald-700 dark:text-emerald-400 text-sm flex items-center gap-1">
                <Ticket className="w-3.5 h-3.5 text-emerald-600" />
                {startingPrice === 0 ? "Free Entry" : `₹${startingPrice} (General)`}
              </span>
            </div>
          </div>

          {/* Accessibility Amenities Strip */}
          <div className="pt-2">
            <span className="text-[11px] font-bold text-stone-500 uppercase tracking-wider block mb-2">
              Visitor Amenities & Accessibility
            </span>
            <div className="flex flex-wrap gap-2 text-xs">
              {site.wheelchairAccess && (
                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-sandstone-100 dark:bg-stone-800 text-stone-700 dark:text-stone-300 font-medium">
                  ♿ Wheelchair Accessible
                </span>
              )}
              {site.rampAvailable && (
                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-sandstone-100 dark:bg-stone-800 text-stone-700 dark:text-stone-300 font-medium">
                  🛣️ Ramps Available
                </span>
              )}
              {site.strollerFriendly && (
                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-sandstone-100 dark:bg-stone-800 text-stone-700 dark:text-stone-300 font-medium">
                  👶 Stroller Friendly
                </span>
              )}
              {site.drinkingWater && (
                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-sandstone-100 dark:bg-stone-800 text-stone-700 dark:text-stone-300 font-medium">
                  🚰 Drinking Water
                </span>
              )}
              {site.accessibleRestroom && (
                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-sandstone-100 dark:bg-stone-800 text-stone-700 dark:text-stone-300 font-medium">
                  🚻 Restrooms
                </span>
              )}
              {site.parking && (
                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-sandstone-100 dark:bg-stone-800 text-stone-700 dark:text-stone-300 font-medium">
                  🅿️ Parking Available
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Modal Footer Actions */}
        <div className="p-4 sm:p-5 bg-sandstone-50 dark:bg-stone-800/80 border-t border-sandstone-200 dark:border-stone-800 flex flex-col sm:flex-row items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-2 w-full sm:w-auto">
            <BookmarkButton
              slug={site.slug}
              siteName={site.name}
              variant="button"
            />
            <Button
              variant="ghost"
              size="sm"
              onClick={onClose}
              className="text-xs text-stone-500"
            >
              Close
            </Button>
          </div>

          <div className="flex items-center gap-2.5 w-full sm:w-auto justify-end">
            <Link href={`/sites/${site.slug}`} className="w-full sm:w-auto">
              <Button
                variant="outline"
                size="md"
                onClick={onClose}
                className="w-full sm:w-auto text-xs font-bold"
              >
                <Compass className="w-4 h-4 mr-1.5" /> Full Chronicles
              </Button>
            </Link>

            {site.id && (
              <Link href={`/booking/${site.id}`} className="w-full sm:w-auto">
                <Button
                  variant="primary"
                  size="md"
                  onClick={onClose}
                  className="w-full sm:w-auto text-xs font-bold bg-terracotta-600 hover:bg-terracotta-500 text-white shadow-xs"
                >
                  <Ticket className="w-4 h-4 mr-1.5" /> Book Admission Pass →
                </Button>
              </Link>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
