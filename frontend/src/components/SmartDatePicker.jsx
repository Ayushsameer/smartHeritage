// frontend/src/components/SmartDatePicker.jsx
// Advanced Calendar Date Picker for HeritageSmart
// Features:
// 1. Multi-year navigation with fast month/year jump dropdowns and Prev/Next controls
// 2. Clear highlighting of Today's date and the Selected date
// 3. Distinct visual styling for Weekdays vs Weekend surges
// 4. Public holiday and festival visual indicators with interactive tooltips
// 5. Quick date shortcut buttons (Today, Tomorrow, This Weekend, Next Week)
// 6. Support for historical dates (archival analysis) vs future dates (booking & forecasting)
// 7. Responsive mobile/desktop layout conforming to dark heritage aesthetic

"use client";

import React, { useState, useEffect, useMemo } from "react";
import {
  Calendar as CalendarIcon,
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
  Sparkles,
  Clock,
  AlertCircle,
  CheckCircle2,
  CalendarDays,
  Info,
} from "lucide-react";
import { getFestivalAndHolidayInfo, getHolidaysForMonth } from "@/lib/festivalCalendar";

const MONTH_NAMES = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December"
];

const WEEKDAY_NAMES = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

export function SmartDatePicker({
  selectedDate,
  onSelectDate,
  siteSlug = null,
  isBookingContext = false,
  className = "",
}) {
  // Parse initial selected date or default to today
  const todayStr = useMemo(() => new Date().toISOString().split("T")[0], []);
  const activeDateStr = selectedDate || todayStr;

  // Internal view month and year
  const [viewYear, setViewYear] = useState(() => {
    const parts = activeDateStr.split("-");
    return parseInt(parts[0], 10) || new Date().getFullYear();
  });

  const [viewMonth, setViewMonth] = useState(() => {
    const parts = activeDateStr.split("-");
    return (parseInt(parts[1], 10) - 1) || new Date().getMonth();
  });

  // Calendar view mode: 'calendar' or 'compactShortcuts'
  const [showFullCalendar, setShowFullCalendar] = useState(true);
  const [hoveredHoliday, setHoveredHoliday] = useState(null);

  // Sync view month/year if selectedDate changes externally
  useEffect(() => {
    if (selectedDate) {
      const parts = selectedDate.split("-");
      if (parts.length === 3) {
        const y = parseInt(parts[0], 10);
        const m = parseInt(parts[1], 10) - 1;
        if (!isNaN(y) && !isNaN(m)) {
          setViewYear(y);
          setViewMonth(m);
        }
      }
    }
  }, [selectedDate]);

  // Year options for fast dropdown jump (2020 through 2030)
  const yearOptions = useMemo(() => {
    const years = [];
    const currentY = new Date().getFullYear();
    for (let y = currentY - 5; y <= currentY + 5; y++) {
      years.push(y);
    }
    return years;
  }, []);

  // Compute holidays for current view month
  const monthHolidays = useMemo(() => {
    return getHolidaysForMonth(viewYear, viewMonth + 1, siteSlug);
  }, [viewYear, viewMonth, siteSlug]);

  // Compute calendar days grid (Monday start)
  const calendarCells = useMemo(() => {
    const firstDay = new Date(Date.UTC(viewYear, viewMonth, 1));
    const daysInMonth = new Date(Date.UTC(viewYear, viewMonth + 1, 0)).getUTCDate();

    // 0 = Sun, 1 = Mon, ..., 6 = Sat -> convert to Monday=0, Sunday=6
    let startDayOfWeek = firstDay.getUTCDay() - 1;
    if (startDayOfWeek === -1) startDayOfWeek = 6;

    const cells = [];

    // Empty padding cells before 1st of month
    for (let i = 0; i < startDayOfWeek; i++) {
      cells.push({ type: "empty", key: `empty-${i}` });
    }

    // Actual day cells
    for (let day = 1; day <= daysInMonth; day++) {
      const mPadded = String(viewMonth + 1).padStart(2, "0");
      const dPadded = String(day).padStart(2, "0");
      const dateStr = `${viewYear}-${mPadded}-${dPadded}`;

      const cellDate = new Date(Date.UTC(viewYear, viewMonth, day));
      const dayOfWeek = cellDate.getUTCDay(); // 0 = Sun, 6 = Sat
      const isWeekend = dayOfWeek === 0 || dayOfWeek === 6;
      const isToday = dateStr === todayStr;
      const isSelected = dateStr === selectedDate;
      const isPast = dateStr < todayStr;
      const holidayInfo = monthHolidays[dateStr] || null;

      cells.push({
        type: "day",
        day,
        dateStr,
        isWeekend,
        isToday,
        isSelected,
        isPast,
        holidayInfo,
        key: dateStr,
      });
    }

    return cells;
  }, [viewYear, viewMonth, selectedDate, todayStr, monthHolidays]);

  // Navigation handlers
  const handlePrevMonth = () => {
    if (viewMonth === 0) {
      setViewMonth(11);
      setViewYear((y) => y - 1);
    } else {
      setViewMonth((m) => m - 1);
    }
  };

  const handleNextMonth = () => {
    if (viewMonth === 11) {
      setViewMonth(0);
      setViewYear((y) => y + 1);
    } else {
      setViewMonth((m) => m + 1);
    }
  };

  const handlePrevYear = () => setViewYear((y) => y - 1);
  const handleNextYear = () => setViewYear((y) => y + 1);

  const handleJumpToToday = () => {
    const today = new Date();
    setViewYear(today.getFullYear());
    setViewMonth(today.getMonth());
    onSelectDate(todayStr);
  };

  // Quick date shortcuts
  const handleQuickShortcut = (type) => {
    const d = new Date();
    if (type === "today") {
      onSelectDate(d.toISOString().split("T")[0]);
    } else if (type === "tomorrow") {
      d.setDate(d.getDate() + 1);
      onSelectDate(d.toISOString().split("T")[0]);
    } else if (type === "weekend") {
      // Jump to coming Saturday
      const day = d.getDay();
      const diff = day === 6 ? 0 : day === 0 ? 6 : 6 - day;
      d.setDate(d.getDate() + (diff === 0 ? 7 : diff));
      onSelectDate(d.toISOString().split("T")[0]);
    } else if (type === "nextWeek") {
      d.setDate(d.getDate() + 7);
      onSelectDate(d.toISOString().split("T")[0]);
    }
  };

  const selectedDateIsPast = selectedDate && selectedDate < todayStr;

  return (
    <div className={`bg-white dark:bg-stone-900 border border-sandstone-200 dark:border-stone-800 rounded-2xl p-4 sm:p-5 shadow-sm space-y-4 ${className}`}>
      {/* 1. Header with Title & Quick Shortcuts Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-sandstone-200 dark:border-stone-800">
        <div>
          <label className="text-xs font-bold uppercase tracking-wider text-stone-500 dark:text-stone-400 flex items-center gap-1.5">
            <CalendarDays className="w-4 h-4 text-terracotta-600" />
            1. Select Visit Date
          </label>
          <span className="text-xs text-stone-600 dark:text-stone-300 font-semibold block mt-0.5">
            Selected:{" "}
            <span className="text-terracotta-700 dark:text-terracotta-400 font-mono font-bold">
              {new Date(`${activeDateStr}T12:00:00Z`).toLocaleDateString("en-US", {
                weekday: "short",
                year: "numeric",
                month: "short",
                day: "numeric",
              })}
            </span>
            {selectedDateIsPast && (
              <span className="ml-2 text-[10px] px-2 py-0.5 rounded-full bg-amber-100 dark:bg-amber-950/80 text-amber-800 dark:text-amber-300 border border-amber-300 dark:border-amber-800 font-bold uppercase">
                Historical Date
              </span>
            )}
          </span>
        </div>

        {/* Quick Date Shortcuts (Today, Tomorrow, Weekend, Next Week) */}
        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={() => handleQuickShortcut("today")}
            className={`px-2.5 py-1 text-xs font-semibold rounded-lg border transition ${
              selectedDate === todayStr
                ? "bg-terracotta-600 text-white border-terracotta-600 shadow-xs"
                : "bg-sandstone-50 dark:bg-stone-800 text-stone-700 dark:text-stone-300 border-sandstone-300 dark:border-stone-700 hover:border-terracotta-400"
            }`}
          >
            Today
          </button>
          <button
            type="button"
            onClick={() => handleQuickShortcut("tomorrow")}
            className="px-2.5 py-1 text-xs font-semibold rounded-lg border bg-sandstone-50 dark:bg-stone-800 text-stone-700 dark:text-stone-300 border-sandstone-300 dark:border-stone-700 hover:border-terracotta-400 transition"
          >
            Tomorrow
          </button>
          <button
            type="button"
            onClick={() => handleQuickShortcut("weekend")}
            className="px-2.5 py-1 text-xs font-semibold rounded-lg border bg-sandstone-50 dark:bg-stone-800 text-stone-700 dark:text-stone-300 border-sandstone-300 dark:border-stone-700 hover:border-terracotta-400 transition"
          >
            This Weekend
          </button>
          <button
            type="button"
            onClick={() => handleQuickShortcut("nextWeek")}
            className="px-2.5 py-1 text-xs font-semibold rounded-lg border bg-sandstone-50 dark:bg-stone-800 text-stone-700 dark:text-stone-300 border-sandstone-300 dark:border-stone-700 hover:border-terracotta-400 transition"
          >
            Next Week
          </button>
        </div>
      </div>

      {/* 2. Month & Year Navigation Bar */}
      <div className="flex items-center justify-between gap-2 bg-sandstone-100 dark:bg-stone-850 p-2.5 rounded-xl border border-sandstone-300 dark:border-stone-700">
        <div className="flex items-center gap-1">
          {/* -1 Year Button */}
          <button
            type="button"
            onClick={handlePrevYear}
            title="Previous Year"
            aria-label="Previous Year"
            className="p-1 rounded-lg text-stone-600 dark:text-stone-300 hover:text-stone-900 dark:hover:text-stone-100 hover:bg-sandstone-200 dark:hover:bg-stone-750 transition"
          >
            <ChevronsLeft className="w-4 h-4" />
          </button>
          {/* -1 Month Button */}
          <button
            type="button"
            onClick={handlePrevMonth}
            title="Previous Month"
            aria-label="Previous Month"
            className="p-1 rounded-lg text-stone-600 dark:text-stone-300 hover:text-stone-900 dark:hover:text-stone-100 hover:bg-sandstone-200 dark:hover:bg-stone-750 transition"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
        </div>

        {/* Month & Year Select Dropdowns (Allows Instant Multi-Year Jumps Without Repeated Clicks) */}
        <div className="flex items-center gap-2">
          {/* Month Selector */}
          <select
            value={viewMonth}
            onChange={(e) => setViewMonth(parseInt(e.target.value, 10))}
            aria-label="Select Month"
            className="text-xs font-bold py-1 px-2.5 bg-white dark:bg-stone-800 border border-sandstone-300 dark:border-stone-700 rounded-lg text-stone-900 dark:text-stone-100 focus:ring-1 focus:ring-terracotta-500"
          >
            {MONTH_NAMES.map((name, idx) => (
              <option key={name} value={idx} className="bg-white dark:bg-stone-800 text-stone-900 dark:text-stone-100">
                {name}
              </option>
            ))}
          </select>

          {/* Year Selector */}
          <select
            value={viewYear}
            onChange={(e) => setViewYear(parseInt(e.target.value, 10))}
            aria-label="Select Year"
            className="text-xs font-mono font-bold py-1 px-2.5 bg-white dark:bg-stone-800 border border-sandstone-300 dark:border-stone-700 rounded-lg text-stone-900 dark:text-stone-100 focus:ring-1 focus:ring-terracotta-500"
          >
            {yearOptions.map((y) => (
              <option key={y} value={y} className="bg-white dark:bg-stone-800 text-stone-900 dark:text-stone-100">
                {y}
              </option>
            ))}
          </select>

          {/* Jump to Today Button */}
          <button
            type="button"
            onClick={handleJumpToToday}
            className="text-[11px] font-semibold px-2 py-1 rounded-lg bg-sandstone-200 dark:bg-stone-750 text-stone-800 dark:text-stone-200 hover:text-terracotta-600 dark:hover:text-terracotta-400 border border-sandstone-300 dark:border-stone-700 transition"
            title="Jump to Today's Date"
          >
            Today
          </button>
        </div>

        <div className="flex items-center gap-1">
          {/* +1 Month Button */}
          <button
            type="button"
            onClick={handleNextMonth}
            title="Next Month"
            aria-label="Next Month"
            className="p-1 rounded-lg text-stone-600 dark:text-stone-300 hover:text-stone-900 dark:hover:text-stone-100 hover:bg-sandstone-200 dark:hover:bg-stone-750 transition"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
          {/* +1 Year Button */}
          <button
            type="button"
            onClick={handleNextYear}
            title="Next Year"
            aria-label="Next Year"
            className="p-1 rounded-lg text-stone-600 dark:text-stone-300 hover:text-stone-900 dark:hover:text-stone-100 hover:bg-sandstone-200 dark:hover:bg-stone-750 transition"
          >
            <ChevronsRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* 3. Calendar Grid (7 Columns: Mon to Sun) */}
      <div className="space-y-1.5">
        {/* Weekday Labels Header */}
        <div className="grid grid-cols-7 gap-1 text-center font-mono text-[11px] font-bold text-stone-600 dark:text-stone-400 pb-1">
          {WEEKDAY_NAMES.map((name, idx) => (
            <div
              key={name}
              className={idx >= 5 ? "text-amber-700 dark:text-amber-400 font-extrabold" : ""}
            >
              {name}
            </div>
          ))}
        </div>

        {/* Days Grid */}
        <div className="grid grid-cols-7 gap-1 sm:gap-1.5" role="grid" aria-label="Calendar Days">
          {calendarCells.map((cell) => {
            if (cell.type === "empty") {
              return <div key={cell.key} className="h-10 sm:h-12" />;
            }

            const { day, dateStr, isWeekend, isToday, isSelected, isPast, holidayInfo } = cell;

            return (
              <button
                key={dateStr}
                type="button"
                onClick={() => onSelectDate(dateStr)}
                onMouseEnter={() => holidayInfo && setHoveredHoliday({ dateStr, ...holidayInfo })}
                onMouseLeave={() => setHoveredHoliday(null)}
                aria-label={`${dateStr}${holidayInfo ? ` - ${holidayInfo.name}` : ""}`}
                aria-selected={isSelected}
                className={`relative h-10 sm:h-12 rounded-xl flex flex-col items-center justify-center transition-all p-1 group ${
                  isSelected
                    ? "bg-[#E85A16] text-white font-extrabold shadow-md scale-[1.03] z-10 border-2 border-[#F2B632]"
                    : isToday
                    ? "bg-[#2C211B] dark:bg-[#2C211B] text-[#F2B632] dark:text-[#F2B632] font-bold border-2 border-[#E85A16]"
                    : isWeekend
                    ? "bg-[#241E1A] text-amber-200 border border-amber-800/60 hover:border-[#E85A16]/50 font-semibold"
                    : isPast
                    ? "bg-[#14100E] text-[#8C7E72] border border-[#2C211B] opacity-50 cursor-not-allowed"
                    : "bg-[#1A1412] dark:bg-[#1A1412] text-stone-200 border border-[#382C25] hover:border-[#E85A16]/50 hover:bg-[#211A16] font-medium"
                }`}
              >
                {/* Day Number */}
                <span className={`text-xs sm:text-sm leading-tight ${isSelected ? "text-white" : ""}`}>
                  {day}
                </span>

                {/* Badges / Dots underneath date */}
                <div className="flex items-center gap-0.5 mt-0.5">
                  {/* Holiday / Festival Dot */}
                  {holidayInfo && (
                    <span
                      title={holidayInfo.name}
                      className={`w-1.5 h-1.5 rounded-full ${
                        isSelected
                          ? "bg-white"
                          : holidayInfo.isDestinationSpecific
                          ? "bg-rose-500 animate-pulse"
                          : "bg-amber-500"
                      }`}
                    />
                  )}

                  {/* Weekend Indicator (Subtle Amber Wknd label on mobile) */}
                  {isWeekend && !isSelected && (
                    <span className="hidden sm:inline text-[8px] font-mono text-amber-700 dark:text-amber-400 font-extrabold">
                      W
                    </span>
                  )}

                  {/* Historical Clock Indicator for past dates */}
                  {isPast && !isSelected && !holidayInfo && (
                    <Clock className="w-2.5 h-2.5 text-stone-500 dark:text-stone-400" />
                  )}
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* 4. Hovered / Active Holiday Notification Strip */}
      {hoveredHoliday && (
        <div className="p-2.5 rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-300 dark:border-amber-800 text-xs flex items-center justify-between animate-in fade-in duration-150">
          <div className="flex items-center gap-2">
            <span className="text-amber-600 dark:text-amber-400 text-base">🎉</span>
            <div>
              <span className="font-bold text-amber-900 dark:text-amber-200 block">
                {hoveredHoliday.name}
              </span>
              <span className="text-[11px] text-amber-800 dark:text-amber-300">
                {hoveredHoliday.description || "High festive footfall expected."}
              </span>
            </div>
          </div>
          {hoveredHoliday.surgeMultiplier && (
            <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-200 dark:bg-amber-900 text-amber-900 dark:text-amber-200">
              +{Math.round((hoveredHoliday.surgeMultiplier - 1) * 100)}% Surge
            </span>
          )}
        </div>
      )}

      {/* 5. Past Date Booking Notice (When in Booking Context) */}
      {isBookingContext && selectedDateIsPast && (
        <div className="p-3 bg-rose-50 dark:bg-rose-950/40 border border-rose-300 dark:border-rose-800 rounded-xl flex items-start gap-2.5 text-xs text-rose-800 dark:text-rose-300">
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-rose-600 dark:text-rose-400" />
          <div>
            <span className="font-bold">Historical Date Selected (View-Only Analysis):</span>
            <p className="mt-0.5 text-rose-700 dark:text-rose-400 leading-relaxed">
              Past dates are available for historical crowd analysis and research. New ticket bookings cannot be reserved for past dates. Please select today or an upcoming date to book tickets.
            </p>
          </div>
        </div>
      )}

      {/* 6. Calendar Visual Legend */}
      <div className="pt-2 border-t border-sandstone-300 dark:border-stone-800 flex flex-wrap items-center justify-between text-[11px] text-stone-600 dark:text-stone-300 gap-2 font-medium">
        <div className="flex items-center gap-3 flex-wrap">
          <div className="flex items-center gap-1">
            <span className="w-2.5 h-2.5 rounded-full bg-terracotta-600" />
            <span>Selected Date</span>
          </div>
          <div className="flex items-center gap-1">
            <span className="w-2.5 h-2.5 rounded-full border-2 border-terracotta-500" />
            <span>Today</span>
          </div>
          <div className="flex items-center gap-1">
            <span className="w-2.5 h-2.5 rounded-full bg-amber-500" />
            <span>Festival / Holiday</span>
          </div>
          <div className="flex items-center gap-1">
            <span className="w-2.5 h-2.5 rounded-md bg-amber-100 dark:bg-amber-950 border border-amber-400 dark:border-amber-700" />
            <span>Weekend (Peak Surge)</span>
          </div>
          <div className="flex items-center gap-1">
            <Clock className="w-3 h-3 text-stone-500 dark:text-stone-400" />
            <span>Past (Historical Data)</span>
          </div>
        </div>
      </div>
    </div>
  );
}
