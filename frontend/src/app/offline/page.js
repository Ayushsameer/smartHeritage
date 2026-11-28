// app/offline/page.js
// Dedicated Offline Fallback Page for Zero-Reception ASI Heritage Zones
// Renders when tourists or gate marshals navigate without internet connection

"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import {
  WifiOff,
  Ticket,
  QrCode,
  RotateCcw,
  ShieldCheck,
  Compass,
  ArrowRight,
} from "lucide-react";
import { Button } from "@/components/ui/Button";

export default function OfflinePage() {
  const [isOnline, setIsOnline] = useState(false);
  const [retrying, setRetrying] = useState(false);

  useEffect(() => {
    setIsOnline(navigator.onLine);

    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);

    window.addEventListener("online", handleOnline);
    window.addEventListener("offline", handleOffline);

    return () => {
      window.removeEventListener("online", handleOnline);
      window.removeEventListener("offline", handleOffline);
    };
  }, []);

  const handleRetry = () => {
    setRetrying(true);
    setTimeout(() => {
      if (navigator.onLine) {
        window.location.reload();
      } else {
        setRetrying(false);
      }
    }, 800);
  };

  return (
    <div className="max-w-2xl mx-auto px-4 py-16 sm:py-24 text-center space-y-8">
      {/* Offline Icon Header */}
      <div className="relative inline-block mx-auto">
        <div className="w-20 h-20 rounded-3xl bg-amber-100 dark:bg-amber-950/80 text-amber-700 dark:text-amber-300 flex items-center justify-center shadow-lg border border-amber-300 dark:border-amber-800">
          <WifiOff className="w-10 h-10" />
        </div>
        <div className="absolute -bottom-2 -right-2 px-2.5 py-0.5 rounded-full bg-terracotta-600 text-white text-[10px] font-bold uppercase tracking-wider shadow-sm">
          PWA Offline
        </div>
      </div>

      {/* Narrative */}
      <div className="space-y-3">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-sandstone-100 dark:bg-stone-800 text-stone-600 dark:text-stone-300 text-xs font-bold border border-sandstone-200 dark:border-stone-700">
          <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
          <span>Local Service Worker Active · Zero-Network Protocol</span>
        </div>

        <h1 className="text-3xl sm:text-4xl font-serif font-bold text-stone-900 dark:text-stone-100">
          Zero-Reception Heritage Zone
        </h1>

        <p className="text-sm text-stone-600 dark:text-stone-400 max-w-lg mx-auto leading-relaxed">
          You are currently disconnected from mobile networks. HeritageSmart is running in{" "}
          <strong>autonomous offline mode</strong> so you can still access cached turnstile passes and gate scanning tools.
        </p>
      </div>

      {/* Offline Action Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-left max-w-lg mx-auto">
        {/* Tourist Pass Card */}
        <Link
          href="/my-bookings"
          className="group p-5 bg-white dark:bg-stone-900 rounded-2xl border border-sandstone-200 dark:border-stone-800 shadow-sm hover:border-terracotta-500 hover:shadow-md transition space-y-2 block"
        >
          <div className="w-10 h-10 rounded-xl bg-terracotta-100 dark:bg-terracotta-950/60 text-terracotta-600 flex items-center justify-center">
            <Ticket className="w-5 h-5" />
          </div>
          <h3 className="font-serif font-bold text-base text-stone-900 dark:text-stone-100 group-hover:text-terracotta-600 transition flex items-center justify-between">
            <span>My Offline Passes</span>
            <ArrowRight className="w-4 h-4 text-stone-400 group-hover:translate-x-1 transition-transform" />
          </h3>
          <p className="text-xs text-stone-500">
            View cached QR code admission tokens saved on this device.
          </p>
        </Link>

        {/* Gate Scanner Card */}
        <Link
          href="/staff/scan"
          className="group p-5 bg-white dark:bg-stone-900 rounded-2xl border border-sandstone-200 dark:border-stone-800 shadow-sm hover:border-emerald-500 hover:shadow-md transition space-y-2 block"
        >
          <div className="w-10 h-10 rounded-xl bg-emerald-100 dark:bg-emerald-950/60 text-emerald-600 flex items-center justify-center">
            <QrCode className="w-5 h-5" />
          </div>
          <h3 className="font-serif font-bold text-base text-stone-900 dark:text-stone-100 group-hover:text-emerald-600 transition flex items-center justify-between">
            <span>Gate Scanner</span>
            <ArrowRight className="w-4 h-4 text-stone-400 group-hover:translate-x-1 transition-transform" />
          </h3>
          <p className="text-xs text-stone-500">
            Volunteer scanner with offline cryptographic verification & local queue.
          </p>
        </Link>
      </div>

      {/* Network Status & Retry Action */}
      <div className="pt-4 flex flex-col sm:flex-row items-center justify-center gap-3">
        <Button
          variant="outline"
          onClick={handleRetry}
          disabled={retrying}
          className="text-xs font-bold gap-1.5"
        >
          <RotateCcw className={`w-3.5 h-3.5 ${retrying ? "animate-spin" : ""}`} />
          <span>{retrying ? "Checking Network..." : "Check Connection & Retry"}</span>
        </Button>

        <Link href="/">
          <Button variant="ghost" size="sm" className="text-xs font-medium text-stone-500">
            <Compass className="w-3.5 h-3.5 mr-1" /> Return to Home
          </Button>
        </Link>
      </div>

      {isOnline && (
        <div className="p-3 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 text-xs rounded-xl border border-emerald-200 dark:border-emerald-800 inline-block">
          Network connectivity restored! Click retry to reload live telemetry.
        </div>
      )}
    </div>
  );
}
