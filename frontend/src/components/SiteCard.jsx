// components/SiteCard.jsx
// Destination showcase card for home and listing views
// Shows photo, UNESCO status, location, live crowd badge, quick preview popup trigger, and entry pricing
// Aligned with official HeritageSmart brand design system.

"use client";

import React, { useState } from "react";
import Link from "next/link";
import { MapPin, Award, ArrowRight, Eye } from "lucide-react";
import { CrowdBadge } from "./CrowdBadge";
import { MonumentQuickViewModal } from "./MonumentQuickViewModal";
import { BookmarkButton } from "./BookmarkButton";
import { getDestinationPhoto, DEFAULT_FALLBACK_IMAGE } from "@/lib/destinationPhotos";

export function SiteCard({ site }) {
  const [showQuickView, setShowQuickView] = useState(false);

  const {
    slug,
    name,
    city,
    state,
    category,
    isUnesco,
    imageUrl,
    occupancyPercent,
    crowdLevel,
    startingPrice,
  } = site;

  const photo = getDestinationPhoto(site);
  const displayImage = imageUrl || photo.imagePath;
  const imageAlt = photo.alt || `${name} - Heritage Destination in ${city}, ${state}`;

  return (
    <>
      <div className="group bg-white dark:bg-[#211A16] rounded-2xl overflow-hidden border border-[#EADBBF] dark:border-[#382C25] shadow-xs hover:shadow-lg hover:border-[#D99016]/50 transition-all duration-300 flex flex-col card-hover-lift">
        {/* Destination Image Container */}
        <div className="relative aspect-[4/3] overflow-hidden bg-[#FAF3E6] dark:bg-[#17120F]">
          <img
            src={displayImage}
            alt={imageAlt}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
            loading="lazy"
            onError={(e) => {
              e.currentTarget.src = DEFAULT_FALLBACK_IMAGE;
            }}
          />

          {/* Top Badges Bar */}
          <div className="absolute top-2.5 inset-x-2.5 flex items-start justify-between gap-2 z-10 pointer-events-none">
            {/* Left Column: Stacked vertically (UNESCO on top, Category & Status below) */}
            <div className="flex flex-col items-start gap-1 shrink-0">
              {isUnesco && (
                <span className="inline-flex items-center gap-1 bg-gradient-to-r from-[#D99016] to-[#F2B632] text-[#17120F] text-[10px] font-black px-2.5 py-0.5 rounded-full shadow-md uppercase tracking-wider">
                  <Award className="w-3 h-3 text-[#17120F]" /> UNESCO
                </span>
              )}
              <div className="flex items-center gap-1">
                <span className="inline-block bg-[#17120F]/85 backdrop-blur-xs text-[#F4E8CE] text-[10px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wider shadow-xs max-w-[130px] truncate border border-[#382C25]">
                  {category}
                </span>
                {site.operatingState === "OPEN" || (!site.isClosed && site.operatingState !== "TEMPORARILY_CLOSED" && !site.operatingState?.startsWith("CLOSED_")) ? (
                  <span className="inline-flex items-center gap-1 bg-emerald-950/85 backdrop-blur-xs text-emerald-400 text-[10px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wider border border-emerald-500/30">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"></span> Open
                  </span>
                ) : site.operatingState === "CLOSING_SOON" ? (
                  <span className="inline-flex items-center gap-1 bg-amber-950/85 backdrop-blur-xs text-amber-400 text-[10px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wider border border-amber-500/30">
                    Closing Soon
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 bg-slate-900/85 backdrop-blur-xs text-slate-400 text-[10px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wider border border-slate-700">
                    Closed
                  </span>
                )}
              </div>
            </div>

            {/* Right: Live Crowd Badge */}
            <div className="shrink-0 pointer-events-auto">
              <CrowdBadge
                occupancyPercent={occupancyPercent}
                level={crowdLevel}
                size="sm"
              />
            </div>
          </div>

          {/* Floating Bookmark Button on Image */}
          <div className="absolute bottom-2.5 left-2.5 z-10">
            <BookmarkButton
              slug={slug}
              siteName={name}
              variant="floating"
            />
          </div>

          {/* Quick View Floating Pill on Hover */}
          <button
            type="button"
            onClick={() => setShowQuickView(true)}
            aria-label={`Quick view ${name}`}
            className="absolute bottom-2.5 right-2.5 z-10 px-2.5 py-1 rounded-full bg-[#17120F]/85 hover:bg-[#17120F] text-white text-[11px] font-bold backdrop-blur-xs shadow-md opacity-0 group-hover:opacity-100 transition-opacity flex items-center gap-1 border border-[#382C25]"
          >
            <Eye className="w-3 h-3 text-[#E85A16]" />
            <span>Quick Look</span>
          </button>
        </div>

        {/* Card Content Body */}
        <div className="p-5 flex-1 flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-1.5 text-[#806A53] dark:text-[#C5B7A1] text-xs mb-1">
              <MapPin className="w-3.5 h-3.5 text-[#E85A16] shrink-0" />
              <span>
                {city}, {state}
              </span>
            </div>

            <h3 className="font-serif font-bold text-lg text-[#211A16] dark:text-[#F4E8CE] line-clamp-1 group-hover:text-[#E85A16] dark:group-hover:text-[#D99016] transition-colors">
              {name}
            </h3>

            <p className="mt-1.5 text-xs text-[#806A53] dark:text-[#C5B7A1] line-clamp-2 leading-relaxed">
              {site.shortDescription}
            </p>

            {/* Status, Telemetry Provenance & Family indicators */}
            <div className="flex flex-wrap items-center gap-1.5 mt-2.5">
              {/* Provenance Indicator */}
              {site.isActualDataValid ? (
                <span className="text-[10px] font-medium bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-400 px-2 py-0.5 rounded-full border border-emerald-500/20 inline-flex items-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span> Sensor Telemetry
                </span>
              ) : (
                <span className="text-[10px] font-medium bg-[#FAF3E6] dark:bg-[#2C231E] text-[#806A53] dark:text-[#C5B7A1] px-2 py-0.5 rounded-full border border-[#EADBBF] dark:border-[#382C25] inline-flex items-center gap-1">
                  Historical Pattern
                </span>
              )}
              {site.wheelchairAccess && (
                <span className="text-[10px] font-medium bg-[#FAF3E6] dark:bg-[#2C231E] text-[#806A53] dark:text-[#C5B7A1] px-2 py-0.5 rounded-full border border-[#EADBBF] dark:border-[#382C25]">
                  ♿ Accessible
                </span>
              )}
              {site.strollerFriendly && (
                <span className="text-[10px] font-medium bg-[#FAF3E6] dark:bg-[#2C231E] text-[#806A53] dark:text-[#C5B7A1] px-2 py-0.5 rounded-full border border-[#EADBBF] dark:border-[#382C25]">
                  👶 Family Friendly
                </span>
              )}
            </div>
          </div>

          {/* Card Footer: Starting Price & Actions */}
          <div className="mt-5 pt-3 border-t border-[#FAF3E6] dark:border-[#382C25]/80 flex items-center justify-between">
            <div>
              <span className="text-[10px] text-[#806A53] dark:text-[#A89885] block uppercase tracking-wider font-semibold">
                Entry Pass
              </span>
              <span className="text-sm font-extrabold text-[#211A16] dark:text-[#F4E8CE] font-serif">
                {startingPrice === 0 ? (
                  <span className="text-emerald-600 font-bold">Free Entry</span>
                ) : (
                  `From ₹${startingPrice}`
                )}
              </span>
            </div>

            <Link
              href={`/sites/${slug}`}
              className="inline-flex items-center gap-1 text-xs font-bold text-[#E85A16] dark:text-[#F2B632] group-hover:translate-x-1 transition-transform"
            >
              <span>Explore</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      </div>

      {/* Quick View Modal Popup */}
      <MonumentQuickViewModal
        site={site}
        isOpen={showQuickView}
        onClose={() => setShowQuickView(false)}
      />
    </>
  );
}
