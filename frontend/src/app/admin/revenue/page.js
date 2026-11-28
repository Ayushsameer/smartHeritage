// app/admin/revenue/page.js
// Admin Financial Analytics & Revenue Overview

import React from "react";
import { getAllDestinations } from "@/lib/destinationService";
import { countBookings, aggregateBookingRevenue, getAllBookings } from "@/lib/bookingService";
import { IndianRupee, TrendingUp, Ticket, Landmark } from "lucide-react";
import { requireAdminSession } from "@/lib/serverAuth";

export const dynamic = "force-dynamic";

async function getRevenueMetrics() {
  const totalBookings = await countBookings();
  const totalRevenue = await aggregateBookingRevenue();
  const avgOrderValue = totalBookings > 0 ? Math.round(totalRevenue / totalBookings) : 0;

  // Revenue breakdown by site
  const sites = await getAllDestinations();
  const allBookings = await getAllBookings({});
  const bookingsBySite = {};
  for (const b of allBookings) {
    if (!bookingsBySite[b.siteId]) bookingsBySite[b.siteId] = [];
    bookingsBySite[b.siteId].push(b);
  }

  const siteBreakdown = sites.map((s) => {
    const sBookings = bookingsBySite[s.id] || [];
    const rev = sBookings.reduce((sum, b) => sum + b.totalAmount, 0);
    return {
      id: s.id,
      name: s.name,
      city: s.city,
      bookingCount: sBookings.length,
      revenue: rev,
    };
  }).sort((a, b) => b.revenue - a.revenue);

  return { totalRevenue, totalBookings, avgOrderValue, siteBreakdown };
}

export default async function AdminRevenuePage() {
  await requireAdminSession("/admin/revenue");
  const metrics = await getRevenueMetrics();

  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-xl font-serif font-bold text-stone-900 dark:text-stone-100">
          Financial & Revenue Analytics
        </h2>
        <p className="text-xs text-stone-500">
          Admission revenue stream, average order transaction value, and destination yields.
        </p>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white dark:bg-stone-900 p-5 rounded-2xl border border-sandstone-200 dark:border-stone-800 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-stone-500 uppercase">Gross Revenue</span>
            <div className="w-8 h-8 rounded-lg bg-emerald-100 dark:bg-emerald-950/60 text-emerald-600 flex items-center justify-center">
              <IndianRupee className="w-4 h-4" />
            </div>
          </div>
          <p className="mt-3 text-3xl font-serif font-extrabold text-emerald-600 dark:text-emerald-400">
            ₹{metrics.totalRevenue.toLocaleString()}
          </p>
          <p className="text-[11px] text-stone-400 mt-1">Total Verified Collections</p>
        </div>

        <div className="bg-white dark:bg-stone-900 p-5 rounded-2xl border border-sandstone-200 dark:border-stone-800 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-stone-500 uppercase">Confirmed Transactions</span>
            <div className="w-8 h-8 rounded-lg bg-terracotta-100 dark:bg-terracotta-950/60 text-terracotta-600 flex items-center justify-center">
              <Ticket className="w-4 h-4" />
            </div>
          </div>
          <p className="mt-3 text-3xl font-serif font-extrabold text-stone-900 dark:text-stone-100">
            {metrics.totalBookings.toLocaleString()}
          </p>
          <p className="text-[11px] text-stone-400 mt-1">Paid Reservations</p>
        </div>

        <div className="bg-white dark:bg-stone-900 p-5 rounded-2xl border border-sandstone-200 dark:border-stone-800 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-stone-500 uppercase">Average Ticket Value</span>
            <div className="w-8 h-8 rounded-lg bg-amber-100 dark:bg-amber-950/60 text-amber-600 flex items-center justify-center">
              <TrendingUp className="w-4 h-4" />
            </div>
          </div>
          <p className="mt-3 text-3xl font-serif font-extrabold text-stone-900 dark:text-stone-100">
            ₹{metrics.avgOrderValue.toLocaleString()}
          </p>
          <p className="text-[11px] text-stone-400 mt-1">Per Booking Average</p>
        </div>
      </div>

      {/* Revenue Breakdown Table */}
      <div className="bg-white dark:bg-stone-900 rounded-2xl border border-sandstone-200 dark:border-stone-800 shadow-sm overflow-hidden">
        <div className="p-5 border-b border-sandstone-200 dark:border-stone-800">
          <h3 className="font-serif font-bold text-base text-stone-900 dark:text-stone-100">
            Yield Breakdown by Destination
          </h3>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-sandstone-50 dark:bg-stone-800 text-stone-500 uppercase text-[10px] border-b border-sandstone-200 dark:border-stone-800">
              <tr>
                <th className="p-4">Destination</th>
                <th className="p-4">Location</th>
                <th className="p-4">Total Reservations</th>
                <th className="p-4 text-right">Total Revenue</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-sandstone-100 dark:divide-stone-800 text-stone-700 dark:text-stone-300">
              {metrics.siteBreakdown.map((item) => (
                <tr key={item.id} className="hover:bg-sandstone-50/50 dark:hover:bg-stone-800/40">
                  <td className="p-4 font-bold text-stone-900 dark:text-stone-100">{item.name}</td>
                  <td className="p-4 text-stone-500">{item.city}</td>
                  <td className="p-4 font-mono">{item.bookingCount}</td>
                  <td className="p-4 text-right font-serif font-bold text-sm text-emerald-600 dark:text-emerald-400">
                    ₹{item.revenue.toLocaleString()}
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
