// app/sites/page.js
// Sites Listing & Discovery Page
// Implements client-side reactive search, multi-faceted filtering, and sorting
// Demonstrates core React hooks: useState, useEffect, useMemo

"use client";

import React, { useState, useEffect, useMemo, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import {
  Search,
  RotateCcw,
  Compass,
  AlertCircle,
} from "lucide-react";
import { SiteCard } from "@/components/SiteCard";
import { Skeleton } from "@/components/ui/Skeleton";
import { Button } from "@/components/ui/Button";

function SitesContent() {
  const searchParams = useSearchParams();
  const initialCrowdFilter = searchParams.get("crowd") || "ALL";

  const [sites, setSites] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Filter States
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedState, setSelectedState] = useState("ALL");
  const [selectedCategory, setSelectedCategory] = useState("ALL");
  const [unescoOnly, setUnescoOnly] = useState(false);
  const [wheelchairOnly, setWheelchairOnly] = useState(false);
  const [familyOnly, setFamilyOnly] = useState(false);
  const [selectedCrowd, setSelectedCrowd] = useState(initialCrowdFilter);
  const [sortBy, setSortBy] = useState("name_asc");

  // Fetch all heritage sites from API
  useEffect(() => {
    let isMounted = true;
    setLoading(true);

    fetch("/api/sites")
      .then((res) => {
        if (!res.ok) throw new Error("Failed to load heritage destinations");
        return res.json();
      })
      .then((data) => {
        if (isMounted) {
          setSites(data.sites || []);
        }
      })
      .catch((err) => {
        if (isMounted) {
          setError(err.message);
        }
      })
      .finally(() => {
        if (isMounted) setLoading(false);
      });

    return () => {
      isMounted = false;
    };
  }, []);

  // Compute unique states and categories for filter dropdowns
  const availableStates = useMemo(() => {
    const statesSet = new Set(sites.map((s) => s.state));
    return ["ALL", ...Array.from(statesSet).sort()];
  }, [sites]);

  const availableCategories = useMemo(() => {
    const catSet = new Set(sites.map((s) => s.category));
    return ["ALL", ...Array.from(catSet).sort()];
  }, [sites]);

  const filteredAndSortedSites = useMemo(() => {
    return sites
      .filter((site) => {
        if (searchQuery.trim()) {
          const q = searchQuery.toLowerCase();
          const matchName = site.name.toLowerCase().includes(q);
          const matchCity = site.city.toLowerCase().includes(q);
          const matchState = site.state.toLowerCase().includes(q);
          const matchDynasty = site.dynasty?.toLowerCase().includes(q);
          if (!matchName && !matchCity && !matchState && !matchDynasty) {
            return false;
          }
        }

        if (selectedState !== "ALL" && site.state !== selectedState) {
          return false;
        }

        if (selectedCategory !== "ALL" && site.category !== selectedCategory) {
          return false;
        }

        if (unescoOnly && !site.isUnesco) {
          return false;
        }

        if (wheelchairOnly && !site.wheelchairAccess) {
          return false;
        }

        if (familyOnly && (!site.strollerFriendly || !site.seatingAreas)) {
          return false;
        }

        if (selectedCrowd !== "ALL" && site.crowdLevel?.key !== selectedCrowd) {
          return false;
        }

        return true;
      })
      .sort((a, b) => {
        switch (sortBy) {
          case "name_asc":
            return a.name.localeCompare(b.name);
          case "name_desc":
            return b.name.localeCompare(a.name);
          case "price_asc":
            return a.startingPrice - b.startingPrice;
          case "price_desc":
            return b.startingPrice - a.startingPrice;
          case "crowd_asc":
            return a.occupancyPercent - b.occupancyPercent;
          case "crowd_desc":
            return b.occupancyPercent - a.occupancyPercent;
          default:
            return 0;
        }
      });
  }, [
    sites,
    searchQuery,
    selectedState,
    selectedCategory,
    unescoOnly,
    selectedCrowd,
    sortBy,
  ]);

  const handleResetFilters = () => {
    setSearchQuery("");
    setSelectedState("ALL");
    setSelectedCategory("ALL");
    setUnescoOnly(false);
    setWheelchairOnly(false);
    setFamilyOnly(false);
    setSelectedCrowd("ALL");
    setSortBy("name_asc");
  };

  const hasActiveFilters =
    searchQuery !== "" ||
    selectedState !== "ALL" ||
    selectedCategory !== "ALL" ||
    unescoOnly !== false ||
    wheelchairOnly !== false ||
    familyOnly !== false ||
    selectedCrowd !== "ALL" ||
    sortBy !== "name_asc";

  return (
    <div className="space-y-8">
      {/* Header Banner */}
      <div>
        <div className="inline-flex items-center gap-1.5 text-xs font-bold text-[#E85A16] uppercase tracking-wider mb-1">
          <Compass className="w-4 h-4" /> Destination Directory
        </div>
        <h1 className="text-3xl sm:text-4xl font-serif font-bold text-[#211A16] dark:text-[#F4E8CE]">
          Explore Heritage Destinations
        </h1>
        <p className="text-sm text-[#806A53] dark:text-[#C5B7A1] mt-1">
          Filter by state, UNESCO status, and live crowd density to discover the
          best time to travel.
        </p>
      </div>

      {/* Search & Filter Control Panel */}
      <div className="bg-white dark:bg-[#211A16] p-5 rounded-2xl border border-[#EADBBF] dark:border-[#382C25] shadow-xs space-y-4">
        <div className="relative">
          <Search className="w-5 h-5 text-[#806A53] absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search destination by name, city, or dynasty (e.g. Taj Mahal, Jaipur, Mughal)..."
            className="w-full pl-11 pr-4 py-2.5 bg-[#FAF3E6] dark:bg-[#17120F] border border-[#EADBBF] dark:border-[#382C25] rounded-xl text-sm focus:outline-hidden focus:ring-2 focus:ring-[#D99016]/40 text-[#211A16] dark:text-[#F4E8CE] placeholder-[#806A53]/60"
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery("")}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-[#806A53] hover:text-[#211A16] dark:hover:text-[#F4E8CE]"
            >
              Clear
            </button>
          )}
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 pt-2 border-t border-[#FAF3E6] dark:border-[#382C25]">
          <div>
            <label className="text-[11px] font-semibold text-[#806A53] dark:text-[#A89885] uppercase block mb-1">
              State
            </label>
            <select
              value={selectedState}
              onChange={(e) => setSelectedState(e.target.value)}
              className="w-full py-1.5 px-2.5 text-xs bg-[#FAF3E6] dark:bg-[#17120F] border border-[#EADBBF] dark:border-[#382C25] rounded-xl text-[#211A16] dark:text-[#F4E8CE] focus:outline-hidden focus:border-[#D99016]"
            >
              {availableStates.map((st) => (
                <option key={st} value={st}>
                  {st === "ALL" ? "All States" : st}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="text-[11px] font-semibold text-[#806A53] dark:text-[#A89885] uppercase block mb-1">
              Category
            </label>
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="w-full py-1.5 px-2.5 text-xs bg-[#FAF3E6] dark:bg-[#17120F] border border-[#EADBBF] dark:border-[#382C25] rounded-xl text-[#211A16] dark:text-[#F4E8CE] focus:outline-hidden focus:border-[#D99016]"
            >
              {availableCategories.map((cat) => (
                <option key={cat} value={cat}>
                  {cat === "ALL" ? "All Categories" : cat}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="text-[11px] font-semibold text-[#806A53] dark:text-[#A89885] uppercase block mb-1">
              Crowd Status
            </label>
            <select
              value={selectedCrowd}
              onChange={(e) => setSelectedCrowd(e.target.value)}
              className="w-full py-1.5 px-2.5 text-xs bg-[#FAF3E6] dark:bg-[#17120F] border border-[#EADBBF] dark:border-[#382C25] rounded-xl text-[#211A16] dark:text-[#F4E8CE] focus:outline-hidden focus:border-[#D99016]"
            >
              <option value="ALL">All Crowd Levels</option>
              <option value="LOW">🟢 Low (&lt;30%)</option>
              <option value="MODERATE">🟡 Moderate (30-60%)</option>
              <option value="HIGH">🟠 High (60-85%)</option>
              <option value="VERY_HIGH">🔴 Very High (&gt;85%)</option>
            </select>
          </div>

          <div>
            <label className="text-[11px] font-semibold text-[#806A53] dark:text-[#A89885] uppercase block mb-1">
              Sort By
            </label>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="w-full py-1.5 px-2.5 text-xs bg-[#FAF3E6] dark:bg-[#17120F] border border-[#EADBBF] dark:border-[#382C25] rounded-xl text-[#211A16] dark:text-[#F4E8CE] focus:outline-hidden focus:border-[#D99016]"
            >
              <option value="name_asc">Name: A to Z</option>
              <option value="name_desc">Name: Z to A</option>
              <option value="price_asc">Price: Low to High</option>
              <option value="price_desc">Price: High to Low</option>
              <option value="crowd_asc">Least Crowded First</option>
              <option value="crowd_desc">Most Crowded First</option>
            </select>
          </div>

          <div className="col-span-2 sm:col-span-1 flex items-end justify-between sm:justify-end gap-2">
            <div className="flex flex-wrap items-center gap-3 py-1 text-[#211A16] dark:text-[#F4E8CE]">
              <label className="flex items-center gap-1.5 text-xs font-medium cursor-pointer">
                <input
                  type="checkbox"
                  checked={unescoOnly}
                  onChange={(e) => setUnescoOnly(e.target.checked)}
                  className="rounded text-[#E85A16] focus:ring-[#D99016]"
                />
                <span>UNESCO</span>
              </label>

              <label className="flex items-center gap-1.5 text-xs font-medium cursor-pointer" title="Step-free pathways & ramps">
                <input
                  type="checkbox"
                  checked={wheelchairOnly}
                  onChange={(e) => setWheelchairOnly(e.target.checked)}
                  className="rounded text-[#E85A16] focus:ring-[#D99016]"
                />
                <span>♿ Wheelchair</span>
              </label>

              <label className="flex items-center gap-1.5 text-xs font-medium cursor-pointer" title="Stroller friendly with seating areas">
                <input
                  type="checkbox"
                  checked={familyOnly}
                  onChange={(e) => setFamilyOnly(e.target.checked)}
                  className="rounded text-[#E85A16] focus:ring-[#D99016]"
                />
                <span>👶 Family</span>
              </label>
            </div>

            {hasActiveFilters && (
              <Button
                variant="ghost"
                size="sm"
                onClick={handleResetFilters}
                className="text-xs shrink-0"
              >
                <RotateCcw className="w-3.5 h-3.5" /> Reset
              </Button>
            )}
          </div>
        </div>
      </div>

      <div className="flex items-center justify-between text-xs text-stone-500">
        <span>
          Showing <strong>{filteredAndSortedSites.length}</strong> of{" "}
          <strong>{sites.length}</strong> destinations
        </span>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {[1, 2, 3, 4, 5, 6, 7, 8].map((i) => (
            <div
              key={i}
              className="space-y-3 p-4 bg-white dark:bg-stone-900 rounded-2xl border border-sandstone-200 dark:border-stone-800"
            >
              <Skeleton className="h-44 w-full rounded-xl" />
              <Skeleton className="h-4 w-3/4" />
              <Skeleton className="h-4 w-1/2" />
            </div>
          ))}
        </div>
      ) : error ? (
        <div className="p-8 text-center bg-rose-50 dark:bg-rose-950/30 rounded-2xl border border-rose-200 dark:border-rose-900 text-rose-700">
          <AlertCircle className="w-8 h-8 mx-auto mb-2 text-rose-600" />
          <p className="font-semibold">{error}</p>
        </div>
      ) : filteredAndSortedSites.length === 0 ? (
        <div className="p-12 text-center bg-white dark:bg-stone-900 rounded-2xl border border-dashed border-sandstone-300 dark:border-stone-700 space-y-3">
          <Compass className="w-10 h-10 text-stone-300 mx-auto" />
          <h3 className="text-base font-serif font-bold text-stone-800 dark:text-stone-200">
            No matching heritage destinations found
          </h3>
          <p className="text-xs text-stone-500 max-w-sm mx-auto">
            Try adjusting your search criteria, clear your filters, or switch crowd
            status.
          </p>
          <Button variant="outline" size="sm" onClick={handleResetFilters}>
            Reset All Filters
          </Button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {filteredAndSortedSites.map((site) => (
            <SiteCard key={site.id} site={site} />
          ))}
        </div>
      )}
    </div>
  );
}

export default function SitesPage() {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <Suspense fallback={<div className="text-center p-12 text-sm text-stone-400">Loading destination directory...</div>}>
        <SitesContent />
      </Suspense>
    </div>
  );
}
