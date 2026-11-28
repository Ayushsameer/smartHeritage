// components/CrowdForecastChart.jsx
// Visualizes hourly crowd levels with prediction intervals, confidence ratings,
// weather comfort, and optimal 2-hour visit window using Recharts

"use client";

import React from "react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  Cell,
  Line,
  ComposedChart,
  Area,
} from "recharts";
import { Sparkles, Clock, AlertTriangle, ShieldCheck, Thermometer } from "lucide-react";
import { DataSourceBadge } from "./DataSourceBadge";

export function CrowdForecastChart({ forecastData }) {
  if (!forecastData) {
    return (
      <div className="h-64 flex items-center justify-center text-stone-400 text-xs">
        Loading predictive crowd forecast...
      </div>
    );
  }

  // Handle both new multi-factor format ({ forecast, bestTime }) and legacy ({ hourlyData, bestWindow })
  const chartItems = (forecastData.forecast || forecastData.hourlyData || []).map((item) => ({
    timeLabel: item.timeLabel,
    percent: item.percent ?? item.occupancyPercent,
    occupancyPercent: item.percent ?? item.occupancyPercent,
    estimatedVisitors: item.estimatedInside ?? item.estimatedVisitors,
    minPercent: item.minPercent ?? Math.max(5, (item.percent ?? item.occupancyPercent) - 12),
    maxPercent: item.maxPercent ?? Math.min(98, (item.percent ?? item.occupancyPercent) + 12),
    confidence: item.confidence ?? "Medium",
    crowdLabel: item.level?.label ?? item.crowdLabel ?? "Moderate",
    badgeColor: item.level?.badgeColor ?? item.badgeColor ?? "#f59e0b",
    rainExpected: item.rainExpected ?? false,
  }));

  const bestWindow = forecastData.bestTime || forecastData.bestWindow;
  const weather = forecastData.weather;
  const isWeekend = forecastData.isWeekend;

  // Custom Tooltip showing confidence & prediction band
  const CustomTooltip = ({ active, payload }) => {
    if (active && payload && payload.length) {
      const data = payload[0].payload;
      return (
        <div className="bg-white dark:bg-stone-900 border border-sandstone-300 dark:border-stone-700 p-3.5 rounded-xl shadow-xl text-xs space-y-1.5 min-w-[200px]">
          <div className="flex items-center justify-between pb-1 border-b border-sandstone-100 dark:border-stone-800">
            <span className="font-bold text-stone-900 dark:text-stone-100">{data.timeLabel}</span>
            <DataSourceBadge type="ESTIMATED" confidence={data.confidence} size="xs" />
          </div>
          <div>
            <span className="text-stone-500">Expected Occupancy: </span>
            <span className="font-extrabold" style={{ color: data.badgeColor }}>
              {data.percent}% ({data.crowdLabel})
            </span>
          </div>
          <div className="text-[11px] text-stone-500">
            <span>Prediction Band: </span>
            <span className="font-mono font-semibold text-stone-700 dark:text-stone-300">
              {data.minPercent}% – {data.maxPercent}%
            </span>
          </div>
          {data.estimatedVisitors && (
            <div className="text-[11px] text-stone-400">
              Est. In Park: ~{data.estimatedVisitors.toLocaleString()} visitors
            </div>
          )}
          {data.rainExpected && (
            <div className="text-[10px] text-sky-600 font-semibold">
              🌧️ Rain expected: visitor density lowered
            </div>
          )}
        </div>
      );
    }
    return null;
  };

  return (
    <div className="space-y-4">
      {/* Best Time to Visit Card */}
      {bestWindow && (
        <div className="bg-gradient-to-r from-emerald-500/10 via-sandstone-50 to-terracotta-500/10 dark:from-emerald-950/40 dark:via-stone-900 dark:to-terracotta-950/30 border border-emerald-500/30 rounded-2xl p-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 shadow-xs">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-600 text-white flex items-center justify-center shrink-0 shadow-sm">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-400">
                  Recommended Low-Crowd Window
                </span>
                <DataSourceBadge type="ESTIMATED" size="xs" />
                {isWeekend && (
                  <span className="text-[10px] bg-amber-100 text-amber-900 dark:bg-amber-900/60 dark:text-amber-200 px-2 py-0.5 rounded-full font-bold">
                    Weekend Surge
                  </span>
                )}
              </div>
              <p className="text-base font-serif font-bold text-stone-900 dark:text-stone-100 flex items-center gap-1.5 mt-0.5">
                <Clock className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                {bestWindow.timeSlot || `${bestWindow.startTime} – ${bestWindow.endTime}`}
              </p>
              <p className="text-xs text-stone-600 dark:text-stone-400 mt-0.5">
                {bestWindow.reason}
              </p>
            </div>
          </div>

          <div className="text-right shrink-0">
            <span className="text-xs text-stone-400 block uppercase font-mono">
              Avg. Density
            </span>
            <span className="text-xl font-bold font-serif text-emerald-600 dark:text-emerald-400">
              {bestWindow.avgPercent ?? bestWindow.avgOccupancy}%
            </span>
          </div>
        </div>
      )}

      {/* Hourly Bar Chart */}
      <div className="bg-white dark:bg-stone-900 border border-sandstone-200 dark:border-stone-800 rounded-2xl p-5 shadow-sm space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-2 border-b border-sandstone-100 dark:border-stone-800">
          <div>
            <div className="flex items-center gap-2">
              <h4 className="text-sm font-serif font-bold text-stone-900 dark:text-stone-100">
                Predictive Hourly Density (8:00 AM – 6:00 PM)
              </h4>
              <DataSourceBadge type="ESTIMATED" confidence="High" size="xs" />
            </div>
            <p className="text-xs text-stone-500">
              Recency-weighted statistical forecast calibrated with 90-day history and Open-Meteo weather.
            </p>
          </div>

          <div className="flex items-center gap-2 text-xs text-stone-500">
            <span className="flex items-center gap-1">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" /> &lt;30%
            </span>
            <span className="flex items-center gap-1">
              <span className="w-2.5 h-2.5 rounded-full bg-amber-500" /> 30-60%
            </span>
            <span className="flex items-center gap-1">
              <span className="w-2.5 h-2.5 rounded-full bg-orange-500" /> 60-85%
            </span>
            <span className="flex items-center gap-1">
              <span className="w-2.5 h-2.5 rounded-full bg-rose-500" /> &gt;85%
            </span>
          </div>
        </div>

        <div className="h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartItems} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
              <XAxis dataKey="timeLabel" stroke="#888888" fontSize={11} tickLine={false} />
              <YAxis
                stroke="#888888"
                fontSize={11}
                tickLine={false}
                domain={[0, 100]}
                tickFormatter={(val) => `${val}%`}
              />
              <Tooltip content={<CustomTooltip />} />
              <Bar dataKey="percent" radius={[6, 6, 0, 0]}>
                {chartItems.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.badgeColor} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="text-[11px] text-stone-600 dark:text-stone-300 bg-sandstone-100 dark:bg-stone-850 p-2.5 rounded-xl border border-sandstone-300 dark:border-stone-700 flex items-center justify-between font-medium">
          <span>ℹ️ Prediction band encompasses 90% confidence interval based on empirical variance.</span>
          <span className="font-mono text-stone-700 dark:text-stone-300">Demo Benchmark Data</span>
        </div>
      </div>
    </div>
  );
}
