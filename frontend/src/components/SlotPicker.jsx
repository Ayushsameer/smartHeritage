// components/SlotPicker.jsx
// Interactive Time Slot Selector with Smart Calendar Date Picker,
// Intelligent Multi-Factor Crowd Prediction Intelligence Panel,
// Smart Slot Preferences (Time of Day + Weather/Family Filters),
// Dynamic Top Recommended Entry Windows, and Real Ticket Inventory Badges

"use client";

import React, { useState, useEffect, useMemo } from "react";
import {
  Calendar,
  Clock,
  AlertCircle,
  CheckCircle2,
  Sparkles,
  Leaf,
  Users,
  Sun,
  Sunrise,
  Sunset,
  Flame,
  History,
  RotateCcw,
  Check,
  Thermometer,
  ShieldAlert,
  Info,
} from "lucide-react";
import { DataSourceBadge } from "./DataSourceBadge";
import { Skeleton } from "./ui/Skeleton";
import { SmartDatePicker } from "./SmartDatePicker";
import { CrowdIntelligencePanel } from "./CrowdIntelligencePanel";

export function SlotPicker({
  siteId,
  siteSlug,
  site,
  selectedSlot,
  onSelectSlot,
  selectedDate: controlledDate,
  onSelectDate: setControlledDate,
  showIntelligencePanel = true,
}) {
  const [internalDate, setInternalDate] = useState(() => {
    return new Date().toISOString().split("T")[0];
  });
  const selectedDate = controlledDate || internalDate;
  const setSelectedDate = setControlledDate || setInternalDate;

  // Preferences State
  // Time-of-day: single-select ("all" | "morning" | "afternoon" | "evening")
  const [timeOfDay, setTimeOfDay] = useState("all");
  // Additional preference filters (multi-select toggles)
  const [avoidHeat, setAvoidHeat] = useState(false);
  const [familyWithKids, setFamilyWithKids] = useState(false);

  const [slots, setSlots] = useState([]);
  const [topRecommendations, setTopRecommendations] = useState([]);
  const [forecastData, setForecastData] = useState(null);
  const [weatherSummary, setWeatherSummary] = useState(null);
  const [isPastDate, setIsPastDate] = useState(false);
  const [isBookable, setIsBookable] = useState(true);
  const [pastNotice, setPastNotice] = useState(null);
  const [siteMeta, setSiteMeta] = useState(site || null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const activeSiteSlug = siteSlug || site?.slug || siteMeta?.slug;
  const effectiveSite = site || siteMeta;

  // Fetch slots and crowd intelligence whenever siteId, selectedDate, or preferences change
  useEffect(() => {
    if (!siteId || !selectedDate) return;

    let isMounted = true;
    setLoading(true);
    setError(null);

    const query = new URLSearchParams({
      siteId: String(siteId),
      date: selectedDate,
      timeOfDay: timeOfDay !== "all" ? timeOfDay : "",
      avoidHeat: String(avoidHeat),
      familyWithKids: String(familyWithKids),
    });

    fetch(`/api/slots?${query.toString()}`)
      .then((res) => {
        if (!res.ok) throw new Error("Failed to load time slots.");
        return res.json();
      })
      .then((data) => {
        if (!isMounted) return;
        setSlots(data.slots || []);
        setTopRecommendations(data.topRecommendations || []);
        setForecastData(data.forecastData || null);
        setWeatherSummary(data.weatherSummary || null);
        setIsPastDate(Boolean(data.isPastDate));
        setIsBookable(data.bookable !== false);
        setPastNotice(data.pastDateNotice || null);
        if (data.site) setSiteMeta(data.site);

        // If date is in the past, deselect active slot
        if (data.isPastDate && onSelectSlot) {
          onSelectSlot(null);
        }
      })
      .catch((err) => {
        if (isMounted) setError(err.message);
      })
      .finally(() => {
        if (isMounted) setLoading(false);
      });

    return () => {
      isMounted = false;
    };
  }, [siteId, selectedDate, timeOfDay, avoidHeat, familyWithKids]);

  const handleDateChange = (newDate) => {
    setSelectedDate(newDate);
    if (onSelectSlot) onSelectSlot(null);
  };

  // Preference Handlers enforcing clean mutual exclusivity & combination
  const handleTimeOfDayChange = (newTime) => {
    // If clicking already selected specific time, reset to "all"
    if (timeOfDay === newTime && newTime !== "all") {
      setTimeOfDay("all");
    } else {
      setTimeOfDay(newTime);
    }
  };

  const handleResetPreferences = () => {
    setTimeOfDay("all");
    setAvoidHeat(false);
    setFamilyWithKids(false);
  };

  const hasActivePreferences = useMemo(() => {
    return timeOfDay !== "all" || avoidHeat || familyWithKids;
  }, [timeOfDay, avoidHeat, familyWithKids]);

  // Active preferences label for dynamic titles
  const activePreferenceDescription = useMemo(() => {
    const parts = [];
    if (timeOfDay === "morning") parts.push("Morning (06:00 – 12:00)");
    else if (timeOfDay === "afternoon") parts.push("Afternoon (12:00 – 16:00)");
    else if (timeOfDay === "evening") parts.push("Evening (16:00+)");

    if (avoidHeat) parts.push("Avoid Peak Heat");
    if (familyWithKids) parts.push("Family with Kids");

    return parts.length > 0 ? parts.join(" + ") : "All Day";
  }, [timeOfDay, avoidHeat, familyWithKids]);

  return (
    <div className="space-y-6">
      {/* 1. Smart Calendar Date Picker */}
      <div className="space-y-2">
        <label className="text-xs font-semibold uppercase tracking-wider text-stone-500 dark:text-stone-400 flex items-center gap-1.5">
          <Calendar className="w-3.5 h-3.5 text-terracotta-600" />
          1. Select Visit Date
        </label>

        <SmartDatePicker
          selectedDate={selectedDate}
          onSelectDate={handleDateChange}
          siteSlug={activeSiteSlug}
          isBookingContext={true}
        />
      </div>

      {/* 2. Intelligent Crowd Prediction Panel for Selected Date */}
      {showIntelligencePanel && forecastData && (
        <CrowdIntelligencePanel
          forecastData={forecastData}
          selectedDate={selectedDate}
          onSelectDate={handleDateChange}
          siteName={site?.name || siteMeta?.name}
          isPastDate={isPastDate}
        />
      )}

      {/* 3. Slot Reservation Section or Past Date Notice */}
      {isPastDate ? (
        <div className="p-6 rounded-2xl bg-amber-950/20 border border-amber-600/40 text-center space-y-3">
          <div className="w-12 h-12 rounded-full bg-amber-900/40 border border-amber-600/50 flex items-center justify-center mx-auto text-amber-400">
            <History className="w-6 h-6" />
          </div>
          <div>
            <h4 className="text-base font-serif font-bold text-amber-200">
              Historical Date Selected ({selectedDate})
            </h4>
            <p className="text-xs text-stone-400 max-w-md mx-auto mt-1 leading-relaxed">
              {pastNotice ||
                "Past dates are view-only for historical crowd analysis. Please pick today or an upcoming date to reserve tickets."}
            </p>
          </div>
          <button
            type="button"
            onClick={() => handleDateChange(new Date().toISOString().split("T")[0])}
            className="px-4 py-2 rounded-xl bg-terracotta-600 hover:bg-terracotta-700 text-white font-bold text-xs transition-colors shadow-xs"
          >
            Switch to Today's Available Slots →
          </button>
        </div>
      ) : (
        <>
          {/* ================= 3a. SMART SLOT PREFERENCES CONTROLS ================= */}
          <div className="p-4 sm:p-5 bg-[#17120F] dark:bg-[#17120F] rounded-2xl border border-[#382C25] dark:border-[#382C25] space-y-4 shadow-xs">
            {/* Preferences Header */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-[#382C25]">
              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-white dark:text-[#F4E8CE] flex items-center gap-1.5 font-serif">
                  <Sparkles className="w-4 h-4 text-[#E85A16] dark:text-[#F2B632]" />
                  Smart Slot Preferences
                </span>
                <p className="text-[11px] text-[#C5B7A1] mt-0.5">
                  Filter and prioritize entry windows by time of day, hourly temperature comfort, and traveling group needs.
                </p>
              </div>

              <div className="flex items-center gap-2 self-start sm:self-auto shrink-0">
                <DataSourceBadge type="ESTIMATED" size="xs" />
                {hasActivePreferences && (
                  <button
                    type="button"
                    onClick={handleResetPreferences}
                    className="text-[11px] font-semibold text-[#F2B632] hover:text-[#E85A16] hover:underline flex items-center gap-1 transition"
                    title="Reset all preferences to All Day"
                  >
                    <RotateCcw className="w-3 h-3" /> Reset
                  </button>
                )}
              </div>
            </div>

            {/* Preference Selection Controls */}
            <div className="space-y-3">
              {/* Primary: Time of Day Segmented Pill Group */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <label className="text-[11px] font-bold text-[#C5B7A1] uppercase tracking-wider flex items-center gap-1">
                    <Clock className="w-3 h-3 text-[#E85A16]" />
                    Preferred Time of Day:
                  </label>
                  <span className="text-[10px] text-[#8C7E72] italic">
                    Single select
                  </span>
                </div>

                <div
                  role="radiogroup"
                  aria-label="Preferred Time of Day"
                  className="grid grid-cols-2 sm:grid-cols-4 gap-1.5 p-1 rounded-xl bg-[#1A1412] dark:bg-[#1A1412] border border-[#382C25]"
                >
                  {[
                    { id: "all", label: "All Day", desc: "Full operating span", icon: Clock },
                    { id: "morning", label: "Morning", desc: "06:00 AM – 12:00 PM", icon: Sunrise },
                    { id: "afternoon", label: "Afternoon", desc: "12:00 PM – 04:00 PM", icon: Sun },
                    { id: "evening", label: "Evening", desc: "04:00 PM onwards", icon: Sunset },
                  ].map((t) => {
                    const Icon = t.icon;
                    const isSelected = timeOfDay === t.id;
                    return (
                      <button
                        key={t.id}
                        type="button"
                        role="radio"
                        aria-checked={isSelected}
                        onClick={() => handleTimeOfDayChange(t.id)}
                        className={`flex flex-col items-center justify-center p-2 rounded-lg text-center transition-all ${
                          isSelected
                            ? "bg-gradient-to-r from-[#E85A16] to-[#D99016] text-white font-bold shadow-md border border-[#F2B632]/50 ring-2 ring-[#E85A16]/25"
                            : "bg-[#211A16] dark:bg-[#211A16] text-[#C5B7A1] dark:text-[#C5B7A1] hover:text-white hover:bg-[#2C211B] border border-[#382C25]"
                        }`}
                      >
                        <div className="flex items-center gap-1.5">
                          <Icon className={`w-3.5 h-3.5 ${isSelected ? "text-amber-100" : "text-[#8C7E72]"}`} />
                          <span className="text-xs font-semibold">{t.label}</span>
                        </div>
                        <span className={`text-[10px] line-clamp-1 mt-0.5 ${isSelected ? "text-amber-100/90 font-medium" : "text-[#8C7E72]"}`}>
                          {t.desc}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Secondary: Additional Multi-Select Preference Filters */}
              <div className="space-y-1.5 pt-1">
                <div className="flex items-center justify-between">
                  <label className="text-[11px] font-bold text-[#C5B7A1] uppercase tracking-wider flex items-center gap-1">
                    <Sparkles className="w-3 h-3 text-[#F2B632]" />
                    Additional Filters:
                  </label>
                  <span className="text-[10px] text-[#8C7E72] italic">
                    Combine freely
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                  {/* Avoid Peak Heat Filter */}
                  <button
                    type="button"
                    role="checkbox"
                    aria-checked={avoidHeat}
                    onClick={() => setAvoidHeat((v) => !v)}
                    className={`p-2.5 rounded-xl border text-left transition-all flex items-start gap-2.5 cursor-pointer ${
                      avoidHeat
                        ? "bg-[#2A1E14] dark:bg-[#2A1E14] border-2 border-amber-500 text-amber-100 shadow-sm ring-2 ring-amber-500/25"
                        : "bg-[#211A16] dark:bg-[#211A16] border border-[#382C25] text-[#C5B7A1] hover:border-amber-500/50"
                    }`}
                  >
                    <div className={`p-1.5 rounded-lg shrink-0 mt-0.5 ${avoidHeat ? "bg-amber-500 text-stone-950" : "bg-[#2C211B] text-amber-400"}`}>
                      <Sun className="w-4 h-4" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-1">
                        <span className={`font-bold text-xs ${avoidHeat ? "text-amber-200" : "text-stone-200"}`}>
                          Avoid Peak Heat
                        </span>
                        {avoidHeat ? (
                          <span className="text-[10px] font-bold px-1.5 py-0.2 rounded-full bg-amber-500 text-stone-950 flex items-center gap-0.5">
                            <Check className="w-2.5 h-2.5" /> Active
                          </span>
                        ) : (
                          <span className="text-[10px] text-[#8C7E72]">Off</span>
                        )}
                      </div>
                      <p className={`text-[11px] mt-0.5 leading-tight ${avoidHeat ? "text-amber-100/80" : "text-[#8C7E72]"}`}>
                        Prioritises cooler hours & avoids peak solar heat (12:00 PM – 03:00 PM).
                      </p>
                    </div>
                  </button>

                  {/* Family with Kids Filter */}
                  <button
                    type="button"
                    role="checkbox"
                    aria-checked={familyWithKids}
                    onClick={() => setFamilyWithKids((v) => !v)}
                    className={`p-2.5 rounded-xl border text-left transition-all flex items-start gap-2.5 cursor-pointer ${
                      familyWithKids
                        ? "bg-[#16261A] dark:bg-[#16261A] border-2 border-emerald-500 text-emerald-100 shadow-sm ring-2 ring-emerald-500/25"
                        : "bg-[#211A16] dark:bg-[#211A16] border border-[#382C25] text-[#C5B7A1] hover:border-emerald-500/50"
                    }`}
                  >
                    <div className={`p-1.5 rounded-lg shrink-0 mt-0.5 ${familyWithKids ? "bg-emerald-500 text-stone-950" : "bg-[#1A261D] text-emerald-400"}`}>
                      <Users className="w-4 h-4" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-1">
                        <span className={`font-bold text-xs ${familyWithKids ? "text-emerald-200" : "text-stone-200"}`}>
                          Family with Kids
                        </span>
                        {familyWithKids ? (
                          <span className="text-[10px] font-bold px-1.5 py-0.2 rounded-full bg-emerald-500 text-stone-950 flex items-center gap-0.5">
                            <Check className="w-2.5 h-2.5" /> Active
                          </span>
                        ) : (
                          <span className="text-[10px] text-[#8C7E72]">Off</span>
                        )}
                      </div>
                      <p className={`text-[11px] mt-0.5 leading-tight ${familyWithKids ? "text-emerald-100/80" : "text-[#8C7E72]"}`}>
                        Favour lower crowd, child-friendly hours, mild temperatures & ample ticket buffer.
                      </p>
                    </div>
                  </button>
                </div>
              </div>

              {/* Active Preference Combination Status Ribbon */}
              {hasActivePreferences && (
                <div className="p-2.5 rounded-xl bg-[#261E16] dark:bg-[#261E16] border border-amber-700/60 flex items-center justify-between text-xs text-amber-200">
                  <span className="flex items-center gap-1.5 truncate">
                    <Sparkles className="w-3.5 h-3.5 text-[#F2B632] shrink-0" />
                    <span>
                      Active Strategy: <strong className="font-bold text-terracotta-700 dark:text-amber-300">{activePreferenceDescription}</strong>
                    </span>
                  </span>
                  <span className="text-[10px] text-stone-500 dark:text-stone-400 shrink-0">
                    Recommendations updated
                  </span>
                </div>
              )}
            </div>
          </div>

          {/* ================= 3b. TOP RECOMMENDED ENTRY WINDOWS ================= */}
          {topRecommendations.length > 0 ? (
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-emerald-800 dark:text-emerald-300 uppercase tracking-wider flex items-center gap-1.5 font-serif">
                  <span>⭐</span> Top Recommended Entry Windows
                  <span className="text-[10px] font-normal text-stone-500 dark:text-stone-400">
                    ({activePreferenceDescription})
                  </span>
                </span>
                <span className="text-[10px] text-stone-500 dark:text-stone-400 font-mono">
                  {selectedDate}
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                {topRecommendations.map((rec, i) => {
                  const isSelected = selectedSlot?.id === rec.id;
                  return (
                    <div
                      key={rec.id}
                      onClick={() => {
                        if (onSelectSlot) onSelectSlot(rec);
                      }}
                      className={`p-3.5 rounded-xl border text-xs cursor-pointer transition-all flex flex-col justify-between space-y-2 relative ${
                        isSelected
                          ? "bg-[#211A16] dark:bg-[#211A16] border-2 border-[#E85A16] dark:border-[#F2B632] ring-2 ring-[#E85A16]/25 shadow-lg"
                          : "bg-[#1A1412] dark:bg-[#1A1412] border border-[#382C25] dark:border-[#382C25] hover:border-emerald-500/60 hover:bg-[#211A16] shadow-xs"
                      }`}
                    >
                      {/* Selected Slot Header Indicator */}
                      {isSelected && (
                        <div className="flex items-center justify-between pb-1.5 border-b border-[#382C25]">
                          <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#E85A16] text-white flex items-center gap-1 shadow-xs">
                            <CheckCircle2 className="w-3 h-3" /> Selected Slot
                          </span>
                          <span className="text-[10px] font-bold text-[#F2B632]">✓ Active Selection</span>
                        </div>
                      )}

                      {/* Top Header: Time and Rank Badge */}
                      <div className="flex items-center justify-between gap-2">
                        <span className={`font-serif font-bold text-sm flex items-center gap-1.5 ${
                          isSelected ? "text-white dark:text-[#F4E8CE]" : "text-stone-200"
                        }`}>
                          <Clock className="w-3.5 h-3.5 text-emerald-400" />
                          {rec.startTime} – {rec.endTime}
                        </span>
                        <span
                          className={`text-[10px] font-bold px-2 py-0.5 rounded-full shrink-0 ${
                            i === 0
                              ? "bg-emerald-600 text-white"
                              : "bg-[#2C211B] text-[#F2B632] border border-[#523F33]"
                          }`}
                        >
                          #{i + 1} Best Match
                        </span>
                      </div>

                      {/* Data-Grounded Explanation */}
                      <p className={`text-[11px] leading-relaxed font-sans ${
                        isSelected ? "text-[#EADBBF] dark:text-[#EADBBF] font-medium" : "text-stone-400"
                      }`}>
                        {rec.recommendationReason}
                      </p>

                      {/* Criteria Highlights: Crowd, Temp, Seats */}
                      <div className="pt-2 border-t border-[#382C25] flex items-center justify-between text-[10px] font-medium">
                        <span className="flex items-center gap-1 font-bold text-emerald-400">
                          <span>👥</span> {rec.predictedOccupancyPercent}% Crowd
                        </span>
                        <span className="flex items-center gap-1 text-stone-200">
                          <span>🌡️</span> {rec.temperature}°C
                        </span>
                        <span className={`flex items-center gap-1 font-bold ${
                          isSelected ? "text-[#F2B632]" : "text-stone-200"
                        }`}>
                          <span>🎟️</span> {rec.seatsLeft} seats left
                        </span>
                      </div>

                      {/* Selection Status Prompt */}
                      <div className="pt-1 text-center">
                        {isSelected ? (
                          <span className="text-[11px] font-bold text-white bg-[#E85A16] py-1 px-3 rounded-lg flex items-center justify-center gap-1 shadow-xs">
                            <CheckCircle2 className="w-3.5 h-3.5" /> Selected for Reservation
                          </span>
                        ) : (
                          <span className="text-[10px] font-medium text-stone-400 hover:text-emerald-400 transition">
                            Click to select this window →
                          </span>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          ) : (
            // Notice when no slots match strict filter combination
            timeOfDay !== "all" && (
              <div className="p-4 rounded-xl bg-[#261E16] dark:bg-[#261E16] border border-amber-700/60 flex items-start gap-2.5 text-xs text-amber-200">
                <Info className="w-4 h-4 text-[#F2B632] shrink-0 mt-0.5" />
                <div className="space-y-1">
                  <p className="font-semibold text-white">
                    No open slots match "{activePreferenceDescription}" on {selectedDate}.
                  </p>
                  <p className="text-[11px] text-[#C5B7A1]">
                    Slots during this specific window may be fully booked or outside {effectiveSite?.name || "monument"} operating hours ({effectiveSite?.openingTime || "06:00 AM"} – {effectiveSite?.closingTime || "06:00 PM"}).
                  </p>
                  <button
                    type="button"
                    onClick={() => setTimeOfDay("all")}
                    className="mt-1 text-xs font-bold text-[#F2B632] hover:text-[#E85A16] underline cursor-pointer"
                  >
                    View All Day Available Windows →
                  </button>
                </div>
              </div>
            )
          )}

          {/* ================= 3c. COMPLETE SLOTS GRID ================= */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label className="text-xs font-semibold uppercase tracking-wider text-stone-200 flex items-center gap-1.5 font-serif">
                <Clock className="w-3.5 h-3.5 text-[#E85A16]" />
                2. Available Entry Windows
              </label>

              {effectiveSite?.openingTime && effectiveSite?.closingTime && (
                <span className="text-[11px] text-[#C5B7A1] flex items-center gap-1">
                  Hours: <strong className="font-mono text-white">{effectiveSite.openingTime} – {effectiveSite.closingTime}</strong>
                </span>
              )}
            </div>

            {loading ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
                {[1, 2, 3, 4, 5, 6].map((i) => (
                  <Skeleton key={i} className="h-32 w-full rounded-xl bg-[#241E1A]" />
                ))}
              </div>
            ) : error ? (
              <div className="p-4 bg-rose-950/40 text-rose-300 rounded-xl text-sm border border-rose-900">
                {error}
              </div>
            ) : slots.length === 0 ? (
              <div className="p-8 text-center bg-[#1A1412] dark:bg-[#1A1412] rounded-xl border border-dashed border-[#382C25]">
                <p className="text-sm text-[#8C7E72]">
                  No time slots are configured for {selectedDate}.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
                {slots.map((slot) => {
                  const isSelected = selectedSlot?.id === slot.id;
                  const isFull = slot.isFull || slot.status === "FULL" || slot.seatsLeft <= 0;
                  const isOutsideHours = slot.isOutsideHours;
                  const isUnavailable = isFull || isOutsideHours;

                  return (
                    <div
                      key={slot.id}
                      onClick={() => {
                        if (!isUnavailable && onSelectSlot) onSelectSlot(slot);
                      }}
                      className={`p-4 rounded-xl border text-left transition-all relative flex flex-col justify-between ${
                        isUnavailable
                          ? "opacity-60 bg-[#14100E] dark:bg-[#14100E] border-[#2C211B] cursor-not-allowed"
                          : isSelected
                          ? "bg-[#211A16] dark:bg-[#211A16] border-2 border-[#E85A16] dark:border-[#F2B632] ring-2 ring-[#E85A16]/25 shadow-xl cursor-pointer"
                          : "bg-[#1A1412] dark:bg-[#1A1412] border border-[#382C25] dark:border-[#382C25] hover:border-[#E85A16]/60 hover:bg-[#211A16] cursor-pointer shadow-xs"
                      }`}
                    >
                      {/* Selected Entry Window Ribbon */}
                      {isSelected && (
                        <div className="flex items-center justify-between pb-1.5 border-b border-[#382C25] mb-2">
                          <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#E85A16] text-white flex items-center gap-1 shadow-xs">
                            <CheckCircle2 className="w-3 h-3" /> Selected Entry Window
                          </span>
                          <span className="text-[10px] font-bold text-[#F2B632]">✓ Active Selection</span>
                        </div>
                      )}

                      <div className="space-y-2">
                        {/* Time & Status Badge */}
                        <div className="flex items-center justify-between gap-1">
                          <span className={`text-xs font-bold font-serif flex items-center gap-1.5 ${
                            isSelected ? "text-white dark:text-[#F4E8CE]" : "text-stone-200"
                          }`}>
                            <Clock className="w-3.5 h-3.5 text-[#E85A16] shrink-0" />
                            {slot.startTime} – {slot.endTime}
                          </span>
                          <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${slot.badgeClass}`}>
                            {slot.statusLabel}
                          </span>
                        </div>

                        {/* Crowd & Preference Match Chips */}
                        <div className="flex flex-wrap items-center gap-1 text-[10px]">
                          {/* Predicted Crowd Badge */}
                          <span
                            className="font-bold px-2 py-0.5 rounded-full flex items-center gap-1 bg-[#241E1A] border border-[#523F33]"
                            style={{
                              color: slot.crowdLevel?.badgeColor || "#d97706",
                            }}
                          >
                            👥 {slot.predictedOccupancyPercent}% Expected
                          </span>

                          {/* Temperature */}
                          <span className="px-1.5 py-0.5 rounded-full bg-[#241E1A] text-stone-200 border border-[#523F33] font-medium">
                            🌡️ {slot.temperature}°C
                          </span>

                          {/* Green Hour Indicator */}
                          {slot.isGreenHour && (
                            <span className="font-bold px-2 py-0.5 rounded-full bg-emerald-950 text-emerald-300 border border-emerald-700/60 flex items-center gap-0.5">
                              <Leaf className="w-2.5 h-2.5 text-emerald-400" /> Green Hour
                            </span>
                          )}

                          {/* Top Recommended Tag */}
                          {slot.isRecommended && (
                            <span className="font-bold px-2 py-0.5 rounded-full bg-amber-950 text-amber-300 border border-amber-700/60">
                              ★ Recommended
                            </span>
                          )}

                          {/* Matches User Preference Flag */}
                          {hasActivePreferences && slot.matchesActivePreferences && !slot.isRecommended && (
                            <span className="font-medium px-2 py-0.5 rounded-full bg-orange-950 text-orange-300 border border-orange-700/60">
                              ✓ Matches Filter
                            </span>
                          )}
                        </div>

                        {/* Detailed Nudge / Recommendation Context */}
                        {slot.greenHourNudge && (
                          <p className="text-[10px] text-emerald-400 font-semibold">
                            🌱 {slot.greenHourNudge}
                          </p>
                        )}
                      </div>

                      {/* Ticket Capacity & Availability Meter */}
                      <div className="pt-3 border-t border-[#382C25] mt-2 space-y-1">
                        <div className="flex items-center justify-between text-[11px] text-[#C5B7A1] font-medium">
                          <span>
                            {isOutsideHours ? (
                              <span className="text-[#8C7E72] italic">
                                {slot.outsideReason || "Outside Visiting Hours"}
                              </span>
                            ) : isFull ? (
                              <span className="text-rose-400 font-bold flex items-center gap-1">
                                <AlertCircle className="w-3 h-3" /> Sold Out
                              </span>
                            ) : (
                              <span>
                                <strong className={`font-bold ${isSelected ? "text-white dark:text-[#F4E8CE]" : "text-stone-200"}`}>
                                  {slot.seatsLeft}
                                </strong> seats left
                              </span>
                            )}
                          </span>
                          <span className="text-[#8C7E72] text-[10px] font-mono">
                            {slot.capacity} cap
                          </span>
                        </div>

                        {/* Visual Capacity Fill Bar */}
                        <div className="w-full bg-[#382C25] h-1.5 rounded-full overflow-hidden">
                          <div
                            className={`h-full transition-all duration-300 ${
                              isFull
                                ? "bg-rose-500"
                                : isOutsideHours
                                ? "bg-stone-500"
                                : slot.booked / slot.capacity >= 0.8
                                ? "bg-amber-500"
                                : "bg-emerald-500"
                            }`}
                            style={{
                              width: `${isOutsideHours ? 0 : Math.min(100, Math.round((slot.booked / slot.capacity) * 100))}%`,
                            }}
                          />
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
}
