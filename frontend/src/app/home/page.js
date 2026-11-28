// app/home/page.js
// Original HeritageSmart Application Homepage
// Preserves the complete original dashboard experience:
// HeroSlider carousel, live telemetry highlights, 3-step value proposition,
// "Least Crowded Right Now" live site cards, and full 16-monument catalog grid.

import React from "react";
import Link from "next/link";
import { getAllDestinations, getIndianAdultStartingPrice } from "@/lib/destinationService";
import { getCrowdLevel } from "@/lib/crowdEngine";
import { getAllCrowdStates } from "@/lib/crowdDataService";
import { getEligibleLeastCrowded, getOpenDestinationsWithCrowd } from "@/lib/leastCrowdedFilter";
import { SiteCard } from "@/components/SiteCard";
import { HeroSlider } from "@/components/HeroSlider";
import { Button } from "@/components/ui/Button";
import {
  Compass,
  TrendingDown,
  Sparkles,
  ShieldCheck,
  Clock,
  ArrowRight,
  Search,
  Users,
  QrCode,
  MapPin,
  ChevronRight,
  CloudSun,
  Activity,
} from "lucide-react";

export const dynamic = "force-dynamic";

async function getHomeData() {
  const sites = await getAllDestinations();

  const crowdStates = await getAllCrowdStates({ skipDeltaSimulation: true });
  const crowdStatesMap = new Map(crowdStates.map((s) => [s.id, s]));

  const enrichedSites = sites.map((site) => {
    const cs = crowdStatesMap.get(site.id);
    const hasValidCrowdData = cs && (typeof cs.occupancyPercent === "number" || typeof cs.occupancyPercentage === "number");
    const occupancyPercent = hasValidCrowdData ? (cs.occupancyPercent ?? cs.occupancyPercentage) : null;
    const currentInside = cs?.currentInside ?? cs?.currentVisitors ?? null;
    const crowdLevel = cs?.crowdLevel || cs?.crowdCategory || (occupancyPercent !== null ? getCrowdLevel(occupancyPercent) : null);
    const startingPrice = getIndianAdultStartingPrice(site.ticketTypes);

    return {
      ...site,
      startingPrice,
      currentInside,
      occupancyPercent,
      crowdLevel,
      // Operational and telemetry status pass-through
      operatingState: cs?.operatingState,
      operatingStatusMessage: cs?.operatingStatusMessage,
      allowNewAdmissions: cs?.allowNewAdmissions,
      isAdmissionsOpen: cs?.isAdmissionsOpen,
      isClosed: cs?.isClosed,
      isStale: cs?.isStale,
      isActualDataValid: cs?.isActualDataValid,
      isEstimated: cs?.isEstimated ?? !cs?.isActualDataValid,
      sourceLabel: cs?.sourceLabel || (cs?.isActualDataValid ? "Sensor Telemetry" : "Historical Baseline Pattern"),
      // Slider fields
      subtitle: site.shortDescription,
      crowdLabel: crowdLevel && occupancyPercent !== null ? `${crowdLevel.label} · ${occupancyPercent}% Footfall` : "Telemetry Offline",
      bestWindow: cs?.predictionMetadata?.bestVisitingHours || "08:30 AM – 11:30 AM (Cool Morning Window)",
      price: startingPrice,
    };
  });

  // Identify eligible open lowest occupancy destinations (Top 3 open, valid >0% crowd)
  const leastCrowdedResult = getOpenDestinationsWithCrowd(enrichedSites, 3);
  const leastCrowded = leastCrowdedResult.destinations;

  return { sites: enrichedSites, leastCrowded, leastCrowdedResult };
}

export default async function ApplicationHomePage() {
  const { sites, leastCrowded, leastCrowdedResult } = await getHomeData();

  // Flagship Hero: Place Taj Mahal at index 0 for the grand hero banner
  const heroSlides = [...sites].sort((a, b) => {
    if (a.slug === "taj-mahal") return -1;
    if (b.slug === "taj-mahal") return 1;
    return 0;
  });

  return (
    <div className="space-y-16 pb-24">
      {/* 1. Grand Hero Slider / Carousel ("slide bar") */}
      <section className="w-full">
        <HeroSlider slides={heroSlides} />
      </section>

      {/* 2. Live Telemetry & Quick Highlights Ticker */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-8 relative z-20">
        <div className="bg-white dark:bg-[#211A16] rounded-2xl border border-[#EADBBF] dark:border-[#382C25] shadow-xs p-5 sm:p-6 grid grid-cols-2 md:grid-cols-4 gap-6 divide-y sm:divide-y-0 sm:divide-x divide-[#FAF3E6] dark:divide-[#382C25]">
          <div className="flex items-center gap-3.5 pt-3 sm:pt-0">
            <div className="w-11 h-11 rounded-xl bg-orange-50 dark:bg-orange-950/40 text-[#E85A16] flex items-center justify-center shrink-0 border border-[#E85A16]/20">
              <Compass className="w-5 h-5" />
            </div>
            <div>
              <p className="font-serif font-bold text-lg sm:text-xl text-[#211A16] dark:text-[#F4E8CE]">
                16 Monuments
              </p>
              <p className="text-xs text-[#806A53] dark:text-[#C5B7A1]">UNESCO & National Heritage</p>
            </div>
          </div>

          <div className="flex items-center gap-3.5 pt-3 sm:pt-0 sm:pl-6">
            <div className="w-11 h-11 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0 border border-emerald-500/20">
              <Activity className="w-5 h-5" />
            </div>
            <div>
              <p className="font-serif font-bold text-lg sm:text-xl text-[#211A16] dark:text-[#F4E8CE]">
                Live Telemetry
              </p>
              <p className="text-xs text-[#806A53] dark:text-[#C5B7A1]">Real-time gate footfall</p>
            </div>
          </div>

          <div className="flex items-center gap-3.5 pt-3 sm:pt-0 sm:pl-6">
            <div className="w-11 h-11 rounded-xl bg-amber-50 dark:bg-amber-950/40 text-[#D99016] dark:text-[#F2B632] flex items-center justify-center shrink-0 border border-amber-500/20">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <p className="font-serif font-bold text-lg sm:text-xl text-[#211A16] dark:text-[#F4E8CE]">
                AI Slot Engine
              </p>
              <p className="text-xs text-[#806A53] dark:text-[#C5B7A1]">Gemini 3.8 Flash optimization</p>
            </div>
          </div>

          <div className="flex items-center gap-3.5 pt-3 sm:pt-0 sm:pl-6">
            <div className="w-11 h-11 rounded-xl bg-blue-50 dark:bg-blue-950/40 text-blue-600 dark:text-blue-400 flex items-center justify-center shrink-0 border border-blue-500/20">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <p className="font-serif font-bold text-lg sm:text-xl text-[#211A16] dark:text-[#F4E8CE]">
                Verified Admission
              </p>
              <p className="text-xs text-[#806A53] dark:text-[#C5B7A1]">Cryptographic QR at gates</p>
            </div>
          </div>
        </div>
      </section>

      {/* 3. "How Smart Heritage Works" Value Proposition */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto space-y-2 mb-10">
          <span className="text-xs font-bold text-[#E85A16] dark:text-[#F2B632] uppercase tracking-wider">
            Seamless Exploration
          </span>
          <h2 className="text-3xl font-serif font-bold text-[#211A16] dark:text-[#F4E8CE]">
            How HeritageSmart Works
          </h2>
          <p className="text-xs sm:text-sm text-[#806A53] dark:text-[#C5B7A1]">
            A scientifically designed tourism workflow eliminating crowded queues and wait times.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="bg-white dark:bg-[#211A16] p-6 rounded-2xl border border-[#EADBBF] dark:border-[#382C25] shadow-xs space-y-3 relative overflow-hidden card-hover-lift">
            <span className="text-4xl font-serif font-black text-[#EADBBF] dark:text-[#382C25] absolute top-4 right-6 select-none">
              01
            </span>
            <div className="w-10 h-10 rounded-xl bg-orange-50 dark:bg-orange-950/40 text-[#E85A16] flex items-center justify-center font-bold border border-[#E85A16]/20">
              <TrendingDown className="w-5 h-5" />
            </div>
            <h3 className="font-serif font-bold text-lg text-[#211A16] dark:text-[#F4E8CE]">
              Check Live & Predicted Crowd
            </h3>
            <p className="text-xs text-[#806A53] dark:text-[#C5B7A1] leading-relaxed">
              Inspect hourly density curves, weather comfort indexes, and current capacity before heading out.
            </p>
          </div>

          <div className="bg-white dark:bg-[#211A16] p-6 rounded-2xl border border-[#EADBBF] dark:border-[#382C25] shadow-xs space-y-3 relative overflow-hidden card-hover-lift">
            <span className="text-4xl font-serif font-black text-[#EADBBF] dark:text-[#382C25] absolute top-4 right-6 select-none">
              02
            </span>
            <div className="w-10 h-10 rounded-xl bg-amber-50 dark:bg-amber-950/40 text-[#D99016] dark:text-[#F2B632] flex items-center justify-center font-bold border border-amber-500/20">
              <Sparkles className="w-5 h-5" />
            </div>
            <h3 className="font-serif font-bold text-lg text-[#211A16] dark:text-[#F4E8CE]">
              Book Low-Crowd Slots with AI
            </h3>
            <p className="text-xs text-[#806A53] dark:text-[#C5B7A1] leading-relaxed">
              Use our AI Ticket Concierge to reserve optimal cool morning or golden hour windows with signed QR passes.
            </p>
          </div>

          <div className="bg-white dark:bg-[#211A16] p-6 rounded-2xl border border-[#EADBBF] dark:border-[#382C25] shadow-xs space-y-3 relative overflow-hidden card-hover-lift">
            <span className="text-4xl font-serif font-black text-[#EADBBF] dark:text-[#382C25] absolute top-4 right-6 select-none">
              03
            </span>
            <div className="w-10 h-10 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 flex items-center justify-center font-bold border border-emerald-500/20">
              <QrCode className="w-5 h-5" />
            </div>
            <h3 className="font-serif font-bold text-lg text-[#211A16] dark:text-[#F4E8CE]">
              Fast Turnstile QR Entry
            </h3>
            <p className="text-xs text-[#806A53] dark:text-[#C5B7A1] leading-relaxed">
              Present your cryptographically signed QR code at physical monument turnstiles for instant volunteer verification and seamless admission.
            </p>
          </div>
        </div>
      </section>

      {/* 4. "OPEN DESTINATIONS — LIVE CROWD STATUS" Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-8 gap-3">
          <div>
            <div className="inline-flex items-center gap-1.5 text-emerald-600 dark:text-emerald-400 text-xs font-bold uppercase tracking-wider mb-1">
              <TrendingDown className="w-4 h-4" /> Real-Time Low Congestion
            </div>
            <h2 className="text-2xl sm:text-3xl font-serif font-bold text-[#211A16] dark:text-[#F4E8CE]">
              OPEN DESTINATIONS — LIVE CROWD STATUS
            </h2>
            <p className="text-xs text-[#806A53] dark:text-[#C5B7A1] mt-1">
              Explore currently open heritage destinations and their latest crowd conditions.
            </p>
          </div>

          <Link
            href="/live-crowd"
            className="text-xs font-bold text-[#E85A16] dark:text-[#F2B632] hover:underline flex items-center gap-1"
          >
            <span>Open Live Footfall Monitor</span> <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        {leastCrowded.length > 0 ? (
          <div
            className={`grid grid-cols-1 ${
              leastCrowded.length === 1
                ? "max-w-md mx-auto"
                : leastCrowded.length === 2
                ? "md:grid-cols-2 max-w-4xl mx-auto"
                : "md:grid-cols-3"
            } gap-6`}
          >
            {leastCrowded.map((site) => (
              <SiteCard key={site.id} site={site} />
            ))}
          </div>
        ) : leastCrowdedResult?.crowdUnavailable ? (
          <div className="rounded-2xl p-8 sm:p-12 text-center bg-white dark:bg-[#211A16] border border-[#EADBBF] dark:border-[#382C25] shadow-xs space-y-3 max-w-2xl mx-auto">
            <div className="w-12 h-12 rounded-2xl bg-amber-50 dark:bg-amber-950/40 text-[#D99016] dark:text-[#F2B632] flex items-center justify-center mx-auto border border-amber-500/20">
              <Clock className="w-6 h-6" />
            </div>
            <h3 className="font-serif font-bold text-lg sm:text-xl text-[#211A16] dark:text-[#F4E8CE]">
              Open destinations are available, but crowd information is currently unavailable.
            </h3>
            <p className="text-xs sm:text-sm text-[#806A53] dark:text-[#C5B7A1] max-w-md mx-auto leading-relaxed">
              Live footfall sensors are currently synchronizing. Please check the full heritage destination catalog below or explore interactive live maps.
            </p>
          </div>
        ) : (
          <div className="rounded-2xl p-8 sm:p-12 text-center bg-white dark:bg-[#211A16] border border-[#EADBBF] dark:border-[#382C25] shadow-xs space-y-3 max-w-2xl mx-auto">
            <div className="w-12 h-12 rounded-2xl bg-amber-50 dark:bg-amber-950/40 text-[#D99016] dark:text-[#F2B632] flex items-center justify-center mx-auto border border-amber-500/20">
              <Clock className="w-6 h-6" />
            </div>
            <h3 className="font-serif font-bold text-lg sm:text-xl text-[#211A16] dark:text-[#F4E8CE]">
              No Open Destinations Available Right Now
            </h3>
            <p className="text-xs sm:text-sm text-[#806A53] dark:text-[#C5B7A1] max-w-md mx-auto leading-relaxed">
              All monitored destinations are currently closed. Please check again during operating hours.
            </p>
          </div>
        )}
      </section>

      {/* 5. Complete Featured Heritage Sites Catalog (16 Monuments) */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-8 gap-3">
          <div>
            <div className="inline-flex items-center gap-1.5 text-[#E85A16] dark:text-[#F2B632] text-xs font-bold uppercase tracking-wider mb-1">
              <Compass className="w-4 h-4" /> Complete Heritage Catalog
            </div>
            <h2 className="text-2xl sm:text-3xl font-serif font-bold text-[#211A16] dark:text-[#F4E8CE]">
              Monitored Indian Heritage Destinations
            </h2>
            <p className="text-xs text-[#806A53] dark:text-[#C5B7A1] mt-1">
              Explore 16 forts, rock-cut cave sanctums, imperial palaces, and sacred temples across India
            </p>
          </div>

          <Link
            href="/sites"
            className="text-xs font-bold text-[#E85A16] dark:text-[#F2B632] hover:underline flex items-center gap-1"
          >
            <span>Filter & Search All ({sites.length})</span> <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {sites.map((site) => (
            <SiteCard key={site.id} site={site} />
          ))}
        </div>
      </section>

      {/* 6. Grand Call to Action Banner */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-gradient-to-r from-[#17120F] via-[#211A16] to-[#2E1A10] text-[#F4E8CE] rounded-3xl p-8 sm:p-12 shadow-xl border border-[#382C25] flex flex-col md:flex-row items-center justify-between gap-8">
          <div className="space-y-3 max-w-xl text-center md:text-left">
            <span className="text-xs uppercase font-bold tracking-widest text-[#D99016]">
              Intelligent Heritage Ticketing
            </span>
            <h2 className="text-3xl sm:text-4xl font-serif font-bold leading-tight text-white">
              Ready to Explore India’s Architectural Wonders?
            </h2>
            <p className="text-xs sm:text-sm text-[#C5B7A1] leading-relaxed">
              Book your low-crowd admission pass in 30 seconds with Gemini 3.8 Flash AI assistance and explore India’s architectural wonders.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-center gap-3 shrink-0">
            <Link href="/planner">
              <Button
                variant="primary"
                size="lg"
                className="bg-gradient-to-r from-[#E85A16] to-[#D99016] text-white font-bold text-sm shadow-md"
              >
                <Sparkles className="w-4 h-4 mr-2" /> Book with AI Concierge
              </Button>
            </Link>

            <Link href="/sites">
              <Button
                variant="outline"
                size="lg"
                className="bg-[#211A16]/60 hover:bg-[#211A16] border-[#806A53]/40 text-[#F4E8CE] font-semibold text-sm"
              >
                <Compass className="w-4 h-4 mr-2" /> Explore Destinations
              </Button>
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
