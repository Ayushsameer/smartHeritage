// context/SidebarContext.jsx
// Manages desktop sidebar collapsed state, mobile drawer open/close state,
// and background telemetry for live alerts and the least crowded widget.

"use client";

import React, { createContext, useContext, useState, useEffect, useCallback } from "react";
import { usePathname } from "next/navigation";
import { getEligibleLeastCrowded } from "@/lib/leastCrowdedFilter";

const SidebarContext = createContext({
  isCollapsed: false,
  toggleCollapsed: () => {},
  mobileOpen: false,
  setMobileOpen: () => {},
  toggleMobileOpen: () => {},
  closeMobile: () => {},
  highCrowdAlertCount: 0,
  leastCrowdedSite: null,
  language: "en",
  toggleLanguage: () => {},
  isCrowdModalOpen: false,
  crowdModalContextSite: null,
  openCrowdModal: () => {},
  closeCrowdModal: () => {},
  criticalSites: [],
  allLiveSites: [],
});

export function SidebarProvider({ children }) {
  const pathname = usePathname();

  // Desktop collapsed state (persisted in localStorage)
  const [isCollapsed, setIsCollapsed] = useState(false);
  // Mobile drawer state
  const [mobileOpen, setMobileOpen] = useState(false);
  // Language toggle state ("en" or "hi")
  const [language, setLanguage] = useState("en");

  // Telemetry states for live badge & mini widget
  const [highCrowdAlertCount, setHighCrowdAlertCount] = useState(0);
  const [leastCrowdedSite, setLeastCrowdedSite] = useState(null);
  const [criticalSites, setCriticalSites] = useState([]);
  const [allLiveSites, setAllLiveSites] = useState([]);

  // Controlled on-demand crowd advisory modal (NEVER auto-opens on load or navigation)
  const [isCrowdModalOpen, setIsCrowdModalOpen] = useState(false);
  const [crowdModalContextSite, setCrowdModalContextSite] = useState(null);

  // Restore collapsed state and language from localStorage on mount
  useEffect(() => {
    if (typeof window !== "undefined") {
      const savedCollapsed = localStorage.getItem("heritage_sidebar_collapsed");
      if (savedCollapsed === "true") {
        setIsCollapsed(true);
      }
      const savedLang = localStorage.getItem("heritage_lang");
      if (savedLang) {
        setLanguage(savedLang);
      }
    }
  }, []);

  // Close mobile drawer and dismiss transient popups on route change
  useEffect(() => {
    setMobileOpen(false);
    setIsCrowdModalOpen(false);
  }, [pathname]);

  // Open modal strictly upon explicit user request
  const openCrowdModal = useCallback((contextSite = null) => {
    setCrowdModalContextSite(contextSite);
    setIsCrowdModalOpen(true);
  }, []);

  const closeCrowdModal = useCallback(() => {
    setIsCrowdModalOpen(false);
    setCrowdModalContextSite(null);
  }, []);

  // Toggle desktop collapsed state & persist
  const toggleCollapsed = () => {
    setIsCollapsed((prev) => {
      const next = !prev;
      if (typeof window !== "undefined") {
        localStorage.setItem("heritage_sidebar_collapsed", String(next));
      }
      return next;
    });
  };

  const toggleMobileOpen = () => setMobileOpen((prev) => !prev);
  const closeMobile = () => setMobileOpen(false);

  const toggleLanguage = () => {
    setLanguage((prev) => {
      const next = prev === "en" ? "hi" : "en";
      if (typeof window !== "undefined") {
        localStorage.setItem("heritage_lang", next);
      }
      return next;
    });
  };

  // Poll live site occupancy to detect >85% critical crowds & least crowded site
  const fetchLiveTelemetry = useCallback(async () => {
    try {
      const res = await fetch("/api/sites");
      if (!res.ok) return;
      const data = await res.json();
      const sites = data.sites || [];
      setAllLiveSites(sites);

      // Count sites over 85% capacity
      const over85 = sites.filter((s) => (s.occupancyPercentage ?? s.occupancyPercent ?? 0) > 85);
      setHighCrowdAlertCount(over85.length);
      setCriticalSites(over85);

      // Identify eligible least crowded open destination using unified eligibility and ranking logic
      const eligible = data.leastCrowded || getEligibleLeastCrowded(sites, 1);
      setLeastCrowdedSite(eligible.length > 0 ? eligible[0] : null);
    } catch (err) {
      // Non-blocking telemetry fetch
    }
  }, []);

  useEffect(() => {
    fetchLiveTelemetry();
    // Poll every 8 seconds for sidebar live indicators
    const interval = setInterval(() => {
      if (typeof document !== "undefined" && document.hidden) return;
      fetchLiveTelemetry();
    }, 8000);

    return () => clearInterval(interval);
  }, [fetchLiveTelemetry]);

  return (
    <SidebarContext.Provider
      value={{
        isCollapsed,
        toggleCollapsed,
        mobileOpen,
        setMobileOpen,
        toggleMobileOpen,
        closeMobile,
        highCrowdAlertCount,
        leastCrowdedSite,
        criticalSites,
        allLiveSites,
        language,
        toggleLanguage,
        isCrowdModalOpen,
        crowdModalContextSite,
        openCrowdModal,
        closeCrowdModal,
      }}
    >
      {children}
    </SidebarContext.Provider>
  );
}

export function useSidebar() {
  const context = useContext(SidebarContext);
  if (!context) {
    throw new Error("useSidebar must be used within a SidebarProvider");
  }
  return context;
}
