// components/Footer.jsx
// Application footer displaying brand identity, navigation directories, academic disclaimer, and copyright.
// Section I implementation for HeritageSmart.

import React from "react";
import Link from "next/link";
import { ShieldAlert, Heart, ExternalLink, Sparkles, Compass } from "lucide-react";
import { BrandLogo } from "./BrandLogo";

export function Footer() {
  return (
    <footer className="bg-[#17120F] border-t border-[#382C25] text-[#C5B7A1] text-xs transition-colors mt-auto">
      {/* Official Academic Disclaimer Banner */}
      <div className="bg-[#211A16] border-b border-[#382C25] py-3 px-4">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-2 text-center sm:text-left">
          <div className="flex items-center gap-2 text-[#F4E8CE] font-medium">
            <ShieldAlert className="w-4 h-4 text-[#E85A16] shrink-0" />
            <span>
              <strong className="text-white">Academic Demonstration:</strong> Simulated telemetry & demo visitor data.
              Verify actual monument entry protocols with the official Archaeological Survey of India.
            </span>
          </div>
          <a
            href="https://asi.nic.in"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 text-[#D99016] hover:text-[#F2B632] font-semibold transition-colors"
          >
            Visit Official ASI Portal <ExternalLink className="w-3 h-3" />
          </a>
        </div>
      </div>

      {/* Main Footer Directory */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid grid-cols-1 md:grid-cols-5 gap-10">
          {/* Col 1 & 2: Brand Identity & Positioning */}
          <div className="md:col-span-2 space-y-4">
            <Link href="/" className="inline-block py-1" title="HeritageSmart National Portal">
              <BrandLogo variant="horizontal" size="md" alt="HeritageSmart National Tourism Portal" />
            </Link>
            <p className="text-xs uppercase font-bold tracking-widest text-[#C69A45]">
              Discover Heritage. Experience History. Travel Smarter.
            </p>
            <p className="text-xs text-stone-400 leading-relaxed max-w-sm font-light">
              An intelligent national heritage tourism platform engineered for Indian monuments.
              Uniting real-time gate telemetry, predictive crowd analytics, and conversational
              Gemini AI guides for queue-free cultural exploration.
            </p>
          </div>

          {/* Col 3: Explore Destinations */}
          <div className="space-y-3">
            <h4 className="font-serif font-bold text-white uppercase tracking-wider text-xs">
              Explore Destinations
            </h4>
            <ul className="space-y-2 text-xs">
              <li>
                <Link href="/sites" className="hover:text-[#D85A25] transition-colors">
                  All 16 Monuments
                </Link>
              </li>
              <li>
                <Link href="/sites/taj-mahal" className="hover:text-[#D85A25] transition-colors">
                  Taj Mahal, Agra
                </Link>
              </li>
              <li>
                <Link href="/sites/hampi" className="hover:text-[#D85A25] transition-colors">
                  Monuments at Hampi
                </Link>
              </li>
              <li>
                <Link href="/sites/red-fort" className="hover:text-[#D85A25] transition-colors">
                  Red Fort, Delhi
                </Link>
              </li>
              <li>
                <Link href="/sites/amer-fort" className="hover:text-[#D85A25] transition-colors">
                  Amer Fort, Jaipur
                </Link>
              </li>
              <li>
                <Link href="/map" className="hover:text-[#D85A25] transition-colors">
                  Interactive GIS Map
                </Link>
              </li>
            </ul>
          </div>

          {/* Col 4: Smart Features */}
          <div className="space-y-3">
            <h4 className="font-serif font-bold text-white uppercase tracking-wider text-xs">
              Smart Features
            </h4>
            <ul className="space-y-2 text-xs">
              <li>
                <Link href="/planner" className="hover:text-[#D85A25] transition-colors flex items-center gap-1.5">
                  <Sparkles className="w-3 h-3 text-[#D85A25]" />
                  <span>AI Smart Booking</span>
                </Link>
              </li>
              <li>
                <Link href="/live-crowd" className="hover:text-[#D85A25] transition-colors">
                  Live Gate Telemetry
                </Link>
              </li>
              <li>
                <Link href="/best-time" className="hover:text-[#D85A25] transition-colors">
                  Crowd Predictor & Best Time
                </Link>
              </li>
              <li>
                <Link href="/saved-sites" className="hover:text-[#D85A25] transition-colors">
                  Saved Destinations & Compare
                </Link>
              </li>
              <li>
                <Link href="/my-bookings" className="hover:text-[#D85A25] transition-colors">
                  My Bookings & QR Passes
                </Link>
              </li>
            </ul>
          </div>

          {/* Col 5: About & Project Info */}
          <div className="space-y-3">
            <h4 className="font-serif font-bold text-white uppercase tracking-wider text-xs">
              About HeritageSmart
            </h4>
            <ul className="space-y-2 text-xs">
              <li>
                <a href="/#about" className="hover:text-[#D85A25] transition-colors">
                  The Platform Vision
                </a>
              </li>
              <li>
                <a href="/#how-it-works" className="hover:text-[#D85A25] transition-colors">
                  How It Works
                </a>
              </li>
              <li>
                <a href="/#features" className="hover:text-[#D85A25] transition-colors">
                  Smart Feature Suite
                </a>
              </li>
              <li>
                <Link href="/login" className="hover:text-[#D85A25] transition-colors">
                  Staff / Admin Portal
                </Link>
              </li>
              <li>
                <a
                  href="https://asi.nic.in"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-[#D85A25] transition-colors inline-flex items-center gap-1 text-[#C69A45]"
                >
                  Official ASI Website &rarr;
                </a>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Copyright & Accreditation */}
        <div className="mt-12 pt-8 border-t border-[#382C25] flex flex-col sm:flex-row items-center justify-between gap-3 text-[11px] text-[#806A53] font-light">
          <p>© {new Date().getFullYear()} HeritageSmart — All Rights Reserved.</p>
          <p className="flex items-center gap-1.5">
            Designed with <Heart className="w-3 h-3 text-[#E85A16] fill-[#E85A16]" /> for Indian Heritage Tourism
          </p>
        </div>
      </div>
    </footer>
  );
}
