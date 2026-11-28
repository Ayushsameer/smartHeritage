// app/best-time/page.js
// Best Time to Visit - Travel Planning & Crowd Optimization Engine
// Aggregates independently calculated, destination-specific visit windows across all 16 heritage sites.

import React from "react";
import Link from "next/link";
import { getBestTimeToVisitRecommendations } from "@/lib/slotRecommender";
import { BestTimeDateSelector } from "@/components/BestTimeDateSelector";
import {
  Clock,
  Sparkles,
  MapPin,
  ArrowRight,
  ShieldCheck,
  AlertTriangle,
  Users,
  Compass,
  Calendar,
  CheckCircle2,
  Info,
} from "lucide-react";
import { Button } from "@/components/ui/Button";
import { getDestinationPhoto, DEFAULT_FALLBACK_IMAGE } from "@/lib/destinationPhotos";

export const dynamic = "force-dynamic";

export default async function BestTimePage({ searchParams }) {
  const selectedDate = searchParams?.date || null;
  const data = await getBestTimeToVisitRecommendations(selectedDate, { skipAi: true });
  const { date, dayName, isWeekend, totalDestinations, recommendations } = data;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* Page Header */}
      <div className="space-y-2">
        <div className="inline-flex items-center gap-1.5 text-xs font-bold text-terracotta-600 dark:text-terracotta-400 uppercase tracking-wider">
          <Clock className="w-4 h-4" /> Smart Visit Scheduling & Crowd Optimization
        </div>
        <h1 className="text-3xl sm:text-4xl font-serif font-bold text-stone-900 dark:text-stone-100 tracking-tight">
          Best Time to Visit Each Destination
        </h1>
        <p className="text-sm text-stone-600 dark:text-stone-400 max-w-3xl leading-relaxed">
          Independently derived from destination-specific historical turnstile archives, official opening/closing hours,
          diurnal footfall distributions, weekly ASI maintenance schedules, and seasonal factors.
        </p>
      </div>

      {/* Date Switcher & Day Evaluation Bar */}
      <BestTimeDateSelector currentDate={date} />

      {/* Active Date Context Banner */}
      <div className="bg-sandstone-100 dark:bg-stone-850 border border-sandstone-300 dark:border-stone-700/80 rounded-xl px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
        <div className="flex items-center gap-2">
          <Calendar className="w-4 h-4 text-terracotta-600 shrink-0" />
          <span className="text-stone-700 dark:text-stone-300">
            Recommendations for: <strong className="text-stone-950 dark:text-stone-50">{dayName}</strong> ({date})
          </span>
          <span className={`px-2 py-0.5 rounded-md font-bold text-[10px] uppercase tracking-wider ${
            isWeekend
              ? "bg-amber-100 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300 border border-amber-300 dark:border-amber-800"
              : "bg-emerald-100 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300 border border-emerald-300 dark:border-emerald-800"
          }`}>
            {isWeekend ? "Weekend Footfall Surge" : "Standard Mid-Week Period"}
          </span>
        </div>

        <div className="text-stone-500 dark:text-stone-400">
          Evaluated <span className="font-bold text-stone-800 dark:text-stone-200">{totalDestinations}</span> heritage destinations
        </div>
      </div>

      {/* Recommendations Cards Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {recommendations.map((item) => {
          const {
            site,
            isClosed,
            closureReason,
            dataType,
            confidence,
            crowdLevel,
            avgOccupancyPercent,
            peakOccupancyPercent,
            estimatedVisitorsRange,
            capacity,
            bestTime,
            alternativeWindow,
            peakHours,
          } = item;

          const photo = getDestinationPhoto(site);
          const photoImg = site.imageUrl || photo.imagePath;

          return (
            <div
              key={site.id}
              id={site.slug}
              className={`scroll-mt-24 rounded-2xl border transition shadow-sm flex flex-col justify-between overflow-hidden group ${
                isClosed
                  ? "bg-slate-50/70 dark:bg-stone-900/90 border-slate-300 dark:border-stone-750"
                  : "bg-white dark:bg-stone-900 border-sandstone-200 dark:border-stone-800 hover:border-terracotta-400 dark:hover:border-terracotta-600"
              }`}
            >
              {/* Destination Photo Banner */}
              <div className="relative h-36 w-full overflow-hidden bg-stone-900 shrink-0">
                <img
                  src={photoImg}
                  alt={photo.alt || site.name}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  loading="lazy"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-stone-950/90 via-stone-950/30 to-transparent" />
                <div className="absolute bottom-2.5 left-4 right-4 flex items-end justify-between text-white">
                  <div>
                    <span className="text-[10px] font-bold text-amber-300 uppercase tracking-wider flex items-center gap-1">
                      <MapPin className="w-3 h-3 text-amber-400 shrink-0" />
                      {site.city}, {site.state}
                    </span>
                    <h3 className="text-base sm:text-lg font-serif font-bold text-white leading-tight">
                      {site.name}
                    </h3>
                  </div>
                  {photo.isOfficialPhoto && (
                    <span className="inline-block text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-400 text-stone-950 shadow-xs">
                      📸 Official
                    </span>
                  )}
                </div>
              </div>

              {/* Card Header & Badges */}
              <div className="p-6 space-y-4">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <span className="text-[11px] font-bold text-stone-500 dark:text-stone-400 uppercase tracking-wider flex items-center gap-1.5">
                      <span className="text-stone-600 dark:text-stone-300 font-semibold">{site.category}</span>
                    </span>
                  </div>

                  {/* Day Status Badge */}
                  <div>
                    {isClosed ? (
                      <span className="inline-flex items-center gap-1 text-xs font-bold text-slate-700 dark:text-slate-200 bg-slate-200/80 dark:bg-slate-800 px-3 py-1 rounded-full border border-slate-300 dark:border-slate-700">
                        <AlertTriangle className="w-3.5 h-3.5 text-amber-500" /> Closed Today
                      </span>
                    ) : (
                      <span
                        className="inline-block text-xs font-bold px-3 py-1 rounded-full border"
                        style={{
                          backgroundColor: `${crowdLevel.badgeColor}15`,
                          borderColor: `${crowdLevel.badgeColor}40`,
                          color: crowdLevel.badgeColor,
                        }}
                      >
                        Avg: {avgOccupancyPercent}% • {crowdLevel.label}
                      </span>
                    )}
                  </div>
                </div>

                {/* Visiting Hours & Capacity Indicator */}
                <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-stone-500 dark:text-stone-400 bg-sandstone-50/80 dark:bg-stone-850/60 p-2.5 rounded-xl border border-sandstone-200/60 dark:border-stone-800">
                  <div className="flex items-center gap-1.5">
                    <Clock className="w-3.5 h-3.5 text-stone-400" />
                    <span>
                      Visiting Hours: <strong className="text-stone-800 dark:text-stone-200">{site.openingTime} – {site.closingTime}</strong>
                    </span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <Users className="w-3.5 h-3.5 text-stone-400" />
                    <span>
                      Simultaneous Capacity: <strong className="text-stone-800 dark:text-stone-200">{capacity.maxSimultaneousCapacity.toLocaleString()}</strong>
                    </span>
                  </div>
                </div>

                {/* Primary Recommended Window */}
                {isClosed ? (
                  <div className="p-4 bg-amber-50/70 dark:bg-amber-950/30 rounded-xl border border-amber-200 dark:border-amber-900/60 space-y-1.5">
                    <div className="flex items-center gap-2 text-amber-800 dark:text-amber-300 font-bold text-xs uppercase tracking-wider">
                      <AlertTriangle className="w-4 h-4 text-amber-600" /> Scheduled Weekly Closure
                    </div>
                    <p className="text-sm text-stone-800 dark:text-stone-200 font-medium">
                      {closureReason || "Destination is strictly closed on this day for monument preservation and prayer."}
                    </p>
                    <p className="text-xs text-stone-600 dark:text-stone-400">
                      Recommendation: Please select an alternative date or discover another open heritage site nearby.
                    </p>
                  </div>
                ) : (
                  <div className="p-4 bg-gradient-to-r from-emerald-500/10 via-amber-500/5 to-transparent dark:from-emerald-950/50 dark:via-stone-850 dark:to-transparent rounded-xl border border-emerald-500/30 dark:border-emerald-800/60 space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-400 flex items-center gap-1.5">
                        <Sparkles className="w-3.5 h-3.5 text-emerald-600" /> Recommended Best Window
                      </span>
                      <span className="text-xs font-bold text-emerald-700 dark:text-emerald-400 bg-emerald-100/80 dark:bg-emerald-900/40 px-2 py-0.5 rounded-md">
                        {bestTime.avgPercent}% Expected Crowd
                      </span>
                    </div>

                    <div className="flex items-center gap-2">
                      <Clock className="w-5 h-5 text-emerald-600 shrink-0" />
                      <p className="text-base sm:text-lg font-bold text-stone-900 dark:text-stone-100">
                        {bestTime.timeSlot}
                      </p>
                    </div>

                    <p className="text-xs text-stone-700 dark:text-stone-300 leading-relaxed">
                      {bestTime.reason}
                    </p>
                  </div>
                )}

                {/* Alternative Window & Peak Hours (2-Column Subgrid) */}
                {!isClosed && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                    {/* Alternative Window */}
                    <div className="p-3.5 bg-sandstone-50 dark:bg-stone-850 rounded-xl border border-sandstone-200 dark:border-stone-800 space-y-1">
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] font-bold text-stone-500 dark:text-stone-400 uppercase tracking-wider flex items-center gap-1">
                          <CheckCircle2 className="w-3 h-3 text-sky-500" /> Alternative Slot
                        </span>
                        <span className="text-[10px] font-bold text-sky-700 dark:text-sky-300">
                          {alternativeWindow.avgPercent}% Crowd
                        </span>
                      </div>
                      <p className="text-xs font-bold text-stone-900 dark:text-stone-100">
                        {alternativeWindow.timeSlot}
                      </p>
                      <p className="text-[11px] text-stone-500 line-clamp-2">
                        {alternativeWindow.reason}
                      </p>
                    </div>

                    {/* Peak Hours to Avoid */}
                    <div className="p-3.5 bg-rose-50/50 dark:bg-rose-950/20 rounded-xl border border-rose-200/60 dark:border-rose-900/40 space-y-1">
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] font-bold text-rose-600 dark:text-rose-400 uppercase tracking-wider flex items-center gap-1">
                          <AlertTriangle className="w-3 h-3 text-rose-500" /> Avoid Peak Hours
                        </span>
                        <span className="text-[10px] font-bold text-rose-700 dark:text-rose-300">
                          {peakHours.occupancyPercent}% Peak
                        </span>
                      </div>
                      <p className="text-xs font-bold text-stone-900 dark:text-stone-100">
                        {peakHours.timeSlot}
                      </p>
                      <p className="text-[11px] text-stone-500 line-clamp-2">
                        {peakHours.reason}
                      </p>
                    </div>
                  </div>
                )}

                {/* Transparency & Model Confidence Bar */}
                <div className="pt-2 flex flex-wrap items-center justify-between gap-2 text-[11px] text-stone-500 dark:text-stone-400 border-t border-sandstone-100 dark:border-stone-800/80">
                  <div className="flex items-center gap-1.5">
                    <ShieldCheck className="w-3.5 h-3.5 text-terracotta-600" />
                    <span>
                      Data Source: <strong className="text-stone-700 dark:text-stone-300">{confidence.label}</strong>
                    </span>
                  </div>

                  <div>
                    Turnstile throughput: <span className="font-semibold text-stone-700 dark:text-stone-300">{estimatedVisitorsRange.formatted}</span>
                  </div>
                </div>
              </div>

              {/* Card Footer Actions */}
              <div className="px-6 py-4 bg-sandstone-50/80 dark:bg-stone-850/80 border-t border-sandstone-200/80 dark:border-stone-800 flex items-center justify-between">
                <Link
                  href={`/sites/${site.slug}`}
                  className="text-xs font-semibold text-stone-700 dark:text-stone-300 hover:text-terracotta-600 dark:hover:text-terracotta-400 flex items-center gap-1 transition"
                >
                  <Compass className="w-3.5 h-3.5" /> View Hourly Footfall Chart
                </Link>

                {isClosed ? (
                  <Button variant="secondary" size="sm" disabled className="opacity-60 cursor-not-allowed">
                    Site Closed Today
                  </Button>
                ) : (
                  <Link href={`/booking/${site.id}`}>
                    <Button variant="primary" size="sm" className="shadow-sm">
                      Book Optimal Slot <ArrowRight className="w-3.5 h-3.5 ml-1" />
                    </Button>
                  </Link>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
