// components/ExploreDestinationsCatalog.jsx
// Interactive Client Component for Public Heritage Overview (/explore)
// Displays all curated destinations with live crowd telemetry and authentication-aware booking links.

"use client";

import React from "react";
import Link from "next/link";
import {
  MapPin,
  Award,
  Clock,
  ArrowRight,
  Ticket,
  Lock,
} from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { CrowdBadge } from "@/components/CrowdBadge";

export function ExploreDestinationsCatalog({ initialSites = [] }) {
  const { user } = useAuth();

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
      {initialSites.map((site) => {
        const displayImage = site.photo?.imagePath || site.imageUrl || "/images/destinations/taj-mahal.jpg";
        const bookingTarget = user ? `/booking/${site.id}` : `/login?redirect=${encodeURIComponent(`/booking/${site.id}`)}`;

        return (
          <article
            key={site.id}
            className="group relative bg-stone-900/60 rounded-3xl overflow-hidden border border-stone-800/90 hover:border-[#E85A16]/60 transition-all duration-500 flex flex-col hover:shadow-2xl hover:shadow-orange-950/20"
          >
            {/* Image Container */}
            <div className="relative aspect-[16/11] overflow-hidden bg-stone-950">
              <img
                src={displayImage}
                alt={site.photo?.alt || site.name}
                loading="lazy"
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700 ease-out"
              />

              {/* Dark Gradient Overlay */}
              <div className="absolute inset-0 bg-gradient-to-t from-stone-950 via-stone-950/25 to-transparent" />

              {/* Top Badges */}
              <div className="absolute top-3.5 inset-x-3.5 flex items-center justify-between gap-2 z-10">
                {site.isUnesco ? (
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-500/95 backdrop-blur-md text-stone-950 text-[10px] font-black uppercase tracking-wider shadow-md">
                    <Award className="w-3 h-3 text-stone-950" />
                    <span>UNESCO Site</span>
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-stone-900/85 backdrop-blur-md text-stone-300 text-[10px] font-bold uppercase tracking-wider border border-stone-700/60">
                    {site.category || "HERITAGE"}
                  </span>
                )}

                <div className="pointer-events-auto">
                  <CrowdBadge
                    occupancyPercent={site.occupancyPercent}
                    level={site.crowdLevel}
                    size="sm"
                  />
                </div>
              </div>

              {/* Location Overlay Pill */}
              <div className="absolute bottom-3 left-4 right-4 z-10 flex items-center justify-between gap-2 text-xs text-stone-300 font-medium">
                <div className="flex items-center gap-1.5 truncate">
                  <MapPin className="w-3.5 h-3.5 text-[#E85A16] shrink-0" />
                  <span className="truncate">
                    {site.city}, {site.state}
                  </span>
                </div>
                {site.openingTime && site.closingTime && (
                  <div className="flex items-center gap-1 text-[11px] text-stone-400 bg-stone-950/80 px-2 py-0.5 rounded-md border border-stone-800 shrink-0">
                    <Clock className="w-3 h-3 text-amber-400" />
                    <span>{site.openingTime} – {site.closingTime}</span>
                  </div>
                )}
              </div>
            </div>

            {/* Card Body */}
            <div className="p-6 flex-1 flex flex-col justify-between space-y-5">
              <div className="space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="font-serif text-xl sm:text-2xl font-bold text-white group-hover:text-[#D99016] transition-colors leading-snug">
                    {site.name}
                  </h3>
                </div>

                {site.dynasty && (
                  <span className="inline-block text-[11px] font-semibold text-amber-400/90 tracking-wide">
                    {site.dynasty}
                  </span>
                )}

                <p className="text-xs text-stone-400 font-light leading-relaxed line-clamp-3">
                  {site.shortDescription || site.description}
                </p>
              </div>

              {/* Footer: Dual Action Buttons */}
              <div className="pt-4 border-t border-stone-800/80">
                <div className="grid grid-cols-2 gap-2.5">
                  <Link
                    href={`/sites/${site.slug}`}
                    className="inline-flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-xl bg-stone-800 hover:bg-stone-700 text-xs font-bold text-[#F4E8CE] hover:text-white transition-all group/btn"
                  >
                    <span>Explore</span>
                    <ArrowRight className="w-3.5 h-3.5 group-hover/btn:translate-x-0.5 transition-transform" />
                  </Link>

                  <Link
                    href={bookingTarget}
                    title={user ? "Proceed to ticket booking" : "Sign in to reserve your entry slot"}
                    className="inline-flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-xl bg-gradient-to-r from-[#E85A16] to-[#D99016] hover:opacity-95 text-xs font-bold text-white shadow-md transition-all group/book"
                  >
                    {user ? (
                      <>
                        <Ticket className="w-3.5 h-3.5" />
                        <span>Book Slot</span>
                      </>
                    ) : (
                      <>
                        <Lock className="w-3.5 h-3.5 text-amber-200" />
                        <span>Book Slot</span>
                      </>
                    )}
                  </Link>
                </div>
              </div>
            </div>
          </article>
        );
      })}
    </div>
  );
}
