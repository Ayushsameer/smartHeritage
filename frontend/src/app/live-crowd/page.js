// app/live-crowd/page.js
// Tourist Live Crowd Monitor
// Allows visitors to view real-time occupancy across all 8 destinations simultaneously

"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { Activity, AlertTriangle, Users, TrendingDown, ArrowRight, RefreshCw } from "lucide-react";
import { CrowdBadge } from "@/components/CrowdBadge";
import { Skeleton } from "@/components/ui/Skeleton";
import { Button } from "@/components/ui/Button";

export default function LiveCrowdPage() {
  const [sites, setSites] = useState([]);
  const [loading, setLoading] = useState(true);
  const [lastRefreshed, setLastRefreshed] = useState(null);

  const fetchLiveSites = async () => {
    try {
      const res = await fetch("/api/sites");
      if (!res.ok) throw new Error("Failed to load destinations");
      const data = await res.json();
      setSites(data.sites || []);
      setLastRefreshed(new Date());
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLiveSites();
    const interval = setInterval(fetchLiveSites, 4000);
    return () => clearInterval(interval);
  }, []);

  const criticalSites = sites.filter((s) => (s.occupancyPercent ?? s.occupancyPercentage ?? 0) > 85);
  const leastCrowded = [...sites].sort((a, b) => (a.occupancyPercent ?? a.occupancyPercentage ?? 0) - (b.occupancyPercent ?? b.occupancyPercentage ?? 0));

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 text-xs font-bold text-terracotta-600 uppercase tracking-wider mb-1">
            <Activity className="w-4 h-4" /> Live Turnstile Telemetry
          </div>
          <h1 className="text-3xl font-serif font-bold text-stone-900 dark:text-stone-100">
            Real-Time Destination Footfall
          </h1>
          <p className="text-xs text-stone-500 mt-1">
            Instant crowd telemetry streamed from automated gate scanners every 4 seconds.
            {lastRefreshed && ` · Synced at ${lastRefreshed.toLocaleTimeString()}`}
          </p>
        </div>

        <Button variant="outline" size="sm" onClick={fetchLiveSites}>
          <RefreshCw className="w-3.5 h-3.5 mr-1.5" /> Refresh Now
        </Button>
      </div>

      {/* Critical Alert Warning if any site >85% */}
      {criticalSites.length > 0 && (
        <div className="p-4 bg-rose-500 text-white rounded-2xl shadow-md border border-rose-600 flex items-start gap-3">
          <AlertTriangle className="w-5 h-5 shrink-0 mt-0.5" />
          <div>
            <h4 className="text-sm font-bold uppercase tracking-wider">
              Heavy Overcrowding Advisory
            </h4>
            <p className="text-xs text-rose-100 mt-0.5">
              The following destinations exceed 85% capacity. We advise visiting earlier or choosing alternate times:
            </p>
            <div className="flex flex-wrap gap-2 mt-2">
              {criticalSites.map((s) => (
                <span
                  key={s.id}
                  className="px-2.5 py-0.5 bg-white text-rose-700 font-bold text-xs rounded-full"
                >
                  {s.name}: {s.occupancyPercent}% Occupancy
                </span>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Grid of all sites with live gauges */}
      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {[1, 2, 3, 4, 5, 6, 7, 8].map((i) => (
            <Skeleton key={i} className="h-48 w-full rounded-2xl" />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {leastCrowded.map((site) => (
            <div
              key={site.id}
              id={site.slug}
              className="scroll-mt-24 bg-white dark:bg-stone-900 rounded-2xl border border-sandstone-200 dark:border-stone-800 p-5 shadow-sm hover:shadow-md transition space-y-4 flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-stone-400">
                    {site.city}
                  </span>
                  <div className="flex items-center gap-1.5">
                    {site.operatingState && site.operatingState !== "OPEN" ? (
                      <span
                        className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full ${
                          site.operatingState === "CLOSING_SOON"
                            ? "bg-amber-100 text-amber-800 dark:bg-amber-950/70 dark:text-amber-300 border border-amber-300 dark:border-amber-700"
                            : site.operatingState === "CLOSED_CLEARANCE"
                            ? "bg-amber-100 text-amber-800 dark:bg-amber-950/70 dark:text-amber-300 border border-amber-300 dark:border-amber-700 animate-pulse"
                            : site.operatingState === "CLOSED_UNVERIFIED"
                            ? "bg-rose-100 text-rose-800 dark:bg-rose-950/70 dark:text-rose-300 border border-rose-300 dark:border-rose-700"
                            : site.operatingState === "TEMPORARILY_CLOSED"
                            ? "bg-rose-100 text-rose-800 dark:bg-rose-950/70 dark:text-rose-300 border border-rose-300 dark:border-rose-700"
                            : "bg-slate-100 text-slate-800 dark:bg-slate-800 dark:text-slate-300 border border-slate-300 dark:border-slate-700"
                        }`}
                      >
                        {site.operatingState.replace(/_/g, " ")}
                      </span>
                    ) : null}
                    <CrowdBadge
                      occupancyPercent={site.occupancyPercent}
                      level={site.crowdLevel}
                      size="sm"
                    />
                  </div>
                </div>

                <h3 className="font-serif font-bold text-base text-stone-900 dark:text-stone-100 line-clamp-1">
                  {site.name}
                </h3>

                {/* Operating Status Banner */}
                {site.operatingStatusMessage && (
                  <p className="text-[11px] font-medium text-stone-500 dark:text-stone-400 mt-1 line-clamp-1">
                    {site.operatingStatusMessage}
                  </p>
                )}

                <div className="mt-3 flex items-baseline justify-between text-xs">
                  <span className="text-stone-500">
                    {site.operatingState === "CLOSED_CLEARANCE"
                      ? "Awaiting Clearance:"
                      : site.operatingState === "CLOSED_EMPTY"
                      ? "Verified Visitors:"
                      : "Inside Now:"}
                  </span>
                  <span className="font-mono font-bold text-stone-900 dark:text-stone-100">
                    {site.currentInside?.toLocaleString()} / {site.maxCapacity?.toLocaleString()}
                  </span>
                </div>

                {/* Progress bar */}
                <div className="mt-2 w-full bg-sandstone-200 dark:bg-stone-800 h-2 rounded-full overflow-hidden">
                  <div
                    className="h-full rounded-full transition-all duration-500"
                    style={{
                      width: `${site.occupancyPercent}%`,
                      backgroundColor: site.crowdLevel?.badgeColor || "#22c55e",
                    }}
                  />
                </div>
              </div>

              <div className="pt-3 border-t border-sandstone-100 dark:border-stone-800 flex items-center justify-between">
                <div className="flex items-center gap-1.5">
                  <span className="text-xs font-bold text-stone-900 dark:text-stone-100 font-mono">
                    {site.occupancyPercentage ?? site.occupancyPercent ?? 0}%
                  </span>
                  <span className="text-[10px] px-2 py-0.5 rounded-md bg-sandstone-100 dark:bg-stone-800 text-stone-600 dark:text-stone-300 font-medium flex items-center gap-1">
                    <span>{site.dataMode || "HYBRID"}</span>
                    {site.isFallback ? (
                      <span className="text-[9px] text-amber-600 dark:text-amber-400 font-semibold" title="Simulation Fallback Active">
                        (Simulated)
                      </span>
                    ) : site.dataMode === "HYBRID" && site.hasVerifiedData ? (
                      <span className="text-[9px] text-emerald-600 dark:text-emerald-400 font-semibold" title="Verified Gate Feed">
                        (Actual)
                      </span>
                    ) : null}
                  </span>
                </div>

                <Link
                  href={`/sites/${site.slug}`}
                  className="text-xs font-bold text-terracotta-600 hover:text-terracotta-700 flex items-center gap-1"
                >
                  Live Details <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
