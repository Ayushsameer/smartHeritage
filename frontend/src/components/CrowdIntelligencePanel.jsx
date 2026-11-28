// components/CrowdIntelligencePanel.jsx
// Comprehensive multi-factor crowd prediction intelligence panel
// Displays expected crowd level, peak occupancy %, visitor range, capacity throughput,
// transparent factor breakdown (weekday, festival, season, weather, baseline),
// best and peak visiting windows, prediction confidence indicator,
// and 1-click selectable alternative dates with lower predicted crowd.

"use client";

import React from "react";
import {
  Users,
  Activity,
  Calendar,
  Clock,
  Sparkles,
  TrendingDown,
  Sun,
  CloudSun,
  ShieldCheck,
  AlertTriangle,
  Info,
  Flame,
  ArrowRight,
  Database,
  History,
} from "lucide-react";

export function CrowdIntelligencePanel({
  forecastData,
  selectedDate,
  onSelectDate,
  siteName,
  isPastDate = false,
  className = "",
}) {
  if (!forecastData) return null;

  // Normalize API data structure
  const rawLevelKey =
    forecastData.crowdLevel?.key ||
    (typeof forecastData.crowdLevel === "string" ? forecastData.crowdLevel : "MODERATE");

  const expectedOccupancy =
    forecastData.occupancyPercent ?? forecastData.expectedOccupancyPercent ?? 50;

  const visitorRange =
    forecastData.estimatedVisitorsRange ||
    forecastData.dailyVisitorRange || {
      min: Math.round(expectedOccupancy * 45),
      max: Math.round(expectedOccupancy * 65),
    };

  const capacityVal =
    forecastData.capacity?.dailyThroughputCapacity ||
    forecastData.capacity?.maxSimultaneousCapacity ||
    forecastData.capacity ||
    15000;

  const bestWindow =
    forecastData.bestTime?.timeSlot ||
    forecastData.bestVisitingHours ||
    "08:00 AM – 10:00 AM";

  const peakWindow =
    forecastData.peakHours?.timeSlot ||
    forecastData.peakHours ||
    "12:00 PM – 02:00 PM";

  const isRecorded =
    Boolean(forecastData.isHistoricalRecorded || forecastData.isRecordedHistory);

  const confScore =
    forecastData.confidence?.score ?? forecastData.confidenceScore ?? 80;

  const confLabel =
    forecastData.confidence?.label ?? forecastData.confidenceLabel ?? "Model Estimate";

  const holidayInfo = forecastData.holiday || forecastData.activeFestival || {};
  const isFestival = Boolean(holidayInfo.isHoliday || forecastData.isFestivalDay);

  // Transform factors to a consistent array of 5 cards
  const factorsList = React.useMemo(() => {
    if (Array.isArray(forecastData.factors)) return forecastData.factors;
    if (typeof forecastData.factors === "object" && forecastData.factors !== null) {
      const f = forecastData.factors;
      const list = [];
      if (f.dayOfWeek) {
        list.push({
          factor: "Day of Week",
          impact: f.dayOfWeek.isWeekend ? "INCREASING" : "CALM",
          description: `${f.dayOfWeek.name} (${f.dayOfWeek.impactLabel || "Standard traffic"})`,
          weight: `${f.dayOfWeek.multiplier}x`,
        });
      }
      if (f.festival) {
        list.push({
          factor: "Festival / Holiday",
          impact: f.festival.isHoliday ? "INCREASING" : "NEUTRAL",
          description: f.festival.isHoliday
            ? `${f.festival.name}: ${f.festival.impactLabel}`
            : "Standard operating day (No holiday)",
          weight: `${f.festival.multiplier}x`,
        });
      }
      if (f.season) {
        list.push({
          factor: "Season / Climate",
          impact: f.season.isPeak ? "INCREASING" : "MODERATE",
          description: f.season.description || f.season.seasonName,
          weight: `${f.season.multiplier}x`,
        });
      }
      if (f.weather) {
        list.push({
          factor: "Weather Comfort",
          impact: f.weather.isRain ? "DECREASING" : "MODERATE",
          description: `${f.weather.temperature}°C • ${f.weather.description || f.weather.impactLabel}`,
          weight: `${Math.round(f.weather.comfortScore * 100)}% comfort`,
        });
      }
      if (f.historicalBaseline) {
        list.push({
          factor: "Historical Baseline",
          impact: isRecorded ? "RECORDED" : "BASELINE",
          description: f.historicalBaseline.description,
          weight: `${f.historicalBaseline.sampleRecordsCount || 100}+ records`,
        });
      }
      return list;
    }
    return [];
  }, [forecastData.factors, isRecorded]);

  // Level badge configuration
  const levelConfig = {
    LOW: {
      label: "Low Footfall",
      subLabel: "Pleasant & Serene",
      bg: "bg-emerald-500/15 border-emerald-500/40 text-emerald-400",
      accent: "#10b981",
    },
    MODERATE: {
      label: "Moderate Footfall",
      subLabel: "Comfortable Sightseeing",
      bg: "bg-amber-500/15 border-amber-500/40 text-amber-400",
      accent: "#f59e0b",
    },
    HIGH: {
      label: "High Footfall",
      subLabel: "Significant Queues",
      bg: "bg-orange-500/15 border-orange-500/40 text-orange-400",
      accent: "#f97316",
    },
    VERY_HIGH: {
      label: "Very High Footfall",
      subLabel: "Extreme Surge",
      bg: "bg-rose-500/15 border-rose-500/40 text-rose-400",
      accent: "#ef4444",
    },
  }[rawLevelKey] || {
    label: rawLevelKey,
    subLabel: "Estimated Traffic",
    bg: "bg-stone-500/15 border-stone-500/40 text-stone-300",
    accent: "#a8a29e",
  };

  // Format date for display
  const formattedDate = React.useMemo(() => {
    const raw = selectedDate || forecastData.date;
    if (!raw) return "";
    try {
      const [year, month, day] = raw.split("-").map(Number);
      const d = new Date(year, month - 1, day);
      return d.toLocaleDateString("en-US", {
        weekday: "long",
        year: "numeric",
        month: "long",
        day: "numeric",
      });
    } catch {
      return raw;
    }
  }, [selectedDate, forecastData.date]);

  const alternatives = forecastData.alternativeDates || [];

  return (
    <div
      className={`rounded-2xl bg-[#1c1815] border border-[#3d332a] text-[#f5ede4] p-4 sm:p-6 shadow-xl space-y-6 ${className}`}
    >
      {/* 1. Header Banner & Verification Badges */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 border-b border-[#332b23] pb-4">
        <div>
          <div className="flex items-center gap-2">
            <Activity className="w-4 h-4 text-[#e05a2a]" />
            <h3 className="font-serif text-base sm:text-lg font-bold text-[#f5ede4]">
              Intelligent Crowd Prediction
            </h3>
          </div>
          <p className="text-xs text-[#b9aaa0] mt-0.5">
            {siteName ? `${siteName} • ` : ""}
            <span className="text-[#f5ede4] font-medium">{formattedDate}</span>
          </p>
        </div>

        {/* Verification Status & Confidence Badges */}
        <div className="flex flex-wrap items-center gap-2">
          {isRecorded ? (
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold bg-cyan-950/80 text-cyan-300 border border-cyan-600/60 shadow-xs">
              <Database className="w-3 h-3 text-cyan-400" />
              HISTORICAL RECORDED (Archival Telemetry)
            </span>
          ) : (
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold bg-[#2e261f] text-[#f59e0b] border border-[#524335] shadow-xs">
              <Sparkles className="w-3 h-3 text-[#f59e0b]" />
              PREDICTIVE ESTIMATE
            </span>
          )}

          <span
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold border bg-amber-950/80 text-amber-300 border-amber-600/60"
            title="Multi-factor statistical model confidence"
          >
            <ShieldCheck className="w-3 h-3" />
            Confidence: {confScore}% ({confLabel})
          </span>
        </div>
      </div>

      {/* 2. Scheduled Weekly Closure Notice (if site is closed on this day) */}
      {forecastData.isClosed && (
        <div className="p-4 rounded-xl bg-rose-950/40 border border-rose-600/60 text-rose-200 text-xs flex items-start gap-3 shadow-md">
          <AlertTriangle className="w-5 h-5 text-rose-400 shrink-0 mt-0.5" />
          <div className="space-y-1">
            <h4 className="font-bold text-rose-300 text-sm uppercase tracking-wider">
              Monument Closed on This Day
            </h4>
            <p className="text-rose-100 leading-relaxed">
              {forecastData.closureReason || "This destination is closed for routine maintenance and preservation."}
            </p>
            <p className="text-xs text-rose-300 font-semibold pt-1">
              💡 Please select one of the recommended alternative open dates below.
            </p>
          </div>
        </div>
      )}

      {/* 2b. Past Date View-Only Warning Notice (if applicable) */}
      {!forecastData.isClosed && (isPastDate || isRecorded) && (
        <div className="p-3.5 rounded-xl bg-amber-950/30 border border-amber-600/40 text-amber-200 text-xs flex items-start gap-2.5">
          <History className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
          <div className="space-y-0.5">
            <span className="font-bold text-amber-300">
              Archival Gate Telemetry (View-Only Mode)
            </span>
            <p className="text-[#b9aaa0] leading-relaxed">
              This date is in the past. You are viewing verified archival crowd records from our
              on-site gate turnstile telemetry. New ticket bookings are disabled for historical dates.
            </p>
          </div>
        </div>
      )}

      {/* 3. Festival Surge Banner (if active holiday) */}
      {isFestival && holidayInfo.name && (
        <div className="p-3 rounded-xl bg-gradient-to-r from-amber-950/60 to-rose-950/40 border border-[#e05a2a]/40 flex items-center justify-between text-xs">
          <div className="flex items-center gap-2">
            <Flame className="w-4 h-4 text-[#f59e0b] shrink-0" />
            <div>
              <span className="font-bold text-[#f5ede4]">
                {holidayInfo.name}
              </span>
              <span className="text-[#b9aaa0] ml-1.5 hidden sm:inline">
                ({holidayInfo.isDestinationSpecific ? "Destination Special Surge" : "National Occasion"})
              </span>
            </div>
          </div>
          <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-[#e05a2a] text-white">
            +{Math.round(((holidayInfo.surgeMultiplier || holidayInfo.multiplier || 1.4) - 1) * 100)}% Surge Expected
          </span>
        </div>
      )}

      {/* 4. Top 4 Metric KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {/* Metric 1: Expected Crowd Level */}
        <div className={`p-3.5 rounded-xl border ${levelConfig.bg} flex flex-col justify-between`}>
          <div className="flex items-center justify-between text-xs">
            <span className="text-[11px] font-bold uppercase tracking-wider text-[#b9aaa0]">
              Crowd Level
            </span>
            <Activity className="w-3.5 h-3.5" style={{ color: levelConfig.accent }} />
          </div>
          <div className="mt-2">
            <span className="text-base sm:text-lg font-serif font-extrabold block" style={{ color: levelConfig.accent }}>
              {levelConfig.label}
            </span>
            <span className="text-[10px] text-[#94877f] font-medium block">
              {levelConfig.subLabel}
            </span>
          </div>
        </div>

        {/* Metric 2: Estimated Peak Occupancy */}
        <div className="p-3.5 rounded-xl bg-[#24201e] border border-[#3d332a] flex flex-col justify-between">
          <div className="flex items-center justify-between text-xs">
            <span className="text-[11px] font-bold uppercase tracking-wider text-[#b9aaa0]">
              Peak Occupancy
            </span>
            <span className="text-[11px] font-mono text-[#f59e0b] font-bold">
              {expectedOccupancy}%
            </span>
          </div>
          <div className="mt-2">
            <div className="text-base sm:text-lg font-mono font-extrabold text-[#f5ede4]">
              {expectedOccupancy}%
            </div>
            <div className="w-full bg-[#171412] h-1.5 rounded-full mt-1.5 overflow-hidden">
              <div
                className="h-full rounded-full transition-all duration-500"
                style={{
                  width: `${Math.min(100, expectedOccupancy)}%`,
                  backgroundColor: levelConfig.accent,
                }}
              />
            </div>
          </div>
        </div>

        {/* Metric 3: Expected Daily Visitors */}
        <div className="p-3.5 rounded-xl bg-[#24201e] border border-[#3d332a] flex flex-col justify-between">
          <div className="flex items-center justify-between text-xs">
            <span className="text-[11px] font-bold uppercase tracking-wider text-[#b9aaa0]">
              Est. Visitors
            </span>
            <Users className="w-3.5 h-3.5 text-[#b9aaa0]" />
          </div>
          <div className="mt-2">
            <div className="text-base sm:text-lg font-mono font-extrabold text-[#f5ede4]">
              {visitorRange.formatted || `${visitorRange.min?.toLocaleString()} – ${visitorRange.max?.toLocaleString()}`}
            </div>
            <span className="text-[10px] text-[#94877f] block">
              projected daily turnstile entries
            </span>
          </div>
        </div>

        {/* Metric 4: Daily Capacity Throughput */}
        <div className="p-3.5 rounded-xl bg-[#24201e] border border-[#3d332a] flex flex-col justify-between">
          <div className="flex items-center justify-between text-xs">
            <span className="text-[11px] font-bold uppercase tracking-wider text-[#b9aaa0]">
              Daily Capacity
            </span>
            <span className="text-[10px] font-mono text-[#94877f]">Safe Max</span>
          </div>
          <div className="mt-2">
            <div className="text-base sm:text-lg font-mono font-extrabold text-[#f5ede4]">
              {Number(capacityVal).toLocaleString()}
            </div>
            <span className="text-[10px] text-[#94877f] block">
              ASI safe visitor throughput
            </span>
          </div>
        </div>
      </div>

      {/* 5. Recommended Visiting Windows vs Peak Hours */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        {/* Best Visiting Window */}
        <div className="p-3.5 rounded-xl bg-emerald-950/20 border border-emerald-600/30 flex items-start gap-3">
          <div className="w-8 h-8 rounded-lg bg-emerald-900/60 text-emerald-400 flex items-center justify-center shrink-0 mt-0.5">
            <Clock className="w-4 h-4" />
          </div>
          <div className="space-y-0.5">
            <div className="flex items-center gap-1.5">
              <span className="text-xs font-bold uppercase tracking-wider text-emerald-400">
                Recommended Visiting Window
              </span>
              <span className="text-[9px] font-bold bg-emerald-600 text-white px-1.5 py-0.2 rounded-full">
                Green Hours
              </span>
            </div>
            <p className="text-sm font-bold text-[#f5ede4]">
              {bestWindow}
            </p>
            <p className="text-[11px] text-[#b9aaa0]">
              Shortest turnstile wait times, lowest heat index, and optimal photography conditions.
            </p>
          </div>
        </div>

        {/* Peak Congestion Window */}
        <div className="p-3.5 rounded-xl bg-rose-950/20 border border-rose-600/30 flex items-start gap-3">
          <div className="w-8 h-8 rounded-lg bg-rose-900/60 text-rose-400 flex items-center justify-center shrink-0 mt-0.5">
            <Flame className="w-4 h-4" />
          </div>
          <div className="space-y-0.5">
            <span className="text-xs font-bold uppercase tracking-wider text-rose-400">
              Peak Congestion Hours
            </span>
            <p className="text-sm font-bold text-[#f5ede4]">
              {peakWindow}
            </p>
            <p className="text-[11px] text-[#b9aaa0]">
              Expect heavy tourist footfall, extended ticket queues, and highest midday crowd density.
            </p>
          </div>
        </div>
      </div>

      {/* 5.5 Active Festival or Cultural Event Banner */}
      {isFestival && (
        <div className="p-3.5 rounded-xl bg-gradient-to-r from-amber-950/60 to-[#24201e] border border-amber-800/60 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-lg overflow-hidden shrink-0 bg-stone-800 border border-amber-600/30">
              <img
                src="/images/destinations/golden-temple.jpg"
                alt="Cultural Heritage Festival Celebration"
                className="w-full h-full object-cover"
                loading="lazy"
                onError={(e) => {
                  e.currentTarget.src = "/images/destinations/taj-mahal.jpg";
                }}
              />
            </div>
            <div>
              <div className="flex items-center gap-1.5 text-xs font-bold text-amber-300 font-serif">
                <Flame className="w-3.5 h-3.5 text-amber-400" />
                <span>Special Occasion: {holidayInfo.name || "Cultural Heritage Festival"}</span>
              </div>
              <p className="text-[11px] text-stone-300 mt-0.5">
                {holidayInfo.description || "Substantial footfall surge expected due to religious or national observances."}
              </p>
            </div>
          </div>
          <span className="text-[10px] font-mono font-bold px-2 py-1 rounded bg-amber-500/20 text-amber-300 border border-amber-500/40 shrink-0">
            +{Math.round(((holidayInfo.multiplier || 1.35) - 1) * 100)}% Surge
          </span>
        </div>
      )}

      {/* 6. Transparent Multi-Factor Breakdown */}
      {factorsList.length > 0 && (
        <div className="space-y-2.5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-[#b9aaa0] flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-[#f59e0b]" />
              Transparent Multi-Factor Crowd Weights
            </span>
            <span className="text-[11px] text-[#94877f]">
              ASI Heritage Telemetry
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2">
            {factorsList.map((factor, idx) => {
              const impactColor = {
                INCREASING: "text-rose-400 bg-rose-950/40 border-rose-800/60",
                MODERATE: "text-amber-400 bg-amber-950/40 border-amber-800/60",
                DECREASING: "text-emerald-400 bg-emerald-950/40 border-emerald-800/60",
                CALM: "text-emerald-400 bg-emerald-950/40 border-emerald-800/60",
                RECORDED: "text-cyan-400 bg-cyan-950/40 border-cyan-800/60",
                NEUTRAL: "text-stone-300 bg-stone-900 border-stone-700",
              }[factor.impact] || "text-stone-300 bg-stone-900 border-stone-700";

              return (
                <div
                  key={factor.factor || idx}
                  className="p-3 rounded-xl bg-[#24201e] border border-[#3d332a] flex flex-col justify-between space-y-1.5"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-bold text-[#f5ede4] truncate">
                      {factor.factor}
                    </span>
                    <span
                      className={`text-[9px] font-bold px-1.5 py-0.5 rounded border ${impactColor}`}
                    >
                      {factor.impact}
                    </span>
                  </div>
                  <p className="text-[10px] text-[#b9aaa0] leading-snug line-clamp-2">
                    {factor.description}
                  </p>
                  <div className="text-[10px] font-mono text-[#f59e0b] font-semibold pt-1 border-t border-[#332b23]">
                    {factor.weight}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* 7. Weather Horizon Transparency Notice (if present) */}
      {(forecastData.weather?.isEstimate || forecastData.weatherHorizonNotice) && (
        <div className="p-2.5 rounded-xl bg-[#24201e]/80 border border-[#3d332a] text-[11px] text-[#b9aaa0] flex items-center gap-2">
          <CloudSun className="w-3.5 h-3.5 text-[#f59e0b] shrink-0" />
          <span>
            <strong className="text-[#f5ede4]">Meteorological Transparency:</strong>{" "}
            {forecastData.weatherHorizonNotice ||
              "Predictions beyond 14 days use verified Historical Climate Estimates instead of live telemetry forecasts."}
          </span>
        </div>
      )}

      {/* 8. Contextual AI & Expert Tourist Advisory */}
      {(forecastData.advisory || forecastData.explanation) && (
        <div className="p-4 rounded-xl bg-[#24201e] border border-[#3d332a] text-xs space-y-3">
          <div className="flex items-center justify-between pb-1 border-b border-[#332b23]">
            <span className="font-bold text-[#f59e0b] uppercase tracking-wider text-[11px] flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-[#f59e0b]" />
              {forecastData.advisory?.isAiGenerated ? "AI Contextual Crowd Advisory" : "Heritage Crowd Advisory"}
            </span>
            <span className="text-[10px] text-[#94877f]">
              {forecastData.advisory?.source || "Multi-Factor Engine"}
            </span>
          </div>

          <p className="text-[#f5ede4] font-medium leading-relaxed">
            {forecastData.advisory?.summary || forecastData.explanation}
          </p>

          {Array.isArray(forecastData.advisory?.demandDrivers) && forecastData.advisory.demandDrivers.length > 0 && (
            <div className="space-y-1.5 pt-1">
              <span className="text-[10px] font-bold uppercase tracking-wider text-[#b9aaa0] block">
                Footfall Drivers on This Date:
              </span>
              <ul className="space-y-1 pl-4 list-disc text-[11px] text-[#b9aaa0]">
                {forecastData.advisory.demandDrivers.map((driver, idx) => (
                  <li key={idx} className="leading-snug">
                    {driver}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {forecastData.advisory?.visitingTip && (
            <div className="p-2.5 rounded-lg bg-emerald-950/30 border border-emerald-600/30 text-[11px] text-emerald-200">
              <strong className="text-emerald-300">💡 Tourist Tip:</strong> {forecastData.advisory.visitingTip}
            </div>
          )}

          {forecastData.verifiedDataset && (
            <div className="text-[10px] text-[#94877f] pt-1 border-t border-[#332b23]/50">
              <span>Verified Dataset Citation: </span>
              <span className="text-[#b9aaa0]">{forecastData.verifiedDataset.citation}</span>
            </div>
          )}
        </div>
      )}

      {/* 9. Recommended Alternative Dates with 1-Click Quick Select */}
      {alternatives.length > 0 && onSelectDate && (
        <div className="space-y-2.5 border-t border-[#332b23] pt-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-emerald-400 flex items-center gap-1.5">
              <TrendingDown className="w-3.5 h-3.5 text-emerald-400" />
              Recommended Alternative Dates (Lower Crowd)
            </span>
            <span className="text-[11px] text-[#94877f]">
              1-Click Date Switch
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
            {alternatives.map((alt) => (
              <button
                key={alt.dateStr}
                type="button"
                onClick={() => onSelectDate(alt.dateStr)}
                className="p-3 rounded-xl bg-[#24201e] hover:bg-[#302a27] border border-emerald-600/30 hover:border-emerald-500/60 text-left transition-all group flex flex-col justify-between space-y-2 cursor-pointer shadow-xs"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-[#f5ede4] group-hover:text-[#f59e0b] transition-colors">
                    {alt.dayName || alt.dateStr}
                  </span>
                  {(alt.calmerPercent || alt.deltaPercent) && (
                    <span className="text-[10px] font-bold px-1.5 py-0.5 rounded-full bg-emerald-950 border border-emerald-500/40 text-emerald-300">
                      -{alt.calmerPercent || Math.abs(alt.deltaPercent)}% crowd
                    </span>
                  )}
                </div>

                <div className="flex items-center justify-between text-[11px]">
                  <span className="text-[#b9aaa0] font-mono">
                    {alt.occupancyPercent}% occupancy
                  </span>
                  <span className="text-emerald-400 font-semibold flex items-center gap-1 text-[11px] group-hover:translate-x-0.5 transition-transform">
                    Select <ArrowRight className="w-3 h-3" />
                  </span>
                </div>
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
