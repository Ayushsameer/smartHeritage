// app/my-bookings/page.js
// Tourist Reservations Dashboard
// Displays all booked tickets, QR codes, entry slot details, and print capabilities

"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { QRCodeSVG } from "qrcode.react";
import {
  Ticket,
  Calendar,
  Clock,
  MapPin,
  QrCode,
  Download,
  AlertCircle,
  CheckCircle2,
  Compass,
  ShieldCheck,
  XCircle,
  WifiOff,
} from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { Button } from "@/components/ui/Button";
import { Skeleton } from "@/components/ui/Skeleton";
import { cacheBookingsOffline, getOfflineBookings } from "@/lib/offlineStorage";
import { getDestinationPhoto, DEFAULT_FALLBACK_IMAGE } from "@/lib/destinationPhotos";

export default function MyBookingsPage() {
  const { user, login, loading: authLoading } = useAuth();
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isOfflineMode, setIsOfflineMode] = useState(false);
  const [cancellingId, setCancellingId] = useState(null);
  const [activeQrModal, setActiveQrModal] = useState(null);
  const [confirmCancelBooking, setConfirmCancelBooking] = useState(null);
  const [demoLoginLoading, setDemoLoginLoading] = useState(false);

  const handleQuickDemoLogin = async () => {
    setDemoLoginLoading(true);
    try {
      await login("user@demo.com", "user123");
    } catch (e) {
      console.error("Demo login error:", e);
      setError("Failed to sign in as demo user.");
    } finally {
      setDemoLoginLoading(false);
    }
  };

  const handleCancelBooking = async (bookingId) => {
    setCancellingId(bookingId);
    try {
      const res = await fetch("/api/bookings", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ bookingId }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to cancel reservation");

      setBookings((prev) =>
        prev.map((b) => (b.id === bookingId ? { ...b, status: "CANCELLED" } : b))
      );
      if (activeQrModal?.id === bookingId) {
        setActiveQrModal((prev) => ({ ...prev, status: "CANCELLED" }));
      }
    } catch (err) {
      alert("Error: " + err.message);
    } finally {
      setCancellingId(null);
    }
  };

  useEffect(() => {
    // If browser is currently in Zero-Network mode, load cached passes immediately
    if (typeof navigator !== "undefined" && !navigator.onLine) {
      getOfflineBookings().then((cached) => {
        if (cached && cached.length > 0) {
          setBookings(cached);
          setIsOfflineMode(true);
        }
        setLoading(false);
      });
      return;
    }

    if (!user) {
      // Check if user has offline passes even without active session
      getOfflineBookings().then((cached) => {
        if (cached && cached.length > 0) {
          setBookings(cached);
          setIsOfflineMode(true);
        }
        setLoading(false);
      });
      return;
    }

    fetch("/api/bookings")
      .then((res) => {
        if (!res.ok) throw new Error("Failed to load your reservations");
        return res.json();
      })
      .then((data) => {
        const list = data.bookings || [];
        setBookings(list);
        cacheBookingsOffline(list);
      })
      .catch(async (err) => {
        // Fallback to locally cached passes on network error
        const cached = await getOfflineBookings();
        if (cached && cached.length > 0) {
          setBookings(cached);
          setIsOfflineMode(true);
        } else {
          setError(err.message);
        }
      })
      .finally(() => setLoading(false));
  }, [user]);

  if (authLoading || loading) {
    return (
      <div className="max-w-5xl mx-auto px-4 py-12 space-y-4">
        <Skeleton className="h-8 w-48" />
        <Skeleton className="h-32 w-full rounded-2xl" />
        <Skeleton className="h-32 w-full rounded-2xl" />
      </div>
    );
  }

  // If user is not logged in
  if (!user) {
    return (
      <div className="max-w-md mx-auto px-4 py-20 text-center space-y-4">
        <div className="w-14 h-14 bg-amber-100 dark:bg-amber-950/60 text-amber-600 rounded-2xl flex items-center justify-center mx-auto shadow-sm">
          <Ticket className="w-7 h-7" />
        </div>
        <h2 className="text-2xl font-serif font-bold text-stone-900 dark:text-stone-100">
          Sign In to Access Your Tickets
        </h2>
        <p className="text-xs text-stone-500 max-w-sm mx-auto leading-relaxed">
          Sign in to view your confirmed heritage admissions, scannable turnstile QR passes, and download printable passes.
        </p>
        <div className="pt-3 flex flex-col gap-2.5 max-w-xs mx-auto">
          {process.env.NODE_ENV !== "production" && (
            <Button
              variant="primary"
              onClick={handleQuickDemoLogin}
              disabled={demoLoginLoading}
              className="w-full justify-center shadow-md"
            >
              {demoLoginLoading ? "Signing in..." : "Continue as Demo Tourist (user@demo.com)"}
            </Button>
          )}
          <Link href="/login?redirect=/my-bookings">
            <Button
              variant={process.env.NODE_ENV !== "production" ? "outline" : "primary"}
              size={process.env.NODE_ENV !== "production" ? "sm" : "md"}
              className="w-full justify-center"
            >
              {process.env.NODE_ENV !== "production" ? "Sign In with Another Account" : "Sign In to View Bookings"}
            </Button>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-10 space-y-8">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 text-xs font-bold text-terracotta-600 uppercase tracking-wider mb-1">
            <Ticket className="w-4 h-4" /> E-Pass Dashboard
          </div>
          <h1 className="text-3xl font-serif font-bold text-stone-900 dark:text-stone-100">
            My Heritage Reservations
          </h1>
          <p className="text-xs text-stone-500 mt-1">
            Present your QR code passes at the automated turnstiles for instant entry.
          </p>
          {isOfflineMode && (
            <div className="inline-flex items-center gap-1.5 mt-2.5 px-3 py-1 rounded-full bg-amber-100 dark:bg-amber-950/80 text-amber-800 dark:text-amber-300 text-xs font-bold border border-amber-300 dark:border-amber-800">
              <WifiOff className="w-3.5 h-3.5 text-amber-600 shrink-0" />
              <span>Zero-Network Mode: Passes loaded from local device cache for turnstile presentation</span>
            </div>
          )}
        </div>

        <Link href="/sites">
          <Button variant="outline" size="sm">
            <Compass className="w-4 h-4 mr-1.5" /> Book Another Destination
          </Button>
        </Link>
      </div>

      {/* Bookings List */}
      {error ? (
        <div className="p-4 bg-rose-50 text-rose-700 rounded-xl text-sm border border-rose-200">
          {error}
        </div>
      ) : bookings.length === 0 ? (
        <div className="p-12 text-center bg-white dark:bg-stone-900 rounded-2xl border border-dashed border-sandstone-300 dark:border-stone-800 space-y-4">
          <Ticket className="w-12 h-12 text-stone-300 mx-auto" />
          <h3 className="text-lg font-serif font-bold text-stone-800 dark:text-stone-200">
            No Bookings Yet
          </h3>
          <p className="text-xs text-stone-500 max-w-sm mx-auto">
            You haven't reserved any heritage visits yet. Browse our iconic monuments and book guaranteed time slots.
          </p>
          <Link href="/sites">
            <Button variant="primary" size="sm">
              Explore Destinations
            </Button>
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {bookings.map((booking) => (
            <div
              key={booking.id}
              className="bg-white dark:bg-stone-900 rounded-2xl border border-sandstone-200 dark:border-stone-800 p-5 shadow-sm hover:border-sandstone-300 transition flex flex-col md:flex-row items-start md:items-center justify-between gap-5"
            >
              <div className="flex items-center gap-4">
                {(() => {
                  const photo = getDestinationPhoto(booking.site);
                  return (
                    <img
                      src={booking.site?.imageUrl || photo.imagePath}
                      alt={photo.alt || booking.site?.name || "Monument"}
                      className="w-20 h-20 rounded-xl object-cover shrink-0 shadow-xs"
                      onError={(e) => {
                        e.currentTarget.src = DEFAULT_FALLBACK_IMAGE;
                      }}
                    />
                  );
                })()}
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span
                      className={`text-[11px] font-bold px-2 py-0.5 rounded-full ${
                        booking.status === "CONFIRMED"
                          ? "bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300"
                          : booking.status === "USED"
                          ? "bg-blue-100 text-blue-800 dark:bg-blue-950/60 dark:text-blue-300"
                          : "bg-rose-100 text-rose-800 dark:bg-rose-950/60 dark:text-rose-300"
                      }`}
                    >
                      {booking.status === "USED" ? "CHECKED IN" : booking.status}
                    </span>
                    <span className="text-xs font-mono font-bold text-stone-600 dark:text-stone-400">
                      #{booking.bookingCode}
                    </span>
                    {booking.checkedInAt && (
                      <span className="text-[10px] text-stone-400">
                        (Scanned {new Date(booking.checkedInAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })})
                      </span>
                    )}
                  </div>

                  <h3 className="text-base font-serif font-bold text-stone-900 dark:text-stone-100">
                    {booking.site?.name || "Heritage Monument"}
                  </h3>

                  <div className="flex flex-wrap items-center gap-3 text-xs text-stone-500">
                    <span className="flex items-center gap-1">
                      <Calendar className="w-3.5 h-3.5 text-terracotta-600" />
                      {booking.slot?.date}
                    </span>
                    <span className="flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5 text-terracotta-600" />
                      {booking.slot?.startTime} – {booking.slot?.endTime}
                    </span>
                  </div>

                  {/* Items breakdown */}
                  <div className="text-[11px] text-stone-400">
                    {booking.items?.map((it) => (
                      <span key={it.id} className="mr-2">
                        {it.quantity}x {it.ticketType?.name || "Entry"}
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              {/* QR and Action Buttons */}
              <div className="flex flex-wrap items-center gap-2 w-full md:w-auto justify-between md:justify-end pt-3 md:pt-0 border-t md:border-t-0 border-sandstone-100 dark:border-stone-800">
                <div className="text-right mr-2">
                  <span className="text-[11px] text-stone-400 block uppercase">
                    Paid
                  </span>
                  <span className="text-base font-extrabold font-serif text-terracotta-700 dark:text-terracotta-400">
                    ₹{booking.totalAmount.toLocaleString()}
                  </span>
                </div>

                {booking.status === "CONFIRMED" && (
                  <button
                    type="button"
                    disabled={cancellingId === booking.id}
                    onClick={() => setConfirmCancelBooking(booking)}
                    className="text-xs px-2.5 py-1.5 rounded-lg border border-rose-300 dark:border-rose-800 text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 transition disabled:opacity-50"
                  >
                    Cancel
                  </button>
                )}

                <Button
                  variant={booking.status === "CANCELLED" ? "secondary" : "outline"}
                  size="sm"
                  onClick={() => setActiveQrModal(booking)}
                  className="gap-1.5"
                >
                  <QrCode className="w-4 h-4 text-terracotta-600" /> Show E-Pass
                </Button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* QR Modal Popup */}
      {activeQrModal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white dark:bg-stone-900 max-w-sm w-full rounded-3xl p-6 shadow-2xl border border-sandstone-200 dark:border-stone-800 text-center space-y-4 printable-pass">
            <div className="flex justify-between items-center pb-2 border-b border-sandstone-100 dark:border-stone-800 no-print">
              <span className="text-xs font-bold uppercase text-terracotta-600">
                Digital Turnstile Pass
              </span>
              <button
                type="button"
                onClick={() => setActiveQrModal(null)}
                className="text-stone-400 hover:text-stone-600 dark:hover:text-stone-200 text-sm font-bold"
              >
                ✕
              </button>
            </div>

            <div className="flex justify-center p-4 bg-white rounded-2xl shadow-inner border border-stone-200 inline-block mx-auto">
              <QRCodeSVG
                value={activeQrModal.qrToken || activeQrModal.bookingCode}
                size={190}
                level="H"
                includeMargin={true}
              />
            </div>

            <div className="flex items-center justify-center gap-1.5 text-[11px] font-semibold text-emerald-700 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/60 py-1 px-2.5 rounded-full border border-emerald-200 dark:border-emerald-800">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
              <span>Signed JWT Admission Pass</span>
            </div>

            <div>
              <p className="text-xs text-stone-400 uppercase font-mono">
                Booking Reference
              </p>
              <p className="text-lg font-bold font-mono text-stone-900 dark:text-stone-100">
                {activeQrModal.bookingCode}
              </p>
              <span
                className={`inline-block mt-1 text-[11px] font-bold px-2 py-0.5 rounded-full ${
                  activeQrModal.status === "CONFIRMED"
                    ? "bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300"
                    : activeQrModal.status === "USED"
                    ? "bg-blue-100 text-blue-800 dark:bg-blue-950 dark:text-blue-300"
                    : "bg-rose-100 text-rose-800 dark:bg-rose-950 dark:text-rose-300"
                }`}
              >
                Status: {activeQrModal.status === "USED" ? "CHECKED IN" : activeQrModal.status}
              </span>
            </div>

            <div className="text-left text-xs bg-sandstone-50 dark:bg-stone-800/60 p-3 rounded-xl space-y-1 text-stone-600 dark:text-stone-300">
              <p>
                <strong>Site:</strong> {activeQrModal.site?.name || "Monument"}
              </p>
              <p>
                <strong>Date & Slot:</strong> {activeQrModal.slot?.date} (
                {activeQrModal.slot?.startTime} – {activeQrModal.slot?.endTime})
              </p>
              <p>
                <strong>Total Amount:</strong> ₹
                {activeQrModal.totalAmount?.toLocaleString() || 0}
              </p>
            </div>

            <div className="pt-2 flex gap-2 no-print">
              <Button
                variant="outline"
                size="sm"
                className="flex-1"
                onClick={() => window.print()}
              >
                <Download className="w-3.5 h-3.5 mr-1" /> Print Pass
              </Button>
              <Button
                variant="primary"
                size="sm"
                className="flex-1"
                onClick={() => setActiveQrModal(null)}
              >
                Done
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Cancel Reservation Confirmation Modal Popup */}
      {confirmCancelBooking && (
        <div
          className="fixed inset-0 z-50 bg-black/65 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in"
          onClick={() => setConfirmCancelBooking(null)}
        >
          <div
            className="bg-white dark:bg-stone-900 max-w-md w-full rounded-3xl p-6 shadow-2xl border border-rose-200 dark:border-rose-900/50 space-y-4 animate-in zoom-in-95"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-rose-100 dark:bg-rose-950/80 text-rose-600 flex items-center justify-center shrink-0">
                <AlertCircle className="w-6 h-6" />
              </div>
              <div>
                <span className="text-[11px] font-bold uppercase tracking-wider text-rose-600">
                  Confirm Cancellation
                </span>
                <h3 className="font-serif font-bold text-lg text-stone-900 dark:text-stone-100">
                  Cancel Reservation?
                </h3>
              </div>
            </div>

            <p className="text-xs text-stone-600 dark:text-stone-300 leading-relaxed">
              Are you sure you want to cancel your reservation for{" "}
              <strong>{confirmCancelBooking.site?.name}</strong> (Ref:{" "}
              <span className="font-mono">{confirmCancelBooking.bookingCode}</span>)?
              Your reserved seats will be atomically released back to the slot, and your QR admission pass will be deactivated.
            </p>

            <div className="p-3 bg-sandstone-50 dark:bg-stone-800/60 rounded-xl text-xs text-stone-500 space-y-1">
              <div>
                <strong>Date & Window:</strong> {confirmCancelBooking.slot?.date} ·{" "}
                {confirmCancelBooking.slot?.startTime} – {confirmCancelBooking.slot?.endTime}
              </div>
              <div>
                <strong>Amount:</strong> ₹{confirmCancelBooking.totalAmount}
              </div>
            </div>

            <div className="flex items-center justify-end gap-2.5 pt-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setConfirmCancelBooking(null)}
                className="text-xs font-bold"
              >
                Keep Reservation
              </Button>

              <button
                type="button"
                disabled={cancellingId === confirmCancelBooking.id}
                onClick={async () => {
                  await handleCancelBooking(confirmCancelBooking.id);
                  setConfirmCancelBooking(null);
                }}
                className="px-4 py-2 bg-rose-600 hover:bg-rose-700 text-white font-bold text-xs rounded-xl shadow-xs transition disabled:opacity-50"
              >
                {cancellingId === confirmCancelBooking.id
                  ? "Cancelling..."
                  : "Yes, Cancel Booking"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
