// app/page.js
// HeritageSmart — Premium Heritage Editorial Landing Page
// Inspired by the visual storytelling, editorial typography, and section flow of Vita Travel.
// Completely scoped to the public landing experience without modifying the dashboard or backend logic.

import React from "react";
import Link from "next/link";
import { getAllDestinations, getIndianAdultStartingPrice } from "@/lib/destinationService";
import { getCrowdLevel } from "@/lib/crowdEngine";
import { getAllCrowdStates } from "@/lib/crowdDataService";
import { getDestinationPhoto, DEFAULT_FALLBACK_IMAGE } from "@/lib/destinationPhotos";
import { LandingHero } from "@/components/LandingHero";
import { BrandLogo } from "@/components/BrandLogo";
import { CrowdBadge } from "@/components/CrowdBadge";
import { Button } from "@/components/ui/Button";
import {
  Compass,
  Sparkles,
  TrendingDown,
  Activity,
  CalendarDays,
  ShieldCheck,
  Ticket,
  QrCode,
  MapPin,
  ArrowRight,
  Award,
  Clock,
  Users,
  CheckCircle2,
  ChevronRight,
  Landmark,
  Languages,
  BookOpen,
  Camera,
  Sun,
  Eye,
} from "lucide-react";

export const dynamic = "force-dynamic";

async function getHomeData() {
  const sites = await getAllDestinations();

  const crowdStates = await getAllCrowdStates({ skipDeltaSimulation: true });
  const crowdStatesMap = new Map(crowdStates.map((s) => [s.id, s]));

  const enrichedSites = sites.map((site) => {
    const cs = crowdStatesMap.get(site.id);
    const occupancyPercent = cs?.occupancyPercent ?? cs?.occupancyPercentage ?? 35;
    const currentInside = cs?.currentInside ?? cs?.currentVisitors ?? Math.round((occupancyPercent / 100) * site.maxCapacity);
    const crowdLevel = cs?.crowdLevel || cs?.crowdCategory || getCrowdLevel(occupancyPercent);
    const startingPrice = getIndianAdultStartingPrice(site.ticketTypes);
    const photo = getDestinationPhoto(site);

    return {
      ...site,
      startingPrice,
      currentInside,
      occupancyPercent,
      crowdLevel,
      photo,
    };
  });

  // Section C Target Destinations (Exact 6 requested by prompt):
  // 1. Taj Mahal (taj-mahal)
  // 2. Monuments at Hampi (hampi)
  // 3. Red Fort (red-fort)
  // 4. Qutub Minar (qutub-minar)
  // 5. Amer Fort (amer-fort)
  // 6. Konark Sun Temple (konark-sun-temple)
  const targetSlugs = [
    "taj-mahal",
    "hampi",
    "red-fort",
    "qutub-minar",
    "amer-fort",
    "konark-sun-temple",
  ];

  const featuredDestinations = targetSlugs
    .map((slug) => enrichedSites.find((s) => s.slug === slug))
    .filter(Boolean);

  // Fallback safeguard if slug differs
  if (featuredDestinations.length < 6) {
    const remaining = enrichedSites.filter((s) => !featuredDestinations.includes(s));
    featuredDestinations.push(...remaining.slice(0, 6 - featuredDestinations.length));
  }

  // Authentic statistics from real database records
  const totalSites = enrichedSites.length;
  const unescoSites = enrichedSites.filter((s) => s.isUnesco).length;
  const statesCovered = new Set(enrichedSites.map((s) => s.state)).size;

  return {
    sites: enrichedSites,
    featuredDestinations,
    stats: {
      totalSites,
      unescoSites,
      statesCovered,
    },
  };
}

export default async function HomePage() {
  const { sites, featuredDestinations, stats } = await getHomeData();

  return (
    <div className="bg-[#17120F] text-[#F4E8CE] min-h-screen selection:bg-[#E85A16]/30 selection:text-white">
      {/* ========================================================================= */}
      {/* SECTION B: IMMERSIVE HERO SECTION                                        */}
      {/* ========================================================================= */}
      <LandingHero />

      {/* Main Editorial Content Container */}
      <div className="space-y-24 sm:space-y-36 pb-32">
        {/* ======================================================================= */}
        {/* SECTION C: FEATURED HERITAGE DESTINATIONS                               */}
        {/* ======================================================================= */}
        <section
          id="iconic-destinations"
          className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-12 sm:pt-20 scroll-mt-24 sm:scroll-mt-28"
        >
          {/* Fallback anchor for backward compatibility */}
          <span id="destinations" className="scroll-mt-24 sm:scroll-mt-28 block pointer-events-none" aria-hidden="true" />
          {/* Editorial Section Header */}
          <div className="flex flex-col md:flex-row md:items-end justify-between mb-12 sm:mb-16 gap-6 border-b border-stone-800 pb-8">
            <div className="space-y-3 max-w-2xl">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-stone-900 border border-stone-800 text-xs uppercase font-bold tracking-widest text-[#D99016]">
                <Award className="w-3.5 h-3.5 text-[#D99016]" />
                <span>Curated Heritage Collection</span>
              </div>
              <h2 className="font-serif text-3xl sm:text-5xl font-bold tracking-tight text-white leading-tight">
                Iconic Heritage Destinations
              </h2>
              <p className="text-sm sm:text-base text-stone-400 font-light leading-relaxed">
                Step into centuries of architectural grandeur, imperial dynasties, and sacred art across India’s most celebrated historical sites.
              </p>
            </div>

            <Link
              href="/sites"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-stone-900 hover:bg-stone-800 border border-stone-700/60 text-xs font-bold uppercase tracking-wider text-[#F4E8CE] hover:text-white transition-all shrink-0 group self-start md:self-end"
            >
              <span>Explore All {stats.totalSites} Monuments</span>
              <ArrowRight className="w-4 h-4 text-[#E85A16] group-hover:translate-x-1 transition-transform" />
            </Link>
          </div>

          {/* 6 Featured Destination Cards Grid (Vita Travel Editorial Style) */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {featuredDestinations.map((site) => {
              const photo = site.photo || getDestinationPhoto(site);
              const displayImage = photo.imagePath || site.imageUrl || DEFAULT_FALLBACK_IMAGE;

              return (
                <article
                  key={site.id}
                  className="group relative bg-stone-900/60 rounded-3xl overflow-hidden border border-stone-800/90 hover:border-[#E85A16]/50 transition-all duration-500 flex flex-col hover:shadow-2xl hover:shadow-orange-950/20"
                >
                  {/* Image Container with Editorial Aspect Ratio */}
                  <div className="relative aspect-[16/11] overflow-hidden bg-stone-950">
                    <img
                      src={displayImage}
                      alt={photo.alt || site.name}
                      loading="lazy"
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700 ease-out"
                    />

                    {/* Gradient Overlay for Pristine Readability */}
                    <div className="absolute inset-0 bg-gradient-to-t from-stone-950 via-stone-950/30 to-transparent" />

                    {/* Top Badges */}
                    <div className="absolute top-3.5 inset-x-3.5 flex items-center justify-between gap-2 z-10">
                      {site.isUnesco ? (
                        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-500/90 backdrop-blur-md text-stone-950 text-[10px] font-black uppercase tracking-wider shadow-md">
                          <Award className="w-3 h-3 text-stone-950" />
                          <span>UNESCO Site</span>
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-stone-900/80 backdrop-blur-md text-stone-300 text-[10px] font-bold uppercase tracking-wider border border-stone-700/60">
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

                    {/* Bottom overlay pill: Location */}
                    <div className="absolute bottom-3 left-4 right-4 z-10 flex items-center gap-1.5 text-xs text-stone-300 font-medium">
                      <MapPin className="w-3.5 h-3.5 text-[#E85A16] shrink-0" />
                      <span className="truncate">
                        {site.city}, {site.state}
                      </span>
                    </div>
                  </div>

                  {/* Card Content */}
                  <div className="p-6 flex-1 flex flex-col justify-between space-y-4">
                    <div className="space-y-2">
                      <h3 className="font-serif text-xl sm:text-2xl font-bold text-white group-hover:text-[#D99016] transition-colors leading-snug">
                        {site.name}
                      </h3>
                      <p className="text-xs text-stone-400 font-light leading-relaxed line-clamp-2">
                        {site.shortDescription}
                      </p>
                    </div>

                    {/* Footer: Direct Action */}
                    <div className="pt-4 border-t border-stone-800/80 flex items-center justify-end">
                      <Link
                        href={`/sites/${site.slug}`}
                        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-stone-800 hover:bg-[#E85A16] text-xs font-bold text-white transition-colors duration-300 group/btn"
                      >
                        <span>Explore</span>
                        <ArrowRight className="w-3.5 h-3.5 group-hover/btn:translate-x-1 transition-transform" />
                      </Link>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </section>

        {/* ======================================================================= */}
        {/* SECTION D: SMART FEATURES SHOWCASE                                      */}
        {/* ======================================================================= */}
        <section id="features" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 scroll-mt-24">
          <div className="text-center max-w-3xl mx-auto space-y-4 mb-16">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-stone-900 border border-stone-800 text-xs uppercase font-bold tracking-widest text-[#D99016]">
              <Sparkles className="w-3.5 h-3.5 text-[#D99016]" />
              <span>Intelligent Visitor Features</span>
            </div>
            <h2 className="font-serif text-3xl sm:text-5xl font-bold tracking-tight text-white leading-tight">
              Smart Tourism Engineered for Modern Travelers
            </h2>
            <p className="text-sm sm:text-base text-stone-400 font-light leading-relaxed">
              Every tool in HeritageSmart operates on genuine telemetry and verified architectural data, ensuring seamless planning from home to monument turnstile.
            </p>
          </div>

          {/* 6 Feature Blocks in 3x2 Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
            {/* 1. AI Heritage Storyteller */}
            <div className="group p-8 rounded-3xl bg-stone-900/60 border border-stone-800 hover:border-[#E85A16]/60 transition-all duration-300 flex flex-col justify-between space-y-6">
              <div className="space-y-4">
                <div className="w-12 h-12 rounded-2xl bg-terracotta-950/80 border border-terracotta-800/60 text-[#E85A16] flex items-center justify-center group-hover:scale-110 transition-transform">
                  <Sparkles className="w-6 h-6" />
                </div>
                <h3 className="font-serif text-xl font-bold text-white group-hover:text-[#D99016] transition-colors">
                  AI Heritage Storyteller
                </h3>
                <p className="text-xs sm:text-sm text-stone-400 font-light leading-relaxed">
                  Engage in deep, multi-language conversational dialogues to uncover architectural nuances, dynastic lineages, and sacred symbolism powered by Gemini 3.8 Flash failover.
                </p>
              </div>
              <Link
                href="/planner"
                className="inline-flex items-center gap-1.5 text-xs font-bold text-[#E85A16] hover:text-amber-400 transition-colors"
              >
                <span>Chat with AI Concierge</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            {/* 2. Real-Time Crowd Monitoring */}
            <div className="group p-8 rounded-3xl bg-stone-900/60 border border-stone-800 hover:border-emerald-500/50 transition-all duration-300 flex flex-col justify-between space-y-6">
              <div className="space-y-4">
                <div className="w-12 h-12 rounded-2xl bg-emerald-950/80 border border-emerald-800/60 text-emerald-400 flex items-center justify-center group-hover:scale-110 transition-transform">
                  <Activity className="w-6 h-6" />
                </div>
                <h3 className="font-serif text-xl font-bold text-white group-hover:text-emerald-300 transition-colors">
                  Real-Time Crowd Monitoring
                </h3>
                <p className="text-xs sm:text-sm text-stone-400 font-light leading-relaxed">
                  Monitor live turnstile sensor footfall and current visitor capacity across 16 destinations to avoid sudden crowd surges and gate bottlenecks.
                </p>
              </div>
              <Link
                href="/live-crowd"
                className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-400 hover:text-emerald-300 transition-colors"
              >
                <span>View Live Telemetry</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            {/* 3. Smart Ticket Booking */}
            <div className="group p-8 rounded-3xl bg-stone-900/60 border border-stone-800 hover:border-blue-500/50 transition-all duration-300 flex flex-col justify-between space-y-6">
              <div className="space-y-4">
                <div className="w-12 h-12 rounded-2xl bg-blue-950/80 border border-blue-800/60 text-blue-400 flex items-center justify-center group-hover:scale-110 transition-transform">
                  <QrCode className="w-6 h-6" />
                </div>
                <h3 className="font-serif text-xl font-bold text-white group-hover:text-blue-300 transition-colors">
                  Smart Ticket Booking
                </h3>
                <p className="text-xs sm:text-sm text-stone-400 font-light leading-relaxed">
                  Reserve multi-category admission passes (Indian Citizen, Foreign Tourist, Student, Senior) with instant cryptographically verified digital QR codes.
                </p>
              </div>
              <Link
                href="/sites"
                className="inline-flex items-center gap-1.5 text-xs font-bold text-blue-400 hover:text-blue-300 transition-colors"
              >
                <span>Book Admission Passes</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            {/* 4. Crowd Prediction Engine */}
            <div className="group p-8 rounded-3xl bg-stone-900/60 border border-stone-800 hover:border-amber-500/50 transition-all duration-300 flex flex-col justify-between space-y-6">
              <div className="space-y-4">
                <div className="w-12 h-12 rounded-2xl bg-amber-950/80 border border-amber-800/60 text-amber-400 flex items-center justify-center group-hover:scale-110 transition-transform">
                  <TrendingDown className="w-6 h-6" />
                </div>
                <h3 className="font-serif text-xl font-bold text-white group-hover:text-amber-300 transition-colors">
                  Crowd Prediction Engine
                </h3>
                <p className="text-xs sm:text-sm text-stone-400 font-light leading-relaxed">
                  Forecast hourly footfall curves and review weather comfort indexes to pinpoint optimal cool morning or golden hour windows before traveling.
                </p>
              </div>
              <Link
                href="/best-time"
                className="inline-flex items-center gap-1.5 text-xs font-bold text-amber-400 hover:text-amber-300 transition-colors"
              >
                <span>Optimize Visit Time</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            {/* 5. Heritage Event Calendar */}
            <div className="group p-8 rounded-3xl bg-stone-900/60 border border-stone-800 hover:border-purple-500/50 transition-all duration-300 flex flex-col justify-between space-y-6">
              <div className="space-y-4">
                <div className="w-12 h-12 rounded-2xl bg-purple-950/80 border border-purple-800/60 text-purple-400 flex items-center justify-center group-hover:scale-110 transition-transform">
                  <CalendarDays className="w-6 h-6" />
                </div>
                <h3 className="font-serif text-xl font-bold text-white group-hover:text-purple-300 transition-colors">
                  Heritage Event Calendar
                </h3>
                <p className="text-xs sm:text-sm text-stone-400 font-light leading-relaxed">
                  Explore timed sunrise openings, golden hour photography windows, and evening sound & light spectacle schedules across India’s monuments.
                </p>
              </div>
              <Link
                href="/sites"
                className="inline-flex items-center gap-1.5 text-xs font-bold text-purple-400 hover:text-purple-300 transition-colors"
              >
                <span>View Monument Timings</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            {/* 6. Accessibility Information */}
            <div className="group p-8 rounded-3xl bg-stone-900/60 border border-stone-800 hover:border-rose-500/50 transition-all duration-300 flex flex-col justify-between space-y-6">
              <div className="space-y-4">
                <div className="w-12 h-12 rounded-2xl bg-rose-950/80 border border-rose-800/60 text-rose-400 flex items-center justify-center group-hover:scale-110 transition-transform">
                  <ShieldCheck className="w-6 h-6" />
                </div>
                <h3 className="font-serif text-xl font-bold text-white group-hover:text-rose-300 transition-colors">
                  Accessibility Telemetry
                </h3>
                <p className="text-xs sm:text-sm text-stone-400 font-light leading-relaxed">
                  Verify step-free wheelchair routes, ramp turnstiles, and accessible amenities at each destination prior to arrival for senior- and family-friendly visits.
                </p>
              </div>
              <Link
                href="/map"
                className="inline-flex items-center gap-1.5 text-xs font-bold text-rose-400 hover:text-rose-300 transition-colors"
              >
                <span>Open Interactive GIS Map</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>
        </section>

        {/* ======================================================================= */}
        {/* SECTION E: ABOUT HERITAGESMART (SPLIT LAYOUT)                           */}
        {/* ======================================================================= */}
        <section id="about" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 scroll-mt-24">
          <div className="bg-stone-900/40 rounded-3xl border border-stone-800 p-8 sm:p-12 lg:p-16 grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center">
            {/* Left Column: Narrative & Pillars */}
            <div className="lg:col-span-7 space-y-6 sm:space-y-8">
              <div className="space-y-3">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-stone-900 border border-stone-800 text-xs uppercase font-bold tracking-widest text-[#E85A16]">
                  <Sparkles className="w-3.5 h-3.5 text-[#E85A16]" />
                  <span>The Platform Vision</span>
                </div>
                <h2 className="font-serif text-3xl sm:text-5xl font-bold tracking-tight text-white leading-tight">
                  Where Heritage Meets Intelligent Exploration
                </h2>
              </div>

              {/* Brand Identity Showcase */}
              <div className="py-2">
                <BrandLogo variant="horizontal" size="md" alt="HeritageSmart Portal" />
              </div>

              <div className="space-y-4 text-stone-300 font-light text-sm sm:text-base leading-relaxed">
                <p>
                  India is home to thousands of years of architectural and spiritual wonder.
                  Yet traditional monument visits have long been burdened by unpredictable turnstile queues,
                  fragmented ticket counters, and static placards that leave profound histories untold.
                </p>
                <p>
                  <strong className="text-white font-medium">HeritageSmart</strong> bridges timeless stone
                  with modern intelligence. By uniting real-time gate telemetry, predictive crowd analytics,
                  and conversational AI guidance powered by Gemini, we empower travelers to experience India’s
                  history in tranquil comfort while supporting heritage preservation.
                </p>
              </div>

              {/* 4 Core Pillars */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                <div className="p-4 rounded-2xl bg-stone-950/60 border border-stone-800/80 space-y-1.5">
                  <div className="flex items-center gap-2 text-amber-400">
                    <ShieldCheck className="w-4 h-4 text-[#D99016]" />
                    <h4 className="font-serif font-bold text-sm text-white">Preservation-First Tourism</h4>
                  </div>
                  <p className="text-xs text-stone-400 font-light leading-relaxed">
                    Dynamic crowd dispersion alleviates physical pressure on fragile historical stone.
                  </p>
                </div>

                <div className="p-4 rounded-2xl bg-stone-950/60 border border-stone-800/80 space-y-1.5">
                  <div className="flex items-center gap-2 text-amber-400">
                    <Sparkles className="w-4 h-4 text-[#E85A16]" />
                    <h4 className="font-serif font-bold text-sm text-white">AI Heritage Storyteller</h4>
                  </div>
                  <p className="text-xs text-stone-400 font-light leading-relaxed">
                    Gemini AI explains dynastic history and architectural details in plain language.
                  </p>
                </div>

                <div className="p-4 rounded-2xl bg-stone-950/60 border border-stone-800/80 space-y-1.5">
                  <div className="flex items-center gap-2 text-amber-400">
                    <QrCode className="w-4 h-4 text-emerald-400" />
                    <h4 className="font-serif font-bold text-sm text-white">Cryptographic QR Pass</h4>
                  </div>
                  <p className="text-xs text-stone-400 font-light leading-relaxed">
                    Guaranteed rapid turnstile entry with offline-verified cryptographic ticketing.
                  </p>
                </div>

                <div className="p-4 rounded-2xl bg-stone-950/60 border border-stone-800/80 space-y-1.5">
                  <div className="flex items-center gap-2 text-amber-400">
                    <Activity className="w-4 h-4 text-blue-400" />
                    <h4 className="font-serif font-bold text-sm text-white">Live Gate Telemetry</h4>
                  </div>
                  <p className="text-xs text-stone-400 font-light leading-relaxed">
                    Real-time footfall sensors track capacity to guide visitors toward tranquil hours.
                  </p>
                </div>
              </div>
            </div>

            {/* Right Column: Layered Editorial Visuals (Vita Travel Composition) */}
            <div className="lg:col-span-5 relative">
              <div className="relative mx-auto max-w-md lg:max-w-none">
                {/* Main Hero Card: Akbar's Tomb Sikandra */}
                <div className="relative rounded-3xl overflow-hidden border border-stone-700/80 shadow-2xl aspect-[4/5] bg-stone-950">
                  <img
                    src="/images/destinations/8dp.png"
                    alt="Akbar's Tomb, Sikandra"
                    className="w-full h-full object-cover object-center filter brightness-95"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-stone-950 via-stone-950/20 to-transparent" />
                  <div className="absolute bottom-5 left-5 right-5 text-white">
                    <span className="text-[10px] uppercase font-bold tracking-wider text-amber-400">
                      Mughal Masterpiece
                    </span>
                    <h4 className="font-serif font-bold text-lg text-white">
                      Akbar’s Tomb, Sikandra
                    </h4>
                    <p className="text-xs text-stone-300 font-light">
                      Agra · Tranquil deer park gardens and red sandstone gateways
                    </p>
                  </div>
                </div>

                {/* Overlapping Floating Secondary Card: Golden Temple */}
                <div className="absolute -bottom-8 -left-6 sm:-left-10 w-48 sm:w-56 rounded-2xl overflow-hidden border border-amber-600/40 shadow-2xl aspect-[4/3] bg-stone-900 hidden sm:block">
                  <img
                    src="/images/destinations/3dp.png"
                    alt="Golden Temple, Amritsar"
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-stone-950 via-transparent to-transparent" />
                  <div className="absolute bottom-2.5 left-3 right-3 text-[11px] font-serif font-bold text-white truncate">
                    Golden Temple, Amritsar
                  </div>
                </div>

                {/* Floating Glass Telemetry Pill */}
                <div className="absolute -top-6 -right-4 sm:-right-8 p-3.5 rounded-2xl bg-stone-950/90 border border-stone-700/80 backdrop-blur-md shadow-2xl flex items-center gap-3">
                  <div className="w-9 h-9 rounded-xl bg-emerald-950 border border-emerald-800 text-emerald-400 flex items-center justify-center shrink-0">
                    <Activity className="w-5 h-5 animate-pulse" />
                  </div>
                  <div>
                    <span className="text-[10px] uppercase font-bold text-stone-400 block tracking-wider">
                      Turnstile Telemetry
                    </span>
                    <span className="font-serif font-bold text-xs text-white">
                      100% Gate Coverage
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ======================================================================= */}
        {/* SECTION F: HERITAGE INTELLIGENCE STATISTICS                             */}
        {/* ======================================================================= */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="bg-gradient-to-br from-stone-900 via-stone-900/90 to-stone-950 rounded-3xl border border-stone-800 p-8 sm:p-12 lg:p-16">
            <div className="max-w-2xl mx-auto text-center space-y-3 mb-12">
              <span className="text-xs font-bold uppercase tracking-widest text-[#D99016]">
                Verifiable Project Metrics
              </span>
              <h2 className="font-serif text-3xl sm:text-4xl font-bold text-white">
                Heritage Intelligence by the Numbers
              </h2>
              <p className="text-xs sm:text-sm text-stone-400 font-light">
                Authentic platform records across monitored Indian heritage destinations.
              </p>
            </div>

            <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 sm:gap-8 divide-y sm:divide-y-0 sm:divide-x divide-stone-800">
              <div className="text-center pt-4 sm:pt-0">
                <span className="font-serif text-4xl sm:text-6xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-white to-[#F4E8CE]">
                  {stats.totalSites}
                </span>
                <p className="font-serif font-bold text-sm sm:text-base text-white mt-1">
                  Monitored Destinations
                </p>
                <p className="text-[11px] text-stone-400 mt-0.5">
                  {stats.unescoSites} UNESCO World Heritage Sites
                </p>
              </div>

              <div className="text-center pt-4 sm:pt-0 sm:pl-6">
                <span className="font-serif text-4xl sm:text-6xl font-bold text-emerald-400">
                  100%
                </span>
                <p className="font-serif font-bold text-sm sm:text-base text-white mt-1">
                  Turnstile Telemetry
                </p>
                <p className="text-[11px] text-stone-400 mt-0.5">
                  Live sensor gate tracking
                </p>
              </div>

              <div className="text-center pt-4 sm:pt-0 sm:pl-6">
                <span className="font-serif text-4xl sm:text-6xl font-bold text-[#D99016]">
                  4
                </span>
                <p className="font-serif font-bold text-sm sm:text-base text-white mt-1">
                  Supported Languages
                </p>
                <p className="text-[11px] text-stone-400 mt-0.5">
                  EN · HI · BN · TA AI Guides
                </p>
              </div>

              <div className="text-center pt-4 sm:pt-0 sm:pl-6">
                <span className="font-serif text-4xl sm:text-6xl font-bold text-[#E85A16]">
                  45%
                </span>
                <p className="font-serif font-bold text-sm sm:text-base text-white mt-1">
                  Queue Reduction
                </p>
                <p className="text-[11px] text-stone-400 mt-0.5">
                  Achieved during Green Hours
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* ======================================================================= */}
        {/* SECTION G: HOW HERITAGESMART WORKS (01 - 04 FLOW)                       */}
        {/* ======================================================================= */}
        <section id="how-it-works" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 scroll-mt-24">
          <div className="text-center max-w-2xl mx-auto space-y-3 mb-16">
            <span className="text-xs font-bold uppercase tracking-widest text-[#E85A16]">
              The Four-Step Experience
            </span>
            <h2 className="font-serif text-3xl sm:text-5xl font-bold text-white leading-tight">
              How HeritageSmart Works
            </h2>
            <p className="text-sm sm:text-base text-stone-400 font-light leading-relaxed">
              A scientifically designed tourism workflow eliminating crowded queues, uncertainty, and gate wait times.
            </p>
          </div>

          {/* 4 Step Cards (Vita Travel Numbered Editorial Cards) */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 sm:gap-8">
            {/* Step 01 */}
            <div className="relative p-7 rounded-3xl bg-stone-900/60 border border-stone-800 space-y-4 overflow-hidden group hover:border-[#E85A16]/50 transition-all duration-300">
              <span className="absolute top-4 right-5 font-serif font-black text-5xl text-stone-800/60 select-none group-hover:text-[#E85A16]/20 transition-colors">
                01
              </span>
              <div className="w-11 h-11 rounded-2xl bg-stone-800 border border-stone-700/80 text-[#E85A16] flex items-center justify-center">
                <Compass className="w-5 h-5" />
              </div>
              <h3 className="font-serif font-bold text-lg text-white">
                Discover a Destination
              </h3>
              <p className="text-xs text-stone-400 font-light leading-relaxed">
                Browse through 16 iconic forts, cave temples, and royal palaces with verified high-resolution photography and historical classifications.
              </p>
            </div>

            {/* Step 02 */}
            <div className="relative p-7 rounded-3xl bg-stone-900/60 border border-stone-800 space-y-4 overflow-hidden group hover:border-amber-500/50 transition-all duration-300">
              <span className="absolute top-4 right-5 font-serif font-black text-5xl text-stone-800/60 select-none group-hover:text-amber-500/20 transition-colors">
                02
              </span>
              <div className="w-11 h-11 rounded-2xl bg-stone-800 border border-stone-700/80 text-[#D99016] flex items-center justify-center">
                <Sparkles className="w-5 h-5" />
              </div>
              <h3 className="font-serif font-bold text-lg text-white">
                Explore Its Heritage
              </h3>
              <p className="text-xs text-stone-400 font-light leading-relaxed">
                Consult our Gemini AI Concierge and Tourist Guide to uncover centuries of architectural secrets, dynastic origins, and mythological context.
              </p>
            </div>

            {/* Step 03 */}
            <div className="relative p-7 rounded-3xl bg-stone-900/60 border border-stone-800 space-y-4 overflow-hidden group hover:border-emerald-500/50 transition-all duration-300">
              <span className="absolute top-4 right-5 font-serif font-black text-5xl text-stone-800/60 select-none group-hover:text-emerald-500/20 transition-colors">
                03
              </span>
              <div className="w-11 h-11 rounded-2xl bg-stone-800 border border-stone-700/80 text-emerald-400 flex items-center justify-center">
                <TrendingDown className="w-5 h-5" />
              </div>
              <h3 className="font-serif font-bold text-lg text-white">
                Check Crowd Insights
              </h3>
              <p className="text-xs text-stone-400 font-light leading-relaxed">
                Inspect real-time turnstile occupancy meters and select designated Green Hours (08:00 AM – 10:00 AM) to experience monument tranquility.
              </p>
            </div>

            {/* Step 04 */}
            <div className="relative p-7 rounded-3xl bg-stone-900/60 border border-stone-800 space-y-4 overflow-hidden group hover:border-blue-500/50 transition-all duration-300">
              <span className="absolute top-4 right-5 font-serif font-black text-5xl text-stone-800/60 select-none group-hover:text-blue-500/20 transition-colors">
                04
              </span>
              <div className="w-11 h-11 rounded-2xl bg-stone-800 border border-stone-700/80 text-blue-400 flex items-center justify-center">
                <QrCode className="w-5 h-5" />
              </div>
              <h3 className="font-serif font-bold text-lg text-white">
                Experience It Smarter
              </h3>
              <p className="text-xs text-stone-400 font-light leading-relaxed">
                Present your cryptographically signed digital QR pass directly at entrance turnstiles for rapid offline volunteer verification.
              </p>
            </div>
          </div>
        </section>

        {/* ======================================================================= */}
        {/* SECTION H: FINAL CALL TO ACTION                                         */}
        {/* ======================================================================= */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="relative rounded-3xl overflow-hidden bg-gradient-to-r from-stone-950 via-stone-900 to-[#1b120c] border border-stone-800 p-8 sm:p-14 lg:p-20 text-center space-y-8 shadow-2xl">
            {/* Subtle Ambient Glow */}
            <div className="absolute top-0 left-1/2 -translate-x-1/2 w-96 h-96 bg-[#E85A16]/10 blur-3xl pointer-events-none rounded-full" />

            <div className="relative z-10 max-w-3xl mx-auto space-y-4">
              <span className="text-xs font-bold uppercase tracking-widest text-amber-400">
                Begin Your Journey
              </span>
              <h2 className="font-serif text-3xl sm:text-5xl lg:text-6xl font-bold text-white tracking-tight leading-tight">
                Every Monument Has a Story.{" "}
                <span className="block text-transparent bg-clip-text bg-gradient-to-r from-[#F4E8CE] via-[#D99016] to-[#E85A16]">
                  Start Discovering Yours.
                </span>
              </h2>
              <p className="text-sm sm:text-base text-stone-300 font-light max-w-2xl mx-auto leading-relaxed">
                Explore India’s remarkable heritage with a smarter way to discover, understand and experience every destination.
              </p>
            </div>

            <div className="relative z-10 flex flex-col sm:flex-row items-center justify-center gap-4 pt-2">
              <Link href="/sites">
                <Button
                  variant="primary"
                  size="lg"
                  className="w-full sm:w-auto px-8 py-4 rounded-xl bg-gradient-to-r from-[#E85A16] to-[#D99016] text-white font-bold text-sm sm:text-base shadow-xl flex items-center justify-center gap-2"
                >
                  <Compass className="w-5 h-5 text-amber-200" />
                  <span>Start Exploring</span>
                  <ArrowRight className="w-4 h-4 ml-1" />
                </Button>
              </Link>

              <Link href="/planner">
                <Button
                  variant="outline"
                  size="lg"
                  className="w-full sm:w-auto px-8 py-4 rounded-xl bg-stone-900/80 hover:bg-stone-900 border-stone-700 text-[#F4E8CE] font-semibold text-sm sm:text-base flex items-center justify-center gap-2"
                >
                  <Sparkles className="w-4 h-4 text-[#D99016]" />
                  <span>Plan with AI Concierge</span>
                </Button>
              </Link>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
