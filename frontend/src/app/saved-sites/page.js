// app/saved-sites/page.js
// HERITAGESMART — SMART SAVED DESTINATIONS & CATEGORY-WISE COMPARISON SYSTEM
// Single authoritative dashboard for organizing, comparing, and discovering
// the best heritage destinations among the user's shortlisted sites.

"use client";

import React, { useState, useEffect, useMemo } from "react";
import Link from "next/link";
import {
  Bookmark,
  Compass,
  Trash2,
  ArrowRight,
  Sparkles,
  GitCompare,
  Award,
  Clock,
  Users,
  CheckCircle2,
  ShieldCheck,
  AlertTriangle,
  Info,
  Calendar,
  MapPin,
  ExternalLink,
} from "lucide-react";
import { SiteCard } from "@/components/SiteCard";
import { CrowdBadge } from "@/components/CrowdBadge";
import { Button } from "@/components/ui/Button";
import { useSavedSites } from "@/hooks/useSavedSites";
import {
  CATEGORY_OPTIONS,
  getSiteCategory,
  evaluateCategoryComparison,
} from "@/lib/destinationComparison";
import { getDestinationPhoto, DEFAULT_FALLBACK_IMAGE } from "@/lib/destinationPhotos";

export default function SavedSitesPage() {
  const [allSites, setAllSites] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState("All Categories");
  const { savedSlugs, savedCount, removeSave, clearAll } = useSavedSites();

  // Load authoritative destination data from Next.js backend API
  useEffect(() => {
    fetch("/api/sites")
      .then((res) => res.json())
      .then((data) => setAllSites(data.sites || []))
      .catch((err) => console.error("Error loading destinations:", err))
      .finally(() => setLoading(false));
  }, []);

  // Filter all loaded sites to strictly those shortlisted by the user
  const bookmarkedSites = useMemo(() => {
    return allSites.filter((site) => savedSlugs.includes(site.slug));
  }, [allSites, savedSlugs]);

  // Compute category counts across the user's actual saved destinations
  const categoryCounts = useMemo(() => {
    const counts = { "All Categories": bookmarkedSites.length };
    for (const cat of CATEGORY_OPTIONS) {
      if (cat !== "All Categories") {
        counts[cat] = 0;
      }
    }
    for (const site of bookmarkedSites) {
      const cat = getSiteCategory(site);
      if (counts[cat] !== undefined) {
        counts[cat] += 1;
      } else {
        counts[cat] = (counts[cat] || 0) + 1;
      }
    }
    return counts;
  }, [bookmarkedSites]);

  // Filter saved destinations by the active category tab
  const categoryFilteredSites = useMemo(() => {
    if (selectedCategory === "All Categories") return bookmarkedSites;
    return bookmarkedSites.filter(
      (site) => getSiteCategory(site).toLowerCase() === selectedCategory.toLowerCase()
    );
  }, [bookmarkedSites, selectedCategory]);

  // Execute multi-criteria comparison on the user's saved destinations within selected category
  const comparisonResults = useMemo(() => {
    return evaluateCategoryComparison(bookmarkedSites, selectedCategory);
  }, [bookmarkedSites, selectedCategory]);

  const { comparedSites, bestRecommendation } = comparisonResults;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-12">
      {/* 1. Header Banner */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-[#EADBBF] dark:border-[#382C25]">
        <div>
          <div className="inline-flex items-center gap-1.5 text-xs font-bold text-[#E85A16] dark:text-[#F2B632] uppercase tracking-wider mb-1">
            <Bookmark className="w-4 h-4 fill-[#E85A16] dark:fill-[#F2B632]" /> Shortlisted Heritage Wishlist
          </div>
          <h1 className="text-3xl sm:text-4xl font-serif font-bold text-[#211A16] dark:text-[#F4E8CE]">
            Saved Destinations
          </h1>
          <p className="text-xs sm:text-sm text-[#806A53] dark:text-[#C5B7A1] mt-1 max-w-2xl leading-relaxed">
            Organize your shortlisted Indian heritage destinations by category, compare side-by-side,
            and discover the optimal time and monument for your upcoming journey.
          </p>
        </div>

        {bookmarkedSites.length > 0 && (
          <div className="flex items-center gap-3 shrink-0">
            <span className="text-xs font-mono font-bold text-[#806A53] dark:text-[#C5B7A1] bg-[#FAF3E6] dark:bg-[#211A16] px-3.5 py-1.5 rounded-full border border-[#EADBBF] dark:border-[#382C25] shadow-xs">
              {bookmarkedSites.length} Destination{bookmarkedSites.length !== 1 ? "s" : ""} Saved
            </span>
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                if (window.confirm("Remove all saved destinations from your wishlist?")) {
                  clearAll();
                }
              }}
              className="text-xs text-rose-600 hover:text-rose-700 hover:bg-rose-50 dark:hover:bg-rose-950/40 border-rose-300 dark:border-rose-800"
            >
              <Trash2 className="w-3.5 h-3.5 mr-1" /> Clear All
            </Button>
          </div>
        )}
      </div>

      {loading ? (
        <div className="text-center p-20 text-xs text-[#806A53] dark:text-[#C5B7A1] space-y-4">
          <div className="w-9 h-9 rounded-full border-3 border-[#E85A16] border-t-transparent animate-spin mx-auto" />
          <p className="font-medium text-sm">Loading your saved destinations and live telemetry...</p>
        </div>
      ) : bookmarkedSites.length === 0 ? (
        /* Empty State: Zero Bookmarks across all categories */
        <div className="p-12 sm:p-16 text-center bg-white dark:bg-[#211A16] rounded-3xl border border-dashed border-[#EADBBF] dark:border-[#382C25] space-y-4 max-w-lg mx-auto shadow-xs">
          <div className="w-16 h-16 rounded-2xl bg-amber-50 dark:bg-amber-950/50 text-[#D99016] dark:text-[#F2B632] flex items-center justify-center mx-auto shadow-xs border border-amber-500/20">
            <Bookmark className="w-8 h-8" />
          </div>
          <h3 className="text-xl font-serif font-bold text-[#211A16] dark:text-[#F4E8CE]">
            No Saved Destinations Yet
          </h3>
          <p className="text-xs sm:text-sm text-[#806A53] dark:text-[#C5B7A1] leading-relaxed">
            Tap the bookmark icon on any destination card or monument page to shortlist your favorite heritage sites.
            Once saved, you can categorize them and run intelligent side-by-side comparisons.
          </p>
          <div className="pt-3">
            <Link href="/sites">
              <Button variant="primary" size="md">
                <Compass className="w-4 h-4 mr-1.5" /> Explore Heritage Catalog
              </Button>
            </Link>
          </div>
        </div>
      ) : (
        <>
          {/* 2. Category Filter Tabs */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-[#806A53] dark:text-[#C5B7A1]">
                Filter Shortlist by Category
              </span>
              <span className="text-[11px] text-[#806A53] dark:text-[#A89885]">
                Showing {categoryFilteredSites.length} of {bookmarkedSites.length} saved destinations
              </span>
            </div>

            <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none">
              {CATEGORY_OPTIONS.map((cat) => {
                const count = categoryCounts[cat] || 0;
                const isSelected = selectedCategory.toLowerCase() === cat.toLowerCase();

                // Highlight tabs that have bookmarks
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setSelectedCategory(cat)}
                    className={`px-3.5 py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition-all duration-200 flex items-center gap-2 border ${
                      isSelected
                        ? "bg-[#E85A16] dark:bg-[#E85A16] text-white border-[#E85A16] shadow-sm font-bold scale-[1.02]"
                        : count > 0
                        ? "bg-white dark:bg-[#211A16] text-[#211A16] dark:text-[#F4E8CE] border-[#EADBBF] dark:border-[#382C25] hover:border-[#D99016]/60"
                        : "bg-[#FAF3E6]/60 dark:bg-[#17120F] text-[#806A53] dark:text-[#6E5A47] border-transparent hover:border-[#EADBBF] dark:hover:border-[#382C25]"
                    }`}
                  >
                    <span>{cat}</span>
                    <span
                      className={`text-[10px] px-2 py-0.5 rounded-full font-mono font-bold ${
                        isSelected
                          ? "bg-black/20 text-white"
                          : count > 0
                          ? "bg-[#FAF3E6] dark:bg-[#2C231E] text-[#806A53] dark:text-[#C5B7A1]"
                          : "bg-transparent text-[#806A53]/60 dark:text-[#6E5A47]"
                      }`}
                    >
                      {count}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* 3. Category Wishlist Grid */}
          <div className="space-y-4">
            <h2 className="text-xl font-serif font-bold text-[#211A16] dark:text-[#F4E8CE]">
              {selectedCategory === "All Categories"
                ? "All Shortlisted Destinations"
                : `Saved ${selectedCategory} Destinations (${categoryFilteredSites.length})`}
            </h2>

            {categoryFilteredSites.length === 0 ? (
              <div className="p-10 text-center bg-white dark:bg-[#211A16] rounded-2xl border border-dashed border-[#EADBBF] dark:border-[#382C25] space-y-3">
                <p className="text-xs sm:text-sm text-[#806A53] dark:text-[#C5B7A1]">
                  You have not bookmarked any {selectedCategory} destinations yet.
                </p>
                <Link href="/sites">
                  <Button variant="outline" size="sm" className="mt-1">
                    <Compass className="w-3.5 h-3.5 mr-1" /> Browse {selectedCategory}s in Catalog
                  </Button>
                </Link>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                {categoryFilteredSites.map((site) => (
                  <SiteCard key={site.id} site={site} />
                ))}
              </div>
            )}
          </div>

          {/* 4. Smart Category-Wise Destination Comparison Section */}
          <section className="pt-8 border-t border-[#EADBBF] dark:border-[#382C25] space-y-8">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
              <div>
                <div className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-600 dark:text-emerald-400 uppercase tracking-wider mb-1">
                  <GitCompare className="w-4 h-4" /> Multi-Criteria Decision Engine
                </div>
                <h2 className="text-2xl sm:text-3xl font-serif font-bold text-[#211A16] dark:text-[#F4E8CE]">
                  Find Your Best Heritage Destination
                </h2>
                <p className="text-xs sm:text-sm text-[#806A53] dark:text-[#C5B7A1] mt-1 max-w-3xl leading-relaxed">
                  Compare your saved destinations and discover which one best matches your visiting preferences.
                  Evaluates operational status, live crowd congestion, accessibility, and architectural grandeur.
                </p>
              </div>

              {comparedSites.length >= 2 && (
                <span className="text-xs font-mono font-bold text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-500/20 px-3 py-1.5 rounded-full shrink-0">
                  Comparing {comparedSites.length} {selectedCategory === "All Categories" ? "Destinations" : `${selectedCategory}s`}
                </span>
              )}
            </div>

            {/* Comparison State: Less than 2 destinations */}
            {comparedSites.length < 2 ? (
              <div className="p-8 sm:p-12 text-center bg-white dark:bg-[#211A16] rounded-2xl border border-[#EADBBF] dark:border-[#382C25] shadow-xs space-y-3 max-w-2xl mx-auto">
                <div className="w-12 h-12 rounded-2xl bg-amber-50 dark:bg-amber-950/40 text-[#D99016] dark:text-[#F2B632] flex items-center justify-center mx-auto border border-amber-500/20">
                  <GitCompare className="w-6 h-6" />
                </div>
                <h3 className="font-serif font-bold text-lg text-[#211A16] dark:text-[#F4E8CE]">
                  Save at least two destinations in this category to compare them.
                </h3>
                <p className="text-xs sm:text-sm text-[#806A53] dark:text-[#C5B7A1] max-w-md mx-auto leading-relaxed">
                  {comparedSites.length === 1
                    ? `You currently have 1 saved ${selectedCategory.toLowerCase()}. Save at least one more to unlock side-by-side criteria evaluation and automated best-pick recommendations.`
                    : `No ${selectedCategory.toLowerCase()} destinations are currently shortlisted. Shortlist destinations in this category to enable side-by-side comparison.`}
                </p>
                <div className="pt-2">
                  <Link href="/sites">
                    <Button variant="primary" size="sm">
                      <Compass className="w-3.5 h-3.5 mr-1" /> Discover More Destinations
                    </Button>
                  </Link>
                </div>
              </div>
            ) : (
              /* Comparison State: 2 or more destinations */
              <div className="space-y-8">
                {/* 4A. Best Match Recommendation Highlight Card */}
                {bestRecommendation?.winner ? (
                  <div className="p-6 sm:p-8 rounded-3xl bg-gradient-to-br from-amber-500/10 via-white to-orange-500/10 dark:from-[#2A2019] dark:via-[#211A16] dark:to-[#2F1F17] border-2 border-[#D99016] dark:border-[#D99016]/80 shadow-md space-y-4">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-[#EADBBF] dark:border-[#382C25]">
                      <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#D99016] dark:text-[#F2B632]">
                        <Sparkles className="w-4 h-4 fill-[#D99016] dark:fill-[#F2B632]" />
                        <span>{bestRecommendation.title}</span>
                      </div>
                      <span className="text-[11px] font-mono font-bold text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-500/30 px-2.5 py-0.5 rounded-full">
                        Strongest Match Overall
                      </span>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-4 gap-6 items-center">
                      <div className="relative aspect-[4/3] rounded-2xl overflow-hidden bg-[#FAF3E6] dark:bg-[#17120F] border border-[#EADBBF] dark:border-[#382C25]">
                        {(() => {
                          const photo = getDestinationPhoto(bestRecommendation.winner);
                          return (
                            <img
                              src={bestRecommendation.winner.imageUrl || photo.imagePath}
                              alt={photo.alt || bestRecommendation.winner.name}
                              className="w-full h-full object-cover"
                              onError={(e) => {
                                e.currentTarget.src = DEFAULT_FALLBACK_IMAGE;
                              }}
                            />
                          );
                        })()}
                        {bestRecommendation.winner.isUnesco && (
                          <div className="absolute top-2 left-2">
                            <span className="inline-flex items-center gap-1 bg-gradient-to-r from-[#D99016] to-[#F2B632] text-[#17120F] text-[9px] font-black px-2 py-0.5 rounded-full shadow-md uppercase">
                              <Award className="w-2.5 h-2.5" /> UNESCO
                            </span>
                          </div>
                        )}
                      </div>

                      <div className="md:col-span-3 space-y-3">
                        <div className="flex flex-wrap items-center gap-2">
                          <h3 className="text-xl sm:text-2xl font-serif font-bold text-[#211A16] dark:text-[#F4E8CE]">
                            {bestRecommendation.winner.name}
                          </h3>
                          <span className="text-xs text-[#806A53] dark:text-[#C5B7A1] font-medium flex items-center gap-1">
                            <MapPin className="w-3 h-3 text-[#E85A16]" /> {bestRecommendation.winner.city}, {bestRecommendation.winner.state}
                          </span>
                        </div>

                        <p className="text-xs sm:text-sm text-[#211A16] dark:text-[#F4E8CE] font-medium leading-relaxed bg-white/70 dark:bg-[#17120F]/60 p-3 rounded-xl border border-[#EADBBF] dark:border-[#382C25]">
                          💡 <span className="font-bold text-[#D99016] dark:text-[#F2B632]">Recommendation Insight:</span>{" "}
                          {bestRecommendation.reason}
                        </p>

                        <div className="flex flex-wrap items-center gap-2 pt-1">
                          <Link href={`/sites/${bestRecommendation.winner.slug}`}>
                            <Button variant="primary" size="sm">
                              <span>Explore Details</span> <ArrowRight className="w-3 h-3 ml-1" />
                            </Button>
                          </Link>
                          <Link href={`/booking/${bestRecommendation.winner.id}`}>
                            <Button variant="outline" size="sm">
                              <span>Reserve Admission</span>
                            </Button>
                          </Link>
                        </div>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="p-6 rounded-2xl bg-white dark:bg-[#211A16] border border-[#EADBBF] dark:border-[#382C25] text-center space-y-2">
                    <Info className="w-5 h-5 text-amber-500 mx-auto" />
                    <p className="text-xs sm:text-sm text-[#806A53] dark:text-[#C5B7A1]">
                      {bestRecommendation?.reason || "Not enough verified information to determine a clear winner yet."}
                    </p>
                  </div>
                )}

                {/* 4B. Side-by-Side Multi-Criteria Comparison Matrix Cards */}
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <h3 className="font-serif font-bold text-lg text-[#211A16] dark:text-[#F4E8CE]">
                      Side-by-Side Criteria Breakdown
                    </h3>
                    <span className="text-[11px] text-[#806A53] dark:text-[#C5B7A1]">
                      Showing verified criteria for {comparedSites.length} shortlisted destinations
                    </span>
                  </div>

                  <div className={`grid grid-cols-1 ${
                    comparedSites.length === 2
                      ? "md:grid-cols-2"
                      : comparedSites.length === 3
                      ? "md:grid-cols-3"
                      : "md:grid-cols-2 lg:grid-cols-4"
                  } gap-6`}>
                    {comparedSites.map((site) => {
                      const isWinner = bestRecommendation?.winner?.id === site.id;
                      const photo = getDestinationPhoto(site);

                      return (
                        <div
                          key={site.id}
                          className={`rounded-2xl bg-white dark:bg-[#211A16] border overflow-hidden shadow-xs flex flex-col justify-between transition-all duration-300 ${
                            isWinner
                              ? "border-2 border-[#D99016] ring-2 ring-[#D99016]/20 shadow-md"
                              : "border-[#EADBBF] dark:border-[#382C25] hover:border-[#D99016]/50"
                          }`}
                        >
                          {/* Card Head / Image */}
                          <div className="relative aspect-[16/10] overflow-hidden bg-[#FAF3E6] dark:bg-[#17120F]">
                            <img
                              src={site.imageUrl || photo.imagePath}
                              alt={photo.alt || site.name}
                              className="w-full h-full object-cover"
                              onError={(e) => {
                                e.currentTarget.src = DEFAULT_FALLBACK_IMAGE;
                              }}
                            />
                            {/* Badges Overlay */}
                            <div className="absolute top-2.5 inset-x-2.5 flex items-start justify-between gap-2 z-10 pointer-events-none">
                              <span className="bg-[#17120F]/85 backdrop-blur-xs text-[#F4E8CE] text-[10px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wider border border-[#382C25]">
                                {site.category}
                              </span>
                              {isWinner ? (
                                <span className="bg-[#D99016] text-[#17120F] text-[10px] font-extrabold px-2 py-0.5 rounded-full uppercase tracking-wider shadow-md">
                                  Top Match
                                </span>
                              ) : (
                                <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full uppercase ${
                                  site.isOpen
                                    ? "bg-emerald-950/85 text-emerald-400 border border-emerald-500/30"
                                    : "bg-slate-900/85 text-slate-400 border border-slate-700"
                                }`}>
                                  {site.operationalLabel}
                                </span>
                              )}
                            </div>
                          </div>

                          {/* Body Content Criteria */}
                          <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                            <div>
                              <div className="flex items-center gap-1 text-[#806A53] dark:text-[#C5B7A1] text-xs mb-1">
                                <MapPin className="w-3 h-3 text-[#E85A16]" /> {site.city}, {site.state}
                              </div>
                              <h4 className="font-serif font-bold text-lg text-[#211A16] dark:text-[#F4E8CE] line-clamp-1">
                                {site.name}
                              </h4>
                            </div>

                            {/* Detailed Attribute Rows */}
                            <div className="space-y-3 text-xs divide-y divide-[#FAF3E6] dark:divide-[#2C231E]">
                              {/* Row 1: Operational Status */}
                              <div className="pt-2 flex items-center justify-between">
                                <span className="text-[#806A53] dark:text-[#A89885] font-medium">Operational Status:</span>
                                <span className={`font-semibold inline-flex items-center gap-1 ${
                                  site.isOpen ? "text-emerald-600 dark:text-emerald-400" : "text-slate-500"
                                }`}>
                                  <span className={`w-1.5 h-1.5 rounded-full ${site.isOpen ? "bg-emerald-500 animate-pulse" : "bg-slate-500"}`} />
                                  {site.operationalLabel}
                                </span>
                              </div>

                              {/* Row 2: Live Crowd Occupancy */}
                              <div className="pt-2 flex items-center justify-between">
                                <span className="text-[#806A53] dark:text-[#A89885] font-medium">Crowd Density:</span>
                                <span className="font-bold text-[#211A16] dark:text-[#F4E8CE]">
                                  {site.occupancyDisplay}
                                </span>
                              </div>

                              {/* Row 3: Optimal Visiting Window */}
                              <div className="pt-2 space-y-0.5">
                                <div className="flex items-center justify-between">
                                  <span className="text-[#806A53] dark:text-[#A89885] font-medium">Optimal Window:</span>
                                  <span className="font-semibold text-emerald-700 dark:text-emerald-400">
                                    {site.bestWindow}
                                  </span>
                                </div>
                              </div>

                              {/* Row 4: Historical Significance & Dynasty */}
                              <div className="pt-2 space-y-1">
                                <span className="text-[#806A53] dark:text-[#A89885] font-medium block">Era & Dynasty:</span>
                                <p className="text-[11px] text-[#211A16] dark:text-[#F4E8CE] leading-relaxed">
                                  {site.dynasty ? `${site.dynasty} (${site.builtYear || "Historical"})` : "Data Unavailable"}
                                </p>
                              </div>

                              {/* Row 5: Architectural Highlights */}
                              <div className="pt-2 space-y-1">
                                <span className="text-[#806A53] dark:text-[#A89885] font-medium block">Architectural Uniqueness:</span>
                                <p className="text-[11px] text-[#806A53] dark:text-[#C5B7A1] leading-relaxed line-clamp-3">
                                  {site.architecturalHighlights}
                                </p>
                              </div>

                              {/* Row 6: Accessibility Facilities */}
                              <div className="pt-2 space-y-1">
                                <span className="text-[#806A53] dark:text-[#A89885] font-medium block">Accessibility:</span>
                                <div className="flex flex-wrap gap-1">
                                  {site.accessibilityDisplay.map((fac, idx) => (
                                    <span
                                      key={idx}
                                      className="text-[10px] bg-[#FAF3E6] dark:bg-[#2C231E] text-[#806A53] dark:text-[#C5B7A1] px-2 py-0.5 rounded-full border border-[#EADBBF] dark:border-[#382C25]"
                                    >
                                      {fac}
                                    </span>
                                  ))}
                                </div>
                              </div>

                              {/* Row 7: Visitor Ratings */}
                              <div className="pt-2 flex items-center justify-between">
                                <span className="text-[#806A53] dark:text-[#A89885] font-medium">Visitor Rating:</span>
                                <span className="text-[#806A53] dark:text-[#C5B7A1] font-medium">
                                  {site.ratingDisplay}
                                </span>
                              </div>

                              {/* Row 8: Entry Fee */}
                              <div className="pt-2 flex items-center justify-between">
                                <span className="text-[#806A53] dark:text-[#A89885] font-medium">Admission Tariff:</span>
                                <span className="font-extrabold text-[#211A16] dark:text-[#F4E8CE]">
                                  {site.startingPrice === 0 ? "Free Admission" : `From ₹${site.startingPrice}`}
                                </span>
                              </div>

                              {/* Row 9: Strengths & Limitations */}
                              <div className="pt-2 space-y-2">
                                <div>
                                  <span className="text-[10px] font-bold text-emerald-700 dark:text-emerald-400 uppercase tracking-wider block mb-0.5">
                                    Key Strengths:
                                  </span>
                                  <ul className="text-[11px] text-[#211A16] dark:text-[#F4E8CE] space-y-0.5 list-disc pl-3">
                                    {site.strengths.slice(0, 2).map((str, sIdx) => (
                                      <li key={sIdx}>{str}</li>
                                    ))}
                                  </ul>
                                </div>

                                <div>
                                  <span className="text-[10px] font-bold text-[#D99016] dark:text-[#F2B632] uppercase tracking-wider block mb-0.5">
                                    Visiting Advisory:
                                  </span>
                                  <ul className="text-[11px] text-[#806A53] dark:text-[#C5B7A1] space-y-0.5 list-disc pl-3">
                                    {site.limitations.slice(0, 2).map((lim, lIdx) => (
                                      <li key={lIdx}>{lim}</li>
                                    ))}
                                  </ul>
                                </div>
                              </div>
                            </div>

                            {/* Card Action Buttons */}
                            <div className="pt-4 border-t border-[#FAF3E6] dark:border-[#2C231E] space-y-2">
                              <div className="flex gap-2">
                                <Link href={`/sites/${site.slug}`} className="flex-1">
                                  <Button variant="primary" size="sm" className="w-full text-xs">
                                    Explore Site
                                  </Button>
                                </Link>
                                <Link href={`/booking/${site.id}`} className="flex-1">
                                  <Button variant="outline" size="sm" className="w-full text-xs">
                                    Book Pass
                                  </Button>
                                </Link>
                              </div>

                              <button
                                type="button"
                                onClick={() => removeSave(site.slug)}
                                className="w-full py-1 text-[11px] text-rose-600 hover:text-rose-700 hover:underline flex items-center justify-center gap-1 transition-colors"
                              >
                                <Trash2 className="w-3 h-3" /> Remove from Wishlist
                              </button>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            )}
          </section>
        </>
      )}
    </div>
  );
}
