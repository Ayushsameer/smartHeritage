// app/admin/slots/page.js
// Time Slot Management & Bulk Generator
// Enables administrators to generate slots across date ranges to prevent overcrowding

"use client";

import React, { useState, useEffect } from "react";
import {
  CalendarDays,
  Clock,
  Plus,
  CheckCircle2,
  AlertCircle,
  Sparkles,
  Users,
} from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Skeleton } from "@/components/ui/Skeleton";

export default function AdminSlotsPage() {
  const [sites, setSites] = useState([]);
  const [selectedSiteId, setSelectedSiteId] = useState("");
  const [inspectDate, setInspectDate] = useState(() =>
    new Date().toISOString().split("T")[0]
  );
  const [slots, setSlots] = useState([]);
  const [loadingSlots, setLoadingSlots] = useState(false);
  const [statusMsg, setStatusMsg] = useState(null);
  const [errorMsg, setErrorMsg] = useState(null);

  // Bulk Generator State
  const [bulkStartDate, setBulkStartDate] = useState(() =>
    new Date().toISOString().split("T")[0]
  );
  const [bulkEndDate, setBulkEndDate] = useState(() => {
    const d = new Date();
    d.setDate(d.getDate() + 7);
    return d.toISOString().split("T")[0];
  });
  const [bulkCapacity, setBulkCapacity] = useState(600);
  const [generatingBulk, setGeneratingBulk] = useState(false);

  // Fetch sites list on load
  useEffect(() => {
    fetch("/api/sites")
      .then((res) => res.json())
      .then((data) => {
        const sList = data.sites || [];
        setSites(sList);
        if (sList.length > 0) {
          setSelectedSiteId(String(sList[0].id));
        }
      });
  }, []);

  // Fetch slots whenever site or inspect date changes
  const fetchSlots = (siteId, date) => {
    if (!siteId) return;
    setLoadingSlots(true);
    fetch(`/api/slots?siteId=${siteId}&date=${date}`)
      .then((res) => res.json())
      .then((data) => setSlots(data.slots || []))
      .catch((err) => setErrorMsg(err.message))
      .finally(() => setLoadingSlots(false));
  };

  useEffect(() => {
    if (selectedSiteId) {
      fetchSlots(selectedSiteId, inspectDate);
    }
  }, [selectedSiteId, inspectDate]);

  // Handle Bulk Generator Submission
  const handleBulkGenerate = async (e) => {
    e.preventDefault();
    if (!selectedSiteId) return;

    setGeneratingBulk(true);
    setStatusMsg(null);
    setErrorMsg(null);

    try {
      const res = await fetch("/api/slots", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          siteId: selectedSiteId,
          mode: "bulk",
          startDate: bulkStartDate,
          endDate: bulkEndDate,
          capacity: bulkCapacity,
        }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Bulk generation failed");

      setStatusMsg(data.message || "Time slots generated successfully!");
      fetchSlots(selectedSiteId, inspectDate);
      setTimeout(() => setStatusMsg(null), 5000);
    } catch (err) {
      setErrorMsg(err.message);
    } finally {
      setGeneratingBulk(false);
    }
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <h2 className="text-xl font-serif font-bold text-stone-900 dark:text-stone-100">
          Time Slot & Capacity Management
        </h2>
        <p className="text-xs text-stone-500">
          Control timed entry intervals to distribute visitor crowds safely.
        </p>
      </div>

      {statusMsg && (
        <div className="p-3 bg-emerald-50 text-emerald-800 rounded-xl text-xs border border-emerald-200 flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-600" />
          <span>{statusMsg}</span>
        </div>
      )}

      {errorMsg && (
        <div className="p-3 bg-rose-50 text-rose-800 rounded-xl text-xs border border-rose-200 flex items-center gap-2">
          <AlertCircle className="w-4 h-4 text-rose-600" />
          <span>{errorMsg}</span>
        </div>
      )}

      {/* Bulk Generator Card */}
      <div className="bg-gradient-to-r from-sandstone-100 to-terracotta-50 dark:from-stone-900 dark:to-stone-900/60 p-6 rounded-2xl border border-sandstone-200 dark:border-stone-800 shadow-sm space-y-4">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-lg bg-terracotta-600 text-white flex items-center justify-center">
            <Sparkles className="w-4 h-4" />
          </div>
          <h3 className="font-serif font-bold text-base text-stone-900 dark:text-stone-100">
            Automated Bulk Slot Generator
          </h3>
        </div>

        <p className="text-xs text-stone-600 dark:text-stone-400">
          Generates standard daily visitor windows (8 AM – 10 AM, 10 AM – 12 PM,
          12 PM – 2 PM, 2 PM – 4 PM, 4 PM – 6 PM) for the specified date range.
        </p>

        <form onSubmit={handleBulkGenerate} className="grid grid-cols-1 sm:grid-cols-4 gap-3 text-xs pt-1">
          <div>
            <label className="font-semibold block mb-1">Target Site</label>
            <select
              value={selectedSiteId}
              onChange={(e) => setSelectedSiteId(e.target.value)}
              className="w-full p-2 bg-white dark:bg-stone-800 border rounded-lg"
            >
              {sites.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="font-semibold block mb-1">From Date</label>
            <input
              type="date"
              required
              value={bulkStartDate}
              onChange={(e) => setBulkStartDate(e.target.value)}
              className="w-full p-2 bg-white dark:bg-stone-800 border rounded-lg"
            />
          </div>

          <div>
            <label className="font-semibold block mb-1">To Date</label>
            <input
              type="date"
              required
              value={bulkEndDate}
              onChange={(e) => setBulkEndDate(e.target.value)}
              className="w-full p-2 bg-white dark:bg-stone-800 border rounded-lg"
            />
          </div>

          <div>
            <label className="font-semibold block mb-1">Capacity / Slot</label>
            <div className="flex gap-2">
              <input
                type="number"
                required
                min={50}
                max={2000}
                value={bulkCapacity}
                onChange={(e) => setBulkCapacity(e.target.value)}
                className="w-full p-2 bg-white dark:bg-stone-800 border rounded-lg"
              />
              <Button
                type="submit"
                variant="primary"
                size="sm"
                isLoading={generatingBulk}
                className="shrink-0"
              >
                Generate
              </Button>
            </div>
          </div>
        </form>
      </div>

      {/* Inspect Existing Slots */}
      <div className="bg-white dark:bg-stone-900 rounded-2xl border border-sandstone-200 dark:border-stone-800 p-6 shadow-sm space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-sandstone-100 dark:border-stone-800">
          <div>
            <h3 className="font-serif font-bold text-base text-stone-900 dark:text-stone-100">
              Inspect Scheduled Slots
            </h3>
            <p className="text-xs text-stone-500">
              Review live occupancy and available seats for any date.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <select
              value={selectedSiteId}
              onChange={(e) => setSelectedSiteId(e.target.value)}
              className="text-xs p-2 bg-sandstone-50 dark:bg-stone-800 border rounded-lg"
            >
              {sites.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name}
                </option>
              ))}
            </select>

            <input
              type="date"
              value={inspectDate}
              onChange={(e) => setInspectDate(e.target.value)}
              className="text-xs p-2 bg-sandstone-50 dark:bg-stone-800 border rounded-lg"
            />
          </div>
        </div>

        {loadingSlots ? (
          <div className="space-y-3">
            <Skeleton className="h-12 w-full" />
            <Skeleton className="h-12 w-full" />
          </div>
        ) : slots.length === 0 ? (
          <div className="p-8 text-center text-xs text-stone-400">
            No slots configured for this date. Use the generator above to create slots.
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {slots.map((slot) => (
              <div
                key={slot.id}
                className="p-4 rounded-xl border border-sandstone-200 dark:border-stone-800 bg-sandstone-50/50 dark:bg-stone-850 space-y-2 text-xs"
              >
                <div className="flex items-center justify-between">
                  <span className="font-bold text-stone-900 dark:text-stone-100 flex items-center gap-1.5">
                    <Clock className="w-3.5 h-3.5 text-terracotta-600" />
                    {slot.startTime} – {slot.endTime}
                  </span>
                  <span
                    className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${slot.badgeClass}`}
                  >
                    {slot.statusLabel}
                  </span>
                </div>

                <div className="flex items-center justify-between text-stone-600 dark:text-stone-300 text-[11px]">
                  <span>
                    Booked: <strong>{slot.booked}</strong> / {slot.capacity}
                  </span>
                  <span className="text-indigo-600 dark:text-indigo-400 font-bold">
                    Checked-in: {slot.checkedIn || 0}
                  </span>
                </div>

                <div className="flex items-center justify-between text-stone-500 text-[11px]">
                  <span className="text-emerald-600 font-semibold">
                    {slot.seatsLeft} remaining
                  </span>
                  <span className="text-stone-400">
                    Turnstile Rate:{" "}
                    {slot.booked > 0
                      ? `${Math.round(((slot.checkedIn || 0) / slot.booked) * 100)}%`
                      : "0%"}
                  </span>
                </div>

                <div className="w-full bg-sandstone-200 dark:bg-stone-800 h-1.5 rounded-full overflow-hidden">
                  <div
                    className={`h-full ${
                      slot.status === "FULL"
                        ? "bg-rose-500"
                        : slot.status === "FILLING_FAST"
                        ? "bg-amber-500"
                        : "bg-emerald-500"
                    }`}
                    style={{
                      width: `${Math.min(
                        100,
                        Math.round((slot.booked / slot.capacity) * 100)
                      )}%`,
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
