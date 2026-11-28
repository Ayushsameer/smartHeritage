// components/NearbyDiscoveryPanel.jsx
// HERITAGESMART — TOP 5 NEARBY HERITAGE DESTINATIONS UI
// Displays the 5 nearest heritage monuments ranked by spherical Haversine distance,
// with interactive actions: View Details, Show on Map, and Get Directions.
// Fully responsive on mobile, tablet, and desktop with dark mode and terracotta accents.

"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  Navigation,
  Compass,
  MapPin,
  ExternalLink,
  ChevronDown,
  ChevronUp,
  Sparkles,
  Award,
  Layers,
  ArrowRight,
  Route,
  Search,
  CheckCircle2,
} from "lucide-react";
import { CrowdBadge } from "./CrowdBadge";
import { getDestinationPhoto, DEFAULT_FALLBACK_IMAGE } from "@/lib/destinationPhotos";

export function NearbyDiscoveryPanel({
  userCoords,
  locationMode = "GPS",
  locationLabel = "Your Current Location",
  nearbyResults = [],
  allRanked = [],
  onSelectDestinationOnMap,
  onResetLocation,
  className = "",
}) {
  const [showAllNearby, setShowAllNearby] = useState(false);

  if (!userCoords || nearbyResults.length === 0) {
    return null;
  }

  const displayedDestinations = showAllNearby ? allRanked : nearbyResults;
  const isGpsMode = locationMode === "GPS";

  return (
    <section
      id="nearby-heritage-section"
      className={`space-y-6 pt-6 border-t border-sandstone-200 dark:border-stone-800 ${className}`}
      aria-label="Nearby Heritage Discovery"
    >
      {/* Header & Location Provenance */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <div className="inline-flex items-center gap-1.5 text-xs font-bold text-terracotta-600 uppercase tracking-wider mb-1">
            <Compass className="w-4 h-4 animate-spin-slow" />
            <span>Location-Aware Recommendations</span>
          </div>
          <h2 className="text-2xl font-serif font-bold text-stone-900 dark:text-stone-100 flex items-center gap-2">
            <span>Top 5 Heritage Sites Near You</span>
            <span className="text-xs font-sans font-normal px-2.5 py-0.5 rounded-full bg-sandstone-200 dark:bg-stone-800 text-stone-700 dark:text-stone-300">
              {isGpsMode ? "Live GPS" : "Manual City"}
            </span>
          </h2>
          <p className="text-xs text-stone-500 mt-1 flex items-center gap-1">
            <MapPin className="w-3.5 h-3.5 text-terracotta-600 shrink-0" />
            <span>
              Calculated from <strong>{locationLabel}</strong> ({userCoords.latitude.toFixed(4)}° N,{" "}
              {userCoords.longitude.toFixed(4)}° E)
            </span>
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {allRanked.length > 5 && (
            <button
              type="button"
              onClick={() => setShowAllNearby((prev) => !prev)}
              className="px-3 py-1.5 text-xs font-bold rounded-xl border border-sandstone-300 dark:border-stone-700 hover:border-terracotta-500 text-stone-700 dark:text-stone-300 bg-white dark:bg-stone-900 flex items-center gap-1.5 transition"
            >
              <Layers className="w-3.5 h-3.5 text-terracotta-600" />
              <span>{showAllNearby ? "Show Top 5 Only" : `View All (${allRanked.length})`}</span>
              {showAllNearby ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
            </button>
          )}

          {onResetLocation && (
            <button
              type="button"
              onClick={onResetLocation}
              className="px-3 py-1.5 text-xs font-medium text-stone-500 hover:text-stone-800 dark:hover:text-stone-200 underline"
            >
              Reset View
            </button>
          )}
        </div>
      </div>

      {/* Empty State */}
      {displayedDestinations.length === 0 ? (
        <div className="p-8 text-center bg-sandstone-100 dark:bg-stone-900 rounded-2xl border border-sandstone-200 dark:border-stone-800">
          <MapPin className="w-8 h-8 text-stone-400 mx-auto mb-2" />
          <h3 className="font-serif font-bold text-base text-stone-900 dark:text-stone-100">
            No Heritage Monuments Found in This Range
          </h3>
          <p className="text-xs text-stone-500 max-w-md mx-auto mt-1">
            We could not locate heritage destinations within standard reach. Try searching for a central Indian city or exploring the national map.
          </p>
        </div>
      ) : (
        /* Responsive Grid of Nearby Destinations */
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {displayedDestinations.map((site, index) => {
            const rank = site.proximityRank || index + 1;
            const isClosest = rank === 1;
            const destLat = site.latitude;
            const destLng = site.longitude;
            const directionsUrl = `https://www.google.com/maps/dir/?api=1&origin=${userCoords.latitude},${userCoords.longitude}&destination=${destLat},${destLng}`;

            return (
              <div
                key={site.id || site.destinationId}
                className={`group bg-white dark:bg-stone-900 rounded-2xl overflow-hidden border shadow-sm hover:shadow-md transition-all duration-300 flex flex-col justify-between ${
                  isClosest
                    ? "border-terracotta-500/80 ring-2 ring-terracotta-500/20"
                    : "border-sandstone-200 dark:border-stone-800"
                }`}
              >
                <div>
                  {/* Image Container with Badges */}
                  <div className="relative aspect-[16/9] overflow-hidden bg-sandstone-100 dark:bg-stone-800">
                    <img
                      src={getDestinationPhoto(site).imagePath}
                      alt={getDestinationPhoto(site).alt}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      loading="lazy"
                      onError={(e) => {
                        e.currentTarget.src = DEFAULT_FALLBACK_IMAGE;
                      }}
                    />

                    {/* Proximity Rank Badge */}
                    <div className="absolute top-2.5 left-2.5 z-10 flex items-center gap-1.5">
                      <span
                        className={`inline-flex items-center gap-1 text-xs font-bold px-2.5 py-0.5 rounded-full shadow-md text-white ${
                          isClosest ? "bg-terracotta-600" : "bg-stone-900/85 backdrop-blur-xs"
                        }`}
                      >
                        <Compass className="w-3 h-3 text-amber-300" />
                        <span>#{rank} {isClosest ? "Nearest" : "Closest"}</span>
                      </span>

                      {site.isUnesco && (
                        <span className="hidden sm:inline-flex items-center gap-1 bg-amber-500/90 text-stone-950 text-[10px] font-bold px-2 py-0.5 rounded-full shadow-xs">
                          <Award className="w-3 h-3" /> UNESCO
                        </span>
                      )}
                    </div>

                    {/* Distance Pill */}
                    <div className="absolute bottom-2.5 left-2.5 z-10">
                      <span className="inline-flex items-center gap-1 bg-stone-950/85 backdrop-blur-md text-white text-xs font-bold px-2.5 py-1 rounded-lg border border-white/20 shadow-xs font-mono">
                        <Navigation className="w-3 h-3 text-emerald-400" />
                        <span>{site.formattedDistance}</span>
                      </span>
                    </div>

                    {/* Crowd Badge */}
                    {site.crowdLevel && (
                      <div className="absolute top-2.5 right-2.5 z-10">
                        <CrowdBadge
                          occupancyPercent={site.occupancyPercentage ?? site.occupancyPercent ?? 0}
                          level={site.crowdCategory || site.crowdLevel}
                          size="sm"
                        />
                      </div>
                    )}
                  </div>

                  {/* Card Content */}
                  <div className="p-4 space-y-2">
                    <div className="flex items-center justify-between text-[11px] text-stone-400">
                      <span className="uppercase tracking-wider font-semibold">
                        {site.category || "HERITAGE"}
                      </span>
                      <span>{site.city}, {site.state}</span>
                    </div>

                    <h3 className="font-serif font-bold text-base text-stone-900 dark:text-stone-100 line-clamp-1 group-hover:text-terracotta-600 transition-colors">
                      {site.name}
                    </h3>

                    {site.shortDescription && (
                      <p className="text-xs text-stone-500 line-clamp-2 leading-relaxed">
                        {site.shortDescription}
                      </p>
                    )}
                  </div>
                </div>

                {/* Card Action Buttons Bar */}
                <div className="p-4 pt-2 border-t border-sandstone-100 dark:border-stone-800 flex flex-wrap items-center gap-2">
                  {/* 1. Show on Map */}
                  <button
                    type="button"
                    onClick={() => onSelectDestinationOnMap && onSelectDestinationOnMap(site)}
                    className="flex-1 min-w-[90px] py-2 px-2.5 bg-sandstone-100 hover:bg-sandstone-200 dark:bg-stone-800 dark:hover:bg-stone-700 text-stone-800 dark:text-stone-200 text-xs font-bold rounded-xl transition flex items-center justify-center gap-1.5"
                    title={`Highlight ${site.name} on the map`}
                  >
                    <MapPin className="w-3.5 h-3.5 text-terracotta-600" />
                    <span>Show on Map</span>
                  </button>

                  {/* 2. Get Directions (Google Maps external) */}
                  <a
                    href={directionsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="py-2 px-3 bg-white dark:bg-stone-900 border border-sandstone-300 dark:border-stone-700 hover:border-terracotta-500 text-stone-700 dark:text-stone-300 text-xs font-bold rounded-xl transition flex items-center justify-center gap-1.5"
                    title="Open live navigation in Google Maps"
                  >
                    <Route className="w-3.5 h-3.5 text-blue-600" />
                    <span className="hidden sm:inline">Directions</span>
                    <ExternalLink className="w-3 h-3 text-stone-400" />
                  </a>

                  {/* 3. View Details */}
                  <Link
                    href={`/sites/${site.slug}`}
                    className="flex-1 min-w-[90px] py-2 px-2.5 bg-terracotta-600 hover:bg-terracotta-700 text-white text-xs font-bold rounded-xl transition flex items-center justify-center gap-1.5 shadow-xs"
                  >
                    <span>View Details</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}
