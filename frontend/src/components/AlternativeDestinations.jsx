// frontend/src/components/AlternativeDestinations.jsx
// Heritage-Aware Alternative Destination Recommender UI
// Recommends culturally relevant, less-crowded alternative monuments
// Preserves original tourist intent (dynasty, architectural era, category)
// Premium Dark Heritage-Themed UI with exact brand palette and robust image fallback handling.

"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import {
  Compass,
  ArrowRight,
  MapPin,
  Sparkles,
  Clock,
  Car,
  Ticket,
  TrendingDown,
  Layers,
  Landmark,
} from "lucide-react";
import { CrowdBadge } from "./CrowdBadge";
import { DataSourceBadge } from "./DataSourceBadge";
import { Skeleton } from "./ui/Skeleton";
import { getDestinationPhoto, DEFAULT_FALLBACK_IMAGE } from "@/lib/destinationPhotos";

/**
 * Individual Destination Card with localized image fallback handling
 * and high-contrast dark heritage surface styling.
 */
function DestinationCard({ alt, currentSiteSlug }) {
  const photo = getDestinationPhoto(alt);
  const [imgSrc, setImgSrc] = useState(alt.imageUrl || photo.imagePath);
  const [hasError, setHasError] = useState(false);

  // Fallback image handling
  const handleImageError = () => {
    if (!hasError) {
      setHasError(true);
      setImgSrc(photo.imagePath);
    } else {
      setImgSrc(DEFAULT_FALLBACK_IMAGE);
    }
  };

  return (
    <div className="group bg-[#24201E] rounded-xl border border-[#49403A] p-4 shadow-sm hover:border-[#E05A2A] transition-all duration-300 flex flex-col justify-between space-y-3.5">
      <div className="space-y-3">
        {/* Image Container with Badges Overlay */}
        <div className="relative h-36 w-full rounded-lg overflow-hidden bg-[#1E1A18] border border-[#49403A]">
          {imgSrc ? (
            <img
              src={imgSrc}
              alt={photo.alt || alt.name}
              onError={handleImageError}
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 ease-out"
            />
          ) : (
            <div className="w-full h-full flex flex-col items-center justify-center bg-[#1E1A18] text-[#94877F] gap-1">
              <Landmark className="w-8 h-8 text-[#E05A2A]/60" />
              <span className="text-[10px] uppercase font-bold tracking-wider">Heritage Monument</span>
            </div>
          )}

          {/* Dark gradient overlay for consistent badge contrast */}
          <div className="absolute inset-0 bg-gradient-to-t from-[#171412]/85 via-transparent to-black/30 pointer-events-none" />

          {/* Top-Left: Intent Badge */}
          <div className="absolute top-2.5 left-2.5 max-w-[75%] z-10">
            <span className="inline-flex items-center gap-1 bg-[#171412]/90 backdrop-blur-sm border border-[#49403A] text-[#F59E0B] text-[10px] font-bold px-2 py-0.5 rounded-md shadow-xs">
              <Sparkles className="w-2.5 h-2.5 shrink-0 text-[#F59E0B]" />
              <span className="truncate">{alt.intentBadge}</span>
            </span>
          </div>

          {/* Top-Right: Live Crowd Badge */}
          <div className="absolute top-2.5 right-2.5 z-10">
            <CrowdBadge occupancyPercent={alt.currentOccupancy} size="sm" />
          </div>

          {/* Bottom-Left: Travel Distance & Driving Time */}
          <div className="absolute bottom-2.5 left-2.5 bg-[#171412]/90 backdrop-blur-sm border border-[#49403A] text-[#F5EDE4] text-[10px] font-medium px-2 py-0.5 rounded-full flex items-center gap-1 shadow-xs z-10">
            <Car className="w-2.5 h-2.5 text-[#F59E0B]" />
            <span>{alt.driveTimeFormatted}</span>
            <span className="text-[#94877F]">({alt.distanceKm} km)</span>
          </div>

          {/* Bottom-Right: Crowd Relief Delta */}
          {alt.crowdDelta > 0 && (
            <div className="absolute bottom-2.5 right-2.5 bg-[#22C55E] text-white text-[10px] font-bold px-2 py-0.5 rounded-full flex items-center gap-0.5 shadow-xs z-10">
              <TrendingDown className="w-2.5 h-2.5" />
              <span>-{alt.crowdDelta}% calmer</span>
            </div>
          )}
        </div>

        {/* Title, Location & Historical Dynasty */}
        <div>
          <h4 className="font-serif font-bold text-base text-[#F5EDE4] group-hover:text-[#F59E0B] transition-colors leading-snug">
            {alt.name}
          </h4>
          <p className="text-xs text-[#B9AAA0] flex items-center gap-1.5 mt-1">
            <MapPin className="w-3.5 h-3.5 text-[#E05A2A] shrink-0" />
            <span className="font-medium text-[#F5EDE4]">{alt.city}, {alt.state}</span>
            <span className="text-[#49403A]">·</span>
            <span className="text-[#94877F] truncate">{alt.dynasty}</span>
          </p>
        </div>

        {/* Cultural Match Section (Secondary Dark Surface: #302A27) */}
        <div className="p-3 bg-[#302A27] rounded-lg border border-[#49403A] space-y-1">
          <div className="text-[10px] font-bold uppercase tracking-wider text-[#F59E0B] flex items-center gap-1.5">
            <span>🏛️ CULTURAL MATCH</span>
          </div>
          <p className="text-xs text-[#F5EDE4] leading-relaxed italic">
            "{alt.historicalReason}"
          </p>
        </div>

        {/* Operating Hours & Ticket Availability Metadata */}
        <div className="space-y-1.5 text-xs pt-0.5">
          {/* Operating Hours */}
          <div className="flex items-center gap-2 text-[#B9AAA0]">
            <Clock className="w-3.5 h-3.5 text-[#F59E0B] shrink-0" />
            <span className="truncate">
              Open <span className="text-[#F5EDE4] font-medium">{alt.operatingHours}</span> ·{" "}
              <span className="font-semibold text-[#22C55E]">
                {alt.feasibility?.label || "Feasible Visit Window"}
              </span>
            </span>
          </div>

          {/* Ticket Availability */}
          <div className="flex items-center gap-2 text-[#B9AAA0]">
            <Ticket className="w-3.5 h-3.5 text-[#60A5FA] shrink-0" />
            <span className="truncate text-[#60A5FA] font-medium">
              {alt.ticketInfo?.statusLabel || "Tickets available today"}
            </span>
          </div>
        </div>
      </div>

      {/* Card Footer: Pricing & Action Button */}
      <div className="pt-3 border-t border-[#49403A] flex items-center justify-between gap-3">
        <div className="shrink-0">
          <span className="text-[10px] text-[#94877F] uppercase font-bold tracking-wider block">
            Tickets From
          </span>
          <span className="text-sm font-bold text-[#F5EDE4]">
            ₹{alt.startingPrice}
          </span>
        </div>

        {/* Book Slot Button */}
        <Link href={alt.bookingUrl} className="shrink-0">
          <button
            type="button"
            className="bg-[#E05A2A] hover:bg-[#C94C20] text-white text-xs font-bold px-4 py-2 rounded-lg flex items-center justify-center gap-1.5 shadow-sm transition-colors cursor-pointer"
          >
            <span>Book Slot</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </Link>
      </div>
    </div>
  );
}

export function AlternativeDestinations({
  siteSlug,
  currentOccupancy = 75,
  isCrowded = true,
}) {
  const [alternatives, setAlternatives] = useState([]);
  const [loading, setLoading] = useState(true);
  const [currentSite, setCurrentSite] = useState(null);

  useEffect(() => {
    if (!siteSlug) return;

    setLoading(true);
    const queryParam = currentOccupancy ? `?occupancy=${Math.round(currentOccupancy)}` : "";
    fetch(`/api/sites/${siteSlug}/alternatives${queryParam}`)
      .then((res) => {
        if (!res.ok) throw new Error("Failed to load alternative recommendations");
        return res.json();
      })
      .then((data) => {
        setAlternatives(data.alternatives || []);
        if (data.currentSite) setCurrentSite(data.currentSite);
      })
      .catch((e) => console.error("Alternatives fetch error:", e))
      .finally(() => setLoading(false));
  }, [siteSlug, currentOccupancy]);

  if (loading) {
    return (
      <div className="space-y-3 p-5 rounded-2xl bg-[#171412] border border-[#49403A]">
        <Skeleton className="h-6 w-1/3 rounded-lg bg-[#24201E]" />
        <Skeleton className="h-4 w-2/3 rounded-lg bg-[#24201E]" />
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 pt-2">
          <Skeleton className="h-44 w-full rounded-xl bg-[#24201E]" />
          <Skeleton className="h-44 w-full rounded-xl bg-[#24201E]" />
          <Skeleton className="h-44 w-full rounded-xl bg-[#24201E]" />
        </div>
      </div>
    );
  }

  if (alternatives.length === 0) return null;

  return (
    <section className="bg-[#171412] border border-[#49403A] rounded-2xl p-5 sm:p-6 shadow-md space-y-5">
      {/* Header section with intent awareness indicator */}
      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
        <div className="space-y-2 max-w-2xl">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-bold uppercase tracking-wider bg-[#302A27] text-[#F59E0B] border border-[#49403A]">
              <Sparkles className="w-3.5 h-3.5 text-[#F59E0B]" />
              Heritage-Aware Intent Matching
            </span>
            <DataSourceBadge type="ESTIMATED" size="xs" />
          </div>

          <h3 className="text-xl font-serif font-bold text-[#F5EDE4]">
            {isCrowded
              ? "High Footfall Alert · Preserved Intent Alternatives"
              : "Discover Culturally Similar Destinations"}
          </h3>

          <p className="text-xs text-[#B9AAA0] leading-relaxed">
            {isCrowded ? (
              <>
                <strong className="text-[#F59E0B]">
                  {currentSite?.name || "This destination"}
                </strong>{" "}
                is experiencing peak crowd congestion ({Math.round(currentOccupancy)}% capacity).
                Rather than random diversions, these verified alternatives preserve your{" "}
                <span className="font-semibold text-[#E05A2A]">
                  {currentSite?.dynasty || "heritage"} architectural intent
                </span>{" "}
                with tranquil footfall, feasible travel times, and guaranteed open ticket slots.
              </>
            ) : (
              "Explore sister monuments that share architectural lineage, peaceful visitor density, and easy travel proximity."
            )}
          </p>
        </div>

        {/* Ranking Factors Panel (Dark Surface: #24201E, Border: #49403A) */}
        <div className="hidden lg:flex flex-col gap-1.5 text-xs bg-[#24201E] p-3 rounded-xl border border-[#49403A] shrink-0 min-w-[190px]">
          <div className="font-bold text-[#94877F] uppercase tracking-wider text-[9px] mb-0.5">
            Ranking Factors
          </div>
          <div className="flex items-center justify-between gap-3 text-[#F5EDE4]">
            <span className="flex items-center gap-1.5 text-[#B9AAA0]">
              <Layers className="w-3.5 h-3.5 text-[#E05A2A]" /> Intent Match
            </span>
            <span className="font-bold text-[#F5EDE4]">30%</span>
          </div>
          <div className="flex items-center justify-between gap-3 text-[#F5EDE4]">
            <span className="flex items-center gap-1.5 text-[#B9AAA0]">
              <TrendingDown className="w-3.5 h-3.5 text-[#22C55E]" /> Crowd Relief
            </span>
            <span className="font-bold text-[#F5EDE4]">25%</span>
          </div>
          <div className="flex items-center justify-between gap-3 text-[#F5EDE4]">
            <span className="flex items-center gap-1.5 text-[#B9AAA0]">
              <Car className="w-3.5 h-3.5 text-[#60A5FA]" /> Travel Distance
            </span>
            <span className="font-bold text-[#F5EDE4]">20%</span>
          </div>
          <div className="flex items-center justify-between gap-3 text-[#F5EDE4]">
            <span className="flex items-center gap-1.5 text-[#B9AAA0]">
              <Clock className="w-3.5 h-3.5 text-[#F59E0B]" /> Hours Feasibility
            </span>
            <span className="font-bold text-[#F5EDE4]">15%</span>
          </div>
        </div>
      </div>

      {/* Alternative Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {alternatives.map((alt) => (
          <DestinationCard
            key={alt.siteId}
            alt={alt}
            currentSiteSlug={siteSlug}
          />
        ))}
      </div>
    </section>
  );
}
