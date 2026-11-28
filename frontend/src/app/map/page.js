// app/map/page.js
// Interactive GIS Map View of All 8 Indian Heritage Destinations

import React from "react";
import { getAllDestinations } from "@/lib/destinationService";
import { getAllCrowdStates } from "@/lib/crowdDataService";
import { MapPin, Compass, Award } from "lucide-react";
import { AllSitesMap } from "@/components/AllSitesMap";

export const dynamic = "force-dynamic";

async function getSites() {
  try {
    const crowdSites = await getAllCrowdStates({ skipDeltaSimulation: true });
    if (crowdSites && crowdSites.length > 0) {
      return crowdSites;
    }
  } catch (e) {
    console.error("Map page crowdDataService fallback:", e);
  }

  return await getAllDestinations();
}

export default async function MapPage() {
  const sites = await getSites();

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 text-xs font-bold text-terracotta-600 uppercase tracking-wider mb-1">
            <MapPin className="w-4 h-4" /> Spatial Heritage Directory
          </div>
          <h1 className="text-3xl font-serif font-bold text-stone-900 dark:text-stone-100">
            Interactive Monument Map
          </h1>
          <p className="text-xs text-stone-500 mt-1">
            Explore heritage landmarks across Delhi, Uttar Pradesh, Rajasthan, Punjab, Karnataka, and Odisha.
          </p>
        </div>

        <div className="flex items-center gap-2 text-xs text-stone-600 dark:text-stone-400">
          <span className="flex items-center gap-1 font-semibold">
            <Award className="w-3.5 h-3.5 text-amber-500" /> UNESCO Inscribed Sites
          </span>
        </div>
      </div>

      {/* Map Container */}
      <AllSitesMap sites={sites} />
    </div>
  );
}
