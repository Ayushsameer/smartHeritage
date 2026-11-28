// components/HeroSlider.jsx
// Interactive Hero Carousel & Visual Showcase for Indian Heritage Monuments
// Features auto-play, manual controls, real-time crowd indicators, and instant booking shortcuts.

"use client";

import React, { useState, useEffect, useRef } from "react";
import Link from "next/link";
import {
  ChevronLeft,
  ChevronRight,
  Clock,
  MapPin,
  Sparkles,
  Ticket,
  ShieldCheck,
  Compass,
  ArrowRight,
} from "lucide-react";
import { Button } from "./ui/Button";
import { getDestinationPhoto, DEFAULT_FALLBACK_IMAGE } from "@/lib/destinationPhotos";

const DEFAULT_SLIDES = [
  {
    id: 68,
    name: "Taj Mahal",
    city: "Agra",
    state: "Uttar Pradesh",
    category: "MONUMENT",
    dynasty: "Mughal Empire (Shah Jahan, 1632 AD)",
    isUnesco: true,
    slug: "taj-mahal",
    imageUrl: "/images/destinations/11dp.png",
    subtitle: "The Epitome of Eternal Love & Ivory White Marble",
    description:
      "One of the Seven Wonders of the World, constructed with pure Makrana marble that changes hues from soft pink at dawn to shimmering gold by sunset.",
    crowdLabel: "Optimal Morning Window · 22% Crowd",
    bestWindow: "06:00 AM – 09:00 AM (Sunrise)",
    price: 50,
  },
  {
    id: 71,
    name: "Amer Fort (Amber Palace)",
    city: "Jaipur",
    state: "Rajasthan",
    category: "FORT",
    dynasty: "Kachwaha Rajputs (1592 AD)",
    isUnesco: true,
    slug: "amer-fort",
    imageUrl: "/images/destinations/6dp.png",
    subtitle: "Hilltop Sandstone Ramparts Overlooking Maota Lake",
    description:
      "A majestic fusion of Rajput and Mughal architecture, home to the breathtaking Sheesh Mahal (Mirror Palace) and elevated courtyards.",
    crowdLabel: "Low Crowd · 24% Density",
    bestWindow: "08:30 AM – 11:30 AM",
    price: 100,
  },
  {
    id: 72,
    name: "Golden Temple (Sri Harmandir Sahib)",
    city: "Amritsar",
    state: "Punjab",
    category: "TEMPLE",
    dynasty: "Sikh Heritage (Guru Arjan Dev Ji)",
    isUnesco: false,
    slug: "golden-temple",
    imageUrl: "/images/destinations/3dp.png",
    subtitle: "Golden Sanctum Shimmering Across the Sacred Pool",
    description:
      "The holiest gurdwara of Sikhism, famous for its 24-carat gold plating, universal brotherhood, and tranquil reflection in the Amrit Sarovar.",
    crowdLabel: "Moderate Crowd · 38% Footfall",
    bestWindow: "05:30 AM – 09:30 AM (Dawn Prayer)",
    price: 0,
  },
  {
    id: 76,
    name: "Agra Fort (Red Fort of Agra)",
    city: "Agra",
    state: "Uttar Pradesh",
    category: "FORT",
    dynasty: "Mughal Empire (Akbar to Shah Jahan)",
    isUnesco: true,
    slug: "agra-fort",
    imageUrl: "/images/destinations/1dp.png",
    subtitle: "Imperial Red Sandstone Stronghold of the Mughal Emperors",
    description:
      "A colossal walled palatial fortress spanning 94 acres along the Yamuna River, featuring the ornate Jahangiri Mahal and Musamman Burj.",
    crowdLabel: "Low Crowd · 21% Footfall",
    bestWindow: "08:00 AM – 11:00 AM",
    price: 50,
  },
  {
    id: 74,
    name: "Monuments at Hampi",
    city: "Vijayanagara",
    state: "Karnataka",
    category: "MONUMENT",
    dynasty: "Vijayanagara Empire (14th–16th Century)",
    isUnesco: true,
    slug: "hampi",
    imageUrl: "/images/destinations/9dp.png",
    subtitle: "Monolithic Stone Chariot in a Breathtaking Boulder Landscape",
    description:
      "The legendary capital of the Vijayanagara Empire, featuring the iconic monolithic stone chariot at the Vittala Temple complex.",
    crowdLabel: "Low Crowd · 18% Density",
    bestWindow: "08:00 AM – 11:30 AM",
    price: 40,
  },
  {
    id: 30,
    name: "Jallianwala Bagh Memorial",
    city: "Amritsar",
    state: "Punjab",
    category: "MONUMENT",
    dynasty: "National Freedom Memorial",
    isUnesco: false,
    slug: "jallianwala-bagh",
    imageUrl: "/images/destinations/15dp.png",
    subtitle: "Historic Martyrs’ Well & Eternal Flame of Liberty",
    description:
      "A sacred national memorial honouring the brave freedom fighters of the 1919 massacre, preserved with original bullet-pitted brickwork.",
    crowdLabel: "Low Crowd · 20% Footfall",
    bestWindow: "07:00 AM – 10:00 AM",
    price: 0,
  },
  {
    id: 27,
    name: "Qutub Minar Complex",
    city: "New Delhi",
    state: "Delhi",
    category: "MONUMENT",
    dynasty: "Delhi Sultanate (1192 AD)",
    isUnesco: true,
    slug: "qutub-minar",
    imageUrl: "/images/destinations/13dp.png",
    subtitle: "World's Tallest Fluted Brick Minaret & Iron Pillar",
    description:
      "A 73-meter triumph tower standing amidst the ruins of Lal Kot, featuring the mysterious rust-resistant Iron Pillar of Chandragupta II.",
    crowdLabel: "Low Crowd · 26% Footfall",
    bestWindow: "03:30 PM – 06:00 PM (Golden Hour)",
    price: 40,
  },
];

export function HeroSlider({ slides = DEFAULT_SLIDES }) {
  const [currentIdx, setCurrentIdx] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const timerRef = useRef(null);

  const activeSlides = slides && slides.length > 0 ? slides : DEFAULT_SLIDES;

  const nextSlide = () => {
    setCurrentIdx((prev) => (prev + 1) % activeSlides.length);
  };

  const prevSlide = () => {
    setCurrentIdx((prev) => (prev - 1 + activeSlides.length) % activeSlides.length);
  };

  // Auto-play interval (5 seconds)
  useEffect(() => {
    if (!isPaused) {
      timerRef.current = setInterval(() => {
        nextSlide();
      }, 5500);
    }
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [isPaused, activeSlides.length]);

  const current = activeSlides[currentIdx];

  return (
    <div
      className="relative w-full h-[520px] sm:h-[580px] lg:h-[640px] overflow-hidden bg-stone-950 text-white select-none group"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
    >
      {/* Background Slides */}
      {activeSlides.map((slide, idx) => {
        const isActive = idx === currentIdx;
        return (
          <div
            key={slide.id || idx}
            className={`absolute inset-0 transition-opacity duration-1000 ease-in-out ${
              isActive ? "opacity-100 z-10" : "opacity-0 z-0 pointer-events-none"
            }`}
          >
            {/* Background Image with subtle zoom */}
            {(() => {
              const photo = getDestinationPhoto(slide);
              const displayImg = photo.imagePath || slide.imageUrl;
              const displayAlt = photo.alt || `${slide.name} - Heritage Destination Showcase`;
              return (
                <img
                  src={displayImg}
                  alt={displayAlt}
                  loading={idx === 0 ? "eager" : "lazy"}
                  onError={(e) => {
                    e.currentTarget.src = DEFAULT_FALLBACK_IMAGE;
                  }}
                  className={`w-full h-full object-cover transition-transform duration-10000 ease-out ${
                    isActive ? "scale-105" : "scale-100"
                  }`}
                />
              );
            })()}

            {/* Rich Dark Vignette Overlay for Crisp Readability */}
            <div className="absolute inset-0 bg-gradient-to-t from-stone-950 via-stone-950/50 to-stone-900/30" />
            <div className="absolute inset-0 bg-gradient-to-r from-stone-950/80 via-stone-950/40 to-transparent" />
          </div>
        );
      })}

      {/* Slide Content Overlay */}
      <div className="relative z-20 h-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col justify-end pb-12 sm:pb-16">
        <div className="max-w-3xl space-y-4">
          {/* Top Badges */}
          <div className="flex flex-wrap items-center gap-2 animate-in fade-in duration-500">
            {current.isUnesco && (
              <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider bg-amber-500/90 text-stone-950 backdrop-blur-xs shadow-xs">
                UNESCO World Heritage
              </span>
            )}
            <span className="px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider bg-white/20 backdrop-blur-xs text-white border border-white/20">
              {current.category || "MONUMENT"} · {current.city}
            </span>
            <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-bold bg-emerald-500/80 text-white backdrop-blur-xs">
              <span className="w-2 h-2 rounded-full bg-white animate-pulse" />
              {current.crowdLabel}
            </span>
          </div>

          {/* Heading */}
          <h1 className="text-3xl sm:text-5xl lg:text-6xl font-serif font-extrabold text-white tracking-tight leading-tight drop-shadow-md">
            {current.name}
          </h1>

          {/* Subtitle & Description */}
          <p className="text-sm sm:text-base text-stone-200/90 font-medium max-w-2xl leading-relaxed">
            {current.subtitle} — {current.description}
          </p>

          {/* Timing & Logistics Strip */}
          <div className="flex flex-wrap items-center gap-4 pt-2 text-xs text-stone-300">
            <span className="flex items-center gap-1.5 font-medium">
              <MapPin className="w-3.5 h-3.5 text-terracotta-400" />
              {current.city}, {current.state}
            </span>
            <span className="flex items-center gap-1.5 font-medium">
              <Clock className="w-3.5 h-3.5 text-amber-400" />
              {current.bestWindow}
            </span>
            <span className="font-semibold text-white">
              {current.price === 0 ? "Free Entry" : `Admission from ₹${current.price}`}
            </span>
          </div>

          {/* Call to Actions */}
          <div className="flex flex-wrap items-center gap-3 pt-3">
            <Link href={current.id ? `/booking/${current.id}` : `/sites/${current.slug}`}>
              <Button
                variant="primary"
                size="lg"
                className="bg-terracotta-600 hover:bg-terracotta-500 text-white font-bold text-xs sm:text-sm shadow-md"
              >
                <Ticket className="w-4 h-4 mr-1.5" /> Book Admission Pass
              </Button>
            </Link>

            <Link href={`/sites/${current.slug}`}>
              <Button
                variant="outline"
                size="lg"
                className="bg-white/10 hover:bg-white/20 border-white/30 text-white font-semibold text-xs sm:text-sm backdrop-blur-xs"
              >
                <Compass className="w-4 h-4 mr-1.5" /> Explore Chronicles
              </Button>
            </Link>

            <Link href="/live-crowd">
              <Button
                variant="ghost"
                size="lg"
                className="text-stone-300 hover:text-white hover:bg-white/10 text-xs font-medium"
              >
                View Live Telemetry →
              </Button>
            </Link>
          </div>
        </div>
      </div>

      {/* Slide Navigation Controls */}
      <div className="absolute z-30 bottom-6 right-4 sm:right-8 flex items-center gap-3">
        {/* Slide Counter */}
        <span className="text-xs font-mono font-bold tracking-widest text-white/80 bg-black/40 backdrop-blur-xs px-3 py-1 rounded-full border border-white/10">
          0{currentIdx + 1} / 0{activeSlides.length}
        </span>

        {/* Previous Button */}
        <button
          type="button"
          onClick={prevSlide}
          aria-label="Previous Slide"
          className="w-10 h-10 rounded-full bg-black/40 hover:bg-terracotta-600 text-white border border-white/20 backdrop-blur-xs flex items-center justify-center transition"
        >
          <ChevronLeft className="w-5 h-5" />
        </button>

        {/* Next Button */}
        <button
          type="button"
          onClick={nextSlide}
          aria-label="Next Slide"
          className="w-10 h-10 rounded-full bg-black/40 hover:bg-terracotta-600 text-white border border-white/20 backdrop-blur-xs flex items-center justify-center transition"
        >
          <ChevronRight className="w-5 h-5" />
        </button>
      </div>

      {/* Progress Indicator Dots (Bottom Center) */}
      <div className="absolute z-30 bottom-6 left-1/2 -translate-x-1/2 hidden sm:flex items-center gap-2">
        {activeSlides.map((_, idx) => (
          <button
            key={idx}
            type="button"
            onClick={() => setCurrentIdx(idx)}
            className={`h-1.5 rounded-full transition-all duration-300 ${
              idx === currentIdx
                ? "w-8 bg-terracotta-500"
                : "w-2 bg-white/40 hover:bg-white/70"
            }`}
            aria-label={`Go to slide ${idx + 1}`}
          />
        ))}
      </div>
    </div>
  );
}
