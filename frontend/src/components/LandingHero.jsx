// frontend/src/components/LandingHero.jsx
// Premium Editorial Hero Section inspired by Vita Travel visual storytelling
// Features high-resolution destination photography, ambient status indicators,
// elegant serif display typography, and smooth backdrop switching between flagship monuments.

"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import {
  Compass,
  Sparkles,
  ArrowRight,
  MapPin,
  Clock,
  ShieldCheck,
  Award,
  ChevronDown,
  Activity,
  QrCode,
  Users,
} from "lucide-react";
import { Button } from "./ui/Button";

const HERO_BACKDROPS = [
  {
    name: "Taj Mahal",
    city: "Agra",
    state: "Uttar Pradesh",
    image: "/images/destinations/11dp.png",
    category: "UNESCO World Heritage Site",
    dynasty: "Mughal Empire (1632 AD)",
    crowdLabel: "Optimal Morning Window · 24% Density",
    bestWindow: "06:00 AM – 09:00 AM (Sunrise)",
    slug: "taj-mahal",
    tagline: "The Epitome of Mughal Architectural Symmetry",
  },
  {
    name: "Amer Fort",
    city: "Jaipur",
    state: "Rajasthan",
    image: "/images/destinations/6dp.png",
    category: "UNESCO World Heritage Site",
    dynasty: "Kachwaha Rajputs (1592 AD)",
    crowdLabel: "Tranquil Courtyards · 21% Density",
    bestWindow: "08:30 AM – 11:30 AM",
    slug: "amer-fort",
    tagline: "Hilltop Amber Palace Overlooking Maota Lake",
  },
  {
    name: "Monuments at Hampi",
    city: "Vijayanagara",
    state: "Karnataka",
    image: "/images/destinations/9dp.png",
    category: "UNESCO World Heritage Site",
    dynasty: "Vijayanagara Empire (14th Century)",
    crowdLabel: "Open Boulder Trails · 18% Density",
    bestWindow: "07:00 AM – 10:30 AM",
    slug: "hampi",
    tagline: "Stone Chariot & Dravidian Architectural Marvels",
  },
  {
    name: "Golden Temple",
    city: "Amritsar",
    state: "Punjab",
    image: "/images/destinations/3dp.png",
    category: "Spiritual Heritage Sanctum",
    dynasty: "Sikh Heritage (Harmandir Sahib)",
    crowdLabel: "Moderate Footfall · 38% Density",
    bestWindow: "05:00 AM – 08:30 AM (Dawn Reflections)",
    slug: "golden-temple",
    tagline: "Golden Sanctum Shimmering on the Amrit Sarovar",
  },
];

export function LandingHero() {
  const [activeSlide, setActiveSlide] = useState(0);

  // Auto-cycle through backdrops every 8 seconds (can also be manually clicked)
  useEffect(() => {
    const timer = setInterval(() => {
      setActiveSlide((prev) => (prev + 1) % HERO_BACKDROPS.length);
    }, 8000);
    return () => clearInterval(timer);
  }, []);

  const current = HERO_BACKDROPS[activeSlide];

  return (
    <section id="hero" className="relative w-full min-h-[92vh] flex flex-col justify-between overflow-hidden bg-stone-950 text-white scroll-mt-24">
      {/* Anchors for top of landing page */}
      <span id="top" className="absolute top-0 pointer-events-none" aria-hidden="true" />
      <span id="home" className="absolute top-0 pointer-events-none" aria-hidden="true" />
      {/* Background Image Carousel with Smooth Crossfade */}
      <div className="absolute inset-0 z-0 select-none">
        {HERO_BACKDROPS.map((slide, idx) => (
          <div
            key={slide.slug}
            className={`absolute inset-0 transition-opacity duration-1000 ease-in-out ${
              idx === activeSlide ? "opacity-100" : "opacity-0 pointer-events-none"
            }`}
          >
            <img
              src={slide.image}
              alt={`${slide.name} - ${slide.city}, ${slide.state}`}
              className="w-full h-full object-cover object-center filter brightness-[0.72] contrast-[1.08] transform scale-105 transition-transform duration-10000 ease-out"
            />
          </div>
        ))}

        {/* Multi-layered Editorial Gradient Overlays (Vita Travel Style) */}
        {/* Top Vignette for Navbar Readability */}
        <div className="absolute inset-x-0 top-0 h-40 bg-gradient-to-b from-stone-950/80 via-stone-950/40 to-transparent" />
        {/* Left Shadow for High Text Contrast */}
        <div className="absolute inset-y-0 left-0 w-full lg:w-3/5 bg-gradient-to-r from-stone-950/95 via-stone-950/70 to-transparent" />
        {/* Bottom Fade to Content */}
        <div className="absolute inset-x-0 bottom-0 h-64 bg-gradient-to-t from-stone-950 via-stone-950/80 to-transparent" />
      </div>

      {/* Main Hero Content */}
      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-16 sm:pt-24 lg:pt-28 pb-12 flex-1 flex flex-col justify-center">
        <div className="max-w-3xl space-y-6 sm:space-y-8 animate-in fade-in duration-700">
          {/* Subtle Ambient Status Pill */}
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-stone-900/80 border border-sandstone-500/30 backdrop-blur-md shadow-lg">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse shrink-0" />
            <span className="text-xs uppercase font-bold tracking-widest text-[#E8DFD0]">
              National Smart Heritage Tourism · AI Concierge Active
            </span>
          </div>

          {/* Master Headline in Playfair Display Serif */}
          <div className="space-y-2">
            <h1 className="font-serif text-4xl sm:text-6xl lg:text-7xl font-bold tracking-tight text-white leading-[1.08]">
              Discover India’s Heritage.{" "}
              <span className="block text-transparent bg-clip-text bg-gradient-to-r from-[#F4E8CE] via-[#D99016] to-[#E85A16]">
                Experience It Smarter.
              </span>
            </h1>
          </div>

          {/* Supporting Paragraph in Warm Ivory */}
          <p className="text-base sm:text-lg lg:text-xl text-[#F4E8CE]/90 leading-relaxed max-w-2xl font-light">
            Explore timeless monuments, uncover their stories and experience
            smarter heritage tourism with AI-powered insights and real-time crowd intelligence.
          </p>

          {/* Dual Call-to-Actions */}
          <div className="pt-2 flex flex-col sm:flex-row items-stretch sm:items-center gap-4">
            <Link href="/explore">
              <Button
                variant="primary"
                size="lg"
                className="w-full sm:w-auto px-8 py-4 rounded-xl bg-gradient-to-r from-[#E85A16] to-[#D99016] hover:brightness-105 text-white font-bold text-sm sm:text-base shadow-xl flex items-center justify-center gap-2.5 transition-all group"
              >
                <Compass className="w-5 h-5 text-amber-200 group-hover:rotate-45 transition-transform" />
                <span>Explore Destinations</span>
                <ArrowRight className="w-4 h-4 ml-1 group-hover:translate-x-1 transition-transform" />
              </Button>
            </Link>

            <a href="#about">
              <button
                type="button"
                className="w-full sm:w-auto px-7 py-4 rounded-xl bg-[#211A16]/80 hover:bg-[#211A16] border border-[#806A53]/40 hover:border-[#D99016]/50 backdrop-blur-md text-[#F4E8CE] font-semibold text-sm sm:text-base shadow-md flex items-center justify-center gap-2 transition-all cursor-pointer"
              >
                <Sparkles className="w-4 h-4 text-[#D99016]" />
                <span>Discover HeritageSmart</span>
                <ChevronDown className="w-4 h-4 text-stone-400" />
              </button>
            </a>
          </div>

          {/* Visual Indicators & Thumbnail Selector (Vita Travel Style) */}
          <div className="pt-6 border-t border-stone-800/80 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            {/* Active Destination Glass Card */}
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-xl bg-stone-900/80 border border-stone-700/60 backdrop-blur-md text-terracotta-400 shrink-0">
                <MapPin className="w-4 h-4 text-[#D85A25]" />
              </div>
              <div className="space-y-0.5">
                <div className="flex items-center gap-2">
                  <span className="font-serif font-bold text-sm text-[#E8DFD0]">
                    {current.name}
                  </span>
                  <span className="text-[10px] uppercase font-bold text-amber-400 bg-amber-950/80 border border-amber-600/40 px-2 py-0.5 rounded-full">
                    {current.category.includes("UNESCO") ? "UNESCO" : "Sacred"}
                  </span>
                </div>
                <p className="text-xs text-stone-400">
                  {current.city}, {current.state} ·{" "}
                  <span className="text-emerald-400 font-medium">
                    {current.crowdLabel}
                  </span>
                </p>
              </div>
            </div>

            {/* Backdrop Switcher Thumbnails */}
            <div className="flex items-center gap-2 shrink-0">
              <span className="text-[11px] font-semibold text-stone-400 uppercase tracking-wider hidden md:inline">
                Showcase:
              </span>
              {HERO_BACKDROPS.map((slide, idx) => (
                <button
                  key={slide.slug}
                  type="button"
                  onClick={() => setActiveSlide(idx)}
                  className={`relative w-11 h-11 sm:w-12 sm:h-12 rounded-xl overflow-hidden border-2 transition-all cursor-pointer ${
                    idx === activeSlide
                      ? "border-[#D85A25] scale-105 shadow-md shadow-orange-950"
                      : "border-stone-700 opacity-60 hover:opacity-100"
                  }`}
                  title={`View ${slide.name}`}
                >
                  <img
                    src={slide.image}
                    alt={slide.name}
                    className="w-full h-full object-cover"
                  />
                  {idx === activeSlide && (
                    <div className="absolute inset-0 bg-terracotta-900/20" />
                  )}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Floating Ambient Quick Metric Bar (Bottom of Hero) */}
      <div className="relative z-10 w-full border-t border-stone-800/80 bg-stone-950/85 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 sm:py-5 grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6 divide-y sm:divide-y-0 sm:divide-x divide-stone-800">
          <div className="flex items-center gap-3 pt-2 sm:pt-0">
            <div className="w-10 h-10 rounded-xl bg-terracotta-950/80 border border-terracotta-800/50 text-[#D85A25] flex items-center justify-center shrink-0">
              <Compass className="w-5 h-5" />
            </div>
            <div>
              <p className="font-serif font-bold text-base sm:text-lg text-white">
                16 Monuments
              </p>
              <p className="text-[11px] text-stone-400">
                UNESCO & National Heritage
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3 pt-2 sm:pt-0 sm:pl-6">
            <div className="w-10 h-10 rounded-xl bg-emerald-950/80 border border-emerald-800/50 text-emerald-400 flex items-center justify-center shrink-0">
              <Activity className="w-5 h-5" />
            </div>
            <div>
              <p className="font-serif font-bold text-base sm:text-lg text-white">
                Live Telemetry
              </p>
              <p className="text-[11px] text-stone-400">
                Real-time turnstile footfall
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3 pt-2 sm:pt-0 sm:pl-6">
            <div className="w-10 h-10 rounded-xl bg-amber-950/80 border border-amber-800/50 text-amber-400 flex items-center justify-center shrink-0">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <p className="font-serif font-bold text-base sm:text-lg text-white">
                AI Concierge
              </p>
              <p className="text-[11px] text-stone-400">
                Gemini 3.8 Flash optimization
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3 pt-2 sm:pt-0 sm:pl-6">
            <div className="w-10 h-10 rounded-xl bg-blue-950/80 border border-blue-800/50 text-blue-400 flex items-center justify-center shrink-0">
              <QrCode className="w-5 h-5" />
            </div>
            <div>
              <p className="font-serif font-bold text-base sm:text-lg text-white">
                Digital QR Entry
              </p>
              <p className="text-[11px] text-stone-400">
                Fast turnstile admission
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
