// components/LiveCounter.jsx
// Displays real-time visitor metrics, gate telemetry, and 30-point live line chart
// Polled automatically every 3.5 seconds via useLiveStats hook
// "use client" is required for interval polling and interactive charting

"use client";

import React from "react";
import {
  AreaChart,
  Area,
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
  ReferenceLine,
} from "recharts";
import {
  Users,
  ArrowDownRight,
  ArrowUpRight,
  Activity,
  Play,
  Pause,
  RefreshCw,
  Gauge,
  Hourglass,
  Clock,
  Flame,
  AlertTriangle,
  ShieldAlert,
} from "lucide-react";
import { useLiveStats } from "@/hooks/useLiveStats";
import { CrowdBadge } from "./CrowdBadge";
import { DataSourceBadge } from "./DataSourceBadge";
import { Skeleton } from "./ui/Skeleton";

export function LiveCounter({ siteId }) {
  const {
    stats,
    loading,
    error,
    isPolling,
    togglePolling,
    refetch,
    lastUpdated,
  } = useLiveStats(siteId, 3500);

  // Client-side rolling telemetry buffer of latest 30 points
  const [streamHistory, setStreamHistory] = React.useState([]);

  // Initialize or re-initialize streamHistory when siteId changes or on first data load
  React.useEffect(() => {
    if (stats?.historySeries && stats.historySeries.length > 0) {
      setStreamHistory(stats.historySeries);
    }
  }, [siteId]);

  // Append new incoming telemetry points on each active poll to maintain genuine streaming rolling window
  React.useEffect(() => {
    if (!stats || !isPolling) return;

    setStreamHistory((prevHistory) => {
      // If empty, initialize with server's 30 points
      if (!prevHistory || prevHistory.length === 0) {
        return stats.historySeries || [];
      }

      const latestTime = lastUpdated
        ? lastUpdated.toLocaleTimeString([], {
            hour: "2-digit",
            minute: "2-digit",
            second: "2-digit",
          })
        : new Date().toLocaleTimeString([], {
            hour: "2-digit",
            minute: "2-digit",
            second: "2-digit",
          });

      // Avoid appending duplicate timestamp if poll fired without time advance
      const lastPoint = prevHistory[prevHistory.length - 1];
      if (
        lastPoint &&
        lastPoint.time === latestTime &&
        lastPoint.visitors === stats.currentInside
      ) {
        return prevHistory;
      }

      const newPoint = {
        time: latestTime,
        visitors: stats.currentInside,
        capacity: stats.maxCapacity,
        occupancy: stats.occupancyPercent,
      };

      // Maintain rolling window of exactly latest 30 telemetry cycles
      return [...prevHistory.slice(-29), newPoint];
    });
  }, [stats, isPolling, lastUpdated]);

  if (loading && !stats) {
    return (
      <div className="space-y-4">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map((i) => (
            <Skeleton key={i} className="h-28 w-full" />
          ))}
        </div>
        <Skeleton className="h-64 w-full" />
      </div>
    );
  }

  if (error && !stats) {
    return (
      <div className="p-6 bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 rounded-xl text-center">
        <p className="text-rose-700 dark:text-rose-400 font-medium">
          Unable to fetch real-time telemetry: {error}
        </p>
        <button
          onClick={refetch}
          className="mt-3 text-xs font-semibold text-rose-800 dark:text-rose-300 underline"
        >
          Try Reconnecting
        </button>
      </div>
    );
  }

  const {
    currentInside,
    maxCapacity,
    occupancyPercent,
    crowdLevel,
    entriesToday,
    exitsToday,
    verifiedEntriesToday,
    verifiedExitsToday,
    simulatedEntriesToday,
    sourceLabel,
    dataMode = "HYBRID",
    ratePerMinute,
    peakHourToday,
    estimatedQueue,
    estimatedWaitMinutes,
    alertState,
    alertMessage,
    historySeries,
  } = stats;

  return (
    <div className="space-y-6">
      {/* Operating State & Clearance Banner */}
      {stats?.operatingState && stats.operatingState !== "OPEN" && (
        <div
          className={`p-4 rounded-2xl border flex items-center justify-between gap-3 shadow-md ${
            stats.operatingState === "CLOSING_SOON"
              ? "bg-amber-50 dark:bg-amber-950/70 border-amber-400 text-amber-900 dark:text-amber-200"
              : stats.operatingState === "CLOSED_CLEARANCE"
              ? "bg-amber-50 dark:bg-amber-950/70 border-amber-500 text-amber-900 dark:text-amber-200 animate-pulse"
              : stats.operatingState === "CLOSED_UNVERIFIED"
              ? "bg-rose-50 dark:bg-rose-950/70 border-rose-500 text-rose-900 dark:text-rose-200"
              : stats.operatingState === "TEMPORARILY_CLOSED"
              ? "bg-rose-50 dark:bg-rose-950/70 border-rose-500 text-rose-900 dark:text-rose-200"
              : "bg-slate-100 dark:bg-slate-900/80 border-slate-300 dark:border-slate-700 text-slate-800 dark:text-slate-200"
          }`}
        >
          <div className="flex items-center gap-3">
            <div
              className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                stats.operatingState === "CLOSED_EMPTY"
                  ? "bg-slate-600 text-white"
                  : stats.operatingState === "CLOSING_SOON" || stats.operatingState === "CLOSED_CLEARANCE"
                  ? "bg-amber-600 text-white"
                  : "bg-rose-600 text-white"
              }`}
            >
              <Clock className="w-6 h-6" />
            </div>
            <div>
              <span className="text-[11px] font-bold uppercase tracking-widest block font-mono">
                {stats.operatingState.replace(/_/g, " ")}
              </span>
              <p className="text-sm font-serif font-bold">
                {stats.operatingStatusMessage || "Site is currently outside visiting hours."}
              </p>
              <p className="text-xs opacity-90">
                Official Visiting Hours: {stats.openingTime || "06:00 AM"} – {stats.closingTime || "06:00 PM"}
                {stats.admissionCutoffTime && ` · Admissions Cutoff: ${stats.admissionCutoffTime}`}
              </p>
            </div>
          </div>
          <span className="text-xs font-bold uppercase px-3 py-1 rounded-full bg-black/10 dark:bg-white/10 shrink-0">
            {stats.operatingLabel || stats.operatingState}
          </span>
        </div>
      )}

      {/* 70% and 85% Live Capacity Alert Banners */}
      {occupancyPercent >= 85 ? (
        <div className="p-4 bg-rose-50 dark:bg-rose-950/70 border-2 border-rose-500 rounded-2xl flex items-center justify-between gap-3 text-rose-900 dark:text-rose-200 shadow-md animate-pulse">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-rose-600 text-white flex items-center justify-center shrink-0">
              <ShieldAlert className="w-6 h-6" />
            </div>
            <div>
              <span className="text-[11px] font-bold uppercase tracking-widest text-rose-600 dark:text-rose-400 block font-mono">
                CRITICAL CAPACITY RED ALERT (&gt;85%)
              </span>
              <p className="text-sm font-serif font-bold">
                {alertMessage || "Monument is operating above 85% capacity. Turnstile gate metering active."}
              </p>
              <p className="text-xs text-rose-700 dark:text-rose-300">
                Turnstiles are pausing entry waves. Consider exploring recommended alternative sites.
              </p>
            </div>
          </div>
          <DataSourceBadge type="LIVE" size="xs" />
        </div>
      ) : occupancyPercent >= 70 ? (
        <div className="p-3.5 bg-amber-50 dark:bg-amber-950/60 border border-amber-300 dark:border-amber-700 rounded-2xl flex items-center justify-between gap-3 text-amber-900 dark:text-amber-200">
          <div className="flex items-center gap-2.5">
            <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0" />
            <div>
              <span className="text-xs font-bold font-serif">
                Crowd Notice (&gt;70% Capacity): Elevated Footfall
              </span>
              <p className="text-[11px] text-amber-700 dark:text-amber-300">
                Gate wait times currently ~{estimatedWaitMinutes ?? 8} mins.
              </p>
            </div>
          </div>
          <DataSourceBadge type="LIVE" size="xs" />
        </div>
      ) : null}

      {/* Header bar with LIVE pulse & Controls */}
      <div className="flex flex-wrap items-center justify-between gap-3 p-3 bg-sandstone-100 dark:bg-stone-800/60 rounded-xl border border-sandstone-200 dark:border-stone-700/60">
        <div className="flex flex-wrap items-center gap-2.5">
          <span className="relative flex h-3 w-3">
            <span
              className={`animate-ping absolute inline-flex h-full w-full rounded-full opacity-75 ${
                isPolling ? "bg-emerald-400" : "bg-stone-400"
              }`}
            />
            <span
              className={`relative inline-flex rounded-full h-3 w-3 ${
                isPolling ? "bg-emerald-500" : "bg-stone-500"
              }`}
            />
          </span>
          <span className="text-xs font-bold uppercase tracking-wider text-stone-800 dark:text-stone-200">
            {isPolling ? "Live Sensor Stream (Active)" : "Stream Paused"}
          </span>
          <DataSourceBadge
            type={stats?.activeSource === "ACTUAL" ? "LIVE" : stats?.activeSource === "SIMULATED" ? "SIMULATED" : (dataMode === "REAL" ? "LIVE" : "SIMULATED")}
            size="xs"
          />
          <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-sandstone-200 dark:bg-stone-700 text-terracotta-700 dark:text-terracotta-300">
            Mode: {dataMode || "HYBRID"}{stats?.isFallback ? " (Fallback: SIMULATED)" : stats?.activeSource === "ACTUAL" ? " (Verified Sensor)" : ""}
          </span>
          {lastUpdated && (
            <span className="text-[11px] text-stone-500 dark:text-stone-400">
              · Synced {lastUpdated.toLocaleTimeString()}
            </span>
          )}
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={togglePolling}
            className="flex items-center gap-1.5 px-3 py-1 text-xs font-medium bg-white dark:bg-stone-900 border border-sandstone-300 dark:border-stone-700 rounded-lg text-stone-700 dark:text-stone-300 hover:bg-sandstone-50 dark:hover:bg-stone-800 transition"
          >
            {isPolling ? (
              <>
                <Pause className="w-3.5 h-3.5 text-amber-600" /> Pause
              </>
            ) : (
              <>
                <Play className="w-3.5 h-3.5 text-emerald-600" /> Resume
              </>
            )}
          </button>
          <button
            type="button"
            onClick={refetch}
            title="Force immediate poll"
            className="p-1.5 bg-white dark:bg-stone-900 border border-sandstone-300 dark:border-stone-700 rounded-lg text-stone-600 dark:text-stone-300 hover:bg-sandstone-50 transition"
          >
            <RefreshCw className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Primary KPI Metrics Grid (6 Metrics) */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3.5">
        {/* Metric 1: Inside Now */}
        <div className="bg-white dark:bg-stone-900 border border-sandstone-200 dark:border-stone-800 rounded-xl p-3.5 shadow-sm relative overflow-hidden">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-medium text-stone-500 dark:text-stone-400">
              Inside Destination
            </span>
            <Users className="w-3.5 h-3.5 text-terracotta-600 dark:text-terracotta-400" />
          </div>
          <div className="mt-1 flex items-baseline gap-1">
            <span className="text-2xl font-extrabold text-stone-900 dark:text-stone-100 font-serif">
              {currentInside.toLocaleString()}
            </span>
          </div>
          <div className="mt-2 flex items-center justify-between">
            <CrowdBadge occupancyPercent={occupancyPercent} size="sm" />
          </div>
        </div>

        {/* Metric 2: Occupancy Gauge */}
        <div className="bg-white dark:bg-stone-900 border border-sandstone-200 dark:border-stone-800 rounded-xl p-3.5 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-medium text-stone-500 dark:text-stone-400">
              Occupancy Rate
            </span>
            <Gauge className="w-3.5 h-3.5 text-emerald-600" />
          </div>
          <div className="mt-1 flex items-baseline gap-1">
            <span className="text-2xl font-extrabold font-serif" style={{ color: crowdLevel.badgeColor }}>
              {occupancyPercent}%
            </span>
            <span className="text-[10px] text-stone-400">of {maxCapacity}</span>
          </div>
          <div className="mt-2.5 w-full bg-sandstone-200 dark:bg-stone-800 h-1.5 rounded-full overflow-hidden">
            <div
              className="h-full rounded-full transition-all duration-500"
              style={{
                width: `${occupancyPercent}%`,
                backgroundColor: crowdLevel.badgeColor,
              }}
            />
          </div>
        </div>

        {/* Metric 3: Estimated Wait Time (Novelty) */}
        <div className="bg-white dark:bg-stone-900 border border-sandstone-200 dark:border-stone-800 rounded-xl p-3.5 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-medium text-stone-500 dark:text-stone-400">
              Est. Gate Queue
            </span>
            <Hourglass className="w-3.5 h-3.5 text-indigo-600" />
          </div>
          <div className="mt-1 flex items-baseline gap-1">
            <span className="text-2xl font-extrabold font-serif text-indigo-700 dark:text-indigo-400">
              ~{estimatedWaitMinutes ?? 3}m
            </span>
            <span className="text-[10px] text-stone-400">wait</span>
          </div>
          <div className="mt-2 flex items-center justify-between text-[10px] text-stone-500">
            <span>~{estimatedQueue ?? 12} in line</span>
            <DataSourceBadge type="ESTIMATED" size="xs" />
          </div>
        </div>

        {/* Metric 4: Peak Hour Today */}
        <div className="bg-white dark:bg-stone-900 border border-sandstone-200 dark:border-stone-800 rounded-xl p-3.5 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-medium text-stone-500 dark:text-stone-400">
              Peak Surge Hour
            </span>
            <Flame className="w-3.5 h-3.5 text-amber-500" />
          </div>
          <div className="mt-1">
            <span className="text-lg font-bold font-serif text-stone-900 dark:text-stone-100">
              {peakHourToday || "12:00 PM"}
            </span>
          </div>
          <div className="mt-2 text-[10px] text-stone-500 flex items-center justify-between">
            <span>Highest footfall</span>
            <DataSourceBadge type="HISTORICAL" size="xs" />
          </div>
        </div>

        {/* Metric 5: Total Entries Today */}
        <div className="bg-white dark:bg-stone-900 border border-sandstone-200 dark:border-stone-800 rounded-xl p-3.5 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-medium text-stone-500 dark:text-stone-400">
              Turnstile Entries
            </span>
            <ArrowDownRight className="w-3.5 h-3.5 text-emerald-600" />
          </div>
          <div className="mt-1 flex items-baseline gap-1.5">
            <span className="text-2xl font-extrabold text-stone-900 dark:text-stone-100 font-serif">
              {entriesToday.toLocaleString()}
            </span>
            <span className="text-[10px] text-emerald-600 font-bold">
              +{ratePerMinute}/m
            </span>
          </div>
          <div className="mt-2 flex items-center justify-between text-[10px] text-stone-500">
            <span>Verified: <strong className="text-emerald-700 dark:text-emerald-400 font-semibold">{verifiedEntriesToday ?? 0}</strong></span>
          </div>
        </div>

        {/* Metric 6: Exits Today */}
        <div className="bg-white dark:bg-stone-900 border border-sandstone-200 dark:border-stone-800 rounded-xl p-3.5 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-medium text-stone-500 dark:text-stone-400">
              Turnstile Exits
            </span>
            <ArrowUpRight className="w-3.5 h-3.5 text-amber-600" />
          </div>
          <div className="mt-1">
            <span className="text-2xl font-extrabold text-stone-900 dark:text-stone-100 font-serif">
              {exitsToday.toLocaleString()}
            </span>
          </div>
          <div className="mt-2 flex items-center justify-between text-[10px] text-stone-500">
            <span>Net: <strong className="text-stone-800 dark:text-stone-200 font-bold">{Math.max(0, entriesToday - exitsToday)}</strong></span>
          </div>
        </div>
      </div>

      {/* Real-Time Telemetry Stream Chart (Last 30 cycles) */}
      {(() => {
        const chartData = streamHistory.length > 0 ? streamHistory : (historySeries || []);
        const visitorValues = chartData.map((d) => d.visitors);
        const minVal = visitorValues.length > 0 ? Math.min(...visitorValues) : currentInside;
        const maxVal = visitorValues.length > 0 ? Math.max(...visitorValues) : currentInside;
        const valRange = maxVal - minVal;

        // Dynamic auto-scaling domain with padding to show clear, responsive visitor fluctuations
        const padding = Math.max(25, Math.round(valRange * 0.25) || 25);
        const yMin = Math.max(0, Math.floor((minVal - padding) / 10) * 10);
        const yMax = Math.min(maxCapacity, Math.ceil((maxVal + padding) / 10) * 10);

        // Safety: Ensure yMin and yMax are never equal
        const safeYMin = yMin === yMax ? Math.max(0, yMin - 25) : yMin;
        const safeYMax = yMin === yMax ? yMax + 25 : yMax;

        return (
          <div className="bg-white dark:bg-stone-900 border border-sandstone-200 dark:border-stone-800 rounded-xl p-4 shadow-sm">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-4">
              <div>
                <h4 className="text-sm font-semibold text-stone-900 dark:text-stone-100 flex items-center gap-2">
                  <Activity className="w-4 h-4 text-terracotta-600" /> Real-Time
                  Occupancy Stream (Last 30 Telemetry Cycles)
                </h4>
                <div className="flex flex-wrap items-center gap-2 mt-1">
                  <span className="text-xs text-stone-500 dark:text-stone-400">
                    Live telemetry stream ({safeYMin.toLocaleString()} – {safeYMax.toLocaleString()} visitors)
                  </span>
                  <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-sandstone-200 dark:bg-stone-800 text-stone-700 dark:text-stone-300">
                    Total Capacity: {maxCapacity.toLocaleString()} ({occupancyPercent}% Occupancy)
                  </span>
                </div>
              </div>
              <div className="text-xs text-stone-500 flex items-center gap-2">
                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-terracotta-50 dark:bg-terracotta-950/60 border border-terracotta-200 dark:border-terracotta-800 font-bold text-xs text-terracotta-700 dark:text-terracotta-300">
                  <span className="w-2 h-2 rounded-full bg-terracotta-600 animate-pulse" />
                  Latest: {currentInside.toLocaleString()} ({occupancyPercent}%)
                </span>
              </div>
            </div>

            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart
                  data={chartData}
                  margin={{ top: 10, right: 10, left: -10, bottom: 0 }}
                >
                  <defs>
                    <linearGradient id="liveOccupancyGradient" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#c84c27" stopOpacity={0.25} />
                      <stop offset="95%" stopColor="#c84c27" stopOpacity={0.0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid
                    strokeDasharray="3 3"
                    stroke="#888888"
                    opacity={0.15}
                  />
                  <XAxis
                    dataKey="time"
                    stroke="#888888"
                    fontSize={10}
                    tickLine={false}
                    interval={4}
                  />
                  <YAxis
                    stroke="#888888"
                    fontSize={10}
                    tickLine={false}
                    domain={[safeYMin, safeYMax]}
                    tickFormatter={(val) => val.toLocaleString()}
                  />
                  <Tooltip
                    content={({ active, payload }) => {
                      if (active && payload && payload.length) {
                        const item = payload[0].payload;
                        return (
                          <div className="bg-white dark:bg-stone-900 border border-sandstone-300 dark:border-stone-700 p-2.5 rounded-xl shadow-lg text-xs space-y-1">
                            <p className="font-semibold text-stone-900 dark:text-stone-100 flex items-center gap-1.5">
                              <Clock className="w-3.5 h-3.5 text-stone-400" />
                              {item.time}
                            </p>
                            <p className="text-terracotta-600 dark:text-terracotta-400 font-bold text-sm">
                              Inside: {item.visitors.toLocaleString()} visitors
                            </p>
                            <div className="flex items-center justify-between gap-4 text-stone-500 text-[11px] pt-1 border-t border-sandstone-200 dark:border-stone-800">
                              <span>Occupancy:</span>
                              <span className="font-semibold text-stone-700 dark:text-stone-300">
                                {item.occupancy}%
                              </span>
                            </div>
                            <div className="flex items-center justify-between gap-4 text-stone-500 text-[11px]">
                              <span>Site Capacity:</span>
                              <span>{maxCapacity.toLocaleString()}</span>
                            </div>
                          </div>
                        );
                      }
                      return null;
                    }}
                  />
                  {maxCapacity <= safeYMax && (
                    <ReferenceLine
                      y={maxCapacity}
                      stroke="#e11d48"
                      strokeDasharray="4 4"
                      label={{ value: "Max Capacity", fill: "#e11d48", fontSize: 9, position: "top" }}
                    />
                  )}
                  <Area
                    type="monotone"
                    dataKey="visitors"
                    stroke="#c84c27"
                    strokeWidth={2.5}
                    fill="url(#liveOccupancyGradient)"
                    dot={false}
                    isAnimationActive={false}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>
        );
      })()}
    </div>
  );
}
