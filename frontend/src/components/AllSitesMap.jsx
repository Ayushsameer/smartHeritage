// components/AllSitesMap.jsx
// HERITAGESMART — INTERACTIVE GIS MAP & NEARBY DISCOVERY ORCHESTRATOR
// Coordinates client-side Geolocation API, manual city fallback, Haversine proximity ranking,
// interactive Leaflet map integration, and responsive Top 5 Discovery cards.

"use client";

import React, { useState, useMemo, useCallback } from "react";
import dynamic from "next/dynamic";
import {
  Compass,
  Navigation,
  MapPin,
  AlertCircle,
  RefreshCw,
  Search,
  CheckCircle2,
  X,
  ChevronDown,
  ChevronUp,
  Sparkles,
} from "lucide-react";
import { Skeleton } from "./ui/Skeleton";
import { Button } from "./ui/Button";
import { NearbyDiscoveryPanel } from "./NearbyDiscoveryPanel";
import {
  calculateHaversineDistance,
  formatDistance,
  findNearestDestinations,
  PRESET_HERITAGE_HUBS,
} from "@/lib/geoDistance";

// Dynamic client import for Leaflet map
const DynamicAllSitesMap = dynamic(() => import("./AllSitesMapInner"), {
  ssr: false,
  loading: () => (
    <div className="h-[600px] w-full flex flex-col items-center justify-center bg-sandstone-100 dark:bg-stone-900 rounded-2xl border border-sandstone-200 dark:border-stone-800 p-8 text-center">
      <Compass className="w-10 h-10 text-terracotta-600 animate-spin-slow mb-3" />
      <p className="font-serif font-bold text-stone-800 dark:text-stone-200 text-sm">
        Loading Interactive Heritage GIS Map...
      </p>
      <p className="text-xs text-stone-500 mt-1">Streaming monument spatial coordinates</p>
    </div>
  ),
});

export function AllSitesMap({ sites = [] }) {
  const [userCoords, setUserCoords] = useState(null);
  const [isLocating, setIsLocating] = useState(false);
  const [locationError, setLocationError] = useState(null);
  const [locationMode, setLocationMode] = useState(null); // 'GPS' | 'MANUAL' | null
  const [locationLabel, setLocationLabel] = useState("");
  const [targetSite, setTargetSite] = useState(null);
  const [showManualPicker, setShowManualPicker] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  // Calculate nearest destinations whenever userCoords or sites update
  const { nearest, allRanked, totalEligible } = useMemo(() => {
    if (!userCoords) {
      return { nearest: [], allRanked: [], totalEligible: 0 };
    }
    return findNearestDestinations(userCoords, sites, 5);
  }, [userCoords, sites]);

  // Request browser geolocation on explicit user click
  const handleRequestLocation = useCallback(() => {
    setLocationError(null);

    if (typeof window === "undefined" || !navigator.geolocation) {
      setLocationError("Browser location is unavailable in this environment. Please choose a nearby city manually.");
      setShowManualPicker(true);
      return;
    }

    setIsLocating(true);

    navigator.geolocation.getCurrentPosition(
      (position) => {
        setIsLocating(false);
        const { latitude, longitude, accuracy } = position.coords;
        setUserCoords({ latitude, longitude, accuracy });
        setLocationMode("GPS");
        setLocationLabel(`Current GPS Position (±${Math.round(accuracy || 10)}m)`);
        setLocationError(null);

        // Smoothly scroll down to recommendations after short delay
        setTimeout(() => {
          const el = document.getElementById("nearby-heritage-section");
          if (el) {
            el.scrollIntoView({ behavior: "smooth", block: "start" });
          }
        }, 400);
      },
      (error) => {
        setIsLocating(false);
        switch (error.code) {
          case error.PERMISSION_DENIED:
            setLocationError("Location access was denied. Allow location permission or search for a location manually.");
            setShowManualPicker(true);
            break;
          case error.POSITION_UNAVAILABLE:
            setLocationError("Location unavailable. Please check device location settings or select a nearby city manually.");
            setShowManualPicker(true);
            break;
          case error.TIMEOUT:
            setLocationError("Location request timed out. Please try again or select a city manually.");
            setShowManualPicker(true);
            break;
          default:
            setLocationError("Unable to acquire location. Please select a nearby city manually.");
            setShowManualPicker(true);
            break;
        }
      },
      {
        enableHighAccuracy: true,
        timeout: 10000,
        maximumAge: 60000,
      }
    );
  }, []);

  // Manual city selection fallback
  const handleSelectPresetHub = useCallback((hub) => {
    setUserCoords({
      latitude: hub.latitude,
      longitude: hub.longitude,
      accuracy: 500,
    });
    setLocationMode("MANUAL");
    setLocationLabel(`${hub.city}, ${hub.state}`);
    setLocationError(null);
    setShowManualPicker(false);

    // Smoothly scroll down to recommendations
    setTimeout(() => {
      const el = document.getElementById("nearby-heritage-section");
      if (el) {
        el.scrollIntoView({ behavior: "smooth", block: "start" });
      }
    }, 400);
  }, []);

  // Reset to default overview
  const handleReset = useCallback(() => {
    setUserCoords(null);
    setLocationMode(null);
    setLocationLabel("");
    setLocationError(null);
    setTargetSite(null);
  }, []);

  // Handle "Show on Map" interaction from recommendation card
  const handleSelectDestinationOnMap = useCallback((site) => {
    setTargetSite(site);
    // Smoothly scroll map container into view if on mobile
    window.scrollTo({ top: 120, behavior: "smooth" });
  }, []);

  // Filter preset hubs for manual search
  const filteredHubs = useMemo(() => {
    if (!searchQuery.trim()) return PRESET_HERITAGE_HUBS;
    const q = searchQuery.toLowerCase().trim();
    return PRESET_HERITAGE_HUBS.filter(
      (h) => h.city.toLowerCase().includes(q) || h.name.toLowerCase().includes(q) || h.state.toLowerCase().includes(q)
    );
  }, [searchQuery]);

  return (
    <div className="space-y-6">
      {/* 1. Action Bar: Prominent "Find Heritage Sites Near Me" Action */}
      <div className="p-4 sm:p-5 bg-gradient-to-r from-sandstone-100 via-white to-sandstone-100 dark:from-stone-900 dark:via-stone-850 dark:to-stone-900 rounded-2xl border border-sandstone-300 dark:border-stone-700 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 rounded-xl bg-terracotta-100 dark:bg-terracotta-950/60 text-terracotta-600 flex items-center justify-center shrink-0 mt-0.5">
            <Compass className="w-5 h-5" />
          </div>
          <div>
            <h3 className="font-serif font-bold text-base text-stone-900 dark:text-stone-100 flex items-center gap-2">
              <span>Find Heritage Sites Near Me</span>
              {locationMode && (
                <span className="text-[11px] font-sans font-bold px-2 py-0.5 rounded-full bg-emerald-100 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300 flex items-center gap-1">
                  <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                  <span>{locationMode === "GPS" ? "GPS Active" : "City Active"}</span>
                </span>
              )}
            </h3>
            <p className="text-xs text-stone-600 dark:text-stone-300 mt-0.5">
              Discover the 5 nearest UNESCO monuments and historical landmarks based on your location.
            </p>
          </div>
        </div>

        {/* Buttons Bar */}
        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          {/* Main Action Button */}
          <button
            type="button"
            onClick={handleRequestLocation}
            disabled={isLocating}
            className={`px-4 py-2.5 rounded-xl font-bold text-xs flex items-center justify-center gap-2 transition shadow-sm ${
              isLocating
                ? "bg-sandstone-300 dark:bg-stone-700 text-stone-500 cursor-not-allowed"
                : "bg-terracotta-600 hover:bg-terracotta-700 text-white active:scale-98"
            }`}
          >
            {isLocating ? (
              <>
                <RefreshCw className="w-4 h-4 animate-spin" />
                <span>Detecting Location...</span>
              </>
            ) : (
              <>
                <Navigation className="w-4 h-4" />
                <span>{userCoords ? "Update My Location" : "Find Heritage Sites Near Me"}</span>
              </>
            )}
          </button>

          {/* Manual Fallback Toggle */}
          <button
            type="button"
            onClick={() => setShowManualPicker((prev) => !prev)}
            className="px-3 py-2.5 rounded-xl border border-sandstone-300 dark:border-stone-700 hover:border-terracotta-500 bg-white dark:bg-stone-900 text-stone-800 dark:text-stone-200 text-xs font-semibold flex items-center gap-1.5 transition"
          >
            <MapPin className="w-3.5 h-3.5 text-stone-500" />
            <span>Select City</span>
            {showManualPicker ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
          </button>
        </div>
      </div>

      {/* 2. Error / Warning Alert Banner */}
      {locationError && (
        <div className="p-4 bg-amber-50 dark:bg-amber-950/40 text-amber-900 dark:text-amber-200 rounded-xl border border-amber-200 dark:border-amber-800 text-xs flex items-start gap-3 animate-fadeIn">
          <AlertCircle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
          <div className="flex-1 space-y-1">
            <p className="font-semibold">{locationError}</p>
            <p className="text-stone-500 dark:text-stone-400 text-[11px]">
              You can choose a city below to compute distances from that hub instead.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setLocationError(null)}
            className="text-stone-400 hover:text-stone-600 dark:hover:text-stone-200 p-0.5"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* 3. Manual City Selector Dropdown / Search Card */}
      {showManualPicker && (
        <div className="p-4 sm:p-5 bg-sandstone-50 dark:bg-stone-900/90 rounded-2xl border border-sandstone-300 dark:border-stone-700 space-y-3 animate-fadeIn">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-1.5 text-xs font-bold text-stone-800 dark:text-stone-200">
              <Search className="w-3.5 h-3.5 text-terracotta-600" />
              <span>Choose an Indian Heritage Discovery Hub:</span>
            </div>
            <button
              type="button"
              onClick={() => setShowManualPicker(false)}
              className="text-xs text-stone-400 hover:text-stone-600"
            >
              Close
            </button>
          </div>

          {/* Quick Filter Input */}
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-stone-400 absolute left-3 top-2.5" />
            <input
              type="text"
              placeholder="Search city (e.g. Agra, Delhi, Jaipur, Amritsar)..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-3 py-1.5 text-xs rounded-xl bg-white dark:bg-stone-800 border border-sandstone-300 dark:border-stone-700 text-stone-900 dark:text-stone-100 placeholder:text-stone-400 focus:outline-hidden focus:border-terracotta-500"
            />
          </div>

          {/* Preset Chips Grid */}
          <div className="flex flex-wrap gap-2 pt-1">
            {filteredHubs.map((hub) => (
              <button
                key={hub.city}
                type="button"
                onClick={() => handleSelectPresetHub(hub)}
                className="px-3 py-1.5 rounded-lg text-xs font-medium bg-white dark:bg-stone-800 border border-sandstone-200 dark:border-stone-700 hover:border-terracotta-500 hover:bg-sandstone-100 text-stone-800 dark:text-stone-200 transition flex items-center gap-1.5"
              >
                <MapPin className="w-3 h-3 text-terracotta-600" />
                <span>{hub.name}</span>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* 4. Interactive GIS Leaflet Map with User Pin & Ranked Markers */}
      <DynamicAllSitesMap
        sites={sites}
        userCoords={userCoords}
        userLocationLabel={locationLabel}
        targetSite={targetSite}
        nearestSites={nearest}
      />

      {/* 5. Top 5 Nearby Heritage Destinations Section */}
      {userCoords && (
        <NearbyDiscoveryPanel
          userCoords={userCoords}
          locationMode={locationMode}
          locationLabel={locationLabel}
          nearbyResults={nearest}
          allRanked={allRanked}
          onSelectDestinationOnMap={handleSelectDestinationOnMap}
          onResetLocation={handleReset}
        />
      )}
    </div>
  );
}
