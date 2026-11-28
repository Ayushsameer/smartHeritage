// components/SiteDetailTabs.jsx
// Interactive Tab Controller for Site Detail Page
// Controls the 7 tabs: Overview, History, Tickets, Crowd Forecast, Time Slots, Live Stats, and Map
// "use client" is required for interactive tab switching and child state

"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  Info,
  BookOpen,
  Ticket,
  TrendingUp,
  Clock,
  Activity,
  MapPin,
  Calendar,
  Sparkles,
  Award,
  CheckCircle,
  AlertTriangle,
  Camera,
  Shirt,
  ShieldAlert,
  Star,
} from "lucide-react";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/Tabs";
import { Button } from "@/components/ui/Button";
import { HistoryTimeline } from "@/components/HistoryTimeline";
import { CrowdForecastChart } from "@/components/CrowdForecastChart";
import { SlotPicker } from "@/components/SlotPicker";
import { SmartDatePicker } from "@/components/SmartDatePicker";
import { CrowdIntelligencePanel } from "@/components/CrowdIntelligencePanel";
import { LiveCounter } from "@/components/LiveCounter";
import { SiteMap } from "@/components/SiteMap";
import { CrowdBadge } from "@/components/CrowdBadge";
import { WeatherStrip } from "@/components/WeatherStrip";
import { AccessibilityBadges } from "@/components/AccessibilityBadges";
import { AlternativeDestinations } from "@/components/AlternativeDestinations";
import { VerifiedReviews } from "@/components/VerifiedReviews";
import { HeritageStoryteller } from "@/components/HeritageStoryteller";

export function SiteDetailTabs({ site, forecastData: initialForecastData }) {
  const searchParams = useSearchParams();
  const tabParam = searchParams?.get("tab");
  const [activeTab, setActiveTab] = useState(() => {
    if (tabParam && ["overview", "history", "tickets", "forecast", "slots", "live", "map", "reviews"].includes(tabParam)) {
      return tabParam;
    }
    return "overview";
  });
  const [selectedSlot, setSelectedSlot] = useState(null);

  useEffect(() => {
    if (
      tabParam &&
      ["overview", "history", "tickets", "forecast", "slots", "live", "map", "reviews"].includes(tabParam)
    ) {
      setActiveTab(tabParam);
    }
  }, [tabParam]);
  const [selectedDate, setSelectedDate] = useState(() =>
    new Date().toISOString().split("T")[0]
  );
  const [forecast, setForecast] = useState(initialForecastData);
  const [loadingForecast, setLoadingForecast] = useState(false);

  const todayStr = React.useMemo(() => new Date().toISOString().split("T")[0], []);
  const isPastDate = selectedDate < todayStr;

  React.useEffect(() => {
    if (!site?.id || !selectedDate) return;
    let isMounted = true;
    setLoadingForecast(true);
    fetch(`/api/crowd/${site.id}?date=${selectedDate}`)
      .then((res) => {
        if (!res.ok) throw new Error("Failed to load forecast");
        return res.json();
      })
      .then((data) => {
        if (isMounted) setForecast(data);
      })
      .catch((err) => console.error("Crowd forecast fetch failed:", err))
      .finally(() => {
        if (isMounted) setLoadingForecast(false);
      });
    return () => {
      isMounted = false;
    };
  }, [site?.id, selectedDate]);

  return (
    <div className="space-y-6">
      {/* 7 Tab Navigation Bar */}
      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="w-full justify-start p-1.5 overflow-x-auto">
          <TabsTrigger value="overview" icon={Info}>
            1. Overview
          </TabsTrigger>
          <TabsTrigger value="history" icon={BookOpen}>
            2. History
          </TabsTrigger>
          <TabsTrigger value="tickets" icon={Ticket}>
            3. Tickets
          </TabsTrigger>
          <TabsTrigger value="forecast" icon={TrendingUp}>
            4. Crowd Forecast
          </TabsTrigger>
          <TabsTrigger value="slots" icon={Clock}>
            5. Time Slots
          </TabsTrigger>
          <TabsTrigger value="live" icon={Activity}>
            6. Live Stats
          </TabsTrigger>
          <TabsTrigger value="map" icon={MapPin}>
            7. Map & Directions
          </TabsTrigger>
          <TabsTrigger value="reviews" icon={Star}>
            8. Reviews & Ratings
          </TabsTrigger>
        </TabsList>

        {/* ================= Tab 1: Overview ================= */}
        <TabsContent value="overview">
          <div className="space-y-6">
            {/* Quick Facts Grid */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              <div className="bg-white dark:bg-stone-900 p-4 rounded-xl border border-sandstone-200 dark:border-stone-800">
                <span className="text-xs text-stone-500 uppercase block font-medium">
                  Built In / Era
                </span>
                <p className="text-base font-bold font-serif text-stone-900 dark:text-stone-100 mt-0.5">
                  {site.builtYear}
                </p>
                <p className="text-[11px] text-stone-400 mt-0.5">{site.dynasty}</p>
              </div>

              <div className="bg-white dark:bg-stone-900 p-4 rounded-xl border border-sandstone-200 dark:border-stone-800">
                <span className="text-xs text-stone-500 uppercase block font-medium">
                  Visiting Timings
                </span>
                <p className="text-base font-bold font-serif text-stone-900 dark:text-stone-100 mt-0.5">
                  {site.openingTime} – {site.closingTime}
                </p>
                <p className="text-[11px] text-emerald-600 font-medium mt-0.5">
                  Open Today
                </p>
              </div>

              <div className="bg-white dark:bg-stone-900 p-4 rounded-xl border border-sandstone-200 dark:border-stone-800">
                <span className="text-xs text-stone-500 uppercase block font-medium">
                  Max Safe Capacity
                </span>
                <p className="text-base font-bold font-serif text-stone-900 dark:text-stone-100 mt-0.5">
                  {site.maxCapacity.toLocaleString()} visitors
                </p>
                <p className="text-[11px] text-stone-400 mt-0.5">Regulated Entry</p>
              </div>

              <div className="bg-white dark:bg-stone-900 p-4 rounded-xl border border-sandstone-200 dark:border-stone-800">
                <span className="text-xs text-stone-500 uppercase block font-medium">
                  Current Footfall
                </span>
                <div className="mt-1">
                  <CrowdBadge
                    occupancyPercent={site.occupancyPercent}
                    level={site.crowdLevel}
                    size="sm"
                  />
                </div>
              </div>
            </div>

            {/* Weather & Comfort Intelligence */}
            <WeatherStrip
              latitude={site.latitude}
              longitude={site.longitude}
              siteName={site.name}
            />

            {/* Narrative description */}
            <div className="bg-white dark:bg-stone-900 p-6 rounded-xl border border-sandstone-200 dark:border-stone-800 space-y-3">
              <h3 className="text-lg font-serif font-bold text-stone-900 dark:text-stone-100">
                About {site.name}
              </h3>
              <p className="text-sm text-stone-700 dark:text-stone-300 leading-relaxed">
                {site.shortDescription}
              </p>
              <p className="text-sm text-stone-600 dark:text-stone-400 leading-relaxed">
                {site.history.slice(0, 320)}...
              </p>
              <div className="pt-2 flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => setActiveTab("history")}
                  className="px-4 py-2.5 rounded-xl bg-terracotta-50 hover:bg-terracotta-100 dark:bg-stone-800 dark:hover:bg-stone-750 text-xs font-bold text-terracotta-800 dark:text-terracotta-200 border-2 border-terracotta-400/80 dark:border-terracotta-600/60 flex items-center gap-2 transition shadow-xs cursor-pointer active:scale-[0.98]"
                >
                  <span className="text-sm">🤠</span>
                  <span>Experience AI Tourist Guide & Audio Narratives →</span>
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab("history")}
                  className="text-xs font-semibold text-stone-600 dark:text-stone-300 hover:text-terracotta-600 dark:hover:text-terracotta-400 hover:underline transition"
                >
                  Read Chronological Timeline
                </button>
              </div>
            </div>

            {/* Visitor Tips Section */}
            <div className="bg-sandstone-50 dark:bg-stone-900/80 p-6 rounded-2xl border border-sandstone-300 dark:border-stone-800 space-y-4">
              <h3 className="text-base font-serif font-bold text-stone-900 dark:text-stone-100 flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-amber-500" /> Essential Visitor
                Tips & Guidelines
              </h3>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
                <div className="bg-white dark:bg-stone-800 p-3.5 rounded-xl border border-sandstone-300 dark:border-stone-700 space-y-1">
                  <span className="font-bold text-stone-900 dark:text-stone-100 flex items-center gap-1.5">
                    <Camera className="w-3.5 h-3.5 text-terracotta-600 dark:text-terracotta-400" /> Photography
                  </span>
                  <p className="text-stone-700 dark:text-stone-300 leading-relaxed">
                    Early morning (06:00 AM – 08:30 AM) offers the finest soft
                    lighting with fewer tourist shadows.
                  </p>
                </div>

                <div className="bg-white dark:bg-stone-800 p-3.5 rounded-xl border border-sandstone-300 dark:border-stone-700 space-y-1">
                  <span className="font-bold text-stone-900 dark:text-stone-100 flex items-center gap-1.5">
                    <Shirt className="w-3.5 h-3.5 text-terracotta-600 dark:text-terracotta-400" /> Modest Attire
                  </span>
                  <p className="text-stone-700 dark:text-stone-300 leading-relaxed">
                    Respectful attire covering shoulders and knees is recommended.
                    Footwear must be removed or shoe covers used inside sanctums.
                  </p>
                </div>

                <div className="bg-white dark:bg-stone-800 p-3.5 rounded-xl border border-sandstone-300 dark:border-stone-700 space-y-1">
                  <span className="font-bold text-stone-900 dark:text-stone-100 flex items-center gap-1.5">
                    <ShieldAlert className="w-3.5 h-3.5 text-terracotta-600 dark:text-terracotta-400" /> Security
                  </span>
                  <p className="text-stone-700 dark:text-stone-300 leading-relaxed">
                    Large backpacks, drones, and tripods are restricted. Digital
                    QR ticket pass must be presented at turnstiles.
                  </p>
                </div>
              </div>
            </div>

            {/* Accessibility & Inclusive Tourism Features */}
            <div id="accessibility" className="scroll-mt-24">
              <AccessibilityBadges site={site} />
            </div>

            {/* Smart Crowd-Aware Alternative Suggestions */}
            <div id="alternatives" className="scroll-mt-24">
              <AlternativeDestinations
                siteSlug={site.slug}
                currentOccupancy={site.occupancyPercent}
                isCrowded={site.occupancyPercent >= 60}
              />
            </div>

            {/* Quick Booking CTA Banner */}
            <div className="p-6 bg-gradient-to-r from-terracotta-600 to-amber-600 text-white rounded-xl shadow-sm flex flex-col sm:flex-row items-center justify-between gap-4">
              <div>
                <h4 className="text-lg font-serif font-bold">
                  Ready to experience {site.name}?
                </h4>
                <p className="text-xs text-white/90 mt-0.5">
                  Select your reserved time slot to guarantee admission and bypass
                  ticket queues.
                </p>
              </div>
              <Link href={`/booking/${site.id}`}>
                <Button
                  variant="secondary"
                  size="md"
                  className="bg-white text-terracotta-700 hover:bg-stone-100 font-bold shrink-0 shadow"
                >
                  Reserve Your Visit
                </Button>
              </Link>
            </div>
          </div>
        </TabsContent>

        {/* ================= Tab 2: History & AI Storyteller ================= */}
        <TabsContent value="history">
          <div className="space-y-8">
            <HeritageStoryteller site={site} />
            <HistoryTimeline
              events={site.historyEvents}
              historyText={site.history}
            />
          </div>
        </TabsContent>

        {/* ================= Tab 3: Tickets ================= */}
        <TabsContent value="tickets">
          <div className="space-y-6">
            <div className="bg-white dark:bg-stone-900 rounded-xl border border-sandstone-200 dark:border-stone-800 overflow-hidden shadow-xs">
              <div className="p-5 border-b border-sandstone-200 dark:border-stone-800 flex items-center justify-between">
                <div>
                  <h3 className="font-serif font-bold text-base text-stone-900 dark:text-stone-100">
                    Official Ticket Rates & Categories
                  </h3>
                  <p className="text-xs text-stone-500">
                    Tariffs aligned with Archaeological Survey of India (ASI)
                    guidelines.
                  </p>
                </div>
                <Link href={`/booking/${site.id}`}>
                  <Button variant="primary" size="sm">
                    Book Now
                  </Button>
                </Link>
              </div>

              <div className="divide-y divide-sandstone-100 dark:divide-stone-800">
                {site.ticketTypes.map((tier) => (
                  <div
                    key={tier.id}
                    className="p-4 flex items-center justify-between hover:bg-sandstone-50/50 dark:hover:bg-stone-800/40 transition"
                  >
                    <div>
                      <h4 className="text-sm font-semibold text-stone-900 dark:text-stone-100">
                        {tier.name}
                      </h4>
                      <p className="text-xs text-stone-500">
                        Valid for chosen scheduled entry window
                      </p>
                    </div>
                    <div className="text-right">
                      <span className="text-base font-bold text-stone-900 dark:text-stone-100 font-serif">
                        {tier.price === 0 ? (
                          <span className="text-emerald-600 font-bold">
                            Free Entry
                          </span>
                        ) : (
                          `₹${tier.price.toLocaleString()}`
                        )}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="p-4 bg-sandstone-100 dark:bg-stone-800/60 rounded-xl border border-sandstone-200 dark:border-stone-700 text-xs text-stone-600 dark:text-stone-400 space-y-1">
              <p>
                <strong>Valid ID Required:</strong> Visitors holding Student or
                Citizen passes must produce a government-issued photo ID card at
                the entry turnstiles.
              </p>
              <p>
                <strong>Cancellation Policy:</strong> Free cancellation up to 4
                hours before your selected time slot begins.
              </p>
            </div>
          </div>
        </TabsContent>

        {/* ================= Tab 4: Crowd Forecast ================= */}
        <TabsContent value="forecast">
          <div className="space-y-6">
            <div className="space-y-2">
              <label className="text-xs font-semibold uppercase tracking-wider text-stone-500 dark:text-stone-400 flex items-center gap-1.5">
                <Calendar className="w-3.5 h-3.5 text-terracotta-600" />
                Select Forecast Date
              </label>
              <SmartDatePicker
                selectedDate={selectedDate}
                onSelectDate={setSelectedDate}
                siteSlug={site?.slug}
              />
            </div>

            <CrowdIntelligencePanel
              forecastData={forecast}
              selectedDate={selectedDate}
              onSelectDate={setSelectedDate}
              siteName={site?.name}
              isPastDate={isPastDate}
            />

            <div className="bg-white dark:bg-stone-900 p-6 rounded-2xl border border-sandstone-200 dark:border-stone-800 shadow-sm space-y-4">
              <div className="flex items-center justify-between border-b border-sandstone-100 dark:border-stone-800 pb-3">
                <h4 className="font-serif font-bold text-stone-900 dark:text-stone-100 text-sm flex items-center gap-2">
                  <TrendingUp className="w-4 h-4 text-terracotta-600" />
                  Hourly Footfall Curve & Comfort Intervals
                </h4>
                <span className="text-xs text-stone-400 font-mono">
                  {selectedDate}
                </span>
              </div>
              <CrowdForecastChart forecastData={forecast} />
            </div>
          </div>
        </TabsContent>

        {/* ================= Tab 5: Time Slots ================= */}
        <TabsContent value="slots">
          <div className="space-y-6">
            <SlotPicker
              siteId={site.id}
              siteSlug={site.slug}
              site={site}
              selectedSlot={selectedSlot}
              onSelectSlot={setSelectedSlot}
              selectedDate={selectedDate}
              onSelectDate={setSelectedDate}
            />

            {selectedSlot && (
              <div className="p-4 bg-terracotta-50 dark:bg-terracotta-950/30 border border-terracotta-200 dark:border-terracotta-800 rounded-xl flex items-center justify-between">
                <div>
                  <span className="text-xs text-terracotta-800 dark:text-terracotta-300 font-bold">
                    Slot Selected: {selectedSlot.startTime} –{" "}
                    {selectedSlot.endTime} on {selectedDate}
                  </span>
                  <p className="text-xs text-stone-600 dark:text-stone-400">
                    {selectedSlot.seatsLeft} seats remaining in this window.
                  </p>
                </div>
                <Link
                  href={`/booking/${site.id}?slotId=${selectedSlot.id}&date=${selectedDate}`}
                >
                  <Button variant="primary" size="sm">
                    Continue to Booking →
                  </Button>
                </Link>
              </div>
            )}
          </div>
        </TabsContent>

        {/* ================= Tab 6: Live Stats ================= */}
        <TabsContent value="live">
          <LiveCounter siteId={site.id} />
        </TabsContent>

        {/* ================= Tab 7: Map ================= */}
        <TabsContent value="map">
          <div className="space-y-4">
            <div className="flex items-center justify-between text-xs text-stone-600 dark:text-stone-400">
              <span className="flex items-center gap-1 font-medium">
                <MapPin className="w-3.5 h-3.5 text-terracotta-600" /> Latitude:{" "}
                {site.latitude}, Longitude: {site.longitude}
              </span>
              <span>OpenStreetMap & Leaflet GIS Integration</span>
            </div>
            <SiteMap
              latitude={site.latitude}
              longitude={site.longitude}
              siteName={site.name}
              city={site.city}
              state={site.state}
            />
          </div>
        </TabsContent>

        {/* ================= Tab 8: Verified Reviews ================= */}
        <TabsContent value="reviews">
          <VerifiedReviews siteId={site.id} />
        </TabsContent>
      </Tabs>
    </div>
  );
}
