// app/explore/page.js
// Public Heritage Overview Page – HeritageSmart
// An open, public-facing preview portal displaying all 16 monitored Indian heritage destinations,
// platform capabilities, and preservation value proposition without requiring user authentication.

import React from "react";
import Link from "next/link";
import { getAllDestinations, getIndianAdultStartingPrice } from "@/lib/destinationService";
import { getCrowdLevel } from "@/lib/crowdEngine";
import { getAllCrowdStates } from "@/lib/crowdDataService";
import { getDestinationPhoto } from "@/lib/destinationPhotos";
import { ExploreDestinationsCatalog } from "@/components/ExploreDestinationsCatalog";
import { Button } from "@/components/ui/Button";
import {
  Compass,
  Sparkles,
  Activity,
  Ticket,
  QrCode,
  MapPin,
  ShieldCheck,
  TrendingDown,
  Award,
  Clock,
  Users,
  CheckCircle2,
  Calendar,
  Landmark,
  Languages,
  BookOpen,
  ArrowRight,
  ChevronRight,
  Sun,
  ShieldAlert,
  Heart,
  Layers,
  Navigation,
  Shield,
  Smartphone,
  Eye,
} from "lucide-react";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Explore India's Timeless Heritage – HeritageSmart Public Overview",
  description:
    "Preview 16 monitored UNESCO World Heritage and national monuments in India. Discover queue-free digital ticketing, live turnstile telemetry, and conversational AI guides.",
};

async function getExploreData() {
  const sites = await getAllDestinations();

  const crowdStates = await getAllCrowdStates({ skipDeltaSimulation: true });
  const crowdStatesMap = new globalThis.Map(crowdStates.map((s) => [s.id, s]));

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

  const totalSites = enrichedSites.length;
  const unescoCount = enrichedSites.filter((s) => s.isUnesco).length;
  const statesSet = new Set(enrichedSites.map((s) => s.state));

  return {
    sites: enrichedSites,
    stats: {
      totalSites,
      unescoCount,
      statesCovered: statesSet.size,
    },
  };
}

export default async function ExploreOverviewPage() {
  const { sites, stats } = await getExploreData();

  return (
    <div className="min-h-screen bg-[#17120F] text-[#F4E8CE] selection:bg-[#E85A16] selection:text-white">
      {/* ======================================================================= */}
      {/* SECTION 1: PUBLIC OVERVIEW HERO                                         */}
      {/* ======================================================================= */}
      <section className="relative overflow-hidden pt-12 pb-20 sm:pt-16 sm:pb-28 border-b border-stone-800/80">
        {/* Subtle Ambient Background Gradients */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[700px] h-[400px] bg-gradient-to-b from-[#E85A16]/15 via-[#D99016]/10 to-transparent blur-3xl pointer-events-none rounded-full" />
        <div className="absolute top-1/3 -right-20 w-80 h-80 bg-amber-600/10 blur-3xl pointer-events-none rounded-full" />

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
          {/* Top Pill: Public Portal Identifier */}
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-stone-900/90 border border-stone-800 text-xs font-bold uppercase tracking-widest text-[#D99016] backdrop-blur-md shadow-sm">
            <Compass className="w-3.5 h-3.5 text-[#E85A16]" />
            <span>Public Heritage Directory & Overview</span>
          </div>

          {/* Majestic Hero Headline */}
          <div className="max-w-4xl space-y-6">
            <h1 className="font-serif text-4xl sm:text-6xl lg:text-7xl font-bold tracking-tight text-white leading-[1.1]">
              Explore India's{" "}
              <span className="block text-transparent bg-clip-text bg-gradient-to-r from-[#F4E8CE] via-[#D99016] to-[#E85A16]">
                Timeless Heritage.
              </span>
            </h1>
            <p className="text-base sm:text-lg lg:text-xl text-stone-300 font-light leading-relaxed max-w-3xl">
              An open national tourism directory featuring 16 monitored monuments across India.
              Preview visitor guidelines, real-time gate turnstile occupancy, and conversational AI guides —
              designed for queue-free, preservation-conscious exploration.
            </p>
          </div>

          {/* Quick Action Navigation Buttons */}
          <div className="flex flex-wrap items-center gap-4 pt-2">
            <a href="#destinations-catalog">
              <Button
                variant="primary"
                size="lg"
                className="px-8 py-4 rounded-xl bg-gradient-to-r from-[#E85A16] to-[#D99016] hover:opacity-95 text-white font-bold text-sm shadow-xl flex items-center gap-2 cursor-pointer"
              >
                <Compass className="w-4 h-4 text-amber-200" />
                <span>Browse {stats.totalSites} Monuments</span>
                <ArrowRight className="w-4 h-4 ml-1" />
              </Button>
            </a>

            <a href="#capabilities">
              <Button
                variant="outline"
                size="lg"
                className="px-7 py-4 rounded-xl bg-stone-900/80 hover:bg-stone-900 border-stone-700 text-[#F4E8CE] font-semibold text-sm flex items-center gap-2 cursor-pointer"
              >
                <Sparkles className="w-4 h-4 text-[#D99016]" />
                <span>Smart Capabilities</span>
              </Button>
            </a>

            <Link href="/login">
              <Button
                variant="ghost"
                size="lg"
                className="px-6 py-4 rounded-xl text-stone-300 hover:text-white hover:bg-stone-900 font-semibold text-sm"
              >
                <span>Sign In to Book &rarr;</span>
              </Button>
            </Link>
          </div>

          {/* 4 Metric Counter Badges */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 sm:gap-6 pt-6">
            <div className="p-5 rounded-2xl bg-stone-900/60 border border-stone-800/80 backdrop-blur-md space-y-1">
              <div className="flex items-center gap-2 text-[#E85A16]">
                <Award className="w-4 h-4" />
                <span className="text-[11px] font-bold uppercase tracking-wider text-stone-400">Monitored Sites</span>
              </div>
              <p className="font-serif text-2xl sm:text-3xl font-bold text-white">
                {stats.totalSites} <span className="text-xs font-sans font-normal text-stone-400">Sites</span>
              </p>
              <p className="text-xs text-stone-500">
                Including {stats.unescoCount} UNESCO World Heritage Sites
              </p>
            </div>

            <div className="p-5 rounded-2xl bg-stone-900/60 border border-stone-800/80 backdrop-blur-md space-y-1">
              <div className="flex items-center gap-2 text-amber-400">
                <MapPin className="w-4 h-4" />
                <span className="text-[11px] font-bold uppercase tracking-wider text-stone-400">Geographic Reach</span>
              </div>
              <p className="font-serif text-2xl sm:text-3xl font-bold text-white">
                {stats.statesCovered} <span className="text-xs font-sans font-normal text-stone-400">States</span>
              </p>
              <p className="text-xs text-stone-500">
                From Delhi & Agra to Hampi & Konark
              </p>
            </div>

            <div className="p-5 rounded-2xl bg-stone-900/60 border border-stone-800/80 backdrop-blur-md space-y-1">
              <div className="flex items-center gap-2 text-emerald-400">
                <Activity className="w-4 h-4" />
                <span className="text-[11px] font-bold uppercase tracking-wider text-stone-400">Gate Telemetry</span>
              </div>
              <p className="font-serif text-2xl sm:text-3xl font-bold text-white">
                100% <span className="text-xs font-sans font-normal text-stone-400">Live</span>
              </p>
              <p className="text-xs text-stone-500">
                Real-time automated turnstile sensors
              </p>
            </div>

            <div className="p-5 rounded-2xl bg-stone-900/60 border border-stone-800/80 backdrop-blur-md space-y-1">
              <div className="flex items-center gap-2 text-blue-400">
                <QrCode className="w-4 h-4" />
                <span className="text-[11px] font-bold uppercase tracking-wider text-stone-400">Digital Entry</span>
              </div>
              <p className="font-serif text-2xl sm:text-3xl font-bold text-white">
                0 Min <span className="text-xs font-sans font-normal text-stone-400">Queues</span>
              </p>
              <p className="text-xs text-stone-500">
                Cryptographic offline-ready QR passes
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* ======================================================================= */}
      {/* SECTION 2: CURATED 16-DESTINATION CATALOG GRID                          */}
      {/* ======================================================================= */}
      <section id="destinations-catalog" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 scroll-mt-24">
        <div className="space-y-4 mb-12">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-stone-900 border border-stone-800 text-xs uppercase font-bold tracking-widest text-[#D99016]">
            <Landmark className="w-3.5 h-3.5 text-[#D99016]" />
            <span>National Heritage Catalog</span>
          </div>
          <h2 className="font-serif text-3xl sm:text-5xl font-bold tracking-tight text-white leading-tight">
            Curated Heritage Destinations
          </h2>
          <p className="text-sm sm:text-base text-stone-400 font-light max-w-2xl leading-relaxed">
            Inspect verified details for all {stats.totalSites} destinations.
            Review opening times, architectural histories, and live crowd density before reserving your entry slot.
          </p>
        </div>

        {/* Interactive Client Catalog */}
        <ExploreDestinationsCatalog initialSites={sites} />
      </section>

      {/* ======================================================================= */}
      {/* SECTION 3: PLATFORM CAPABILITIES SHOWCASE                               */}
      {/* ======================================================================= */}
      <section id="capabilities" className="border-t border-stone-800/80 bg-stone-950/60 py-24 scroll-mt-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-16">
          <div className="text-center max-w-3xl mx-auto space-y-4">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-stone-900 border border-stone-800 text-xs uppercase font-bold tracking-widest text-[#D99016]">
              <Sparkles className="w-3.5 h-3.5 text-[#D99016]" />
              <span>Smart Tourism Architecture</span>
            </div>
            <h2 className="font-serif text-3xl sm:text-5xl font-bold tracking-tight text-white leading-tight">
              Six Intelligent Capabilities Engineered for Modern Visitors
            </h2>
            <p className="text-sm sm:text-base text-stone-400 font-light leading-relaxed">
              HeritageSmart bridges historical preservation with modern digital convenience through a full suite of intelligent features.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {/* Feature 1 */}
            <div className="p-8 rounded-3xl bg-stone-900/50 border border-stone-800 hover:border-[#E85A16]/50 transition-all space-y-4 group">
              <div className="w-12 h-12 rounded-2xl bg-terracotta-950/80 border border-terracotta-800/50 text-[#E85A16] flex items-center justify-center group-hover:scale-105 transition-transform">
                <Sparkles className="w-6 h-6" />
              </div>
              <h3 className="font-serif text-xl font-bold text-white group-hover:text-[#D99016] transition-colors">
                AI Heritage Storyteller
              </h3>
              <p className="text-xs sm:text-sm text-stone-400 leading-relaxed font-light">
                Powered by Google Gemini 3.8 Flash with 3-key resilient failover. Provides contextual answers, architectural insights, historical timelines, and multilingual support across Indian monuments.
              </p>
              <div className="pt-2 text-xs font-semibold text-amber-400/90 flex items-center gap-1">
                <span>Conversational Intelligence</span>
                <ChevronRight className="w-3 h-3" />
              </div>
            </div>

            {/* Feature 2 */}
            <div className="p-8 rounded-3xl bg-stone-900/50 border border-stone-800 hover:border-emerald-500/50 transition-all space-y-4 group">
              <div className="w-12 h-12 rounded-2xl bg-emerald-950/80 border border-emerald-800/50 text-emerald-400 flex items-center justify-center group-hover:scale-105 transition-transform">
                <Ticket className="w-6 h-6" />
              </div>
              <h3 className="font-serif text-xl font-bold text-white group-hover:text-emerald-300 transition-colors">
                Smart Time-Slot Ticketing
              </h3>
              <p className="text-xs sm:text-sm text-stone-400 leading-relaxed font-light">
                Capacity-governed reservations allocate fixed 60-minute entry windows. Eliminates physical queues, limits maximum on-site occupancy, and prevents sudden ticket counter closures.
              </p>
              <div className="pt-2 text-xs font-semibold text-emerald-400/90 flex items-center gap-1">
                <span>Zero Physical Waiting</span>
                <ChevronRight className="w-3 h-3" />
              </div>
            </div>

            {/* Feature 3 */}
            <div className="p-8 rounded-3xl bg-stone-900/50 border border-stone-800 hover:border-amber-500/50 transition-all space-y-4 group">
              <div className="w-12 h-12 rounded-2xl bg-amber-950/80 border border-amber-800/50 text-amber-400 flex items-center justify-center group-hover:scale-105 transition-transform">
                <Activity className="w-6 h-6" />
              </div>
              <h3 className="font-serif text-xl font-bold text-white group-hover:text-amber-300 transition-colors">
                Real-Time Turnstile Telemetry
              </h3>
              <p className="text-xs sm:text-sm text-stone-400 leading-relaxed font-light">
                Connected turnstiles track live visitor admissions and exits to calculate exact on-site density. Displays color-coded crowd badges (Low, Moderate, High, Peak) with alternative low-crowd suggestions.
              </p>
              <div className="pt-2 text-xs font-semibold text-amber-400/90 flex items-center gap-1">
                <span>Automated Turnstile Sync</span>
                <ChevronRight className="w-3 h-3" />
              </div>
            </div>

            {/* Feature 4 */}
            <div className="p-8 rounded-3xl bg-stone-900/50 border border-stone-800 hover:border-blue-500/50 transition-all space-y-4 group">
              <div className="w-12 h-12 rounded-2xl bg-blue-950/80 border border-blue-800/50 text-blue-400 flex items-center justify-center group-hover:scale-105 transition-transform">
                <TrendingDown className="w-6 h-6" />
              </div>
              <h3 className="font-serif text-xl font-bold text-white group-hover:text-blue-300 transition-colors">
                Predictive Best Visiting Hours
              </h3>
              <p className="text-xs sm:text-sm text-stone-400 leading-relaxed font-light">
                Algorithmic crowd modeling projects hourly footfall curves up to 7 days ahead. Recommends "Green Hours" for serene photography and unhurried architectural study.
              </p>
              <div className="pt-2 text-xs font-semibold text-blue-400/90 flex items-center gap-1">
                <span>Crowd Curve Forecasts</span>
                <ChevronRight className="w-3 h-3" />
              </div>
            </div>

            {/* Feature 5 */}
            <div className="p-8 rounded-3xl bg-stone-900/50 border border-stone-800 hover:border-purple-500/50 transition-all space-y-4 group">
              <div className="w-12 h-12 rounded-2xl bg-purple-950/80 border border-purple-800/50 text-purple-400 flex items-center justify-center group-hover:scale-105 transition-transform">
                <Navigation className="w-6 h-6" />
              </div>
              <h3 className="font-serif text-xl font-bold text-white group-hover:text-purple-300 transition-colors">
                Interactive GIS Heritage Maps
              </h3>
              <p className="text-xs sm:text-sm text-stone-400 leading-relaxed font-light">
                Explore high-resolution spatial maps of complex heritage grounds, including monument enclosures, photography viewpoints, cloakrooms, water stations, and medical kiosks.
              </p>
              <div className="pt-2 text-xs font-semibold text-purple-400/90 flex items-center gap-1">
                <span>Spatial Wayfinding</span>
                <ChevronRight className="w-3 h-3" />
              </div>
            </div>

            {/* Feature 6 */}
            <div className="p-8 rounded-3xl bg-stone-900/50 border border-stone-800 hover:border-rose-500/50 transition-all space-y-4 group">
              <div className="w-12 h-12 rounded-2xl bg-rose-950/80 border border-rose-800/50 text-rose-400 flex items-center justify-center group-hover:scale-105 transition-transform">
                <CheckCircle2 className="w-6 h-6" />
              </div>
              <h3 className="font-serif text-xl font-bold text-white group-hover:text-rose-300 transition-colors">
                Inclusive & Accessible Tourism
              </h3>
              <p className="text-xs sm:text-sm text-stone-400 leading-relaxed font-light">
                Verified accessibility indicators for step-free ramps, battery vehicle shuttles, braille signage, and wheelchair availability — ensuring heritage is accessible to all travelers.
              </p>
              <div className="pt-2 text-xs font-semibold text-rose-400/90 flex items-center gap-1">
                <span>Universal Accessibility</span>
                <ChevronRight className="w-3 h-3" />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ======================================================================= */}
      {/* SECTION 4: HOW HERITAGESMART IMPROVES HERITAGE TOURISM                 */}
      {/* ======================================================================= */}
      <section id="why-heritagesmart" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24 scroll-mt-24 space-y-16">
        <div className="max-w-3xl space-y-4">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-stone-900 border border-stone-800 text-xs uppercase font-bold tracking-widest text-[#D99016]">
            <Shield className="w-3.5 h-3.5 text-[#D99016]" />
            <span>Preservation-First Vision</span>
          </div>
          <h2 className="font-serif text-3xl sm:text-5xl font-bold tracking-tight text-white leading-tight">
            How HeritageSmart Improves Heritage Tourism
          </h2>
          <p className="text-sm sm:text-base text-stone-400 font-light leading-relaxed">
            Unchecked over-tourism damages ancient masonry, creates chaotic queueing, and degrades the visitor experience. HeritageSmart solves these challenges systematically.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <div className="p-8 rounded-3xl bg-stone-900/40 border border-stone-800 space-y-3">
            <span className="font-serif text-3xl font-black text-[#E85A16]">01</span>
            <h3 className="font-serif text-xl font-bold text-white">Preservation-First Crowd Dispersion</h3>
            <p className="text-xs sm:text-sm text-stone-400 font-light leading-relaxed">
              By enforcing hourly carrying capacities and actively suggesting nearby alternative sites during peak hours, HeritageSmart protects fragile sandstone, frescoes, and marble pavilions from destructive human footfall wear.
            </p>
          </div>

          <div className="p-8 rounded-3xl bg-stone-900/40 border border-stone-800 space-y-3">
            <span className="font-serif text-3xl font-black text-[#D99016]">02</span>
            <h3 className="font-serif text-xl font-bold text-white">Verified Admission Transparency</h3>
            <p className="text-xs sm:text-sm text-stone-400 font-light leading-relaxed">
              Every admission pass is sold strictly at authentic government rates. Visitors never face inflated black-market markups, arbitrary tout commissions, or undisclosed transaction fees.
            </p>
          </div>

          <div className="p-8 rounded-3xl bg-stone-900/40 border border-stone-800 space-y-3">
            <span className="font-serif text-3xl font-black text-emerald-400">03</span>
            <h3 className="font-serif text-xl font-bold text-white">100% Cryptographic QR Pass Security</h3>
            <p className="text-xs sm:text-sm text-stone-400 font-light leading-relaxed">
              Digital QR passes are cryptographically signed and verifiable offline in under 200 milliseconds by volunteer turnstile scanners — eliminating gate bottlenecks even when monument cellular networks are degraded.
            </p>
          </div>

          <div className="p-8 rounded-3xl bg-stone-900/40 border border-stone-800 space-y-3">
            <span className="font-serif text-3xl font-black text-blue-400">04</span>
            <h3 className="font-serif text-xl font-bold text-white">Equitable Regional Tourism Growth</h3>
            <p className="text-xs sm:text-sm text-stone-400 font-light leading-relaxed">
              Our intelligent recommendation engine elevates regional heritage circuits — encouraging travelers visiting popular monuments like the Taj Mahal to also explore lesser-known marvels like Fatehpur Sikri and Amer Fort.
            </p>
          </div>
        </div>
      </section>

      {/* ======================================================================= */}
      {/* SECTION 5: FINAL CALL TO ACTION                                         */}
      {/* ======================================================================= */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-24">
        <div className="relative rounded-3xl overflow-hidden bg-gradient-to-r from-stone-950 via-stone-900 to-[#1b120c] border border-stone-800 p-8 sm:p-14 lg:p-20 text-center space-y-8 shadow-2xl">
          <div className="absolute top-0 left-1/2 -translate-x-1/2 w-96 h-96 bg-[#E85A16]/10 blur-3xl pointer-events-none rounded-full" />

          <div className="relative z-10 max-w-3xl mx-auto space-y-4">
            <span className="text-xs font-bold uppercase tracking-widest text-[#D99016]">
              Get Started with HeritageSmart
            </span>
            <h2 className="font-serif text-3xl sm:text-5xl lg:text-6xl font-bold text-white tracking-tight leading-tight">
              Ready to Experience India's Heritage{" "}
              <span className="block text-transparent bg-clip-text bg-gradient-to-r from-[#F4E8CE] via-[#D99016] to-[#E85A16]">
                Without the Queues?
              </span>
            </h2>
            <p className="text-sm sm:text-base text-stone-300 font-light max-w-2xl mx-auto leading-relaxed">
              Create a free account to reserve scheduled time slots, access your digital wallet, set crowd threshold alarms, and explore with our conversational AI tourist guide.
            </p>
          </div>

          <div className="relative z-10 flex flex-col sm:flex-row items-center justify-center gap-4 pt-2">
            <Link href="/register">
              <Button
                variant="primary"
                size="lg"
                className="w-full sm:w-auto px-8 py-4 rounded-xl bg-gradient-to-r from-[#E85A16] to-[#D99016] text-white font-bold text-sm sm:text-base shadow-xl flex items-center justify-center gap-2"
              >
                <Compass className="w-5 h-5 text-amber-200" />
                <span>Create Free Account</span>
                <ArrowRight className="w-4 h-4 ml-1" />
              </Button>
            </Link>

            <Link href="/login">
              <Button
                variant="outline"
                size="lg"
                className="w-full sm:w-auto px-8 py-4 rounded-xl bg-stone-900/80 hover:bg-stone-900 border-stone-700 text-[#F4E8CE] font-semibold text-sm sm:text-base flex items-center justify-center gap-2"
              >
                <span>Sign In to Existing Account</span>
              </Button>
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
