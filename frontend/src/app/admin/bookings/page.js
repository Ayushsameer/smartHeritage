// app/admin/bookings/page.js
// Admin Master Bookings Directory
// Lists all tourist ticket reservations across all monuments with verification codes

import React from "react";
import { getAllBookings } from "@/lib/bookingService";
import { Ticket, Calendar, Clock, User, QrCode } from "lucide-react";
import { requireAdminSession } from "@/lib/serverAuth";

export const dynamic = "force-dynamic";

export default async function AdminAllBookingsPage() {
  await requireAdminSession("/admin/bookings");
  const bookings = await getAllBookings();

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-serif font-bold text-stone-900 dark:text-stone-100">
            Master Reservations Directory
          </h2>
          <p className="text-xs text-stone-500">
            Audit tourist ticket reservations, scheduled slots, and digital QR verification codes.
          </p>
        </div>

        <span className="text-xs font-bold px-3 py-1 bg-sandstone-100 dark:bg-stone-800 rounded-full text-stone-700 dark:text-stone-300">
          Total Bookings: {bookings.length}
        </span>
      </div>

      <div className="bg-white dark:bg-stone-900 rounded-2xl border border-sandstone-200 dark:border-stone-800 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-sandstone-50 dark:bg-stone-800 text-stone-500 uppercase text-[10px] border-b border-sandstone-200 dark:border-stone-800">
              <tr>
                <th className="p-4">Booking Code</th>
                <th className="p-4">Tourist</th>
                <th className="p-4">Destination</th>
                <th className="p-4">Date & Slot</th>
                <th className="p-4">Ticket Breakdown</th>
                <th className="p-4">Amount</th>
                <th className="p-4">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-sandstone-100 dark:divide-stone-800 text-stone-700 dark:text-stone-300">
              {bookings.map((b) => (
                <tr key={b.id} className="hover:bg-sandstone-50/50 dark:hover:bg-stone-800/40">
                  <td className="p-4 font-mono font-bold text-stone-900 dark:text-stone-100">
                    {b.bookingCode}
                  </td>
                  <td className="p-4">
                    <p className="font-semibold text-stone-900 dark:text-stone-100">{b.user.name}</p>
                    <p className="text-[11px] text-stone-400">{b.user.email}</p>
                  </td>
                  <td className="p-4 font-medium">{b.site.name}</td>
                  <td className="p-4">
                    <p className="font-medium">{b.slot?.date}</p>
                    <p className="text-[11px] text-stone-400">{b.slot?.startTime} – {b.slot?.endTime}</p>
                  </td>
                  <td className="p-4 text-[11px]">
                    {b.items.map((it) => (
                      <span key={it.id} className="inline-block mr-2 bg-sandstone-100 dark:bg-stone-800 px-1.5 py-0.5 rounded">
                        {it.quantity}x {it.ticketType.name}
                      </span>
                    ))}
                  </td>
                  <td className="p-4 font-serif font-bold text-sm text-stone-900 dark:text-stone-100">
                    ₹{b.totalAmount.toLocaleString()}
                  </td>
                  <td className="p-4">
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300">
                      {b.status}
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
