// app/admin/page.js
// Admin Overview Dashboard - Server Component
// Queries metrics directly via Prisma ORM for high performance

import React from "react";
import Link from "next/link";
import { countDestinations } from "@/lib/destinationService";
import { countBookings, aggregateBookingRevenue, getAllBookings } from "@/lib/bookingService";
import { countEntryLogs } from "@/lib/crowdService";
import {
  Ticket,
  IndianRupee,
  Users,
  Landmark,
  ArrowRight,
  TrendingUp,
  AlertTriangle,
} from "lucide-react";
import { Button } from "@/components/ui/Button";
import { requireAdminSession } from "@/lib/serverAuth";

export const dynamic = "force-dynamic";

async function getAdminMetrics() {
  const totalBookings = await countBookings();
  const totalRevenue = await aggregateBookingRevenue();

  const todayStart = new Date();
  todayStart.setHours(0, 0, 0, 0);

  const entriesToday = await countEntryLogs({
    type: "ENTRY",
    timestamp: { $gte: todayStart },
  });

  const totalSites = await countDestinations();

  // Recent 5 Bookings
  const recentBookings = await getAllBookings({}, { limit: 5 });

  return {
    totalBookings,
    totalRevenue,
    entriesToday,
    totalSites,
    recentBookings,
  };
}

export default async function AdminDashboardPage() {
  await requireAdminSession("/admin");
  const metrics = await getAdminMetrics();

  return (
    <div className="space-y-8">
      {/* 4 Metric KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Metric 1 */}
        <div className="bg-white dark:bg-stone-900 p-5 rounded-2xl border border-sandstone-200 dark:border-stone-800 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-stone-500 uppercase">
              Total Reservations
            </span>
            <div className="w-8 h-8 rounded-lg bg-terracotta-100 dark:bg-terracotta-950/60 text-terracotta-700 dark:text-terracotta-400 flex items-center justify-center">
              <Ticket className="w-4 h-4" />
            </div>
          </div>
          <p className="mt-3 text-3xl font-serif font-extrabold text-stone-900 dark:text-stone-100">
            {metrics.totalBookings.toLocaleString()}
          </p>
          <p className="text-[11px] text-stone-400 mt-1">Confirmed E-Tickets</p>
        </div>

        {/* Metric 2 */}
        <div className="bg-white dark:bg-stone-900 p-5 rounded-2xl border border-sandstone-200 dark:border-stone-800 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-stone-500 uppercase">
              Total Revenue
            </span>
            <div className="w-8 h-8 rounded-lg bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-400 flex items-center justify-center">
              <IndianRupee className="w-4 h-4" />
            </div>
          </div>
          <p className="mt-3 text-3xl font-serif font-extrabold text-emerald-600 dark:text-emerald-400">
            ₹{metrics.totalRevenue.toLocaleString()}
          </p>
          <p className="text-[11px] text-stone-400 mt-1">Admission Fees Collected</p>
        </div>

        {/* Metric 3 */}
        <div className="bg-white dark:bg-stone-900 p-5 rounded-2xl border border-sandstone-200 dark:border-stone-800 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-stone-500 uppercase">
              Turnstile Entries Today
            </span>
            <div className="w-8 h-8 rounded-lg bg-amber-100 dark:bg-amber-950/60 text-amber-700 dark:text-amber-400 flex items-center justify-center">
              <Users className="w-4 h-4" />
            </div>
          </div>
          <p className="mt-3 text-3xl font-serif font-extrabold text-stone-900 dark:text-stone-100">
            {metrics.entriesToday.toLocaleString()}
          </p>
          <p className="text-[11px] text-stone-400 mt-1">
            Across all {metrics.totalSites} sites
          </p>
        </div>

        {/* Metric 4 */}
        <div className="bg-white dark:bg-stone-900 p-5 rounded-2xl border border-sandstone-200 dark:border-stone-800 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-stone-500 uppercase">
              Monitored Sites
            </span>
            <div className="w-8 h-8 rounded-lg bg-sandstone-200 dark:bg-stone-800 text-stone-700 dark:text-stone-300 flex items-center justify-center">
              <Landmark className="w-4 h-4" />
            </div>
          </div>
          <p className="mt-3 text-3xl font-serif font-extrabold text-stone-900 dark:text-stone-100">
            {metrics.totalSites}
          </p>
          <p className="text-[11px] text-stone-400 mt-1">Active IoT Turnstiles</p>
        </div>
      </div>

      {/* Quick Action Shortcuts */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Link
          href="/admin/live"
          className="p-5 rounded-2xl bg-gradient-to-br from-terracotta-50 to-amber-50 dark:from-stone-900 dark:to-stone-900/60 border border-terracotta-200 dark:border-stone-800 hover:border-terracotta-400 transition group"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-terracotta-700 dark:text-terracotta-400">
              Live Monitor
            </span>
            <ArrowRight className="w-4 h-4 text-terracotta-600 group-hover:translate-x-1 transition-transform" />
          </div>
          <h3 className="font-serif font-bold text-base text-stone-900 dark:text-stone-100 mt-1">
            Real-Time Crowd & Sensor Grid
          </h3>
          <p className="text-xs text-stone-500 mt-0.5">
            Monitor occupancy percentages and &gt;85% threshold red alerts.
          </p>
        </Link>

        <Link
          href="/admin/slots"
          className="p-5 rounded-2xl bg-white dark:bg-stone-900 border border-sandstone-200 dark:border-stone-800 hover:border-sandstone-400 transition group"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-stone-500">
              Scheduling
            </span>
            <ArrowRight className="w-4 h-4 text-stone-500 group-hover:translate-x-1 transition-transform" />
          </div>
          <h3 className="font-serif font-bold text-base text-stone-900 dark:text-stone-100 mt-1">
            Bulk Slot Generator
          </h3>
          <p className="text-xs text-stone-500 mt-0.5">
            Create single or date-range time slots with custom capacities.
          </p>
        </Link>

        <Link
          href="/admin/sites"
          className="p-5 rounded-2xl bg-white dark:bg-stone-900 border border-sandstone-200 dark:border-stone-800 hover:border-sandstone-400 transition group"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-stone-500">
              Inventory
            </span>
            <ArrowRight className="w-4 h-4 text-stone-500 group-hover:translate-x-1 transition-transform" />
          </div>
          <h3 className="font-serif font-bold text-base text-stone-900 dark:text-stone-100 mt-1">
            Manage Destinations
          </h3>
          <p className="text-xs text-stone-500 mt-0.5">
            Add new monuments, edit visiting hours, and adjust maximum capacities.
          </p>
        </Link>
      </div>

      {/* Recent Bookings Table */}
      <div className="bg-white dark:bg-stone-900 rounded-2xl border border-sandstone-200 dark:border-stone-800 shadow-sm overflow-hidden">
        <div className="p-5 border-b border-sandstone-200 dark:border-stone-800 flex items-center justify-between">
          <div>
            <h3 className="font-serif font-bold text-base text-stone-900 dark:text-stone-100">
              Recent Visitor Reservations
            </h3>
            <p className="text-xs text-stone-500">
              Latest bookings recorded across all destinations.
            </p>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-sandstone-50 dark:bg-stone-800/60 text-stone-500 border-b border-sandstone-200 dark:border-stone-800 uppercase text-[10px]">
              <tr>
                <th className="p-3.5">Booking Ref</th>
                <th className="p-3.5">Tourist</th>
                <th className="p-3.5">Destination</th>
                <th className="p-3.5">Scheduled Slot</th>
                <th className="p-3.5">Amount</th>
                <th className="p-3.5">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-sandstone-100 dark:divide-stone-800 text-stone-700 dark:text-stone-300">
              {metrics.recentBookings.map((bk) => (
                <tr
                  key={bk.id}
                  className="hover:bg-sandstone-50/50 dark:hover:bg-stone-800/40"
                >
                  <td className="p-3.5 font-mono font-bold text-stone-900 dark:text-stone-100">
                    {bk.bookingCode}
                  </td>
                  <td className="p-3.5">
                    <p className="font-medium text-stone-900 dark:text-stone-100">
                      {bk.user.name}
                    </p>
                    <p className="text-[11px] text-stone-400">{bk.user.email}</p>
                  </td>
                  <td className="p-3.5 font-medium">{bk.site.name}</td>
                  <td className="p-3.5">
                    {bk.slot?.date} ({bk.slot?.startTime})
                  </td>
                  <td className="p-3.5 font-bold text-stone-900 dark:text-stone-100 font-serif">
                    ₹{bk.totalAmount.toLocaleString()}
                  </td>
                  <td className="p-3.5">
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300">
                      {bk.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
