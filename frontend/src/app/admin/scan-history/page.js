// app/admin/scan-history/page.js
// Admin Gate Turnstile Scan Audit Trail
// Filterable history of every admission QR verification attempt

"use client";

import React, { useState, useEffect } from "react";
import {
  Activity,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  RotateCcw,
  ShieldAlert,
  Search,
} from "lucide-react";
import { Skeleton } from "@/components/ui/Skeleton";
import { Button } from "@/components/ui/Button";

export default function AdminScanHistoryPage() {
  const [scanLogs, setScanLogs] = useState([]);
  const [sites, setSites] = useState([]);
  const [loading, setLoading] = useState(true);

  // Filters
  const [selectedSiteId, setSelectedSiteId] = useState("ALL");
  const [selectedResult, setSelectedResult] = useState("ALL");
  const [searchQuery, setSearchQuery] = useState("");

  const fetchScanHistory = async () => {
    setLoading(true);
    try {
      let url = "/api/admin/scan-history?";
      if (selectedSiteId !== "ALL") url += `siteId=${selectedSiteId}&`;
      if (selectedResult !== "ALL") url += `result=${selectedResult}&`;

      const [logsRes, sitesRes] = await Promise.all([
        fetch(url),
        fetch("/api/sites"),
      ]);

      const logsData = await logsRes.json();
      const sitesData = await sitesRes.json();

      setScanLogs(logsData.scanLogs || []);
      setSites(sitesData.sites || []);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchScanHistory();
  }, [selectedSiteId, selectedResult]);

  const filteredLogs = scanLogs.filter((log) => {
    if (!searchQuery.trim()) return true;
    const q = searchQuery.toLowerCase();
    const matchMsg = log.message.toLowerCase().includes(q);
    const matchVolunteer = log.volunteer?.name.toLowerCase().includes(q);
    const matchCode = log.booking?.bookingCode?.toLowerCase().includes(q);
    return matchMsg || matchVolunteer || matchCode;
  });

  const getResultBadge = (result) => {
    switch (result) {
      case "ALLOWED":
        return "bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300 border-emerald-300";
      case "ALREADY_USED":
        return "bg-rose-100 text-rose-800 dark:bg-rose-950/60 dark:text-rose-300 border-rose-300";
      case "WRONG_SITE":
        return "bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300 border-amber-300";
      case "WRONG_DATE":
        return "bg-purple-100 text-purple-800 dark:bg-purple-950/60 dark:text-purple-300 border-purple-300";
      case "OUTSIDE_SLOT":
        return "bg-orange-100 text-orange-800 dark:bg-orange-950/60 dark:text-orange-300 border-orange-300";
      case "CANCELLED":
        return "bg-stone-200 text-stone-700 dark:bg-stone-800 dark:text-stone-300 border-stone-300";
      case "INVALID":
      default:
        return "bg-red-100 text-red-800 dark:bg-red-950/60 dark:text-red-300 border-red-300";
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-serif font-bold text-stone-900 dark:text-stone-100">
            Admission Scan History & Audit Trail
          </h2>
          <p className="text-xs text-stone-500">
            Immutable log of all QR admission checks, rejected attempts, and duplicate scans.
          </p>
        </div>

        <Button variant="outline" size="sm" onClick={fetchScanHistory}>
          <RotateCcw className="w-3.5 h-3.5 mr-1" /> Refresh Logs
        </Button>
      </div>

      {/* Filter Control Bar */}
      <div className="bg-white dark:bg-stone-900 p-4 rounded-2xl border border-sandstone-200 dark:border-stone-800 shadow-sm grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
        <div>
          <label className="font-semibold text-stone-500 uppercase text-[10px] block mb-1">
            Filter Destination
          </label>
          <select
            value={selectedSiteId}
            onChange={(e) => setSelectedSiteId(e.target.value)}
            className="w-full p-2 bg-sandstone-50 dark:bg-stone-800 border rounded-lg"
          >
            <option value="ALL">All Destinations</option>
            {sites.map((s) => (
              <option key={s.id} value={s.id}>
                {s.name}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="font-semibold text-stone-500 uppercase text-[10px] block mb-1">
            Filter Scan Result
          </label>
          <select
            value={selectedResult}
            onChange={(e) => setSelectedResult(e.target.value)}
            className="w-full p-2 bg-sandstone-50 dark:bg-stone-800 border rounded-lg"
          >
            <option value="ALL">All Outcomes</option>
            <option value="ALLOWED">🟢 ALLOWED</option>
            <option value="ALREADY_USED">🔴 ALREADY_USED</option>
            <option value="WRONG_SITE">🟡 WRONG_SITE</option>
            <option value="WRONG_DATE">🟣 WRONG_DATE</option>
            <option value="OUTSIDE_SLOT">🟠 OUTSIDE_SLOT</option>
            <option value="CANCELLED">⚪ CANCELLED</option>
            <option value="INVALID">⚠️ INVALID</option>
          </select>
        </div>

        <div>
          <label className="font-semibold text-stone-500 uppercase text-[10px] block mb-1">
            Search Keyword
          </label>
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search booking code, marshal name..."
            className="w-full p-2 bg-sandstone-50 dark:bg-stone-800 border rounded-lg"
          />
        </div>
      </div>

      {/* Logs Table */}
      <div className="bg-white dark:bg-stone-900 rounded-2xl border border-sandstone-200 dark:border-stone-800 shadow-sm overflow-hidden">
        {loading ? (
          <div className="p-6 space-y-3">
            {[1, 2, 3, 4].map((i) => (
              <Skeleton key={i} className="h-12 w-full" />
            ))}
          </div>
        ) : filteredLogs.length === 0 ? (
          <div className="p-12 text-center text-xs text-stone-400">
            No gate scan logs matching the selected filters.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-sandstone-50 dark:bg-stone-800 text-stone-500 uppercase text-[10px] border-b border-sandstone-200 dark:border-stone-800">
                <tr>
                  <th className="p-4">Timestamp</th>
                  <th className="p-4">Destination</th>
                  <th className="p-4">Gate Marshal</th>
                  <th className="p-4">Result</th>
                  <th className="p-4">Booking Ref</th>
                  <th className="p-4">System Message</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-sandstone-100 dark:divide-stone-800 text-stone-700 dark:text-stone-300">
                {filteredLogs.map((log) => (
                  <tr key={log.id} className="hover:bg-sandstone-50/50 dark:hover:bg-stone-800/40">
                    <td className="p-4 font-mono text-[11px] text-stone-500 whitespace-nowrap">
                      {new Date(log.timestamp).toLocaleTimeString([], {
                        hour: "2-digit",
                        minute: "2-digit",
                        second: "2-digit",
                      })}
                    </td>
                    <td className="p-4 font-bold text-stone-900 dark:text-stone-100">
                      {log.site?.name}
                    </td>
                    <td className="p-4">
                      <p className="font-semibold text-stone-900 dark:text-stone-100">
                        {log.volunteer?.name}
                      </p>
                      <p className="text-[10px] text-stone-400 font-mono">
                        {log.volunteer?.assignedGate}
                      </p>
                    </td>
                    <td className="p-4 whitespace-nowrap">
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${getResultBadge(
                          log.result
                        )}`}
                      >
                        {log.result}
                      </span>
                    </td>
                    <td className="p-4 font-mono font-bold text-stone-800 dark:text-stone-200">
                      {log.booking?.bookingCode || "—"}
                    </td>
                    <td className="p-4 text-stone-600 dark:text-stone-400 max-w-xs">
                      {log.message}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
