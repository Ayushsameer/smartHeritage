// app/admin/live/page.js
// Admin Real-Time Crowd Telemetry Monitor & Mode Controller
// Continuously polls all destinations; supports HYBRID, SIMULATED, and REAL data modes;
// triggers high-visibility RED ALERTS when occupancy exceeds 85%.

"use client";

import React, { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import {
  Activity,
  AlertTriangle,
  Users,
  ArrowDownRight,
  ArrowUpRight,
  RefreshCw,
  Pause,
  Play,
  Flame,
  CheckCircle,
  ExternalLink,
  ShieldCheck,
  History,
  Sliders,
} from "lucide-react";
import { CrowdBadge } from "@/components/CrowdBadge";
import { Skeleton } from "@/components/ui/Skeleton";
import { Button } from "@/components/ui/Button";

export default function AdminLiveMonitorPage() {
  const [sitesData, setSitesData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isPolling, setIsPolling] = useState(true);
  const [lastRefreshed, setLastRefreshed] = useState(null);
  const [simulatingGate, setSimulatingGate] = useState(null);
  const [updatingMode, setUpdatingMode] = useState(null);
  const [clearingSite, setClearingSite] = useState(null);

  // Confirm Post-Closing Site Clearance via POST /api/admin/clearance
  const handleConfirmClearance = async (siteId) => {
    setClearingSite(siteId);
    try {
      const res = await fetch("/api/admin/clearance", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ siteId, action: "CLEARANCE_CONFIRMED" }),
      });
      if (res.ok) {
        await pollAllLiveSites();
      } else {
        const errData = await res.json();
        alert(errData.error || "Failed to confirm site clearance.");
      }
    } catch (e) {
      console.error("Clearance confirmation error:", e);
    } finally {
      setClearingSite(null);
    }
  };

  const pollAllLiveSites = useCallback(async () => {
    try {
      const res = await fetch("/api/sites");
      if (!res.ok) throw new Error("Failed to load sites");
      const data = await res.json();
      const allSites = data.sites || [];

      // Use authoritative enriched sites directly from crowdDataService
      setSitesData(allSites);
      setLastRefreshed(new Date());
    } catch (err) {
      console.error("Live monitor polling error:", err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    pollAllLiveSites();

    if (!isPolling) return;

    const interval = setInterval(() => {
      if (typeof document !== "undefined" && document.hidden) return;
      pollAllLiveSites();
    }, 3500);

    return () => clearInterval(interval);
  }, [isPolling, pollAllLiveSites]);

  // Simulate Turnstile Scan via POST /api/entry
  const handleSimulateScan = async (siteId, type) => {
    setSimulatingGate(`${siteId}-${type}`);
    try {
      const res = await fetch("/api/entry", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ siteId, type }),
      });
      if (res.ok) {
        await pollAllLiveSites();
      }
    } catch (err) {
      console.error("Gate simulation error:", err);
    } finally {
      setSimulatingGate(null);
    }
  };

  // Change Data Mode (SIMULATED | REAL | HYBRID)
  const handleChangeDataMode = async (siteId, newMode) => {
    setUpdatingMode(siteId);
    try {
      const res = await fetch("/api/admin/sites/mode", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ siteId, dataMode: newMode }),
      });
      if (res.ok) {
        await pollAllLiveSites();
      }
    } catch (e) {
      console.error(e);
    } finally {
      setUpdatingMode(null);
    }
  };

  const overloadedSites = sitesData.filter((s) => (s.occupancyPercent || 0) > 85);

  return (
    <div className="space-y-6">
      {/* Top Controls Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 bg-sandstone-100 dark:bg-stone-900 rounded-2xl border border-sandstone-200 dark:border-stone-800">
        <div className="flex items-center gap-3">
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
          <div>
            <h2 className="font-serif font-bold text-base text-stone-900 dark:text-stone-100 flex items-center gap-2">
              <Activity className="w-4 h-4 text-terracotta-600" /> Multi-Site Live Telemetry Stream
            </h2>
            <p className="text-[11px] text-stone-500">
              {isPolling ? "Streaming turnstile data every ~3.5s" : "Polling paused"}{" "}
              {lastRefreshed && `· Last updated ${lastRefreshed.toLocaleTimeString()}`}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <Link href="/admin/scan-history">
            <Button variant="outline" size="sm" className="text-xs">
              <History className="w-3.5 h-3.5 mr-1" /> Scan History
            </Button>
          </Link>
          <Link href="/admin/volunteers">
            <Button variant="outline" size="sm" className="text-xs">
              <ShieldCheck className="w-3.5 h-3.5 mr-1" /> Volunteers
            </Button>
          </Link>
          <Button
            variant="outline"
            size="sm"
            onClick={() => setIsPolling((prev) => !prev)}
          >
            {isPolling ? (
              <>
                <Pause className="w-3.5 h-3.5 mr-1" /> Pause
              </>
            ) : (
              <>
                <Play className="w-3.5 h-3.5 mr-1 text-emerald-600" /> Resume
              </>
            )}
          </Button>

          <Button
            variant="secondary"
            size="sm"
            onClick={pollAllLiveSites}
            title="Poll Immediately"
          >
            <RefreshCw className="w-3.5 h-3.5 mr-1" /> Refresh
          </Button>
        </div>
      </div>

      {/* CRITICAL OVER-CAPACITY RED ALERT BANNER (>85% Occupancy) */}
      {overloadedSites.length > 0 && (
        <div className="p-4 bg-rose-500 text-white rounded-2xl shadow-lg border-2 border-rose-600 animate-pulse space-y-2">
          <div className="flex items-center gap-2 text-sm font-extrabold uppercase tracking-wider">
            <Flame className="w-5 h-5 text-amber-300" />
            <span>Critical Capacity Alert – Regulatory Action Recommended</span>
          </div>
          <p className="text-xs text-rose-100">
            The following destinations have exceeded safe operational threshold
            (&gt;85% occupancy). Turnstiles should regulate or pause inbound entry:
          </p>
          <div className="flex flex-wrap gap-2 pt-1">
            {overloadedSites.map((site) => (
              <span
                key={site.id}
                className="inline-flex items-center gap-1.5 px-3 py-1 bg-white text-rose-700 font-bold text-xs rounded-full shadow-sm"
              >
                <AlertTriangle className="w-3.5 h-3.5" />
                {site.name}: {site.occupancyPercent}% Occupancy (
                {site.currentInside?.toLocaleString()} / {site.maxCapacity?.toLocaleString()})
              </span>
            ))}
          </div>
        </div>
      )}

      {/* Live Monitor Table */}
      <div className="bg-white dark:bg-stone-900 rounded-2xl border border-sandstone-200 dark:border-stone-800 shadow-sm overflow-hidden">
        {loading ? (
          <div className="p-6 space-y-3">
            {[1, 2, 3, 4].map((i) => (
              <Skeleton key={i} className="h-14 w-full" />
            ))}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-sandstone-50 dark:bg-stone-800 text-stone-500 uppercase text-[10px] border-b border-sandstone-200 dark:border-stone-800">
                <tr>
                  <th className="p-4">Destination</th>
                  <th className="p-4">Operating State</th>
                  <th className="p-4">Data Mode</th>
                  <th className="p-4">Crowd Density</th>
                  <th className="p-4">Inside Now / Capacity</th>
                  <th className="p-4">Verified vs Simulated</th>
                  <th className="p-4">Inflow Rate</th>
                  <th className="p-4 text-right">Gate Actions & Clearance</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-sandstone-100 dark:divide-stone-800 text-stone-700 dark:text-stone-300">
                {sitesData.map((site) => {
                  const currentOcc = site.occupancyPercentage ?? site.occupancyPercent ?? 0;
                  const currentCount = site.currentVisitors ?? site.currentInside ?? 0;
                  const maxCap = site.capacity ?? site.maxCapacity ?? 1;
                  const isCritical = currentOcc > 85;

                  return (
                    <tr
                      key={site.id || site.destinationId}
                      className={`transition-colors ${
                        isCritical
                          ? "bg-rose-50/70 dark:bg-rose-950/30"
                          : "hover:bg-sandstone-50/50 dark:hover:bg-stone-800/40"
                      }`}
                    >
                      {/* Destination name & link */}
                      <td className="p-4">
                        <div className="flex items-center gap-3">
                          <img
                            src={site.imageUrl}
                            alt={site.name || site.destinationName}
                            className="w-10 h-10 rounded-lg object-cover"
                          />
                          <div>
                            <Link
                              href={`/sites/${site.slug || site.destinationSlug}`}
                              className="font-bold text-stone-900 dark:text-stone-100 hover:text-terracotta-600 flex items-center gap-1"
                            >
                              {site.name || site.destinationName}
                              <ExternalLink className="w-3 h-3 text-stone-400" />
                            </Link>
                            <p className="text-[11px] text-stone-400">
                              {site.city}, {site.state}
                            </p>
                          </div>
                        </div>
                      </td>

                      {/* Operating State & Visiting Hours */}
                      <td className="p-4">
                        <div className="space-y-1">
                          <span
                            className={`inline-block px-2 py-0.5 text-[10px] font-bold rounded-full uppercase ${
                              site.operatingState === "OPEN"
                                ? "bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300"
                                : site.operatingState === "CLOSING_SOON"
                                ? "bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300"
                                : site.operatingState === "CLOSED_CLEARANCE"
                                ? "bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300 animate-pulse"
                                : site.operatingState === "CLOSED_UNVERIFIED"
                                ? "bg-rose-100 text-rose-800 dark:bg-rose-950/60 dark:text-rose-300"
                                : "bg-slate-100 text-slate-800 dark:bg-slate-800 dark:text-slate-300"
                            }`}
                          >
                            {site.operatingState ? site.operatingState.replace(/_/g, " ") : "OPEN"}
                          </span>
                          <p className="text-[10px] text-stone-400 font-mono">
                            {site.openingTime || "06:00 AM"} – {site.closingTime || "06:00 PM"}
                          </p>
                        </div>
                      </td>

                      {/* Data Mode Switcher Dropdown */}
                      <td className="p-4">
                        <select
                          value={site.dataMode || "HYBRID"}
                          disabled={updatingMode === (site.id || site.destinationId)}
                          onChange={(e) => handleChangeDataMode(site.id || site.destinationId, e.target.value)}
                          className="px-2 py-1 text-[11px] font-bold rounded-lg border bg-sandstone-50 dark:bg-stone-800 border-sandstone-300 dark:border-stone-700 text-stone-800 dark:text-stone-200"
                        >
                          <option value="HYBRID">HYBRID</option>
                          <option value="REAL">REAL ONLY</option>
                          <option value="SIMULATED">SIMULATED</option>
                        </select>
                      </td>

                      {/* Crowd Badge */}
                      <td className="p-4">
                        <CrowdBadge
                          occupancyPercent={currentOcc}
                          level={site.crowdCategory || site.crowdLevel}
                          size="sm"
                        />
                      </td>

                      {/* Inside Now with progress bar */}
                      <td className="p-4">
                        <div className="space-y-1">
                          <div className="flex items-baseline gap-1.5 font-mono">
                            <span
                              className={`text-sm font-bold ${
                                isCritical
                                  ? "text-rose-600 dark:text-rose-400 font-extrabold"
                                  : "text-stone-900 dark:text-stone-100"
                              }`}
                            >
                              {currentCount.toLocaleString()}
                            </span>
                            <span className="text-stone-400 text-[11px]">
                              / {maxCap.toLocaleString()} ({currentOcc}%)
                            </span>
                          </div>
                          <div className="w-28 bg-sandstone-200 dark:bg-stone-800 h-1.5 rounded-full overflow-hidden">
                            <div
                              className={`h-full transition-all duration-300 ${
                                isCritical
                                  ? "bg-rose-500"
                                  : currentOcc > 60
                                  ? "bg-orange-500"
                                  : "bg-emerald-500"
                              }`}
                              style={{ width: `${currentOcc}%` }}
                            />
                          </div>
                        </div>
                      </td>

                      {/* Verified vs Simulated footfall counts */}
                      <td className="p-4">
                        <div className="space-y-0.5 text-[11px]">
                          <p className="text-emerald-600 font-semibold flex items-center gap-1">
                            <span>✓ Verified:</span>
                            <span className="font-mono font-bold">
                              {(site.verifiedEntriesToday || 0).toLocaleString()}
                            </span>
                          </p>
                          <p className="text-stone-400 flex items-center gap-1">
                            <span>~ Simulated:</span>
                            <span className="font-mono">
                              {(site.simulatedEntriesToday || 0).toLocaleString()}
                            </span>
                          </p>
                        </div>
                      </td>

                      {/* Rate per minute */}
                      <td className="p-4 font-mono font-semibold text-stone-700 dark:text-stone-300">
                        +{site.ratePerMinute || 2}/min
                      </td>

                      {/* Interactive Gate Trigger & Clearance Controls */}
                      <td className="p-4 text-right">
                        <div className="inline-flex items-center gap-1.5">
                          {(site.operatingState === "CLOSED_CLEARANCE" || site.operatingState === "CLOSED_UNVERIFIED" || currentCount > 0) && (
                            <button
                              type="button"
                              disabled={clearingSite === (site.id || site.destinationId)}
                              onClick={() => handleConfirmClearance(site.id || site.destinationId)}
                              className="px-2.5 py-1 text-[11px] font-bold rounded-md bg-stone-800 text-white hover:bg-stone-700 transition active:scale-95 disabled:opacity-50"
                              title="Confirm physical visitor clearance (zero remaining visitors)"
                            >
                              {clearingSite === (site.id || site.destinationId) ? "Clearing..." : "Clear Site"}
                            </button>
                          )}
                          <button
                            type="button"
                            disabled={simulatingGate === `${site.id}-ENTRY` || (site.operatingState && site.operatingState.startsWith("CLOSED_"))}
                            onClick={() => handleSimulateScan(site.id, "ENTRY")}
                            className="px-2.5 py-1 text-[11px] font-bold rounded-md bg-emerald-100 hover:bg-emerald-200 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300 border border-emerald-300 dark:border-emerald-700 transition active:scale-95 disabled:opacity-40"
                            title={site.operatingState?.startsWith("CLOSED_") ? "Admissions closed for the day" : "Simulate visitor passing inbound turnstile"}
                          >
                            +1 In
                          </button>
                          <button
                            type="button"
                            disabled={simulatingGate === `${site.id}-EXIT`}
                            onClick={() => handleSimulateScan(site.id, "EXIT")}
                            className="px-2.5 py-1 text-[11px] font-bold rounded-md bg-amber-100 hover:bg-amber-200 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300 border border-amber-300 dark:border-amber-700 transition active:scale-95 disabled:opacity-50"
                            title="Simulate visitor passing exit turnstile"
                          >
                            +1 Out
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
