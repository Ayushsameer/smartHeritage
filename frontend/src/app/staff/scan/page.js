// app/staff/scan/page.js
// Mobile-First Volunteer Gate Admission Scanner & Manual Verification Console
// Features:
// 1. Dual-mode Turnstile Console:
//    - Optical Camera Scanner (html5-qrcode), manual QR fallback, and zero-network cryptographic validation
//    - Find Visitor / Search Booking: destination-isolated search by visitor name, booking reference (HS-...), or booking ID
// 2. Comprehensive Verification Card with all 8 strict admission eligibility checks
// 3. Manual Entry Authorization with Confirmation Summary Modal, EntryLog & ScanLog recording, and printable admission slip
// 4. Quick viva demo test cases and gate footfall (+1/+5 walk-in, -1/-5 exit) adjustments

"use client";

import React, { useState, useEffect, useRef } from "react";
import Link from "next/link";
import {
  Camera,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  QrCode,
  User,
  MapPin,
  Clock,
  ShieldCheck,
  RotateCcw,
  Plus,
  Minus,
  RefreshCw,
  LogOut,
  ChevronRight,
  WifiOff,
  Radio,
  Search,
  ArrowLeft,
  Ticket,
  Printer,
  ShieldAlert,
  AlertCircle,
  Calendar,
  Check,
  History,
  Activity,
  Users,
} from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { Button } from "@/components/ui/Button";
import { verifyPassOffline } from "@/lib/offlineVerify";
import { getPendingOfflineScans, markScansSynced } from "@/lib/offlineStorage";

export default function StaffScannerPage() {
  const { user, logout } = useAuth();

  // Active Tab: "scanner" (camera & quick code) or "search" (find visitor & manual authorization)
  const [activeTab, setActiveTab] = useState("scanner");

  // Volunteer & Gate State
  const [stats, setStats] = useState(null);
  const [loadingStats, setLoadingStats] = useState(true);

  // Network & Offline Sync State
  const [isOnline, setIsOnline] = useState(true);
  const [pendingScans, setPendingScans] = useState([]);
  const [isSyncing, setIsSyncing] = useState(false);
  const [syncToast, setSyncToast] = useState(null);

  // Optical Scanner State
  const [cameraActive, setCameraActive] = useState(false);
  const [manualCode, setManualCode] = useState("");
  const [isVerifying, setIsVerifying] = useState(false);

  // Scan Result Overlay State (Full-screen ALLOWED/REJECTED for camera/quick code)
  const [scanResult, setScanResult] = useState(null);
  const [countdown, setCountdown] = useState(3);

  // Visitor Search State
  const [searchQuery, setSearchQuery] = useState("");
  const [isSearching, setIsSearching] = useState(false);
  const [searchResults, setSearchResults] = useState([]);
  const [hasSearched, setHasSearched] = useState(false);
  const [searchError, setSearchError] = useState(null);

  // Detailed Verification Card State
  const [selectedBooking, setSelectedBooking] = useState(null);
  const [quantityToAdmit, setQuantityToAdmit] = useState(1);
  const [allowOverride, setAllowOverride] = useState(false);
  const [overrideReason, setOverrideReason] = useState("");
  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const [isAuthorizing, setIsAuthorizing] = useState(false);
  const [authReceipt, setAuthReceipt] = useState(null);
  const [authError, setAuthError] = useState(null);

  const html5QrCodeRef = useRef(null);
  const autoResetTimerRef = useRef(null);

  // Fetch volunteer gate profile and today's counter
  const fetchGateStats = async () => {
    try {
      const res = await fetch("/api/staff/stats");
      if (res.ok) {
        const data = await res.json();
        setStats(data);
      }
    } catch (e) {
      console.error("Failed to load staff gate stats:", e);
    } finally {
      setLoadingStats(false);
    }
  };

  // Refresh pending offline scans count
  const refreshPendingQueue = async () => {
    try {
      const pending = await getPendingOfflineScans();
      setPendingScans(pending || []);
    } catch (e) {}
  };

  // Sync queued offline admissions with central ASI server
  const handleSyncQueue = async () => {
    try {
      const pending = await getPendingOfflineScans();
      if (!pending || pending.length === 0) return;

      setIsSyncing(true);
      const res = await fetch("/api/staff/scan/sync", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ scans: pending }),
      });

      const data = await res.json();
      if (res.ok && data.syncedCodes) {
        await markScansSynced(data.syncedCodes);
        await refreshPendingQueue();
        fetchGateStats();
        setSyncToast(
          `✅ Synchronized ${data.syncedCount} offline turnstile admissions with ASI central server!`
        );
        setTimeout(() => setSyncToast(null), 4500);
      }
    } catch (err) {
      console.warn("[offlineSync] Sync batch failed, will retry:", err);
    } finally {
      setIsSyncing(false);
    }
  };

  useEffect(() => {
    fetchGateStats();
    refreshPendingQueue();

    if (typeof window !== "undefined") {
      setIsOnline(navigator.onLine);

      const onOnline = () => {
        setIsOnline(true);
        handleSyncQueue();
      };
      const onOffline = () => setIsOnline(false);

      window.addEventListener("online", onOnline);
      window.addEventListener("offline", onOffline);

      return () => {
        window.removeEventListener("online", onOnline);
        window.removeEventListener("offline", onOffline);
      };
    }
  }, []);

  // Auto reset countdown for optical scanner overlay
  const triggerCountdown = () => {
    setCountdown(3);
    if (autoResetTimerRef.current) clearInterval(autoResetTimerRef.current);

    let counter = 3;
    autoResetTimerRef.current = setInterval(() => {
      counter -= 1;
      setCountdown(counter);
      if (counter <= 0) {
        clearInterval(autoResetTimerRef.current);
        handleResetForNextScan();
      }
    }, 1000);
  };

  // Process Scanned Token or Manual Booking Code (Instant Mode)
  const processToken = async (scannedText) => {
    if (!scannedText || isVerifying) return;
    setIsVerifying(true);

    try {
      if (html5QrCodeRef.current && cameraActive) {
        try {
          await html5QrCodeRef.current.pause(true);
        } catch (e) {}
      }

      // Zero-Network mode (Offline)
      if (typeof navigator !== "undefined" && !navigator.onLine) {
        const offlineOutcome = await verifyPassOffline(
          scannedText,
          stats?.volunteer || user || {}
        );
        setScanResult(offlineOutcome);
        await refreshPendingQueue();
        triggerCountdown();
        return;
      }

      // Online verification
      try {
        const res = await fetch("/api/staff/scan", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ token: scannedText }),
        });

        const outcome = await res.json();
        setScanResult(outcome);
        fetchGateStats();
        triggerCountdown();
      } catch (networkErr) {
        console.warn("Network dropped, falling back to local cryptographic validation:", networkErr);
        const offlineOutcome = await verifyPassOffline(
          scannedText,
          stats?.volunteer || user || {}
        );
        setScanResult(offlineOutcome);
        await refreshPendingQueue();
        triggerCountdown();
      }
    } catch (err) {
      setScanResult({
        success: false,
        result: "ERROR",
        message: err.message || "Failed to reach gate verification server.",
      });
    } finally {
      setIsVerifying(false);
    }
  };

  // Reset scanner overlay
  const handleResetForNextScan = async () => {
    if (autoResetTimerRef.current) clearInterval(autoResetTimerRef.current);
    setScanResult(null);
    setManualCode("");

    if (html5QrCodeRef.current && cameraActive) {
      try {
        await html5QrCodeRef.current.resume();
      } catch (e) {}
    }
  };

  // Start Camera
  const startCamera = async () => {
    try {
      const { Html5Qrcode } = await import("html5-qrcode");
      if (!html5QrCodeRef.current) {
        html5QrCodeRef.current = new Html5Qrcode("reader");
      }

      await html5QrCodeRef.current.start(
        { facingMode: "environment" },
        {
          fps: 10,
          qrbox: { width: 250, height: 250 },
        },
        (decodedText) => {
          processToken(decodedText);
        },
        () => {}
      );

      setCameraActive(true);
    } catch (err) {
      console.error("Camera start error:", err);
      alert("Unable to access camera: " + err.message + ". Please use manual search or code fallback.");
    }
  };

  // Stop Camera
  const stopCamera = async () => {
    if (html5QrCodeRef.current && cameraActive) {
      try {
        await html5QrCodeRef.current.stop();
        setCameraActive(false);
      } catch (e) {
        console.error("Error stopping camera:", e);
      }
    }
  };

  useEffect(() => {
    return () => {
      stopCamera();
      if (autoResetTimerRef.current) clearInterval(autoResetTimerRef.current);
    };
  }, []);

  // Quick Walk-In (+1 / +N) and Exit (-1 / -N)
  const handleWalkIn = async (type, count = 1) => {
    try {
      const res = await fetch("/api/staff/walk-in", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          siteId: stats?.volunteer?.assignedSiteId || 1,
          type,
          count,
          gate: stats?.volunteer?.assignedGate || "Main Gate",
        }),
      });
      if (res.ok) {
        fetchGateStats();
      }
    } catch (e) {
      console.error(e);
    }
  };

  // Execute Visitor Search
  const handleSearchVisitors = async (overrideTerm) => {
    const term = typeof overrideTerm === "string" ? overrideTerm : searchQuery;
    setIsSearching(true);
    setSearchError(null);
    setHasSearched(true);

    try {
      const url = `/api/staff/search?q=${encodeURIComponent(term.trim())}`;
      const res = await fetch(url);
      const data = await res.json();

      if (!res.ok) {
        setSearchError(data.error || "Failed to search bookings.");
        setSearchResults([]);
      } else {
        setSearchResults(data.bookings || []);
      }
    } catch (err) {
      setSearchError(err.message || "Network error while searching visitors.");
      setSearchResults([]);
    } finally {
      setIsSearching(false);
    }
  };

  // Select a booking to view verification card
  const handleSelectBooking = (booking) => {
    setSelectedBooking(booking);
    setQuantityToAdmit(booking.totalTickets || 1);
    setAllowOverride(false);
    setOverrideReason("");
    setAuthReceipt(null);
    setAuthError(null);
    setShowConfirmModal(false);
  };

  // Bridge from Manual Code input on Scanner tab directly into Search & Verification
  const handleInspectManualCode = () => {
    if (!manualCode.trim()) return;
    setActiveTab("search");
    setSearchQuery(manualCode.trim());
    handleSearchVisitors(manualCode.trim());
  };

  // Perform Manual Authorization
  const handleConfirmAuthorize = async () => {
    if (!selectedBooking) return;
    setIsAuthorizing(true);
    setAuthError(null);

    try {
      const res = await fetch("/api/staff/authorize-entry", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          bookingId: selectedBooking.id,
          quantityToAdmit,
          allowOverride,
          overrideReason: allowOverride ? overrideReason : undefined,
        }),
      });

      const outcome = await res.json();

      if (!res.ok || !outcome.success) {
        setAuthError(outcome.message || outcome.error || "Admission authorization denied.");
        setShowConfirmModal(false);
      } else {
        setAuthReceipt(outcome.authorization);
        setShowConfirmModal(false);
        fetchGateStats(); // Update scanned counter
        // Refresh local selected booking status
        setSelectedBooking((prev) =>
          prev
            ? {
                ...prev,
                bookingStatus: "USED",
                entryStatus: "ALREADY_USED",
                checkedInAt: new Date().toISOString(),
                checks: {
                  ...prev.checks,
                  notAlreadyUsed: {
                    passed: false,
                    label: "Not Already Admitted",
                    detail: `Admitted at ${new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}`,
                  },
                },
                allChecksPass: false,
              }
            : null
        );
      }
    } catch (err) {
      setAuthError(err.message || "Failed to submit manual admission authorization.");
      setShowConfirmModal(false);
    } finally {
      setIsAuthorizing(false);
    }
  };

  const assignedSiteName = stats?.volunteer?.assignedSite?.name || "Assigned Heritage Site";
  const assignedGateName = stats?.volunteer?.assignedGate || "Turnstile Gate";

  return (
    <div className="min-h-screen bg-stone-950 text-white flex flex-col justify-between max-w-lg mx-auto relative select-none">
      {/* 1. Header: Assigned Site, Gate, & Today's Scanned Counter */}
      <header className="p-4 border-b border-stone-800 bg-stone-900/95 backdrop-blur-md sticky top-0 z-30 shadow-md">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-terracotta-600 text-white flex items-center justify-center font-bold shadow-md shadow-terracotta-900/40">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <h1 className="font-serif font-bold text-sm text-stone-100 tracking-tight">
                  {assignedSiteName}
                </h1>
                <span className="text-[9px] bg-terracotta-950 text-terracotta-300 border border-terracotta-800/80 px-1.5 py-0.2 rounded font-mono uppercase">
                  Turnstile
                </span>
              </div>
              <p className="text-[11px] text-terracotta-400 font-medium">
                {assignedGateName} · {stats?.volunteer?.name || user?.name || "Staff Marshal"}
              </p>
            </div>
          </div>

          {/* Today's Scanned Counter Badge */}
          <div className="text-right bg-stone-800/90 px-3 py-1.5 rounded-xl border border-stone-700/80 shadow-inner">
            <span className="text-[10px] uppercase text-stone-400 block font-mono">
              Scanned Today
            </span>
            <span className="text-base font-extrabold text-emerald-400 font-mono tracking-tight">
              {stats?.scannedTodayCount || 0}
            </span>
          </div>
        </div>

        {/* Console Mode Switcher Tabs */}
        <div className="grid grid-cols-2 gap-1.5 mt-3 p-1 bg-stone-950/80 rounded-xl border border-stone-800">
          <button
            type="button"
            onClick={() => {
              setActiveTab("scanner");
              setSelectedBooking(null);
            }}
            className={`flex items-center justify-center gap-2 py-2 rounded-lg text-xs font-bold transition-all ${
              activeTab === "scanner"
                ? "bg-stone-800 text-white shadow-md border border-stone-700"
                : "text-stone-400 hover:text-stone-200"
            }`}
          >
            <Camera className="w-3.5 h-3.5 text-terracotta-500" />
            <span>Turnstile Scanner</span>
          </button>

          <button
            type="button"
            onClick={() => {
              stopCamera();
              setActiveTab("search");
              if (!hasSearched && !searchQuery) {
                handleSearchVisitors("");
              }
            }}
            className={`flex items-center justify-center gap-2 py-2 rounded-lg text-xs font-bold transition-all ${
              activeTab === "search"
                ? "bg-stone-800 text-white shadow-md border border-stone-700"
                : "text-stone-400 hover:text-stone-200"
            }`}
          >
            <Search className="w-3.5 h-3.5 text-terracotta-500" />
            <span>Find Visitor / Search</span>
          </button>
        </div>
      </header>

      {/* Network Status & Offline Queue Banners */}
      {!isOnline && (
        <div className="bg-amber-950/90 border-b border-amber-800/80 px-4 py-2 flex items-center justify-between text-xs text-amber-300">
          <span className="flex items-center gap-1.5 font-bold">
            <WifiOff className="w-3.5 h-3.5 text-amber-400 shrink-0" />
            <span>Zero-Network Mode · Local Cryptographic Scanner</span>
          </span>
          {pendingScans.length > 0 && (
            <span className="bg-amber-900 text-amber-200 border border-amber-700 px-2 py-0.5 rounded-full text-[10px] font-mono font-bold">
              {pendingScans.length} in queue
            </span>
          )}
        </div>
      )}

      {isOnline && pendingScans.length > 0 && (
        <div className="bg-blue-950/90 border-b border-blue-800 px-4 py-2 flex items-center justify-between text-xs text-blue-200">
          <span className="flex items-center gap-1.5">
            <Radio className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
            <span>
              Network Restored · <strong>{pendingScans.length}</strong> offline scans ready
            </span>
          </span>
          <button
            type="button"
            onClick={handleSyncQueue}
            disabled={isSyncing}
            className="px-2.5 py-1 bg-blue-600 hover:bg-blue-500 text-white rounded-lg font-bold text-[11px] transition disabled:opacity-50"
          >
            {isSyncing ? "Syncing..." : "Sync to ASI Server →"}
          </button>
        </div>
      )}

      {syncToast && (
        <div className="bg-emerald-950 border-b border-emerald-800 px-4 py-2 text-xs text-emerald-300 font-bold text-center animate-in fade-in">
          {syncToast}
        </div>
      )}

      {/* ========================================================================= */}
      {/* MAIN VIEWPORT: TAB 1 (SCANNER) or TAB 2 (FIND VISITOR / SEARCH BOOKING)   */}
      {/* ========================================================================= */}
      <main className="p-4 flex-1 flex flex-col space-y-4">
        {/* ===================================================== */}
        {/* TODAY'S ENTRY SUMMARY & LIVE TELEMETRY BAR            */}
        {/* ===================================================== */}
        <div className="grid grid-cols-3 gap-2 bg-stone-900/95 p-2.5 rounded-2xl border border-stone-800 shadow-md">
          {/* 1. Total Successful Entries Today */}
          <div className="bg-stone-950/80 p-2.5 rounded-xl border border-stone-800/80 flex flex-col justify-between">
            <span className="text-[10px] text-stone-400 uppercase tracking-wider font-mono">
              Admissions
            </span>
            <div className="mt-1 flex items-baseline gap-1">
              <span className="text-xl font-extrabold text-emerald-400 font-mono tracking-tight">
                {stats?.todaySummary?.successfulEntriesToday ?? stats?.scannedTodayCount ?? 0}
              </span>
              <span className="text-[10px] text-stone-400 font-medium">cleared</span>
            </div>
          </div>

          {/* 2. Remaining Eligible Entries */}
          <div className="bg-stone-950/80 p-2.5 rounded-xl border border-stone-800/80 flex flex-col justify-between">
            <span className="text-[10px] text-stone-400 uppercase tracking-wider font-mono">
              Remaining
            </span>
            <div className="mt-1 flex items-baseline gap-1">
              <span className="text-xl font-extrabold text-amber-400 font-mono tracking-tight">
                {stats?.todaySummary?.remainingEligibleEntries ?? 0}
              </span>
              <span className="text-[10px] text-stone-400 font-medium">eligible</span>
            </div>
          </div>

          {/* 3. Actual Occupancy (strictly genuine, never fabricated) */}
          <div className="bg-stone-950/80 p-2.5 rounded-xl border border-stone-800/80 flex flex-col justify-between">
            <span className="text-[10px] text-stone-400 uppercase tracking-wider font-mono">
              Occupancy
            </span>
            <div className="mt-1">
              {stats?.todaySummary?.hasGenuineTelemetry ? (
                <div className="flex items-baseline gap-1.5">
                  <span className="text-xl font-extrabold text-sky-400 font-mono tracking-tight">
                    {stats.todaySummary.actualOccupancy}
                  </span>
                  <span className="text-[9px] px-1.5 py-0.2 rounded bg-sky-950 text-sky-300 border border-sky-800 font-mono font-bold">
                    Live
                  </span>
                </div>
              ) : (
                <div className="flex flex-col">
                  <span className="text-xs font-bold text-stone-400 font-mono">
                    Sensor Offline
                  </span>
                  <span className="text-[9px] text-stone-400 font-mono truncate">
                    No Sensor Telemetry
                  </span>
                </div>
              )}
            </div>
          </div>
        </div>
        {/* ===================================================== */}
        {/* TAB 1: OPTICAL SCANNER & MANUAL CODE FALLBACK         */}
        {/* ===================================================== */}
        {activeTab === "scanner" && (
          <>
            {/* Camera Viewfinder */}
            <div className="relative aspect-square w-full rounded-3xl overflow-hidden border-2 border-stone-800 bg-black flex flex-col items-center justify-center shadow-2xl">
              <div id="reader" className="w-full h-full" />

              {!cameraActive && (
                <div className="absolute inset-0 flex flex-col items-center justify-center p-6 text-center space-y-3 bg-stone-900/90">
                  <div className="w-16 h-16 rounded-2xl bg-stone-800 text-terracotta-500 flex items-center justify-center shadow-lg">
                    <Camera className="w-8 h-8" />
                  </div>
                  <h3 className="font-serif font-bold text-base text-stone-100">
                    Optical Gate Scanner
                  </h3>
                  <p className="text-xs text-stone-400 max-w-xs">
                    Activate camera for automated high-speed turnstile QR scanning.
                  </p>
                  <Button variant="primary" size="md" onClick={startCamera}>
                    <Camera className="w-4 h-4 mr-1.5" /> Start Camera
                  </Button>
                </div>
              )}

              {cameraActive && (
                <div className="absolute bottom-3 left-3 right-3 flex justify-between items-center z-10 pointer-events-auto">
                  <span className="text-[11px] bg-black/70 backdrop-blur-md px-2.5 py-1 rounded-full text-emerald-400 font-mono flex items-center gap-1.5 border border-emerald-800/50">
                    <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" /> Active Viewfinder
                  </span>
                  <button
                    type="button"
                    onClick={stopCamera}
                    className="px-2.5 py-1 text-xs bg-stone-800 hover:bg-stone-700 text-stone-300 rounded-lg border border-stone-700 transition"
                  >
                    Stop Camera
                  </button>
                </div>
              )}
            </div>

            {/* Manual Code Fallback & Inspect Bridge */}
            <div className="bg-stone-900 p-4 rounded-2xl border border-stone-800 space-y-2.5 shadow-md">
              <div className="flex items-center justify-between">
                <label className="text-[11px] font-bold uppercase tracking-wider text-stone-400 flex items-center gap-1.5">
                  <QrCode className="w-3.5 h-3.5 text-terracotta-500" /> Manual Booking Code Fallback
                </label>
                <span className="text-[10px] text-stone-500 font-mono">Reference or Token</span>
              </div>

              <div className="flex gap-2">
                <input
                  type="text"
                  value={manualCode}
                  onChange={(e) => setManualCode(e.target.value.toUpperCase())}
                  onKeyDown={(e) => e.key === "Enter" && processToken(manualCode)}
                  placeholder="e.g. HS-TAJ-7711"
                  className="flex-1 px-3 py-2.5 bg-stone-800 border border-stone-700 rounded-xl text-xs font-mono tracking-wider focus:outline-none focus:ring-2 focus:ring-terracotta-500 text-white placeholder-stone-500"
                />
                <Button
                  variant="primary"
                  size="sm"
                  disabled={!manualCode.trim() || isVerifying}
                  isLoading={isVerifying}
                  onClick={() => processToken(manualCode)}
                >
                  Verify
                </Button>
              </div>

              {/* Direct Link to Inspect Booking Manually */}
              {manualCode.trim() && (
                <button
                  type="button"
                  onClick={handleInspectManualCode}
                  className="w-full text-center text-xs py-1.5 px-2 bg-stone-800/80 hover:bg-stone-800 border border-stone-700 rounded-lg text-terracotta-300 hover:text-terracotta-200 transition font-medium flex items-center justify-center gap-1.5"
                >
                  <Search className="w-3.5 h-3.5" />
                  <span>Inspect Details & Authorize Manually in Search →</span>
                </button>
              )}

              {/* Quick Viva Test Case Buttons (Dev Only) */}
              {process.env.NODE_ENV !== "production" && (
              <div className="pt-2 border-t border-stone-800 space-y-1.5">
                <span className="text-[10px] text-stone-400 font-bold uppercase tracking-wider block">
                  Viva Demo Test Cases (Click to Test)
                </span>
                <div className="grid grid-cols-2 gap-1.5 text-[11px] font-mono">
                  <button
                    type="button"
                    onClick={() => processToken("HS-TAJ-7711")}
                    className="py-1.5 px-2 bg-emerald-950/60 border border-emerald-800/60 hover:bg-emerald-900/80 rounded-lg text-emerald-300 text-left transition flex items-center justify-between"
                  >
                    <span>HS-TAJ-7711</span>
                    <span className="text-[9px] uppercase px-1 rounded bg-emerald-800/80">Valid</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => processToken("HS-TAJ-8822")}
                    className="py-1.5 px-2 bg-amber-950/60 border border-amber-800/60 hover:bg-amber-900/80 rounded-lg text-amber-300 text-left transition flex items-center justify-between"
                  >
                    <span>HS-TAJ-8822</span>
                    <span className="text-[9px] uppercase px-1 rounded bg-amber-800/80">Used</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => processToken("HS-RED-3344")}
                    className="py-1.5 px-2 bg-indigo-950/60 border border-indigo-800/60 hover:bg-indigo-900/80 rounded-lg text-indigo-300 text-left transition flex items-center justify-between"
                  >
                    <span>HS-RED-3344</span>
                    <span className="text-[9px] uppercase px-1 rounded bg-indigo-800/80">Wrong Site</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => processToken("HS-TAJ-9900")}
                    className="py-1.5 px-2 bg-rose-950/60 border border-rose-800/60 hover:bg-rose-900/80 rounded-lg text-rose-300 text-left transition flex items-center justify-between"
                  >
                    <span>HS-TAJ-9900</span>
                    <span className="text-[9px] uppercase px-1 rounded bg-rose-800/80">Cancelled</span>
                  </button>
                </div>
              </div>
              )}
            </div>

            {/* Quick Walk-In & Exit Adjustment Bar */}
            <div className="bg-stone-900 p-3.5 rounded-2xl border border-stone-800 space-y-2 shadow-md">
              <span className="text-[10px] font-bold uppercase tracking-wider text-stone-400 block">
                Gate Footfall Adjustments (No Online Pass)
              </span>
              <div className="grid grid-cols-4 gap-2">
                <button
                  type="button"
                  onClick={() => handleWalkIn("ENTRY", 1)}
                  className="py-2 bg-emerald-950/80 hover:bg-emerald-900 border border-emerald-800/80 rounded-xl text-xs font-bold text-emerald-300 transition active:scale-95"
                >
                  +1 Walk-in
                </button>
                <button
                  type="button"
                  onClick={() => handleWalkIn("ENTRY", 5)}
                  className="py-2 bg-emerald-950/80 hover:bg-emerald-900 border border-emerald-800/80 rounded-xl text-xs font-bold text-emerald-300 transition active:scale-95"
                >
                  +5 Walk-in
                </button>
                <button
                  type="button"
                  onClick={() => handleWalkIn("EXIT", 1)}
                  className="py-2 bg-amber-950/80 hover:bg-amber-900 border border-amber-800/80 rounded-xl text-xs font-bold text-amber-300 transition active:scale-95"
                >
                  -1 Exit
                </button>
                <button
                  type="button"
                  onClick={() => handleWalkIn("EXIT", 5)}
                  className="py-2 bg-amber-950/80 hover:bg-amber-900 border border-amber-800/80 rounded-xl text-xs font-bold text-amber-300 transition active:scale-95"
                >
                  -5 Exit
                </button>
              </div>
            </div>

            {/* ===================================================== */}
            {/* RECENT SCAN HISTORY (LATEST 5–10 ATTEMPTS)            */}
            {/* ===================================================== */}
            <div className="bg-stone-900 p-4 rounded-2xl border border-stone-800 space-y-3 shadow-md">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <History className="w-4 h-4 text-terracotta-500" />
                  <h3 className="font-serif font-bold text-xs uppercase tracking-wider text-stone-200">
                    Recent Scan History
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={fetchGateStats}
                  className="text-[11px] text-stone-400 hover:text-stone-200 flex items-center gap-1 transition"
                  title="Refresh Scan Log"
                >
                  <RefreshCw className="w-3 h-3" />
                  <span>Refresh</span>
                </button>
              </div>

              {!stats?.recentScans || stats.recentScans.length === 0 ? (
                <div className="bg-stone-950/60 p-4 rounded-xl border border-stone-800/80 text-center space-y-1">
                  <p className="text-xs text-stone-400">No recent scans recorded today.</p>
                  <p className="text-[10px] text-stone-400">
                    Scanned tickets and manual turnstile admissions will appear here in real time.
                  </p>
                </div>
              ) : (
                <div className="space-y-2">
                  {stats.recentScans.slice(0, 10).map((scan) => {
                    const isAllowed = scan.result === "ALLOWED" || scan.isSuccess;
                    const isUsed = scan.result === "ALREADY_USED" || scan.isAlreadyUsed;
                    return (
                      <div
                        key={scan.id}
                        className="bg-stone-950/80 hover:bg-stone-950 p-2.5 rounded-xl border border-stone-800/80 transition flex items-center justify-between gap-2"
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          <div
                            className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 ${
                              isAllowed
                                ? "bg-emerald-950 text-emerald-400 border border-emerald-800"
                                : isUsed
                                ? "bg-amber-950 text-amber-400 border border-amber-800"
                                : "bg-rose-950 text-rose-400 border border-rose-800"
                            }`}
                          >
                            {isAllowed ? (
                              <CheckCircle2 className="w-3.5 h-3.5" />
                            ) : isUsed ? (
                              <AlertTriangle className="w-3.5 h-3.5" />
                            ) : (
                              <XCircle className="w-3.5 h-3.5" />
                            )}
                          </div>

                          <div className="min-w-0">
                            <div className="flex items-center gap-1.5">
                              <span className="font-mono font-bold text-xs text-stone-200">
                                {scan.bookingCode}
                              </span>
                              {scan.visitorName && scan.visitorName !== "Visitor" && (
                                <span className="text-[11px] text-stone-400 truncate max-w-[120px]">
                                  · {scan.visitorName}
                                </span>
                              )}
                            </div>
                            <p className="text-[10px] text-stone-400 truncate max-w-[210px]">
                              {scan.message || (isAllowed ? "Turnstile pass authorized" : isUsed ? "Pass already used" : "Admission rejected")}
                            </p>
                          </div>
                        </div>

                        <div className="flex flex-col items-end shrink-0 gap-1">
                          <span
                            className={`px-2 py-0.5 rounded-full text-[9px] font-mono font-bold ${
                              isAllowed
                                ? "bg-emerald-950 text-emerald-300 border border-emerald-800"
                                : isUsed
                                ? "bg-amber-950 text-amber-300 border border-amber-800"
                                : "bg-rose-950 text-rose-300 border border-rose-800"
                            }`}
                          >
                            {isAllowed ? "✓ Valid Pass" : isUsed ? "⚠ Already Used" : "✕ Rejected"}
                          </span>
                          <span className="text-[10px] text-stone-400 font-mono">
                            {scan.timeFormatted ||
                              new Date(scan.timestamp).toLocaleTimeString([], {
                                hour: "2-digit",
                                minute: "2-digit",
                              })}
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </>
        )}

        {/* ===================================================== */}
        {/* TAB 2: FIND VISITOR / SEARCH BOOKING & VERIFY        */}
        {/* ===================================================== */}
        {activeTab === "search" && (
          <div className="space-y-4">
            {/* If NO booking selected: show search input and results list */}
            {!selectedBooking && (
              <>
                {/* Search Header & Input Box */}
                <div className="bg-stone-900 p-4 rounded-2xl border border-stone-800 space-y-3 shadow-md">
                  <div>
                    <h2 className="font-serif font-bold text-base text-stone-100 flex items-center gap-2">
                      <Search className="w-4 h-4 text-terracotta-500" />
                      Find Visitor / Search Booking
                    </h2>
                    <p className="text-xs text-stone-400 mt-0.5">
                      Search by visitor name, booking ID, or reference code (e.g. HS-TAJ-...).
                    </p>
                  </div>

                  {/* Destination Scoping Badge */}
                  <div className="bg-stone-950 p-2.5 rounded-xl border border-stone-800/80 flex items-center justify-between text-xs">
                    <span className="text-stone-400 flex items-center gap-1.5 font-medium">
                      <MapPin className="w-3.5 h-3.5 text-terracotta-400 shrink-0" />
                      Strict Destination Scope:
                    </span>
                    <span className="font-bold text-terracotta-300">
                      {assignedSiteName}
                    </span>
                  </div>

                  {/* Search Bar Input */}
                  <div className="flex gap-2">
                    <div className="relative flex-1">
                      <input
                        type="text"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        onKeyDown={(e) => e.key === "Enter" && handleSearchVisitors()}
                        placeholder="Visitor name or HS-TAJ-..."
                        className="w-full pl-9 pr-8 py-2.5 bg-stone-800 border border-stone-700 rounded-xl text-xs font-medium focus:outline-none focus:ring-2 focus:ring-terracotta-500 text-white placeholder-stone-500"
                      />
                      <Search className="w-4 h-4 text-stone-400 absolute left-3 top-3 pointer-events-none" />
                      {searchQuery && (
                        <button
                          type="button"
                          onClick={() => {
                            setSearchQuery("");
                            handleSearchVisitors("");
                          }}
                          className="absolute right-2.5 top-2.5 text-stone-400 hover:text-stone-200 text-xs px-1 rounded"
                        >
                          ✕
                        </button>
                      )}
                    </div>

                    <Button
                      variant="primary"
                      size="sm"
                      disabled={isSearching}
                      isLoading={isSearching}
                      onClick={() => handleSearchVisitors()}
                    >
                      Search
                    </Button>
                  </div>
                </div>

                {/* Error Banner */}
                {searchError && (
                  <div className="bg-rose-950/80 border border-rose-800 p-3 rounded-xl text-xs text-rose-300 flex items-start gap-2">
                    <AlertCircle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
                    <span>{searchError}</span>
                  </div>
                )}

                {/* Search Results List */}
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between px-1">
                    <span className="text-xs font-bold text-stone-400 uppercase tracking-wider font-mono">
                      {hasSearched ? `Found ${searchResults.length} Booking(s)` : "Recent Today's Bookings"}
                    </span>
                    {searchResults.length > 0 && (
                      <span className="text-[10px] text-terracotta-400 font-mono">
                        Click card to verify
                      </span>
                    )}
                  </div>

                  {searchResults.length === 0 && hasSearched && !isSearching && (
                    <div className="bg-stone-900/60 border border-stone-800 p-8 rounded-2xl text-center space-y-2">
                      <div className="w-12 h-12 rounded-full bg-stone-800 text-stone-500 flex items-center justify-center mx-auto">
                        <Search className="w-6 h-6" />
                      </div>
                      <h4 className="font-serif font-bold text-sm text-stone-300">
                        No Bookings Found
                      </h4>
                      <p className="text-xs text-stone-400 max-w-xs mx-auto">
                        No matching reservations for &ldquo;{searchQuery}&rdquo; at {assignedSiteName}.
                        Check spelling, ticket reference, or ensure the booking belongs to this monument.
                      </p>
                    </div>
                  )}

                  {/* Booking Result Cards */}
                  {searchResults.map((b) => (
                    <div
                      key={b.id}
                      onClick={() => handleSelectBooking(b)}
                      className="bg-stone-900 hover:bg-stone-850 p-3.5 rounded-2xl border border-stone-800 hover:border-terracotta-600/60 transition cursor-pointer space-y-2.5 shadow-md group"
                    >
                      {/* Top Row: Visitor Name & Reference Code */}
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <div className="w-7 h-7 rounded-lg bg-stone-800 text-terracotta-400 flex items-center justify-center font-bold text-xs">
                            <User className="w-3.5 h-3.5" />
                          </div>
                          <div>
                            <h4 className="font-bold text-sm text-stone-100 group-hover:text-terracotta-300 transition">
                              {b.visitorName}
                            </h4>
                            <span className="text-[11px] font-mono text-stone-400 block">
                              {b.bookingCode}
                            </span>
                          </div>
                        </div>

                        {/* Status Badges */}
                        <div className="flex flex-col items-end gap-1">
                          {b.entryStatus === "NOT_ENTERED" && (
                            <span className="px-2 py-0.5 rounded-full bg-emerald-950 text-emerald-300 border border-emerald-800 text-[10px] font-bold font-mono">
                              Confirmed
                            </span>
                          )}
                          {b.entryStatus === "ALREADY_USED" && (
                            <span className="px-2 py-0.5 rounded-full bg-amber-950 text-amber-300 border border-amber-800 text-[10px] font-bold font-mono">
                              Already Used
                            </span>
                          )}
                          {b.entryStatus === "CANCELLED" && (
                            <span className="px-2 py-0.5 rounded-full bg-rose-950 text-rose-300 border border-rose-800 text-[10px] font-bold font-mono">
                              Cancelled
                            </span>
                          )}
                        </div>
                      </div>

                      {/* Middle Row: Date, Slot & Tickets */}
                      <div className="grid grid-cols-2 gap-2 text-xs text-stone-300 bg-stone-950/60 p-2.5 rounded-xl border border-stone-800/80">
                        <div className="flex items-center gap-1.5">
                          <Clock className="w-3.5 h-3.5 text-stone-400 shrink-0" />
                          <span>{b.slotTime}</span>
                        </div>
                        <div className="flex items-center justify-end gap-1.5">
                          <Ticket className="w-3.5 h-3.5 text-terracotta-400 shrink-0" />
                          <span className="font-bold text-stone-200">
                            {b.totalTickets} Visitor(s)
                          </span>
                        </div>
                      </div>

                      {/* Bottom Row: Action Prompt */}
                      <div className="flex items-center justify-between text-[11px] text-stone-400 pt-1">
                        <span>Date: {b.visitDate}</span>
                        <span className="text-terracotta-400 font-bold group-hover:translate-x-0.5 transition flex items-center gap-1">
                          Inspect & Verify <ChevronRight className="w-3 h-3" />
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </>
            )}

            {/* ========================================================================= */}
            {/* DETAILED VERIFICATION CARD (WHEN A BOOKING IS SELECTED)                   */}
            {/* ========================================================================= */}
            {selectedBooking && (
              <div className="space-y-4 animate-in fade-in-50 duration-150">
                {/* Back Button */}
                <button
                  type="button"
                  onClick={() => setSelectedBooking(null)}
                  className="flex items-center gap-1.5 text-xs text-stone-400 hover:text-white transition py-1"
                >
                  <ArrowLeft className="w-3.5 h-3.5" /> Back to Search Results
                </button>

                {/* Primary Verification Card */}
                <div className="bg-stone-900 rounded-3xl border border-stone-800 overflow-hidden shadow-2xl">
                  {/* Card Header */}
                  <div className="p-4 border-b border-stone-800 bg-stone-850">
                    <div className="flex items-start justify-between">
                      <div>
                        <span className="text-[10px] uppercase font-mono tracking-wider text-stone-400 block">
                          Turnstile Verification Pass
                        </span>
                        <h3 className="text-lg font-serif font-extrabold text-stone-100 mt-0.5">
                          {selectedBooking.visitorName}
                        </h3>
                        <p className="text-xs text-stone-400">{selectedBooking.visitorEmail}</p>
                      </div>

                      <div className="text-right">
                        <span className="text-xs font-mono font-bold px-2.5 py-1 rounded-lg bg-stone-800 text-stone-200 border border-stone-700 block">
                          {selectedBooking.bookingCode}
                        </span>
                        <span className="text-[10px] text-stone-500 font-mono mt-1 block">
                          Booking ID #{selectedBooking.id}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Booking Details Grid */}
                  <div className="p-4 space-y-3.5 text-xs">
                    {/* Destination & Visit Date */}
                    <div className="grid grid-cols-2 gap-2.5">
                      <div className="bg-stone-950 p-2.5 rounded-xl border border-stone-800">
                        <span className="text-[10px] text-stone-400 uppercase tracking-wider block font-mono">
                          Destination
                        </span>
                        <span className="font-bold text-stone-200 mt-0.5 block">
                          {selectedBooking.destination.name}
                        </span>
                        <span className="text-[10px] text-stone-500">
                          {selectedBooking.destination.city}
                        </span>
                      </div>

                      <div className="bg-stone-950 p-2.5 rounded-xl border border-stone-800">
                        <span className="text-[10px] text-stone-400 uppercase tracking-wider block font-mono">
                          Visit Date
                        </span>
                        <span className="font-bold text-stone-200 mt-0.5 block">
                          {selectedBooking.visitDate}
                        </span>
                        <span className="text-[10px] text-emerald-400">
                          {selectedBooking.checks.dateMatch.passed ? "Today's Schedule" : "Scheduled Date"}
                        </span>
                      </div>
                    </div>

                    {/* Time Slot & Tickets */}
                    <div className="grid grid-cols-2 gap-2.5">
                      <div className="bg-stone-950 p-2.5 rounded-xl border border-stone-800">
                        <span className="text-[10px] text-stone-400 uppercase tracking-wider block font-mono">
                          Slot Window
                        </span>
                        <span className="font-bold text-stone-200 mt-0.5 block">
                          {selectedBooking.slotTime}
                        </span>
                        <span
                          className={`text-[10px] ${
                            selectedBooking.checks.timeSlotValid.passed
                              ? "text-emerald-400"
                              : "text-amber-400"
                          }`}
                        >
                          {selectedBooking.checks.timeSlotValid.passed
                            ? "Active Grace Window (±15m)"
                            : "Outside Window"}
                        </span>
                      </div>

                      <div className="bg-stone-950 p-2.5 rounded-xl border border-stone-800">
                        <span className="text-[10px] text-stone-400 uppercase tracking-wider block font-mono">
                          Quantity
                        </span>
                        <span className="font-extrabold text-stone-100 text-sm mt-0.5 block">
                          {selectedBooking.totalTickets} Visitor(s)
                        </span>
                        <span className="text-[10px] text-stone-500">
                          Total: ₹{selectedBooking.totalAmount}
                        </span>
                      </div>
                    </div>

                    {/* Ticket Breakdown by Category */}
                    <div className="bg-stone-950 p-3 rounded-xl border border-stone-800 space-y-1.5">
                      <span className="text-[10px] text-stone-400 uppercase tracking-wider block font-mono">
                        Ticket Category Breakdown
                      </span>
                      <div className="space-y-1 text-xs">
                        {selectedBooking.ticketBreakdown.map((item) => (
                          <div key={item.id} className="flex justify-between items-center text-stone-300">
                            <span>
                              {item.quantity}x {item.name}
                            </span>
                            <span className="font-mono text-stone-400">
                              ₹{item.subtotal} (@ ₹{item.unitPrice})
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Status Badges Row */}
                    <div className="flex items-center gap-2 pt-1">
                      <span className="text-xs text-stone-400">Status:</span>
                      <span className="px-2.5 py-0.5 rounded-full bg-emerald-950 text-emerald-300 border border-emerald-800 text-[11px] font-bold">
                        Payment: PAID
                      </span>
                      {selectedBooking.entryStatus === "NOT_ENTERED" && (
                        <span className="px-2.5 py-0.5 rounded-full bg-emerald-950 text-emerald-300 border border-emerald-800 text-[11px] font-bold">
                          Entry: Not Entered
                        </span>
                      )}
                      {selectedBooking.entryStatus === "ALREADY_USED" && (
                        <span className="px-2.5 py-0.5 rounded-full bg-amber-950 text-amber-300 border border-amber-800 text-[11px] font-bold">
                          Entry: Already Used
                        </span>
                      )}
                      {selectedBooking.entryStatus === "CANCELLED" && (
                        <span className="px-2.5 py-0.5 rounded-full bg-rose-950 text-rose-300 border border-rose-800 text-[11px] font-bold">
                          Entry: Cancelled
                        </span>
                      )}
                    </div>

                    {/* ======================================================= */}
                    {/* 8 STRICT ADMISSION ELIGIBILITY CHECKS PANEL             */}
                    {/* ======================================================= */}
                    <div className="pt-2 border-t border-stone-800 space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-[11px] font-bold uppercase tracking-wider text-stone-300 flex items-center gap-1.5">
                          <ShieldCheck className="w-4 h-4 text-terracotta-500" />
                          Strict Admission Eligibility Checks (8/8)
                        </span>
                        <span
                          className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                            selectedBooking.allChecksPass
                              ? "bg-emerald-950 text-emerald-300 border border-emerald-800"
                              : "bg-rose-950 text-rose-300 border border-rose-800"
                          }`}
                        >
                          {selectedBooking.allChecksPass ? "All Passed" : "Action Needed"}
                        </span>
                      </div>

                      <div className="space-y-1.5">
                        {/* Check 1: Destination Match */}
                        <div className="flex items-center justify-between p-2 rounded-xl bg-stone-950 border border-stone-800">
                          <div className="flex items-center gap-2">
                            {selectedBooking.checks.destinationMatch.passed ? (
                              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                            ) : (
                              <XCircle className="w-4 h-4 text-rose-400 shrink-0" />
                            )}
                            <div>
                              <span className="font-bold text-stone-200 block text-xs">
                                1. Destination Match
                              </span>
                              <span className="text-[10px] text-stone-400">
                                {selectedBooking.checks.destinationMatch.detail}
                              </span>
                            </div>
                          </div>
                          <span
                            className={`text-[10px] font-mono font-bold ${
                              selectedBooking.checks.destinationMatch.passed
                                ? "text-emerald-400"
                                : "text-rose-400"
                            }`}
                          >
                            {selectedBooking.checks.destinationMatch.passed ? "PASS" : "FAIL"}
                          </span>
                        </div>

                        {/* Check 2: Visit Date Match */}
                        <div className="flex items-center justify-between p-2 rounded-xl bg-stone-950 border border-stone-800">
                          <div className="flex items-center gap-2">
                            {selectedBooking.checks.dateMatch.passed ? (
                              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                            ) : (
                              <XCircle className="w-4 h-4 text-rose-400 shrink-0" />
                            )}
                            <div>
                              <span className="font-bold text-stone-200 block text-xs">
                                2. Visit Date Match
                              </span>
                              <span className="text-[10px] text-stone-400">
                                {selectedBooking.checks.dateMatch.detail}
                              </span>
                            </div>
                          </div>
                          <span
                            className={`text-[10px] font-mono font-bold ${
                              selectedBooking.checks.dateMatch.passed
                                ? "text-emerald-400"
                                : "text-rose-400"
                            }`}
                          >
                            {selectedBooking.checks.dateMatch.passed ? "PASS" : "FAIL"}
                          </span>
                        </div>

                        {/* Check 3: Time Slot Window Validity */}
                        <div className="flex items-center justify-between p-2 rounded-xl bg-stone-950 border border-stone-800">
                          <div className="flex items-center gap-2">
                            {selectedBooking.checks.timeSlotValid.passed ? (
                              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                            ) : (
                              <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0" />
                            )}
                            <div>
                              <span className="font-bold text-stone-200 block text-xs">
                                3. Time Slot Validity
                              </span>
                              <span className="text-[10px] text-stone-400">
                                {selectedBooking.checks.timeSlotValid.detail}
                              </span>
                            </div>
                          </div>
                          <span
                            className={`text-[10px] font-mono font-bold ${
                              selectedBooking.checks.timeSlotValid.passed
                                ? "text-emerald-400"
                                : "text-amber-400"
                            }`}
                          >
                            {selectedBooking.checks.timeSlotValid.passed ? "PASS" : "OUTSIDE"}
                          </span>
                        </div>

                        {/* Check 4: Confirmed Status */}
                        <div className="flex items-center justify-between p-2 rounded-xl bg-stone-950 border border-stone-800">
                          <div className="flex items-center gap-2">
                            {selectedBooking.checks.isConfirmed.passed ? (
                              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                            ) : (
                              <XCircle className="w-4 h-4 text-rose-400 shrink-0" />
                            )}
                            <div>
                              <span className="font-bold text-stone-200 block text-xs">
                                4. Confirmed Status
                              </span>
                              <span className="text-[10px] text-stone-400">
                                {selectedBooking.checks.isConfirmed.detail}
                              </span>
                            </div>
                          </div>
                          <span
                            className={`text-[10px] font-mono font-bold ${
                              selectedBooking.checks.isConfirmed.passed
                                ? "text-emerald-400"
                                : "text-rose-400"
                            }`}
                          >
                            {selectedBooking.checks.isConfirmed.passed ? "PASS" : "FAIL"}
                          </span>
                        </div>

                        {/* Check 5: Not Cancelled */}
                        <div className="flex items-center justify-between p-2 rounded-xl bg-stone-950 border border-stone-800">
                          <div className="flex items-center gap-2">
                            {selectedBooking.checks.notCancelled.passed ? (
                              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                            ) : (
                              <XCircle className="w-4 h-4 text-rose-400 shrink-0" />
                            )}
                            <div>
                              <span className="font-bold text-stone-200 block text-xs">
                                5. Not Cancelled
                              </span>
                              <span className="text-[10px] text-stone-400">
                                {selectedBooking.checks.notCancelled.detail}
                              </span>
                            </div>
                          </div>
                          <span
                            className={`text-[10px] font-mono font-bold ${
                              selectedBooking.checks.notCancelled.passed
                                ? "text-emerald-400"
                                : "text-rose-400"
                            }`}
                          >
                            {selectedBooking.checks.notCancelled.passed ? "PASS" : "FAIL"}
                          </span>
                        </div>

                        {/* Check 6: Not Already Used */}
                        <div className="flex items-center justify-between p-2 rounded-xl bg-stone-950 border border-stone-800">
                          <div className="flex items-center gap-2">
                            {selectedBooking.checks.notAlreadyUsed.passed ? (
                              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                            ) : (
                              <XCircle className="w-4 h-4 text-amber-400 shrink-0" />
                            )}
                            <div>
                              <span className="font-bold text-stone-200 block text-xs">
                                6. Not Already Admitted
                              </span>
                              <span className="text-[10px] text-stone-400">
                                {selectedBooking.checks.notAlreadyUsed.detail}
                              </span>
                            </div>
                          </div>
                          <span
                            className={`text-[10px] font-mono font-bold ${
                              selectedBooking.checks.notAlreadyUsed.passed
                                ? "text-emerald-400"
                                : "text-amber-400"
                            }`}
                          >
                            {selectedBooking.checks.notAlreadyUsed.passed ? "PASS" : "USED"}
                          </span>
                        </div>

                        {/* Check 7: Valid Ticket Quantity */}
                        <div className="flex items-center justify-between p-2 rounded-xl bg-stone-950 border border-stone-800">
                          <div className="flex items-center gap-2">
                            {selectedBooking.checks.hasTickets.passed ? (
                              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                            ) : (
                              <XCircle className="w-4 h-4 text-rose-400 shrink-0" />
                            )}
                            <div>
                              <span className="font-bold text-stone-200 block text-xs">
                                7. Ticket Quantity Valid
                              </span>
                              <span className="text-[10px] text-stone-400">
                                {selectedBooking.checks.hasTickets.detail}
                              </span>
                            </div>
                          </div>
                          <span className="text-[10px] font-mono font-bold text-emerald-400">
                            PASS
                          </span>
                        </div>

                        {/* Check 8: Volunteer Authorization */}
                        <div className="flex items-center justify-between p-2 rounded-xl bg-stone-950 border border-stone-800">
                          <div className="flex items-center gap-2">
                            {selectedBooking.checks.volunteerAuthorized.passed ? (
                              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                            ) : (
                              <XCircle className="w-4 h-4 text-rose-400 shrink-0" />
                            )}
                            <div>
                              <span className="font-bold text-stone-200 block text-xs">
                                8. Volunteer Turnstile Authorization
                              </span>
                              <span className="text-[10px] text-stone-400">
                                {selectedBooking.checks.volunteerAuthorized.detail}
                              </span>
                            </div>
                          </div>
                          <span className="text-[10px] font-mono font-bold text-emerald-400">
                            PASS
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Supervisor Override & Quantity Controls */}
                    {(!selectedBooking.checks.timeSlotValid.passed ||
                      !selectedBooking.checks.dateMatch.passed) && (
                      <div className="bg-amber-950/60 border border-amber-800/80 p-3 rounded-2xl space-y-2 text-xs">
                        <label className="flex items-center gap-2 cursor-pointer font-bold text-amber-200">
                          <input
                            type="checkbox"
                            checked={allowOverride}
                            onChange={(e) => setAllowOverride(e.target.checked)}
                            className="rounded border-amber-600 text-terracotta-500 focus:ring-terracotta-500"
                          />
                          <span>Enable Supervisor Manual Override (Off-Slot / Date Exception)</span>
                        </label>
                        {allowOverride && (
                          <input
                            type="text"
                            value={overrideReason}
                            onChange={(e) => setOverrideReason(e.target.value)}
                            placeholder="Reason for override (e.g. VIP arrival, transit delay approved)"
                            className="w-full px-2.5 py-1.5 bg-stone-900 border border-amber-700/80 rounded-xl text-xs text-white placeholder-stone-500 focus:outline-none focus:ring-1 focus:ring-amber-500"
                          />
                        )}
                      </div>
                    )}

                    {/* Quantity To Admit Selector */}
                    {selectedBooking.totalTickets > 1 && (
                      <div className="bg-stone-950 p-3 rounded-xl border border-stone-800 flex items-center justify-between">
                        <div>
                          <span className="font-bold text-stone-200 block">Quantity to Admit</span>
                          <span className="text-[10px] text-stone-400">
                            Total {selectedBooking.totalTickets} tickets on reservation
                          </span>
                        </div>
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => setQuantityToAdmit((q) => Math.max(1, q - 1))}
                            className="w-7 h-7 rounded-lg bg-stone-800 hover:bg-stone-700 flex items-center justify-center font-bold text-stone-200"
                          >
                            <Minus className="w-3.5 h-3.5" />
                          </button>
                          <span className="w-6 text-center font-mono font-extrabold text-sm text-stone-100">
                            {quantityToAdmit}
                          </span>
                          <button
                            type="button"
                            onClick={() =>
                              setQuantityToAdmit((q) => Math.min(selectedBooking.totalTickets, q + 1))
                            }
                            className="w-7 h-7 rounded-lg bg-stone-800 hover:bg-stone-700 flex items-center justify-center font-bold text-stone-200"
                          >
                            <Plus className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    )}

                    {/* Error Notice */}
                    {authError && (
                      <div className="bg-rose-950/90 border border-rose-800 p-3 rounded-xl text-xs text-rose-300 flex items-start gap-2">
                        <AlertCircle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
                        <span>{authError}</span>
                      </div>
                    )}

                    {/* Main Action Button */}
                    <div className="pt-2">
                      <Button
                        variant="primary"
                        size="lg"
                        className="w-full justify-center py-3 text-sm font-extrabold shadow-xl"
                        disabled={
                          (!selectedBooking.allChecksPass && !allowOverride) ||
                          selectedBooking.entryStatus === "ALREADY_USED" ||
                          selectedBooking.entryStatus === "CANCELLED"
                        }
                        onClick={() => setShowConfirmModal(true)}
                      >
                        <ShieldCheck className="w-4 h-4 mr-1.5" />
                        Authorize Entry ({quantityToAdmit} Visitor{quantityToAdmit > 1 ? "s" : ""}) →
                      </Button>

                      {/* Guidance note if blocked */}
                      {selectedBooking.entryStatus === "ALREADY_USED" && (
                        <p className="text-[11px] text-amber-400 text-center mt-2">
                          ⚠️ This pass was already checked in. Duplicate turnstile admission is prohibited.
                        </p>
                      )}
                      {selectedBooking.entryStatus === "CANCELLED" && (
                        <p className="text-[11px] text-rose-400 text-center mt-2">
                          ⛔ This reservation was cancelled and cannot be admitted.
                        </p>
                      )}
                      {!selectedBooking.checks.destinationMatch.passed && (
                        <p className="text-[11px] text-rose-400 text-center mt-2">
                          ⛔ Wrong monument. Valid for {selectedBooking.destination.name} only.
                        </p>
                      )}
                    </div>
                  </div>
                </div>

                {/* ======================================================= */}
                {/* SUCCESS RECEIPT SLIP (WHEN AUTHORIZED)                 */}
                {/* ======================================================= */}
                {authReceipt && (
                  <div className="bg-emerald-950/90 border-2 border-emerald-600 rounded-3xl p-5 space-y-3.5 text-center shadow-2xl animate-in zoom-in-95">
                    <div className="w-14 h-14 rounded-full bg-emerald-500/20 text-emerald-400 flex items-center justify-center mx-auto">
                      <CheckCircle2 className="w-8 h-8" />
                    </div>

                    <div>
                      <h4 className="text-xl font-serif font-extrabold text-white">
                        Turnstile Admission Authorized!
                      </h4>
                      <p className="text-xs text-emerald-200 mt-0.5">
                        Physical entry recorded in ASI telemetry log and turnstile counter updated.
                      </p>
                    </div>

                    {/* Receipt Details Box */}
                    <div className="bg-black/40 backdrop-blur-md p-3.5 rounded-2xl border border-emerald-800 text-left text-xs space-y-1.5 font-mono text-emerald-100">
                      <div className="flex justify-between">
                        <span className="text-stone-400">Visitor:</span>
                        <span className="font-bold">{authReceipt.visitorName}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-stone-400">Reference:</span>
                        <span className="font-bold">{authReceipt.bookingCode}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-stone-400">Admitted:</span>
                        <span className="font-extrabold text-emerald-400">
                          {authReceipt.admittedCount} Visitor(s)
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-stone-400">Gate:</span>
                        <span>{authReceipt.gate}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-stone-400">Authorized By:</span>
                        <span>{authReceipt.authorizedBy}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-stone-400">Timestamp:</span>
                        <span>{new Date(authReceipt.authorizedAt).toLocaleTimeString()}</span>
                      </div>
                    </div>

                    {/* Action Buttons */}
                    <div className="flex gap-2 pt-2">
                      <button
                        type="button"
                        onClick={() => window.print()}
                        className="flex-1 py-2.5 px-3 bg-stone-900 hover:bg-stone-800 border border-stone-700 rounded-xl text-xs font-bold text-stone-200 flex items-center justify-center gap-1.5 transition"
                      >
                        <Printer className="w-3.5 h-3.5" />
                        Print Admission Slip
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          setSelectedBooking(null);
                          setAuthReceipt(null);
                          setSearchQuery("");
                          handleSearchVisitors("");
                        }}
                        className="flex-1 py-2.5 px-3 bg-emerald-600 hover:bg-emerald-500 rounded-xl text-xs font-extrabold text-white transition"
                      >
                        Search Next Visitor →
                      </button>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        )}
      </main>

      {/* ========================================================================= */}
      {/* CONFIRMATION SUMMARY MODAL BEFORE AUTHORIZING MANUAL ENTRY                */}
      {/* ========================================================================= */}
      {showConfirmModal && selectedBooking && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in">
          <div className="bg-stone-900 border border-stone-700 rounded-3xl p-5 max-w-sm w-full space-y-4 shadow-2xl">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-terracotta-950 border border-terracotta-800 text-terracotta-400 flex items-center justify-center shrink-0">
                <ShieldCheck className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-serif font-bold text-base text-stone-100">
                  Confirm Manual Admission
                </h3>
                <p className="text-xs text-stone-400">
                  Authorize turnstile clearance for this visitor.
                </p>
              </div>
            </div>

            {/* Summary Box */}
            <div className="bg-stone-950 p-3.5 rounded-2xl border border-stone-800 space-y-2 text-xs">
              <div className="flex justify-between">
                <span className="text-stone-400">Visitor Name:</span>
                <span className="font-bold text-stone-100">{selectedBooking.visitorName}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-stone-400">Booking Code:</span>
                <span className="font-mono font-bold text-terracotta-300">
                  {selectedBooking.bookingCode}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-stone-400">Visitors to Admit:</span>
                <span className="font-extrabold text-emerald-400 text-sm">
                  {quantityToAdmit} Ticket(s)
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-stone-400">Turnstile Gate:</span>
                <span className="text-stone-200">{assignedGateName}</span>
              </div>
              {allowOverride && (
                <div className="flex justify-between text-amber-400 pt-1 border-t border-stone-800 font-medium">
                  <span>Supervisor Override:</span>
                  <span>{overrideReason || "Authorized"}</span>
                </div>
              )}
            </div>

            <p className="text-[11px] text-stone-400 leading-relaxed">
              This action will mark the booking as <strong>USED</strong>, record physical entry in
              the live telemetry log, and increment turnstile footfall.
            </p>

            <div className="flex gap-2 pt-1">
              <button
                type="button"
                onClick={() => setShowConfirmModal(false)}
                disabled={isAuthorizing}
                className="flex-1 py-2.5 px-3 rounded-xl bg-stone-800 hover:bg-stone-700 text-stone-300 text-xs font-bold transition"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmAuthorize}
                disabled={isAuthorizing}
                className="flex-1 py-2.5 px-3 rounded-xl bg-terracotta-600 hover:bg-terracotta-500 text-white text-xs font-extrabold shadow-lg transition flex items-center justify-center gap-1.5"
              >
                {isAuthorizing ? (
                  <span>Authorizing...</span>
                ) : (
                  <>
                    <Check className="w-4 h-4" />
                    <span>Authorize Entry</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 3. Footer Strip: Public Portal & Admin Console Link */}
      <footer className="p-4 border-t border-stone-800 text-xs text-stone-500 flex items-center justify-between bg-stone-900 sticky bottom-0 z-20">
        <Link href="/" className="hover:text-stone-300 transition">
          ← Public Portal
        </Link>
        {user?.role === "ADMIN" && (
          <Link href="/admin" className="text-terracotta-400 font-bold hover:underline">
            Admin Console →
          </Link>
        )}
      </footer>

      {/* ========================================================================= */}
      {/* 4. FULL-SCREEN SCAN RESULT OVERLAY (VALID / ALREADY USED / INVALID)       */}
      {/* ========================================================================= */}
      {scanResult && (() => {
        const isValid = scanResult.success || scanResult.result === "ALLOWED";
        const isAlreadyUsed = scanResult.result === "ALREADY_USED";
        const isInvalid = !isValid && !isAlreadyUsed;

        // Container colors
        const containerBg = isValid
          ? "bg-[#092B16] border-emerald-500"
          : isAlreadyUsed
          ? "bg-[#2E1A06] border-amber-500"
          : "bg-[#2D0B10] border-rose-600";

        const badgeBg = isValid
          ? "bg-emerald-500/20 text-emerald-300 border-emerald-500/40"
          : isAlreadyUsed
          ? "bg-amber-500/20 text-amber-300 border-amber-500/40"
          : "bg-rose-500/20 text-rose-300 border-rose-500/40";

        const iconBg = isValid
          ? "bg-emerald-500/30 text-emerald-400 border-emerald-400/50"
          : isAlreadyUsed
          ? "bg-amber-500/30 text-amber-400 border-amber-400/50"
          : "bg-rose-500/30 text-rose-400 border-rose-400/50";

        const titleText = isValid
          ? "VALID PASS – ENTRY AUTHORIZED"
          : isAlreadyUsed
          ? "ALREADY USED – DUPLICATE ENTRY PROHIBITED"
          : "INVALID PASS / ADMISSION DENIED";

        const booking = scanResult.booking;

        return (
          <div
            className={`fixed inset-0 z-50 flex flex-col justify-between p-6 animate-in fade-in-50 duration-200 border-4 ${containerBg}`}
          >
            {/* Header: Gate Telemetry Check & Auto-reset countdown */}
            <div className="flex items-center justify-between text-white/90">
              <span className={`text-xs uppercase font-mono font-bold tracking-widest px-3 py-1 rounded-full border ${badgeBg}`}>
                {isValid ? "✓ Turnstile Clearance Granted" : isAlreadyUsed ? "⚠ Duplicate Warning" : "✕ Turnstile Blocked"}
              </span>
              <span className="text-xs bg-black/40 px-3 py-1 rounded-full font-mono font-bold text-stone-300 border border-white/10">
                Auto reset in {countdown}s
              </span>
            </div>

            {/* Central Outcome Banner */}
            <div className="text-center space-y-4 my-auto max-w-sm mx-auto w-full">
              <div className={`w-20 h-20 rounded-3xl flex items-center justify-center mx-auto shadow-2xl border ${iconBg}`}>
                {isValid ? (
                  <CheckCircle2 className="w-12 h-12 text-emerald-400" />
                ) : isAlreadyUsed ? (
                  <AlertTriangle className="w-12 h-12 text-amber-400" />
                ) : (
                  <XCircle className="w-12 h-12 text-rose-400" />
                )}
              </div>

              <div>
                {scanResult.offline && (
                  <div className="inline-flex items-center gap-1.5 px-3 py-1 mb-2 rounded-full bg-black/40 backdrop-blur-md text-emerald-300 text-[11px] font-mono font-bold tracking-wider border border-emerald-500/30">
                    <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
                    <span>⚡ ZERO-NETWORK PASS ADMITTED (CRYPTOGRAPHIC)</span>
                  </div>
                )}
                <h2 className="text-2xl font-extrabold tracking-tight uppercase font-serif text-white">
                  {titleText}
                </h2>
                <p className="text-sm font-medium text-stone-200 mt-1">
                  {scanResult.message}
                </p>
              </div>

              {/* Booking Details Card (Relevant Details Display) */}
              {booking && (
                <div className="bg-black/40 backdrop-blur-md p-4 rounded-2xl text-left text-xs space-y-2 border border-white/10 shadow-lg text-stone-200">
                  {/* Visitor Name & Reference */}
                  <div className="flex justify-between items-baseline border-b border-white/10 pb-2">
                    <div>
                      <span className="text-[10px] uppercase font-mono text-stone-400 block">Visitor</span>
                      <span className="font-bold text-white text-sm">
                        {booking.touristName || scanResult.touristName || "Visitor"}
                      </span>
                    </div>
                    <div className="text-right">
                      <span className="text-[10px] uppercase font-mono text-stone-400 block">Booking Code</span>
                      <span className="font-mono font-bold text-amber-300">
                        {booking.bookingCode}
                      </span>
                    </div>
                  </div>

                  {/* Destination & Slot Window */}
                  <div className="grid grid-cols-2 gap-2 text-[11px] pt-1">
                    <div>
                      <span className="text-stone-400 block">Destination:</span>
                      <span className="font-medium text-stone-100">{booking.siteName || assignedSiteName}</span>
                    </div>
                    <div className="text-right">
                      <span className="text-stone-400 block">Time Slot:</span>
                      <span className="font-medium text-stone-100">{booking.slotTime || "Standard Window"}</span>
                    </div>
                  </div>

                  {/* Ticket Quantity / Check-in Details */}
                  <div className="flex justify-between items-center pt-1 border-t border-white/10">
                    <span className="text-stone-400">Total Admission:</span>
                    <span className="font-mono font-extrabold text-white bg-white/10 px-2 py-0.5 rounded">
                      {booking.totalTickets || 1} Visitor(s)
                    </span>
                  </div>

                  {/* Previous Check-in Timestamp if Already Used */}
                  {isAlreadyUsed && (booking.checkedInTime || booking.checkedInAt) && (
                    <div className="bg-amber-950/80 p-2 rounded-xl border border-amber-700/60 text-[11px] text-amber-200 flex items-center justify-between font-mono">
                      <span>Admitted At:</span>
                      <span className="font-bold">{booking.checkedInTime || new Date(booking.checkedInAt).toLocaleTimeString()}</span>
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Bottom Action: Instant Dismiss Button */}
            <div className="pt-4 max-w-sm mx-auto w-full">
              <button
                type="button"
                onClick={handleResetForNextScan}
                className={`w-full py-3.5 rounded-2xl font-extrabold text-sm shadow-xl active:scale-95 transition ${
                  isValid
                    ? "bg-emerald-500 hover:bg-emerald-400 text-stone-950"
                    : isAlreadyUsed
                    ? "bg-amber-500 hover:bg-amber-400 text-stone-950"
                    : "bg-rose-500 hover:bg-rose-400 text-white"
                }`}
              >
                Scan Next Visitor Now →
              </button>
            </div>
          </div>
        );
      })()}
    </div>
  );
}
