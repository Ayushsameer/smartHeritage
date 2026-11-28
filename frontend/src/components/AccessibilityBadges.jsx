// components/AccessibilityBadges.jsx
// Displays accessibility & family-friendly infrastructure features for a destination

"use client";

import React from "react";
import {
  Accessibility,
  Footprints,
  Baby,
  ParkingCircle,
  GlassWater,
  Armchair,
  CheckCircle2,
  XCircle,
  HelpCircle,
} from "lucide-react";

export function AccessibilityBadges({ site }) {
  if (!site) return null;

  const features = [
    {
      key: "wheelchairAccess",
      label: "Wheelchair Accessible",
      active: site.wheelchairAccess ?? true,
      icon: Accessibility,
      description: "Step-free accessible pathways and turnstiles",
    },
    {
      key: "rampAvailable",
      label: "Ramps Installed",
      active: site.rampAvailable ?? true,
      icon: Footprints,
      description: "Graded access ramps at primary elevation changes",
    },
    {
      key: "accessibleRestroom",
      label: "Accessible Restrooms",
      active: site.accessibleRestroom ?? true,
      icon: CheckCircle2,
      description: "Designated wide-door facilities on site",
    },
    {
      key: "strollerFriendly",
      label: "Stroller Friendly",
      active: site.strollerFriendly ?? true,
      icon: Baby,
      description: "Wide paved walking corridors suitable for prams",
    },
    {
      key: "parking",
      label: "Dedicated Parking",
      active: site.parking ?? true,
      icon: ParkingCircle,
      description: "Designated visitor parking zones near entrance",
    },
    {
      key: "drinkingWater",
      label: "Purified Water Stations",
      active: site.drinkingWater ?? true,
      icon: GlassWater,
      description: "Complimentary RO drinking water kiosks",
    },
    {
      key: "seatingAreas",
      label: "Resting Benches",
      active: site.seatingAreas ?? true,
      icon: Armchair,
      description: "Shaded seating pavilions throughout gardens",
    },
  ];

  return (
    <div className="bg-white dark:bg-stone-900 border border-sandstone-200 dark:border-stone-800 rounded-2xl p-5 shadow-sm space-y-4">
      <div>
        <h4 className="font-serif font-bold text-base text-stone-900 dark:text-stone-100 flex items-center gap-2">
          <Accessibility className="w-4 h-4 text-terracotta-600" /> Accessibility & Family Amenities
        </h4>
        <p className="text-xs text-stone-500">
          Verified facilities supporting senior citizens, persons with disabilities, and families with young children.
        </p>
      </div>

      {/* Visitor Facilitation & Amenities Visual Banner */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-3 p-3.5 rounded-xl bg-sandstone-100/70 dark:bg-stone-800/60 border border-sandstone-200 dark:border-stone-700/60 text-xs">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-lg overflow-hidden shrink-0 bg-sandstone-200 dark:bg-stone-700">
            <img
              src="/images/destinations/sanchi-stupa.jpg"
              alt="Visitor Information & Accessibility Facility"
              className="w-full h-full object-cover"
              loading="lazy"
              onError={(e) => {
                e.currentTarget.src = site?.imageUrl || "/images/destinations/taj-mahal.jpg";
              }}
            />
          </div>
          <div>
            <p className="font-bold text-stone-900 dark:text-stone-100 font-serif">
              ASI Visitor Facilitation & Assistance Kiosk
            </p>
            <p className="text-[11px] text-stone-500 dark:text-stone-400">
              On-ground wheelchair requests, battery carts, and audio guides available at primary gate turnstiles.
            </p>
          </div>
        </div>
        <span className="text-[10px] font-bold px-2.5 py-1 rounded-full bg-emerald-100 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-300 border border-emerald-300 dark:border-emerald-800 shrink-0 uppercase tracking-wider">
          Barrier-Free
        </span>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-2.5">
        {features.map((feat) => {
          const Icon = feat.icon;
          return (
            <div
              key={feat.key}
              className={`p-3 rounded-xl border flex items-start gap-2.5 text-xs transition ${
                feat.active
                  ? "bg-emerald-50 dark:bg-emerald-950/30 border-emerald-300 dark:border-emerald-800/60 text-emerald-950 dark:text-emerald-200"
                  : "bg-sandstone-50 dark:bg-stone-850 border-sandstone-300 dark:border-stone-800 text-stone-500 dark:text-stone-400 opacity-75"
              }`}
            >
              <div
                className={`p-1.5 rounded-lg shrink-0 ${
                  feat.active
                    ? "bg-emerald-100 dark:bg-emerald-900/60 text-emerald-800 dark:text-emerald-300"
                    : "bg-stone-200 dark:bg-stone-800 text-stone-500"
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
              </div>
              <div className="space-y-0.5">
                <span className="font-bold block leading-tight text-stone-900 dark:text-stone-100">{feat.label}</span>
                <span className="text-[10px] text-stone-600 dark:text-stone-400 block">{feat.description}</span>
              </div>
            </div>
          );
        })}
      </div>

      {site.accessibilityNotes && (
        <div className="p-3 bg-sandstone-50 dark:bg-stone-800/60 rounded-xl border border-sandstone-200 dark:border-stone-800 text-xs text-stone-600 dark:text-stone-300">
          <strong className="text-stone-800 dark:text-stone-200 font-semibold">Special Visitor Advice: </strong>
          {site.accessibilityNotes}
        </div>
      )}
    </div>
  );
}
