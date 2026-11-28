// app/sites/[slug]/page.js
// Site Detail Page - Next.js Server Component
// Fetches destination details on the server, ensuring rapid initial paint and SEO

import React from "react";
import { notFound } from "next/navigation";
import { getDestinationBySlug } from "@/lib/destinationService";
import { getCrowdCategory, getCrowdState } from "@/lib/crowdDataService";
import { getPredictiveCrowdForecast } from "@/lib/forecast";
import { generateHourlyForecast } from "@/lib/crowdEngine";
import { SiteDetailTabs } from "@/components/SiteDetailTabs";
import { BookmarkButton } from "@/components/BookmarkButton";
import { MapPin, Award, Clock, Sparkles } from "lucide-react";
import { getDestinationPhoto, DEFAULT_FALLBACK_IMAGE } from "@/lib/destinationPhotos";

export const dynamic = "force-dynamic";

async function getSiteData(slug) {
  const site = await getDestinationBySlug(slug);

  if (!site) return null;

  // Compute destination-specific live occupancy for today via authoritative service
  const liveStatus = await getCrowdState(site.id, { skipDeltaSimulation: true });
  const currentInside = liveStatus?.currentInside ?? 0;
  const occupancyPercent = liveStatus?.occupancyPercent ?? 0;
  const crowdLevel = liveStatus?.crowdLevel ?? getCrowdCategory(occupancyPercent);

  // Generate predictive multi-factor forecast for today
  const todayStr = new Date().toISOString().split("T")[0];
  let forecastData = null;
  try {
    forecastData = await getPredictiveCrowdForecast(site.id, todayStr);
  } catch (err) {
    console.error("Predictive forecast fallback:", err);
    forecastData = generateHourlyForecast(todayStr, site.maxCapacity);
  }

  return {
    site: {
      ...site,
      currentInside,
      occupancyPercent,
      crowdLevel,
      operatingState: liveStatus?.operatingState,
      operatingStatusMessage: liveStatus?.operatingStatusMessage,
      isAdmissionsOpen: liveStatus?.isAdmissionsOpen,
      admissionCutoffTime: liveStatus?.admissionCutoffTime,
      clearanceDetails: liveStatus?.clearanceDetails,
    },
    forecastData,
  };
}

export async function generateMetadata({ params }) {
  const data = await getSiteData(params.slug);
  if (!data) return { title: "Site Not Found - HeritageSmart" };

  return {
    title: `${data.site.name} – HeritageSmart Tickets, Crowd Forecast & Live Stats`,
    description: data.site.shortDescription,
  };
}

export default async function SiteDetailPage({ params }) {
  const data = await getSiteData(params.slug);

  if (!data) {
    notFound();
  }

  const { site, forecastData } = data;
  const photo = getDestinationPhoto(site);
  const heroImage = site.imageUrl || photo.imagePath;
  const heroAlt = photo.alt || `${site.name} - Architectural Heritage Visual`;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Destination Hero Header */}
      <div className="relative rounded-3xl overflow-hidden shadow-sm border border-sandstone-200 dark:border-stone-800 bg-stone-900 aspect-[21/9] min-h-[300px] flex items-end">
        <img
          src={heroImage}
          alt={heroAlt}
          className="absolute inset-0 w-full h-full object-cover opacity-85"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-stone-950/90 via-stone-950/40 to-transparent" />

        {/* Floating details on image */}
        <div className="relative z-10 p-6 sm:p-10 w-full text-white">
          <div className="flex flex-wrap items-center gap-2 mb-3">
            {photo.isOfficialPhoto && (
              <span className="inline-flex items-center gap-1 bg-amber-400 text-stone-950 text-xs font-bold px-3 py-1 rounded-full shadow-xs">
                📸 Official Photography
              </span>
            )}
            {site.isUnesco && (
              <span className="inline-flex items-center gap-1 bg-amber-500 text-white text-xs font-bold px-3 py-1 rounded-full shadow-xs">
                <Award className="w-3.5 h-3.5" /> UNESCO World Heritage Site
              </span>
            )}
            <span className="inline-block bg-white/20 backdrop-blur-md text-white text-xs font-medium px-3 py-1 rounded-full uppercase tracking-wider">
              {site.category}
            </span>
            <span className="inline-flex items-center gap-1 bg-black/40 backdrop-blur-md text-stone-200 text-xs px-3 py-1 rounded-full">
              <Clock className="w-3.5 h-3.5" /> {site.openingTime} – {site.closingTime}
            </span>
            <span className="inline-flex items-center gap-1.5 bg-terracotta-600/90 backdrop-blur-md text-white text-xs font-semibold px-3 py-1 rounded-full shadow-xs">
              <span className="text-xs">🤠</span> AI Tourist Guide
            </span>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              <h1 className="text-3xl sm:text-5xl font-serif font-extrabold tracking-tight">
                {site.name}
              </h1>

              <p className="mt-2 text-sm sm:text-base text-stone-200 flex items-center gap-1.5 font-medium">
                <MapPin className="w-4 h-4 text-amber-400" />
                {site.city}, {site.state} · Built {site.builtYear} ({site.dynasty})
              </p>
            </div>

            <div className="shrink-0">
              <BookmarkButton
                slug={site.slug}
                siteName={site.name}
                variant="button"
                className="bg-black/50 text-white backdrop-blur-md border-white/30 hover:bg-black/70 shadow-lg text-sm px-4 py-2.5"
              />
            </div>
          </div>
        </div>
      </div>

      {/* 7 Tab Navigation & Panels */}
      <SiteDetailTabs site={site} forecastData={forecastData} />
    </div>
  );
}
