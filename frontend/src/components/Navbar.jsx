// components/Navbar.jsx
// Main navigation header:
// When on Home (/): Full-width public portal header with brand logo, nav links, and dashboard link
// When on Dashboard/App pages: Operational header with breadcrumbs, sidebar drawer trigger, and user controls

"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Menu,
  X,
  Moon,
  Sun,
  LogOut,
  User,
  ShieldCheck,
  Search,
  Sparkles,
  Compass,
  Activity,
  MapPin,
  Ticket,
  LayoutDashboard,
  Bell,
} from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { useSidebar } from "@/context/SidebarContext";
import { Button } from "./ui/Button";
import { HighCrowdModal } from "./HighCrowdModal";
import { BrandLogo } from "./BrandLogo";

export function Navbar() {
  const pathname = usePathname();
  const { user, logout } = useAuth();
  const {
    toggleMobileOpen,
    highCrowdAlertCount,
    isCrowdModalOpen,
    crowdModalContextSite,
    openCrowdModal,
    closeCrowdModal,
  } = useSidebar();
  const [isDarkMode, setIsDarkMode] = useState(false);
  const [publicMenuOpen, setPublicMenuOpen] = useState(false);

  const isAuthPage =
    pathname === "/login" ||
    pathname === "/register" ||
    pathname.startsWith("/login") ||
    pathname.startsWith("/register");

  // Show public full-width portal header for landing page (/), public overview (/explore), or on auth pages
  const isPublicLayout = isAuthPage || pathname === "/" || pathname === "/explore";

  useEffect(() => {
    setPublicMenuOpen(false);
  }, [pathname]);

  // Handle smooth scroll to Iconic Destinations section
  const handleScrollToDestinations = (e) => {
    if (pathname === "/") {
      e.preventDefault();
      const el = document.getElementById("iconic-destinations");
      if (el) {
        el.scrollIntoView({ behavior: "smooth" });
        window.history.pushState(null, "", "#iconic-destinations");
      }
    } else if (pathname === "/explore") {
      e.preventDefault();
      const el = document.getElementById("destinations-catalog");
      if (el) {
        el.scrollIntoView({ behavior: "smooth" });
        window.history.pushState(null, "", "#destinations-catalog");
      }
    }
  };

  // Handle smooth scroll to the very top of the landing page
  const handleScrollToTop = (e) => {
    if (pathname === "/") {
      e.preventDefault();
      window.scrollTo({ top: 0, behavior: "smooth" });
      if (typeof window !== "undefined") {
        window.history.pushState(null, "", "/");
      }
    }
  };

  // Support direct navigation when landing with #iconic-destinations or #top/#home
  useEffect(() => {
    if (typeof window !== "undefined") {
      const hash = window.location.hash;
      if (hash === "#iconic-destinations") {
        const timer = setTimeout(() => {
          const el = document.getElementById("iconic-destinations");
          if (el) {
            el.scrollIntoView({ behavior: "smooth" });
          }
        }, 150);
        return () => clearTimeout(timer);
      } else if (hash === "#top" || hash === "#home" || hash === "#hero") {
        const timer = setTimeout(() => {
          window.scrollTo({ top: 0, behavior: "smooth" });
        }, 150);
        return () => clearTimeout(timer);
      }
    }
  }, [pathname]);

  useEffect(() => {
    if (typeof window !== "undefined") {
      const savedTheme = localStorage.getItem("heritage_theme");
      const prefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
      if (savedTheme === "dark" || (!savedTheme && prefersDark)) {
        setIsDarkMode(true);
        document.documentElement.classList.add("dark");
      } else {
        setIsDarkMode(false);
        document.documentElement.classList.remove("dark");
      }
    }
  }, []);

  const toggleDarkMode = () => {
    if (isDarkMode) {
      document.documentElement.classList.remove("dark");
      localStorage.setItem("heritage_theme", "light");
      setIsDarkMode(false);
    } else {
      document.documentElement.classList.add("dark");
      localStorage.setItem("heritage_theme", "dark");
      setIsDarkMode(true);
    }
  };

  // User Dashboard Target URL
  const getDashboardUrl = () => {
    if (!user) return "/login";
    if (user.role === "ADMIN") return "/admin";
    if (user.role === "VOLUNTEER") return "/staff/scan";
    return "/home";
  };

  // Human-readable breadcrumb label based on route
  const getBreadcrumb = () => {
    if (pathname === "/") return "Welcome";
    if (pathname === "/home") return "Home";
    if (pathname === "/sites") return "Explore Destinations";
    if (pathname.startsWith("/sites/")) return "Destination Overview";
    if (pathname.startsWith("/booking/")) return "Ticket Reservation";
    if (pathname === "/my-bookings") return "My Verified Reservations";
    if (pathname === "/live-crowd") return "Live Crowd Telemetry";
    if (pathname === "/best-time") return "AI Best-Time Optimizer";
    if (pathname === "/map") return "Interactive GIS Map";
    if (pathname === "/compare") return "Destination Comparison";
    if (pathname === "/planner") return "AI Smart Ticket Booking";
    if (pathname === "/admin") return "Admin Dashboard";
    if (pathname === "/admin/sites") return "Admin · Manage Sites";
    if (pathname === "/admin/slots") return "Admin · Slot Generator";
    if (pathname === "/admin/live") return "Admin · Live Monitor";
    if (pathname === "/admin/tickets") return "Admin · Ticket Tiers";
    if (pathname === "/admin/bookings") return "Admin · All Bookings";
    if (pathname === "/admin/revenue") return "Admin · Revenue Analytics";
    if (pathname === "/admin/volunteers") return "Admin · Gate Volunteers";
    if (pathname === "/admin/scan-history") return "Admin · Turnstile Logs";
    if (pathname === "/admin/analytics") return "Admin · Predictive Analytics";
    if (pathname === "/admin/sustainability") return "Admin · Tourism Sustainability";
    if (pathname === "/admin/model-evaluation") return "Admin · Model Benchmark";
    if (pathname === "/staff/scan") return "Turnstile Admission Scanner";
    return "HeritageSmart";
  };

  // If on Landing Page or Auth Pages (Login/Register): Full-Width Majestic Public Navigation Bar
  if (isPublicLayout) {
    return (
      <header className="sticky top-0 z-40 bg-[#17120F]/95 text-white backdrop-blur-md border-b border-[#382C25] transition-colors">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between gap-4">
          {/* Brand Logo */}
          <Link
            href="/"
            onClick={handleScrollToTop}
            className="flex items-center gap-2.5 shrink-0 group py-1 cursor-pointer"
            title="HeritageSmart – National Tourism Portal"
          >
            <BrandLogo variant="horizontal" size="md" priority alt="HeritageSmart National Tourism Portal" />
          </Link>

          {/* Desktop Navigation Links (Section A) */}
          <nav className="hidden lg:flex items-center gap-7 text-xs font-bold uppercase tracking-wider text-[#C5B7A1]">
            <Link
              href="/"
              onClick={handleScrollToTop}
              className="hover:text-[#E85A16] transition-colors cursor-pointer"
            >
              Home
            </Link>
            <a
              href="/#iconic-destinations"
              onClick={handleScrollToDestinations}
              className="hover:text-[#E85A16] transition-colors cursor-pointer"
            >
              Explore Destinations
            </a>
            <a
              href="/#features"
              className="hover:text-[#E85A16] transition-colors"
            >
              Smart Features
            </a>
            <a
              href="/#about"
              className="hover:text-[#E85A16] transition-colors"
            >
              About
            </a>
          </nav>

          {/* Right Section: Alert Bell, Dark Mode, Sign In & Explore Heritage CTA */}
          <div className="flex items-center gap-2.5">
            {/* Crowd Advisory Notification Bell */}
            <button
              type="button"
              onClick={() => openCrowdModal()}
              className="relative p-2 rounded-xl text-stone-400 hover:text-white hover:bg-stone-900 transition"
              title={
                highCrowdAlertCount > 0
                  ? `${highCrowdAlertCount} Active Crowd Advisory – Click to View Low-Crowd Alternatives`
                  : "Live Crowd Advisory: System Optimal"
              }
              aria-label="View Crowd Advisory"
            >
              <Bell className="w-4 h-4" />
              {highCrowdAlertCount > 0 && (
                <span className="absolute top-1.5 right-1.5 flex h-2 w-2">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-rose-400 opacity-75" />
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-rose-500" />
                </span>
              )}
            </button>

            {/* Dark Mode Switcher */}
            <button
              type="button"
              onClick={toggleDarkMode}
              title={isDarkMode ? "Switch to Light Mode" : "Switch to Dark Mode"}
              aria-label="Toggle theme"
              className="p-2 rounded-xl border border-stone-800 text-stone-400 hover:text-white hover:bg-stone-900 transition"
            >
              {isDarkMode ? (
                <Sun className="w-4 h-4 text-amber-400" />
              ) : (
                <Moon className="w-4 h-4" />
              )}
            </button>

            {/* Auth / Dashboard Button */}
            {user ? (
              <div className="flex items-center gap-2">
                <Link href="/explore">
                  <Button
                    variant="outline"
                    size="sm"
                    className="text-xs font-bold border-stone-700 hover:border-amber-500/60 text-[#E8DFD0] hover:text-white hover:bg-stone-900 shadow-sm"
                  >
                    Explore Heritage
                  </Button>
                </Link>
                <Link href={getDashboardUrl()}>
                  <Button
                    variant="primary"
                    size="sm"
                    className="text-xs font-bold bg-[#D85A25] hover:opacity-90 text-white flex items-center gap-1.5 shadow-sm"
                  >
                    <LayoutDashboard className="w-3.5 h-3.5" />
                    <span>My Dashboard</span>
                  </Button>
                </Link>
                <button
                  type="button"
                  onClick={logout}
                  title="Sign out"
                  className="p-2 text-stone-400 hover:text-red-400 transition"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <div className="hidden sm:flex items-center gap-2.5">
                <Link href="/login">
                  <Button variant="ghost" size="sm" className="text-xs font-bold text-[#E8DFD0] hover:text-white hover:bg-stone-900">
                    Sign In
                  </Button>
                </Link>
                <Link href="/explore">
                  <Button variant="primary" size="sm" className="text-xs font-bold bg-gradient-to-r from-[#D85A25] to-[#C69A45] hover:opacity-95 text-white shadow-md">
                    Explore Heritage
                  </Button>
                </Link>
              </div>
            )}

            {/* Mobile Hamburger Toggle Button */}
            <button
              type="button"
              onClick={() => setPublicMenuOpen(!publicMenuOpen)}
              aria-label="Toggle navigation menu"
              className="lg:hidden p-2 rounded-xl border border-stone-800 text-stone-300 hover:bg-stone-900 transition"
            >
              {publicMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Navigation Drawer / Dropdown */}
        {publicMenuOpen && (
          <div className="lg:hidden bg-[#17120F] border-b border-[#382C25] px-5 py-6 space-y-4 animate-in slide-in-from-top-2 duration-200">
            <nav className="flex flex-col space-y-3 text-sm font-bold uppercase tracking-wider text-[#C5B7A1]">
              <Link
                href="/"
                onClick={(e) => {
                  setPublicMenuOpen(false);
                  handleScrollToTop(e);
                }}
                className="py-1.5 hover:text-[#E85A16] transition-colors cursor-pointer"
              >
                Home
              </Link>
              <a
                href="/#iconic-destinations"
                onClick={(e) => {
                  setPublicMenuOpen(false);
                  handleScrollToDestinations(e);
                }}
                className="py-1.5 hover:text-[#E85A16] transition-colors cursor-pointer"
              >
                Explore Destinations
              </a>
              <a
                href="/#features"
                onClick={() => setPublicMenuOpen(false)}
                className="py-1.5 hover:text-[#E85A16] transition-colors"
              >
                Smart Features
              </a>
              <a
                href="/#about"
                onClick={() => setPublicMenuOpen(false)}
                className="py-1.5 hover:text-[#E85A16] transition-colors"
              >
                About
              </a>
            </nav>

            {/* Mobile Drawer Action Buttons */}
            <div className="pt-4 border-t border-stone-800 flex flex-col gap-2.5">
              <Link href="/explore" onClick={() => setPublicMenuOpen(false)}>
                <Button variant="primary" size="sm" className="w-full text-xs font-bold bg-gradient-to-r from-[#D85A25] to-[#C69A45] text-white">
                  Explore Heritage
                </Button>
              </Link>
              {user ? (
                <div className="flex items-center gap-2">
                  <Link href={getDashboardUrl()} onClick={() => setPublicMenuOpen(false)} className="flex-1">
                    <Button variant="outline" size="sm" className="w-full text-xs font-bold border-stone-700 text-[#E8DFD0]">
                      My Dashboard
                    </Button>
                  </Link>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => {
                      setPublicMenuOpen(false);
                      logout();
                    }}
                    className="text-xs text-red-400 hover:text-red-300"
                  >
                    Sign Out
                  </Button>
                </div>
              ) : (
                <Link href="/login" onClick={() => setPublicMenuOpen(false)}>
                  <Button variant="outline" size="sm" className="w-full text-xs font-bold border-stone-700 text-[#E8DFD0]">
                    Sign In
                  </Button>
                </Link>
              )}
            </div>
          </div>
        )}

        {/* On-Demand High Crowd Live Advisory Modal */}
        <HighCrowdModal
          isOpen={isCrowdModalOpen}
          onClose={closeCrowdModal}
          contextSite={crowdModalContextSite}
        />
      </header>
    );
  }

  // Dashboard / App Pages Operational Header
  return (
    <header className="sticky top-0 z-30 bg-[#FFF9EF]/95 dark:bg-[#17120F]/95 backdrop-blur-md border-b border-[#EADBBF] dark:border-[#382C25] transition-colors">
      <div className="px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
        {/* Left Section: Mobile Drawer Trigger & Breadcrumb */}
        <div className="flex items-center gap-3">
          {/* Mobile Hamburger Button */}
          <button
            type="button"
            onClick={toggleMobileOpen}
            aria-label="Open navigation menu"
            className="md:hidden p-2 rounded-xl text-[#211A16] dark:text-[#F4E8CE] hover:bg-[#FAF3E6] dark:hover:bg-[#211A16] transition focus:outline-hidden focus:ring-2 focus:ring-[#E85A16]/50"
          >
            <Menu className="w-5 h-5" />
          </button>

          {/* Breadcrumb / Page Heading */}
          <div className="flex items-center gap-2.5">
            <Link
              href="/home"
              className="flex items-center gap-1.5 text-xs text-[#806A53] hover:text-[#E85A16] font-medium transition shrink-0"
              title="Return to Application Home"
            >
              <BrandLogo variant="emblem" size="sm" alt="HeritageSmart" />
              <span className="hidden sm:inline">Home</span>
            </Link>
            <span className="text-xs text-[#D8C3A0] dark:text-[#4D3E30]">/</span>
            <span className="text-sm font-serif font-bold text-[#211A16] dark:text-[#F4E8CE] truncate">
              {getBreadcrumb()}
            </span>
          </div>
        </div>

        {/* Right Section: Alert Pills, Bell, Search Quick Link, Theme & User */}
        <div className="flex items-center gap-3">
          {/* Crowd Advisory Bell (Opens On-Demand Alternatives Modal) */}
          <button
            type="button"
            onClick={() => openCrowdModal()}
            className={`relative p-2 rounded-xl transition ${
              highCrowdAlertCount > 0
                ? "text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40"
                : "text-[#806A53] hover:text-[#211A16] dark:hover:text-[#F4E8CE] hover:bg-[#FAF3E6] dark:hover:bg-[#211A16]"
            }`}
            title={
              highCrowdAlertCount > 0
                ? `${highCrowdAlertCount} Active High-Crowd Advisory – View Alternatives`
                : "Live Crowd Advisory: Status Normal"
            }
            aria-label="View Crowd Advisory"
          >
            <Bell className="w-4 h-4" />
            {highCrowdAlertCount > 0 && (
              <span className="absolute top-1.5 right-1.5 flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-rose-400 opacity-75" />
                <span className="relative inline-flex rounded-full h-2 w-2 bg-rose-500" />
              </span>
            )}
          </button>

          {/* High Crowd Live Badge Banner */}
          {highCrowdAlertCount > 0 && (
            <button
              type="button"
              onClick={() => openCrowdModal()}
              className="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-rose-100 dark:bg-rose-950/80 text-rose-700 dark:text-rose-300 border border-rose-300 dark:border-rose-800 text-xs font-bold animate-pulse hover:bg-rose-200 transition"
              title={`${highCrowdAlertCount} destination(s) operating above 85% capacity`}
            >
              <span className="w-2 h-2 rounded-full bg-rose-500" />
              <span>{highCrowdAlertCount} High Crowd Alert</span>
            </button>
          )}

          {/* Search Shortcut */}
          <Link
            href="/sites"
            className="p-2 rounded-xl text-[#806A53] hover:text-[#211A16] dark:text-[#C5B7A1] dark:hover:text-[#F4E8CE] hover:bg-[#FAF3E6] dark:hover:bg-[#211A16] transition"
            title="Search destinations"
          >
            <Search className="w-4 h-4" />
          </Link>

          {/* Dark Mode Switcher */}
          <button
            type="button"
            onClick={toggleDarkMode}
            title={isDarkMode ? "Switch to Light Mode" : "Switch to Dark Mode"}
            aria-label="Toggle theme"
            className="p-2 rounded-xl border border-[#EADBBF] dark:border-[#382C25] text-[#806A53] dark:text-[#C5B7A1] hover:bg-[#FAF3E6] dark:hover:bg-[#211A16] transition"
          >
            {isDarkMode ? (
              <Sun className="w-4 h-4 text-[#F2B632]" />
            ) : (
              <Moon className="w-4 h-4 text-[#806A53]" />
            )}
          </button>

          {/* User Status */}
          {user ? (
            <div className="flex items-center gap-2 pl-2 border-l border-[#EADBBF] dark:border-[#382C25]">
              <div className="hidden sm:block text-right">
                <span className="text-xs font-bold text-[#211A16] dark:text-[#F4E8CE] block leading-tight truncate max-w-[120px]">
                  {user.name}
                </span>
                <span className="text-[10px] uppercase font-bold text-[#E85A16] dark:text-[#D99016]">
                  {user.role}
                </span>
              </div>
              <button
                type="button"
                onClick={logout}
                title="Sign out"
                aria-label="Sign out"
                className="p-2 rounded-xl text-[#806A53] hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40 transition"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <Link href="/login">
                <Button variant="ghost" size="sm" className="text-xs font-bold">
                  Sign In
                </Button>
              </Link>
            </div>
          )}
        </div>
      </div>

      {/* High Crowd Live Advisory Modal */}
      <HighCrowdModal
        isOpen={isCrowdModalOpen}
        onClose={closeCrowdModal}
        contextSite={crowdModalContextSite}
      />
    </header>
  );
}
