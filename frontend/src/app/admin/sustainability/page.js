// app/admin/sustainability/page.js
// Sustainable Heritage Tourism & Footfall Redistribution Console
// Monitors ecological and structural carrying capacity, highlights over-congested vs under-utilized sites,
// and presents data-driven visitor redistribution nudges.

"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import {
  Leaf,
  AlertTriangle,
  CheckCircle,
  TrendingDown,
  TrendingUp,
  RefreshCw,
  Building,
  Sparkles,
  ShieldAlert,
  ArrowRight,
  Info,
} from "lucide-react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  Legend,
  Cell,
} from "recharts";
import { DataSourceBadge } from "@/components/DataSourceBadge";
import { CrowdBadge } from "@/components/CrowdBadge";
import { Skeleton } from "@/components/ui/Skeleton";
import { Button } from "@/components/ui/Button";

export default function AdminSustainabilityPage() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState(null);

  const fetchSustainabilityData = async () => {
    try {
      setRefreshing(true);
      const res = await fetch("/api/admin/sustainability");
      if (!res.ok) {
        throw new Error("Failed to load sustainability metrics");
      }
      const json = await res.json();
      setData(json);
      setError(null);
    } catch (err) {
      console.error("Sustainability load error:", err);
      setError(err.message);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchSustainabilityData();
  }, []);

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="h-12 w-64 bg-sandstone-200 dark:bg-stone-800 rounded animate-pulse" />
        <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map((i) => (
            <Skeleton key={i} className="h-28 rounded-2xl" />
          ))}
        </div>
        <Skeleton className="h-80 rounded-2xl" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-8 text-center bg-rose-50 dark:bg-rose-950/30 rounded-2xl border border-rose-200 dark:border-rose-900 text-rose-700">
        <AlertTriangle className="w-8 h-8 mx-auto mb-2 text-rose-600" />
        <p className="font-semibold">{error}</p>
        <Button onClick={fetchSustainabilityData} variant="secondary" size="sm" className="mt-4">
          Retry
        </Button>
      </div>
    );
  }

  const { summary, cityBreakdown, siteMetrics, sustainabilityNudges, timestamp } = data || {};

  // Prepare chart data: Destination Carrying Capacity vs Current Footfall
  const chartData = (siteMetrics || []).map((s) => ({
    name: s.name.length > 14 ? s.name.slice(0, 12) + "..." : s.name,
    fullName: s.name,
    capacity: s.maxCapacity,
    current: s.currentInside,
    occupancyPercent: s.occupancyPercent,
  }));

  return (
    <div className="space-y-8">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-600 dark:text-emerald-400 uppercase tracking-wider mb-1">
            <Leaf className="w-4 h-4" /> Sustainable Heritage & Carrying Capacity
          </div>
          <h1 className="text-3xl font-serif font-bold text-stone-900 dark:text-stone-100">
            Tourism Load Balancing & Sustainability
          </h1>
          <p className="text-sm text-stone-600 dark:text-stone-400 mt-1">
            Real-time monitoring of monument ecological and physical carrying capacities to prevent over-tourism wear.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <DataSourceBadge type="ESTIMATED" lastUpdated={timestamp} size="sm" />
          <Button
            variant="outline"
            size="sm"
            onClick={fetchSustainabilityData}
            disabled={refreshing}
            className="flex items-center gap-1.5"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${refreshing ? "animate-spin" : ""}`} />
            Refresh
          </Button>
        </div>
      </div>

      {/* KPI Metric Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white dark:bg-stone-900 p-5 rounded-2xl border border-sandstone-200 dark:border-stone-800 shadow-xs">
          <span className="text-xs font-semibold text-stone-500 uppercase">Monitored Monuments</span>
          <p className="text-2xl font-serif font-extrabold text-stone-900 dark:text-stone-100 mt-1">
            {summary?.totalMonitoredSites || 0}
          </p>
          <span className="text-[11px] text-stone-400">Integrated ASI heritage nodes</span>
        </div>

        <div className="bg-rose-50/60 dark:bg-rose-950/20 p-5 rounded-2xl border border-rose-200 dark:border-rose-900 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-rose-800 dark:text-rose-400 uppercase">Over-Congested (&gt;80%)</span>
            <AlertTriangle className="w-4 h-4 text-rose-600" />
          </div>
          <p className="text-2xl font-serif font-extrabold text-rose-900 dark:text-rose-300 mt-1">
            {summary?.overCongestedCount || 0}
          </p>
          <span className="text-[11px] text-rose-700 dark:text-rose-400">High friction & stone wear risks</span>
        </div>

        <div className="bg-emerald-50/60 dark:bg-emerald-950/20 p-5 rounded-2xl border border-emerald-200 dark:border-emerald-900 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-emerald-800 dark:text-emerald-400 uppercase">Under-Utilized (&lt;40%)</span>
            <Sparkles className="w-4 h-4 text-emerald-600" />
          </div>
          <p className="text-2xl font-serif font-extrabold text-emerald-900 dark:text-emerald-300 mt-1">
            {summary?.underUtilizedCount || 0}
          </p>
          <span className="text-[11px] text-emerald-700 dark:text-emerald-400">Prime targets for visitor redistribution</span>
        </div>

        <div className="bg-white dark:bg-stone-900 p-5 rounded-2xl border border-sandstone-200 dark:border-stone-800 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-stone-500 uppercase">Balanced Operations</span>
            <CheckCircle className="w-4 h-4 text-stone-400" />
          </div>
          <p className="text-2xl font-serif font-extrabold text-stone-900 dark:text-stone-100 mt-1">
            {summary?.balancedCount || 0}
          </p>
          <span className="text-[11px] text-stone-400">Operating within sustainable envelope</span>
        </div>
      </div>

      {/* Capacity vs Current Footfall Chart */}
      <div className="bg-white dark:bg-stone-900 p-6 rounded-2xl border border-sandstone-200 dark:border-stone-800 shadow-xs space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h2 className="text-base font-serif font-bold text-stone-900 dark:text-stone-100">
              Site Carrying Capacity vs Live Footfall
            </h2>
            <p className="text-xs text-stone-500">
              Visualizing headroom before reaching physical monument crowd limits
            </p>
          </div>
          <DataSourceBadge type="ESTIMATED" size="xs" />
        </div>

        <div className="h-72 w-full pt-4">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData} margin={{ top: 10, right: 10, left: -10, bottom: 20 }}>
              <XAxis dataKey="name" tick={{ fontSize: 11 }} />
              <YAxis tick={{ fontSize: 11 }} />
              <Tooltip
                content={({ active, payload }) => {
                  if (active && payload && payload.length) {
                    const row = payload[0].payload;
                    return (
                      <div className="bg-white dark:bg-stone-900 border border-sandstone-300 dark:border-stone-700 p-3 rounded-xl shadow-lg text-xs space-y-1">
                        <span className="font-bold text-stone-900 dark:text-stone-100">{row.fullName}</span>
                        <div>Max Safe Capacity: <span className="font-semibold">{row.capacity.toLocaleString()}</span></div>
                        <div>Current Visitors: <span className="font-semibold">{row.current.toLocaleString()}</span></div>
                        <div className="font-bold text-terracotta-600">Occupancy: {row.occupancyPercent}%</div>
                      </div>
                    );
                  }
                  return null;
                }}
              />
              <Legend wrapperStyle={{ fontSize: "11px", paddingTop: "10px" }} />
              <Bar dataKey="capacity" name="Safe Capacity Limit" fill="#cbd5e1" radius={[4, 4, 0, 0]} />
              <Bar dataKey="current" name="Live Visitors" radius={[4, 4, 0, 0]}>
                {chartData.map((entry, index) => (
                  <Cell
                    key={`cell-${index}`}
                    fill={entry.occupancyPercent >= 80 ? "#e11d48" : entry.occupancyPercent <= 40 ? "#059669" : "#d97706"}
                  />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Regional / City Tourism Pressure Table */}
      <div className="bg-white dark:bg-stone-900 rounded-2xl border border-sandstone-200 dark:border-stone-800 overflow-hidden shadow-xs">
        <div className="p-5 border-b border-sandstone-200 dark:border-stone-800">
          <h2 className="text-base font-serif font-bold text-stone-900 dark:text-stone-100">
            City-Level Tourism Load Pressure
          </h2>
          <p className="text-xs text-stone-500 mt-0.5">
            Aggregated carrying capacity across heritage clusters to identify regional congestion hotspots.
          </p>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-sandstone-50 dark:bg-stone-800/60 text-stone-500 font-semibold uppercase tracking-wider border-b border-sandstone-200 dark:border-stone-800">
              <tr>
                <th className="py-3 px-4">City / Region</th>
                <th className="py-3 px-4">State</th>
                <th className="py-3 px-4 text-center">Monuments Monitored</th>
                <th className="py-3 px-4 text-right">Current Visitors</th>
                <th className="py-3 px-4 text-right">Cluster Capacity</th>
                <th className="py-3 px-4 text-center">Avg Occupancy</th>
                <th className="py-3 px-4 text-center">Sustainability Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-sandstone-100 dark:divide-stone-800">
              {(cityBreakdown || []).map((c) => (
                <tr key={c.city} className="hover:bg-sandstone-50/50 dark:hover:bg-stone-800/40">
                  <td className="py-3 px-4 font-bold text-stone-900 dark:text-stone-100">
                    {c.city}
                  </td>
                  <td className="py-3 px-4 text-stone-600 dark:text-stone-400">{c.state}</td>
                  <td className="py-3 px-4 text-center">{c.monumentCount}</td>
                  <td className="py-3 px-4 text-right font-mono font-semibold">
                    {c.totalInside.toLocaleString()}
                  </td>
                  <td className="py-3 px-4 text-right font-mono text-stone-500">
                    {c.totalCapacity.toLocaleString()}
                  </td>
                  <td className="py-3 px-4 text-center">
                    <span className="font-bold">{c.avgOccupancy}%</span>
                  </td>
                  <td className="py-3 px-4 text-center">
                    <span
                      className={`inline-block px-2.5 py-0.5 rounded-full text-[11px] font-bold ${
                        c.sustainabilityStatus === "High Pressure"
                          ? "bg-rose-100 text-rose-800 dark:bg-rose-950 dark:text-rose-300"
                          : c.sustainabilityStatus === "Under-Utilized"
                          ? "bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300"
                          : "bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300"
                      }`}
                    >
                      {c.sustainabilityStatus}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Sustainable Visitor Redistribution Nudges */}
      <div className="bg-sandstone-100/70 dark:bg-stone-900/50 rounded-2xl border border-sandstone-200 dark:border-stone-800 p-6 space-y-4">
        <div className="flex items-center gap-2">
          <Sparkles className="w-5 h-5 text-emerald-600" />
          <h2 className="text-base font-serif font-bold text-stone-900 dark:text-stone-100">
            Active Redistribution Nudges & Interventions
          </h2>
        </div>
        <p className="text-xs text-stone-600 dark:text-stone-400">
          Smart nudges deployed across the tourist booking flow and destination pages to redistribute demand towards low-friction nodes:
        </p>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {(sustainabilityNudges || []).map((n, idx) => (
            <div
              key={idx}
              className="bg-white dark:bg-stone-900 p-4 rounded-xl border border-sandstone-200 dark:border-stone-800 space-y-2 shadow-xs"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-terracotta-700 dark:text-terracotta-400 uppercase">
                  {n.city} Cluster
                </span>
                <span className="text-[10px] bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300 px-2 py-0.5 rounded-full font-semibold">
                  Eco-Impact
                </span>
              </div>
              <p className="text-xs text-stone-700 dark:text-stone-300 leading-relaxed">
                {n.nudge}
              </p>
              <div className="pt-1 text-[11px] text-emerald-600 dark:text-emerald-400 font-semibold flex items-center gap-1">
                <CheckCircle className="w-3.5 h-3.5 shrink-0" />
                {n.impact}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Academic Viva Context Note */}
      <div className="p-4 bg-sandstone-50 dark:bg-stone-900 rounded-xl border border-sandstone-200 dark:border-stone-800 text-xs text-stone-600 dark:text-stone-400 flex items-start gap-3">
        <Info className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
        <div>
          <strong className="text-stone-900 dark:text-stone-100">Academic Note (Carrying Capacity Theory):</strong>{" "}
          Sustainable tourism algorithms implement Cifuentes' (1992) methodology dividing capacity into Physical Carrying Capacity (PCC) and Effective Permissible Carrying Capacity (ECC). Dynamic slot pricing and cross-monument nudges flatten peak hour surges without punitive quotas.
        </div>
      </div>
    </div>
  );
}
