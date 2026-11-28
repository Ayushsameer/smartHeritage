// frontend/src/components/BestTimeDateSelector.jsx
"use client";

import React, { useTransition } from "react";
import { useRouter } from "next/navigation";
import { Calendar, Sparkles, AlertTriangle, TrendingUp } from "lucide-react";

export function BestTimeDateSelector({ currentDate }) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  // Helper to format YYYY-MM-DD
  const formatDateISO = (d) => d.toISOString().split("T")[0];

  const now = new Date();
  const todayStr = formatDateISO(now);

  const tomorrow = new Date(now);
  tomorrow.setDate(tomorrow.getDate() + 1);
  const tomorrowStr = formatDateISO(tomorrow);

  // Next upcoming Friday (to test Taj Mahal closure)
  const getNextDayOfWeek = (dayIndex) => {
    const d = new Date(now);
    const currentDay = d.getDay();
    let distance = dayIndex - currentDay;
    if (distance <= 0) distance += 7;
    d.setDate(d.getDate() + distance);
    return formatDateISO(d);
  };

  const upcomingFriday = getNextDayOfWeek(5); // 5 = Friday
  const upcomingSaturday = getNextDayOfWeek(6); // 6 = Saturday
  const upcomingSunday = getNextDayOfWeek(0); // 0 = Sunday
  const upcomingMonday = getNextDayOfWeek(1); // 1 = Monday

  const presets = [
    { label: "Today", date: todayStr, subtitle: "Current Day" },
    { label: "Tomorrow", date: tomorrowStr, subtitle: "Next Day" },
    { label: "Upcoming Friday", date: upcomingFriday, subtitle: "Taj Mahal Closed", isClosure: true },
    { label: "Upcoming Saturday", date: upcomingSaturday, subtitle: "Weekend Surge (+38%)", isSurge: true },
    { label: "Upcoming Sunday", date: upcomingSunday, subtitle: "Peak Weekend (+44%)", isSurge: true },
    { label: "Upcoming Monday", date: upcomingMonday, subtitle: "Red Fort & Ajanta Closed", isClosure: true },
  ];

  const handleSelect = (dateStr) => {
    startTransition(() => {
      router.push(`/best-time?date=${dateStr}`);
    });
  };

  return (
    <div className="bg-[#17120F] dark:bg-[#17120F] border border-[#382C25] dark:border-[#382C25] rounded-2xl p-4 sm:p-5 shadow-sm space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-[#261D18] border border-[#382C25] flex items-center justify-center text-[#E85A16]">
            <Calendar className="w-4 h-4" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-white dark:text-[#F4E8CE] flex items-center gap-2">
              Select Recommendation Date
              {isPending && (
                <span className="text-[10px] font-semibold text-[#F2B632] animate-pulse">
                  Updating models...
                </span>
              )}
            </h3>
            <p className="text-xs text-[#C5B7A1]">
              Evaluate mid-week calmness, weekend surges, and scheduled ASI maintenance closures.
            </p>
          </div>
        </div>

        {/* Custom Date Input */}
        <div className="flex items-center gap-2">
          <label htmlFor="custom-date-picker" className="text-xs font-semibold text-[#C5B7A1] shrink-0">
            Custom Date:
          </label>
          <input
            id="custom-date-picker"
            type="date"
            value={currentDate || todayStr}
            onChange={(e) => handleSelect(e.target.value)}
            className="text-xs font-medium bg-[#211A16] dark:bg-[#211A16] border border-[#382C25] dark:border-[#382C25] rounded-lg px-3 py-1.5 text-white dark:text-[#F4E8CE] focus:outline-none focus:ring-2 focus:ring-[#E85A16]"
          />
        </div>
      </div>

      {/* Preset Buttons Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2 pt-1">
        {presets.map((preset) => {
          const isSelected = (currentDate || todayStr) === preset.date;
          return (
            <button
              key={preset.date + preset.label}
              onClick={() => handleSelect(preset.date)}
              className={`p-2.5 rounded-xl text-left border transition flex flex-col justify-between ${
                isSelected
                  ? "bg-[#211A16] dark:bg-[#211A16] border-2 border-[#E85A16] dark:border-[#F2B632] text-white dark:text-[#F4E8CE] ring-2 ring-[#E85A16]/20 shadow-md"
                  : "bg-[#1A1412] dark:bg-[#1A1412] border border-[#382C25] dark:border-[#382C25] text-stone-200 hover:border-[#E85A16]/50 hover:bg-[#211A16]"
              }`}
            >
              <div className="flex items-center justify-between">
                <span className={`text-xs font-bold ${isSelected ? "text-white dark:text-[#F4E8CE]" : "text-stone-200"}`}>{preset.label}</span>
                {preset.isClosure && (
                  <AlertTriangle className="w-3 h-3 text-amber-500 shrink-0" />
                )}
                {preset.isSurge && (
                  <TrendingUp className="w-3 h-3 text-orange-500 shrink-0" />
                )}
                {!preset.isClosure && !preset.isSurge && (
                  <Sparkles className="w-3 h-3 text-emerald-400 shrink-0" />
                )}
              </div>
              <span className={`text-[10px] mt-1 line-clamp-1 font-medium ${
                isSelected ? "text-[#EADBBF] dark:text-[#EADBBF] font-bold" : "text-[#8C7E72]"
              }`}>
                {preset.subtitle}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
