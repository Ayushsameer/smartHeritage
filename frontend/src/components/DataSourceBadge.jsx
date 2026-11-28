// components/DataSourceBadge.jsx
// Honest Data Labelling Badge for HeritageSmart
// Ensures strict data transparency per academic research standards:
// - HISTORICAL: Past recorded or synthetic baseline records
// - ESTIMATED: Statistical time-series forecast or computed model prediction
// - SIMULATED: Generated background footfall for testing
// - LIVE: Verified physical turnstile scans and verified admissions

"use client";

import React from "react";
import { Clock, Calculator, Cpu, ShieldCheck, Info } from "lucide-react";

export function DataSourceBadge({
  type = "ESTIMATED", // "HISTORICAL" | "ESTIMATED" | "SIMULATED" | "LIVE"
  confidence = null,  // "High" | "Medium" | "Low" (for forecasts)
  lastUpdated = null, // Date or string
  showTooltip = false,
  className = "",
  size = "sm",
}) {
  const normalizedType = (type || "ESTIMATED").toUpperCase();

  const configs = {
    LIVE: {
      label: "LIVE",
      fullLabel: "Verified Turnstile Scans",
      pillClass:
        "bg-emerald-100 text-emerald-800 dark:bg-emerald-950/80 dark:text-emerald-300 border-emerald-300 dark:border-emerald-700",
      dotClass: "bg-emerald-500 animate-pulse",
      Icon: ShieldCheck,
      description: "Direct optical scanner count verified at turnstile gates.",
    },
    ESTIMATED: {
      label: "ESTIMATED",
      fullLabel: "Computed Forecast",
      pillClass:
        "bg-indigo-100 text-indigo-800 dark:bg-indigo-950/80 dark:text-indigo-300 border-indigo-300 dark:border-indigo-700",
      dotClass: "bg-indigo-500",
      Icon: Calculator,
      description: "Multi-factor recency weighted statistical prediction model.",
    },
    SIMULATED: {
      label: "SIMULATED",
      fullLabel: "Demo Footfall",
      pillClass:
        "bg-amber-100 text-amber-800 dark:bg-amber-950/80 dark:text-amber-300 border-amber-300 dark:border-amber-700",
      dotClass: "bg-amber-500",
      Icon: Cpu,
      description: "Diurnal diurnal curve generator used for demonstration.",
    },
    HISTORICAL: {
      label: "HISTORICAL",
      fullLabel: "90-Day Demo History",
      pillClass:
        "bg-stone-100 text-stone-700 dark:bg-stone-800 dark:text-stone-300 border-stone-300 dark:border-stone-700",
      dotClass: "bg-stone-400",
      Icon: Clock,
      description: "90-day synthetic benchmark history for ML training.",
    },
  };

  const current = configs[normalizedType] || configs.ESTIMATED;
  const IconComponent = current.Icon;

  const sizeClasses = {
    xs: "text-[9px] px-1.5 py-0.5 gap-1",
    sm: "text-[10px] px-2 py-0.5 gap-1.5",
    md: "text-xs px-2.5 py-1 gap-1.5",
  }[size] || "text-[10px] px-2 py-0.5 gap-1.5";

  return (
    <span
      className={`inline-flex items-center font-bold uppercase tracking-wider rounded-full border shadow-2xs transition-colors group relative cursor-help ${current.pillClass} ${sizeClasses} ${className}`}
      title={current.description}
    >
      <span className={`w-1.5 h-1.5 rounded-full ${current.dotClass}`} />
      <IconComponent className="w-3 h-3 shrink-0" />
      <span>{current.label}</span>

      {confidence && (
        <span className="font-mono text-[9px] font-semibold opacity-90 border-l border-current/30 pl-1">
          {confidence} Conf.
        </span>
      )}

      {lastUpdated && (
        <span className="font-mono text-[9px] font-normal opacity-75 border-l border-current/25 pl-1 hidden sm:inline">
          {typeof lastUpdated === "string"
            ? lastUpdated
            : lastUpdated.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
        </span>
      )}
    </span>
  );
}
