// app/admin/tickets/page.js
// Admin Ticket Types & Rates Management
// Allows administrators to review and update entry tariffs across monuments

import React from "react";
import { getAllDestinations } from "@/lib/destinationService";
import { Tag, IndianRupee, Landmark } from "lucide-react";
import { requireAdminSession } from "@/lib/serverAuth";

export const dynamic = "force-dynamic";

async function getSitesAndTickets() {
  return await getAllDestinations();
}

export default async function AdminTicketsPage() {
  await requireAdminSession("/admin/tickets");
  const sites = await getSitesAndTickets();

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-serif font-bold text-stone-900 dark:text-stone-100">
          Ticket Categories & Tariff Management
        </h2>
        <p className="text-xs text-stone-500">
          Admission pricing tiers aligned with Archaeological Survey of India (ASI) standards.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {sites.map((site) => (
          <div
            key={site.id}
            className="bg-white dark:bg-stone-900 rounded-2xl border border-sandstone-200 dark:border-stone-800 p-5 shadow-sm space-y-3"
          >
            <div className="flex items-center justify-between pb-3 border-b border-sandstone-100 dark:border-stone-800">
              <div className="flex items-center gap-3">
                <img
                  src={site.imageUrl}
                  alt={site.name}
                  className="w-10 h-10 rounded-lg object-cover"
                />
                <div>
                  <h3 className="font-serif font-bold text-sm text-stone-900 dark:text-stone-100">
                    {site.name}
                  </h3>
                  <p className="text-[11px] text-stone-400">{site.city}, {site.state}</p>
                </div>
              </div>

              <span className="text-[10px] uppercase font-bold bg-sandstone-100 dark:bg-stone-800 px-2 py-0.5 rounded">
                {site.category}
              </span>
            </div>

            <div className="divide-y divide-sandstone-100 dark:divide-stone-800 text-xs">
              {site.ticketTypes.map((tier) => (
                <div key={tier.id} className="py-2.5 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Tag className="w-3.5 h-3.5 text-terracotta-600" />
                    <span className="font-medium text-stone-800 dark:text-stone-200">
                      {tier.name}
                    </span>
                  </div>

                  <span className="font-serif font-bold text-sm text-stone-900 dark:text-stone-100">
                    {tier.price === 0 ? (
                      <span className="text-emerald-600 font-bold">Free</span>
                    ) : (
                      `₹${tier.price.toLocaleString()}`
                    )}
                  </span>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
