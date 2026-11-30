// components/Sidebar.jsx
// Responsive, accessible, role-based sidebar layout for HeritageSmart
// Supports desktop collapsible (icon-only) mode, mobile slide-in drawer,
// live >85% crowd alerts, mini "least crowded" widget, and theme/language controls.

"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Landmark,
  Home,
  Compass,
  Activity,
  MapPin,
  Ticket,
  Bookmark,
  Clock,
  LayoutDashboard,
  Tag,
  CalendarDays,
  IndianRupee,
  Users,
  ChevronLeft,
  ChevronRight,
  Sun,
  Moon,
  LogOut,
  LogIn,
  X,
  Sparkles,
  ShieldCheck,
  AlertTriangle,
  QrCode,
  UserCheck,
  Leaf,
  BrainCircuit,
  BarChart3,
} from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { useSidebar } from "@/context/SidebarContext";
import { useSavedSites } from "@/hooks/useSavedSites";
import { CrowdBadge } from "./CrowdBadge";
import { BrandLogo } from "./BrandLogo";

export function Sidebar() {
  const pathname = usePathname();
  const { user, logout } = useAuth();
  const { savedCount } = useSavedSites();
  const {
    isCollapsed,
    toggleCollapsed,
    mobileOpen,
    closeMobile,
    highCrowdAlertCount,
    leastCrowdedSite,
    allLiveSites,
  } = useSidebar();

  const [isDarkMode, setIsDarkMode] = useState(false);

  // Sync dark mode state with HTML class
  useEffect(() => {
    if (typeof window !== "undefined") {
      const isDark = document.documentElement.classList.contains("dark");
      setIsDarkMode(isDark);
    }
  }, []);

  const toggleDarkMode = () => {
    if (typeof window !== "undefined") {
      const nextDark = !isDarkMode;
      setIsDarkMode(nextDark);
      if (nextDark) {
        document.documentElement.classList.add("dark");
        localStorage.setItem("heritage_theme", "dark");
      } else {
        document.documentElement.classList.remove("dark");
        localStorage.setItem("heritage_theme", "light");
      }
    }
  };

  // Keyboard navigation: Close mobile drawer on Escape key
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === "Escape" && mobileOpen) {
        closeMobile();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [mobileOpen, closeMobile]);

  // Distinct layout separation: Do not render sidebar on authentication flows (login & register)
  const isAuthPage =
    pathname === "/login" ||
    pathname === "/register" ||
    pathname.startsWith("/login") ||
    pathname.startsWith("/register");

  if (isAuthPage) return null;

  // On public marketing landing page (/) and public overview (/explore), do not render sidebar (isolated full-width landing layout)
  if (pathname === "/" || pathname === "/explore") return null;

  // Determine user role (USER vs ADMIN vs VOLUNTEER)
  const isAdmin = user && user.role === "ADMIN";
  const isVolunteer = user && user.role === "VOLUNTEER";

  // Tourist Navigation Sections
  const touristMenu = [
    {
      heading: "Explore",
      items: [
        { label: "Home", href: "/home", icon: Home },
        { label: "All Sites", href: "/sites", icon: Compass },
        {
          label: "Live Crowd",
          href: "/live-crowd",
          icon: Activity,
          hasLiveBadge: highCrowdAlertCount > 0,
          badgeCount: highCrowdAlertCount,
        },
        { label: "Map View", href: "/map", icon: MapPin },
      ],
    },
    {
      heading: "My Account",
      items: [
        { label: "My Bookings", href: "/my-bookings", icon: Ticket },
        {
          label: "Saved Sites",
          href: "/saved-sites",
          icon: Bookmark,
          badgeCount: savedCount,
        },
      ],
    },
    {
      heading: "Tools & Planning",
      items: [
        { label: "AI Ticket Booking", href: "/planner", icon: Sparkles },
        { label: "Best Time to Visit", href: "/best-time", icon: Clock },
      ],
    },
  ];

  // Volunteer Navigation Sections (Gate Operations only)
  const volunteerMenu = [
    {
      heading: "Gate Operations",
      items: [
        { label: "Turnstile Scanner", href: "/staff/scan", icon: QrCode },
        {
          label: "Live Crowd",
          href: "/live-crowd",
          icon: Activity,
          hasLiveBadge: highCrowdAlertCount > 0,
          badgeCount: highCrowdAlertCount,
        },
      ],
    },
    {
      heading: "Destination Info",
      items: [
        { label: "All Destinations", href: "/sites", icon: Compass },
      ],
    },
  ];

  // Admin Navigation Sections
  const adminMenu = [
    {
      heading: "Overview",
      items: [
        { label: "Dashboard", href: "/admin", icon: LayoutDashboard },
        {
          label: "Live Monitor",
          href: "/admin/live",
          icon: Activity,
          hasLiveBadge: highCrowdAlertCount > 0,
          badgeCount: highCrowdAlertCount,
        },
      ],
    },
    {
      heading: "Management",
      items: [
        { label: "Manage Sites", href: "/admin/sites", icon: Landmark },
        { label: "Ticket Types", href: "/admin/tickets", icon: Tag },
        { label: "Time Slots", href: "/admin/slots", icon: CalendarDays },
        { label: "Gate Marshals", href: "/admin/volunteers", icon: UserCheck },
        { label: "Scan Audit Log", href: "/admin/scan-history", icon: ShieldCheck },
      ],
    },
    {
      heading: "Operations & Users",
      items: [
        { label: "Turnstile Scanner", href: "/staff/scan", icon: QrCode },
        { label: "All Bookings", href: "/admin/bookings", icon: Ticket },
        { label: "Revenue", href: "/admin/revenue", icon: IndianRupee },
        { label: "Users", href: "/admin/users", icon: Users },
      ],
    },
    {
      heading: "Intelligence & Research",
      items: [
        { label: "Analytics", href: "/admin/analytics", icon: BarChart3 },
        { label: "Sustainability", href: "/admin/sustainability", icon: Leaf },
        { label: "Model Evaluation", href: "/admin/model-evaluation", icon: BrainCircuit },
      ],
    },
  ];

  const currentMenu = isAdmin ? adminMenu : isVolunteer ? volunteerMenu : touristMenu;

  // Helper: Determine if link is active
  const isLinkActive = (href) => {
    if (href === "/") return pathname === "/";
    if (href === "/home") return pathname === "/home";
    if (href === "/admin") return pathname === "/admin";
    return pathname === href || pathname.startsWith(`${href}/`);
  };

  // Render Inner Content (shared between desktop sidebar and mobile drawer)
  const renderSidebarContent = (isMobileDrawer = false) => {
    const collapsedMode = !isMobileDrawer && isCollapsed;

    return (
      <div className="flex flex-col h-full overflow-hidden justify-between">
        {/* Top Header / Branding */}
        {collapsedMode ? (
          <div className="shrink-0 flex flex-col items-center justify-center gap-2 py-3 px-2 border-b border-[#EADBBF] dark:border-[#382C25]">
            <Link
              href={isAdmin ? "/admin" : isVolunteer ? "/staff/scan" : "/home"}
              className="flex items-center justify-center p-1 rounded-xl hover:bg-[#FAF3E6] dark:hover:bg-[#2C231E] transition"
              title="HeritageSmart Smart Tourism Platform"
            >
              <BrandLogo
                variant="emblem"
                size="md"
                alt="HeritageSmart"
              />
            </Link>

            {/* Desktop Expand Toggle Button */}
            {!isMobileDrawer && (
              <button
                type="button"
                onClick={toggleCollapsed}
                aria-label="Expand sidebar"
                title="Expand sidebar"
                className="hidden md:flex p-1.5 rounded-lg border border-[#EADBBF] dark:border-[#382C25] text-[#806A53] dark:text-[#C5B7A1] hover:text-[#E85A16] hover:bg-[#FAF3E6] dark:hover:bg-[#2C231E] transition"
              >
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        ) : (
          <div className="shrink-0 flex items-center justify-between px-3.5 py-3 border-b border-[#EADBBF] dark:border-[#382C25]">
            <Link
              href={isAdmin ? "/admin" : isVolunteer ? "/staff/scan" : "/home"}
              className="flex items-center min-w-0 flex-1 py-0.5"
              title="HeritageSmart Smart Tourism Platform"
            >
              <BrandLogo
                variant="horizontal"
                size="sm"
                alt="HeritageSmart"
              />
            </Link>

            {/* Desktop Collapse Toggle Button */}
            {!isMobileDrawer ? (
              <button
                type="button"
                onClick={toggleCollapsed}
                aria-label="Collapse sidebar"
                title="Collapse sidebar"
                className="hidden md:flex p-1.5 rounded-lg border border-[#EADBBF] dark:border-[#382C25] text-[#806A53] dark:text-[#C5B7A1] hover:text-[#E85A16] hover:bg-[#FAF3E6] dark:hover:bg-[#2C231E] transition shrink-0 ml-2"
              >
                <ChevronLeft className="w-3.5 h-3.5" />
              </button>
            ) : (
              /* Mobile Drawer Close Button */
              <button
                type="button"
                onClick={closeMobile}
                aria-label="Close mobile sidebar"
                className="p-1.5 text-stone-500 hover:text-stone-800 dark:hover:text-stone-200 rounded-lg shrink-0 ml-2"
              >
                <X className="w-5 h-5" />
              </button>
            )}
          </div>
        )}

        {/* Navigation Links Grouped by Section */}
        <nav
          className="flex-1 min-h-0 overflow-y-auto px-2.5 py-2 space-y-2.5 no-scrollbar"
          role="navigation"
          aria-label="Sidebar Navigation"
        >
          {currentMenu.map((section, idx) => (
            <div key={section.heading || idx} className="space-y-0.5">
              {/* Section Heading */}
              {!collapsedMode ? (
                <h4 className="px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[#806A53] dark:text-[#A89885] font-mono">
                  {section.heading}
                </h4>
              ) : (
                <div className="h-1 border-t border-[#EADBBF] dark:border-[#382C25] my-1" />
              )}

              {/* Items in section */}
              {section.items.map((item) => {
                const Icon = item.icon;
                const active = isLinkActive(item.href);

                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={isMobileDrawer ? closeMobile : undefined}
                    title={collapsedMode ? item.label : undefined}
                    aria-current={active ? "page" : undefined}
                    className={`group flex items-center rounded-xl text-xs font-medium transition-all relative ${
                      collapsedMode
                        ? "justify-center p-2 my-0.5"
                        : "justify-between px-2.5 py-1.5 gap-2.5"
                    } ${
                      active
                        ? "bg-[#FAF3E6] dark:bg-[#2C231E] text-[#E85A16] dark:text-[#F2B632] font-bold border border-[#E85A16]/25 dark:border-[#D99016]/30 shadow-xs"
                        : "text-[#806A53] dark:text-[#C5B7A1] hover:text-[#211A16] dark:hover:text-[#F4E8CE] hover:bg-[#FAF3E6] dark:hover:bg-[#2C231E]/60"
                    }`}
                  >
                    {/* Left icon & label */}
                    <div className="flex items-center gap-2 min-w-0">
                      <Icon
                        className={`w-3.5 h-3.5 shrink-0 transition-transform ${
                          active
                            ? "text-[#E85A16] dark:text-[#F2B632] scale-105"
                            : "text-[#806A53] dark:text-[#C5B7A1] group-hover:scale-105"
                        }`}
                      />
                      {!collapsedMode && (
                        <span className="truncate">{item.label}</span>
                      )}
                    </div>

                    {/* Counter badge for Saved Sites or items with badgeCount */}
                    {item.badgeCount !== undefined && item.badgeCount > 0 && !item.hasLiveBadge && (
                      <span className="text-[10px] font-mono font-bold bg-amber-100 dark:bg-amber-950/80 text-amber-700 dark:text-amber-300 px-1.5 py-0.2 rounded-full border border-amber-300 dark:border-amber-800">
                        {item.badgeCount}
                      </span>
                    )}

                    {/* Live alert badge on Live Crowd / Live Monitor */}
                    {item.hasLiveBadge && (
                      <div
                        className={`flex items-center gap-1 ${
                          collapsedMode ? "absolute -top-1 -right-1" : ""
                        }`}
                        title="Critical crowd alert: Site >85% capacity"
                      >
                        <span className="relative flex h-2 w-2">
                          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-rose-400 opacity-75" />
                          <span className="relative inline-flex rounded-full h-2 w-2 bg-rose-500" />
                        </span>
                        {!collapsedMode && (
                          <span className="text-[9px] font-bold bg-rose-100 dark:bg-rose-950/80 text-rose-700 dark:text-rose-300 px-1 py-0.2 rounded-full border border-rose-300 dark:border-rose-800 animate-pulse">
                            Alert
                          </span>
                        )}
                      </div>
                    )}
                  </Link>
                );
              })}
            </div>
          ))}
        </nav>

        {/* Bottom Section: Mini Widget + Profile with Embedded Controls */}
        <div className="shrink-0 p-2.5 border-t border-[#EADBBF] dark:border-[#382C25] space-y-2 bg-[#FAF3E6]/70 dark:bg-[#17120F]/90">
          {/* Mini Widget: Open Destination Crowd Status */}
          {leastCrowdedSite && !collapsedMode ? (
            <div className="p-2.5 rounded-xl bg-white dark:bg-[#211A16] border border-[#EADBBF] dark:border-[#382C25] shadow-xs space-y-1.5">
              <div className="flex items-center justify-between text-[10px]">
                <span className="font-bold uppercase tracking-wider text-[#806A53] dark:text-[#C5B7A1] flex items-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
                  Open Destination
                </span>
                <span className="inline-flex items-center gap-1 font-bold text-[10px] text-emerald-600 dark:text-emerald-400">
                  Open
                </span>
              </div>
              <Link
                href={`/sites/${leastCrowdedSite.slug}`}
                onClick={isMobileDrawer ? closeMobile : undefined}
                className="flex items-center justify-between gap-1.5 group"
              >
                <p className="text-xs font-serif font-bold text-[#211A16] dark:text-[#F4E8CE] truncate group-hover:text-[#E85A16] dark:group-hover:text-[#D99016] transition-colors">
                  {leastCrowdedSite.name}
                </p>
                <span className="text-[10px] font-semibold text-[#E85A16] dark:text-[#D99016] shrink-0 group-hover:underline">
                  View →
                </span>
              </Link>
              <div className="flex items-center justify-between pt-1 border-t border-[#FAF3E6] dark:border-[#382C25]/80 text-[10px]">
                <span className="text-[#806A53] dark:text-[#A89885]">
                  {leastCrowdedSite.crowdLevel?.label || "Live Crowd"}:
                </span>
                <span className="font-mono font-bold text-[#211A16] dark:text-[#F4E8CE]">
                  {leastCrowdedSite.occupancyPercent ?? leastCrowdedSite.occupancyPercentage}% Footfall
                </span>
              </div>
            </div>
          ) : !collapsedMode && allLiveSites?.length > 0 ? (
            <div className="p-2.5 rounded-xl bg-white dark:bg-[#211A16] border border-[#EADBBF] dark:border-[#382C25] shadow-xs space-y-1">
              <div className="flex items-center justify-between text-[10px]">
                <span className="font-bold uppercase tracking-wider text-[#806A53] dark:text-[#C5B7A1] flex items-center gap-1">
                  <Clock className="w-3 h-3 text-[#D99016] shrink-0" /> Destination Status
                </span>
                <span className="text-[9px] font-bold text-[#806A53] dark:text-[#C5B7A1] font-mono">
                  Closed
                </span>
              </div>
              <p className="text-[10px] text-[#806A53] dark:text-[#C5B7A1] leading-tight">
                All monitored destinations closed
              </p>
            </div>
          ) : null}

          {/* User Profile Card with Theme Switcher & Logout */}
          <div
            className={`flex items-center gap-2 p-1.5 rounded-xl bg-white dark:bg-[#211A16] border border-[#EADBBF] dark:border-[#382C25] shadow-xs ${
              collapsedMode ? "flex-col justify-center p-1.5 gap-1.5" : "justify-between"
            }`}
          >
            <div className="flex items-center gap-2 min-w-0">
              <div className="w-7 h-7 rounded-full bg-[#FAF3E6] dark:bg-[#2C231E] flex items-center justify-center font-bold text-[#211A16] dark:text-[#F4E8CE] text-xs shrink-0 border border-[#EADBBF] dark:border-[#382C25]">
                {user ? user.name?.charAt(0).toUpperCase() : "G"}
              </div>

              {!collapsedMode && (
                <div className="min-w-0 flex-1 leading-tight">
                  <p className="text-xs font-bold text-[#211A16] dark:text-[#F4E8CE] truncate">
                    {user ? user.name : "Guest Explorer"}
                  </p>
                  <p className="text-[10px] font-semibold text-[#E85A16] dark:text-[#D99016] uppercase">
                    {user ? user.role : "Tourist"}
                  </p>
                </div>
              )}
            </div>

            {/* Actions: Theme Toggle + Logout */}
            <div className={`flex items-center gap-1 ${collapsedMode ? "flex-col" : "shrink-0"}`}>
              {/* Dark Mode Switcher */}
              <button
                type="button"
                onClick={toggleDarkMode}
                title={isDarkMode ? "Switch to Light Mode" : "Switch to Dark Mode"}
                aria-label="Toggle Dark Mode"
                className="p-1 rounded-lg border border-[#EADBBF] dark:border-[#382C25] text-[#806A53] dark:text-[#C5B7A1] hover:bg-[#FAF3E6] dark:hover:bg-[#2C231E] transition flex items-center justify-center"
              >
                {isDarkMode ? (
                  <Sun className="w-3.5 h-3.5 text-[#F2B632]" />
                ) : (
                  <Moon className="w-3.5 h-3.5 text-[#806A53]" />
                )}
              </button>

              {/* Auth Action: Sign In or Sign Out */}
              {user ? (
                <button
                  type="button"
                  onClick={logout}
                  title="Sign Out"
                  aria-label="Sign Out"
                  className="p-1 rounded-lg border border-[#EADBBF] dark:border-[#382C25] text-[#806A53] hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40 transition flex items-center justify-center"
                >
                  <LogOut className="w-3.5 h-3.5 text-rose-500" />
                </button>
              ) : (
                <Link
                  href="/login"
                  title="Sign In"
                  aria-label="Sign In"
                  onClick={isMobileDrawer ? closeMobile : undefined}
                  className="p-1 rounded-lg bg-gradient-to-r from-[#E85A16] to-[#D99016] text-white transition flex items-center justify-center shadow-xs"
                >
                  <LogIn className="w-3.5 h-3.5" />
                </Link>
              )}
            </div>
          </div>
        </div>
      </div>
    );
  };

  return (
    <>
      {/* 1. Desktop Persistent Sidebar */}
      <aside
        className={`hidden md:block sticky top-0 h-screen shrink-0 bg-[#FFF9EF] dark:bg-[#211A16] border-r border-[#EADBBF] dark:border-[#382C25] z-30 transition-all duration-300 ease-in-out select-none ${
          isCollapsed ? "w-20" : "w-64"
        }`}
        aria-label="Sidebar Navigation"
      >
        {renderSidebarContent(false)}
      </aside>

      {/* 2. Mobile Slide-in Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 md:hidden flex">
          {/* Backdrop Blur Overlay */}
          <div
            className="fixed inset-0 bg-black/60 backdrop-blur-xs transition-opacity animate-in fade-in-50"
            onClick={closeMobile}
            aria-hidden="true"
          />

          {/* Drawer Body */}
          <div
            className="relative w-72 max-w-[85vw] h-full bg-[#FFF9EF] dark:bg-[#211A16] border-r border-[#EADBBF] dark:border-[#382C25] shadow-2xl z-10 transition-transform duration-300 ease-in-out animate-in slide-in-from-left"
            role="dialog"
            aria-modal="true"
            aria-label="Mobile Navigation Drawer"
          >
            {renderSidebarContent(true)}
          </div>
        </div>
      )}
    </>
  );
}
