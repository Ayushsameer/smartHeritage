// app/booking/[siteId]/page.js
// 3-Step Guided Ticket Reservation Wizard
// Step 1: Date & Time Slot Selection
// Step 2: Ticket Types & Quantities (enforces max 10 tickets)
// Step 3: Atomic Confirmation & Instant QR Digital Pass Generation

"use client";

import React, { useState, useEffect, Suspense } from "react";
import Link from "next/link";
import { useParams, useSearchParams, useRouter } from "next/navigation";
import { QRCodeSVG } from "qrcode.react";
import {
  Calendar,
  Clock,
  Ticket,
  CheckCircle2,
  AlertCircle,
  ArrowRight,
  ArrowLeft,
  QrCode,
  Download,
  ShieldCheck,
  UserCheck,
  LogIn,
} from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { Button } from "@/components/ui/Button";
import { SlotPicker } from "@/components/SlotPicker";
import { TicketSelector } from "@/components/TicketSelector";
import { Skeleton } from "@/components/ui/Skeleton";
import { getDestinationPhoto, DEFAULT_FALLBACK_IMAGE } from "@/lib/destinationPhotos";

function BookingWizardContent() {
  const params = useParams();
  const searchParams = useSearchParams();
  const router = useRouter();
  const { user } = useAuth();

  const siteId = params.siteId;
  const initialSlotId = searchParams.get("slotId");
  const initialDate =
    searchParams.get("date") || new Date().toISOString().split("T")[0];

  const [currentStep, setCurrentStep] = useState(1);
  const [site, setSite] = useState(null);
  const [loadingSite, setLoadingSite] = useState(true);

  // Form State
  const [selectedDate, setSelectedDate] = useState(initialDate);
  const [selectedSlot, setSelectedSlot] = useState(null);
  const [ticketQuantities, setTicketQuantities] = useState({});

  // Submission State
  const [submitting, setSubmitting] = useState(false);
  const [bookingError, setBookingError] = useState(null);
  const [confirmedBooking, setConfirmedBooking] = useState(null);

  // Fetch site information and ticket types
  useEffect(() => {
    if (!siteId) return;

    fetch(`/api/sites`)
      .then((res) => res.json())
      .then((data) => {
        const found = (data.sites || []).find((s) => s.id === parseInt(siteId, 10));
        setSite(found || null);

        // Preselect initial default ticket quantity (1 Indian Adult)
        if (found && found.ticketTypes && found.ticketTypes.length > 0) {
          setTicketQuantities({ [found.ticketTypes[0].id]: 1 });
        }
      })
      .catch((err) => console.error("Failed to load site for booking:", err))
      .finally(() => setLoadingSite(false));
  }, [siteId]);

  // Total tickets count
  const totalTickets = Object.values(ticketQuantities).reduce(
    (sum, q) => sum + (Number(q) || 0),
    0
  );

  // Total price
  const totalPrice = (site?.ticketTypes || []).reduce((sum, tier) => {
    const qty = ticketQuantities[tier.id] || 0;
    return sum + tier.price * qty;
  }, 0);

  // Handler: Submit Booking
  const handleConfirmReservation = async () => {
    if (!user) {
      setBookingError("Please sign in or register before confirming your reservation.");
      return;
    }

    if (!selectedSlot) {
      setBookingError("Please choose an entry time slot.");
      return;
    }

    if (totalTickets <= 0) {
      setBookingError("Please select at least 1 ticket.");
      return;
    }

    setSubmitting(true);
    setBookingError(null);

    try {
      const itemsPayload = Object.entries(ticketQuantities)
        .filter(([_, qty]) => Number(qty) > 0)
        .map(([ticketTypeId, qty]) => ({
          ticketTypeId: parseInt(ticketTypeId, 10),
          quantity: Number(qty),
        }));

      const res = await fetch("/api/bookings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          siteId: parseInt(siteId, 10),
          slotId: selectedSlot.id,
          items: itemsPayload,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Reservation failed.");
      }

      setConfirmedBooking(data.booking);
      setCurrentStep(3);
    } catch (err) {
      setBookingError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  if (loadingSite) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-12 space-y-4">
        <Skeleton className="h-10 w-1/2" />
        <Skeleton className="h-24 w-full" />
        <Skeleton className="h-64 w-full" />
      </div>
    );
  }

  if (!site) {
    return (
      <div className="max-w-xl mx-auto px-4 py-16 text-center space-y-4">
        <AlertCircle className="w-12 h-12 text-rose-500 mx-auto" />
        <h2 className="text-xl font-bold font-serif">Destination Not Found</h2>
        <Link href="/sites">
          <Button variant="primary">Return to Destinations</Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-10 space-y-8">
      {/* Step Header & Destination Banner */}
      <div className="bg-[#1A1412] dark:bg-[#1A1412] p-6 rounded-2xl border border-[#382C25] dark:border-[#382C25] shadow-sm flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <img
            src={getDestinationPhoto(site).imagePath}
            alt={getDestinationPhoto(site).alt}
            className="w-16 h-16 rounded-xl object-cover shrink-0"
            onError={(e) => {
              e.currentTarget.src = DEFAULT_FALLBACK_IMAGE;
            }}
          />
          <div>
            <span className="text-[11px] font-bold uppercase tracking-wider text-[#E85A16]">
              Reserved Admission
            </span>
            <h1 className="text-xl font-serif font-bold text-white dark:text-[#F4E8CE]">
              {site.name}
            </h1>
            <p className="text-xs text-[#C5B7A1]">
              {site.city}, {site.state}
            </p>
          </div>
        </div>

        <Link
          href={`/sites/${site.slug}`}
          className="text-xs font-semibold text-[#C5B7A1] hover:text-white dark:hover:text-[#F4E8CE]"
        >
          ← Back to Details
        </Link>
      </div>

      {/* Progress Bar (3 Steps) */}
      <div className="relative">
        <div className="flex items-center justify-between">
          {[
            { num: 1, title: "Date & Slot" },
            { num: 2, title: "Select Tickets" },
            { num: 3, title: "Confirmation & QR" },
          ].map((st) => {
            const isCompleted = currentStep > st.num || (st.num === 3 && confirmedBooking);
            const isCurrent = currentStep === st.num;

            return (
              <div key={st.num} className="flex flex-col items-center flex-1">
                <div
                  className={`w-9 h-9 rounded-full flex items-center justify-center text-xs font-bold transition-colors ${
                    isCompleted
                      ? "bg-emerald-600 text-white"
                      : isCurrent
                      ? "bg-[#E85A16] text-white shadow-md ring-4 ring-[#E85A16]/20"
                      : "bg-[#211A16] text-[#8C7E72] border border-[#382C25]"
                  }`}
                >
                  {isCompleted ? <CheckCircle2 className="w-4 h-4" /> : st.num}
                </div>
                <span
                  className={`mt-2 text-xs font-medium text-center ${
                    isCurrent
                      ? "text-[#F2B632] font-bold"
                      : "text-[#8C7E72]"
                  }`}
                >
                  {st.title}
                </span>
              </div>
            );
          })}
        </div>
        {/* Connecting Progress Line */}
        <div className="absolute top-4 left-1/6 right-1/6 h-0.5 bg-[#382C25] -z-10" />
      </div>

      {/* ================= STEP 1: Date and Slot ================= */}
      {currentStep === 1 && (
        <div className="bg-[#1A1412] dark:bg-[#1A1412] p-6 rounded-2xl border border-[#382C25] dark:border-[#382C25] shadow-sm space-y-6">
          <SlotPicker
            siteId={site.id}
            siteSlug={site?.slug}
            site={site}
            selectedSlot={selectedSlot}
            onSelectSlot={setSelectedSlot}
            selectedDate={selectedDate}
            onSelectDate={setSelectedDate}
          />

          <div className="pt-4 border-t border-[#382C25] flex items-center justify-between">
            <span className="text-xs text-[#C5B7A1]">
              {selectedSlot ? (
                <span className="text-emerald-400 font-bold flex items-center gap-1">
                  <CheckCircle2 className="w-3.5 h-3.5" /> Selected:{" "}
                  {selectedSlot.startTime} – {selectedSlot.endTime}
                </span>
              ) : (
                "Please pick a time slot above to continue"
              )}
            </span>

            <Button
              variant="primary"
              disabled={!selectedSlot}
              onClick={() => setCurrentStep(2)}
            >
              Next: Select Tickets <ArrowRight className="w-4 h-4 ml-1" />
            </Button>
          </div>
        </div>
      )}

      {/* ================= STEP 2: Tickets Selection & Summary ================= */}
      {currentStep === 2 && (
        <div className="bg-[#1A1412] dark:bg-[#1A1412] p-6 rounded-2xl border border-[#382C25] dark:border-[#382C25] shadow-sm space-y-6">
          {/* Reservation Summary Pill */}
          <div className="p-3 bg-[#211A16] dark:bg-[#211A16] border border-[#382C25] rounded-xl flex items-center justify-between text-xs text-[#F4E8CE]">
            <div className="flex items-center gap-2">
              <Calendar className="w-3.5 h-3.5 text-[#E85A16]" />
              <span>
                <strong>Date:</strong> {selectedDate}
              </span>
              <span>·</span>
              <Clock className="w-3.5 h-3.5 text-terracotta-600" />
              <span>
                <strong>Slot:</strong> {selectedSlot?.startTime} –{" "}
                {selectedSlot?.endTime}
              </span>
            </div>
            <button
              type="button"
              onClick={() => setCurrentStep(1)}
              className="text-terracotta-600 font-semibold underline text-xs"
            >
              Change
            </button>
          </div>

          {/* Ticket Quantities Selector */}
          <TicketSelector
            ticketTypes={site.ticketTypes}
            quantities={ticketQuantities}
            onQuantityChange={(typeId, newQty) =>
              setTicketQuantities((prev) => ({ ...prev, [typeId]: newQty }))
            }
            maxTotal={10}
          />

          {/* Auth Verification Banner if not logged in */}
          {!user && (
            <div className="p-4 bg-amber-50 dark:bg-amber-950/40 border border-amber-300 dark:border-amber-700 rounded-xl text-xs text-amber-800 dark:text-amber-200 space-y-2">
              <div className="flex items-center gap-2 font-bold text-amber-900 dark:text-amber-100">
                <LogIn className="w-4 h-4 text-amber-600" /> Sign In Required to
                Confirm
              </div>
              <p>
                You must be signed in so your digital QR admission pass can be
                saved to your account.
              </p>
              <div className="pt-1 flex gap-2">
                <Link
                  href={`/login?redirect=/booking/${site.id}?slotId=${selectedSlot?.id}`}
                >
                  <Button variant="secondary" size="sm" className="text-xs">
                    Sign In
                  </Button>
                </Link>
                <Link
                  href={`/register?redirect=/booking/${site.id}?slotId=${selectedSlot?.id}`}
                >
                  <Button variant="primary" size="sm" className="text-xs">
                    Quick Register
                  </Button>
                </Link>
              </div>
            </div>
          )}

          {bookingError && (
            <div className="p-3 bg-rose-50 dark:bg-rose-950/40 border border-rose-200 text-rose-700 rounded-xl text-xs">
              {bookingError}
            </div>
          )}

          {/* Step Actions */}
          <div className="pt-4 border-t border-sandstone-100 dark:border-stone-800 flex items-center justify-between">
            <Button
              variant="outline"
              size="md"
              onClick={() => setCurrentStep(1)}
            >
              <ArrowLeft className="w-4 h-4 mr-1" /> Back
            </Button>

            <Button
              variant="primary"
              size="md"
              disabled={totalTickets === 0 || submitting}
              isLoading={submitting}
              onClick={handleConfirmReservation}
            >
              Confirm Reservation (₹{totalPrice.toLocaleString()})
            </Button>
          </div>
        </div>
      )}

      {/* ================= STEP 3: Confirmation & QR Code Pass ================= */}
      {currentStep === 3 && confirmedBooking && (
        <div className="bg-white dark:bg-stone-900 p-8 rounded-2xl border border-sandstone-200 dark:border-stone-800 shadow-md text-center space-y-6">
          <div className="w-14 h-14 bg-emerald-100 dark:bg-emerald-950/60 text-emerald-600 rounded-full flex items-center justify-center mx-auto shadow-sm">
            <CheckCircle2 className="w-8 h-8" />
          </div>

          <div>
            <span className="text-xs font-bold uppercase tracking-widest text-emerald-600 dark:text-emerald-400">
              Reservation Confirmed
            </span>
            <h2 className="text-2xl sm:text-3xl font-serif font-bold text-stone-900 dark:text-stone-100 mt-1">
              Your Digital Admission Pass
            </h2>
            <p className="text-xs text-stone-500 mt-1">
              Present this QR code at the automated turnstile scanner or gate
              marshal.
            </p>
          </div>

          {/* QR Pass Card */}
          <div className="max-w-sm mx-auto bg-sandstone-50 dark:bg-stone-950 p-6 rounded-2xl border-2 border-dashed border-sandstone-300 dark:border-stone-800 shadow-xs space-y-4 printable-pass">
            <div className="flex justify-center p-3 bg-white rounded-xl shadow-xs inline-block">
              <QRCodeSVG
                value={confirmedBooking.qrToken || confirmedBooking.bookingCode}
                size={180}
                level="H"
                includeMargin={true}
              />
            </div>

            <div className="flex items-center justify-center gap-1.5 text-[11px] font-semibold text-emerald-700 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/60 py-1 px-2.5 rounded-full border border-emerald-200 dark:border-emerald-800">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
              <span>Cryptographically Signed QR Pass (JWT)</span>
            </div>

            <div>
              <span className="text-[11px] text-stone-400 uppercase font-mono tracking-widest block">
                Verification Booking Code
              </span>
              <span className="text-xl font-extrabold font-mono text-stone-900 dark:text-stone-100 tracking-wider">
                {confirmedBooking.bookingCode}
              </span>
            </div>

            <div className="text-left text-xs text-stone-600 dark:text-stone-300 pt-3 border-t border-sandstone-200 dark:border-stone-800 space-y-1">
              <div className="flex justify-between">
                <span className="text-stone-400">Destination:</span>
                <span className="font-semibold">{site.name}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-stone-400">Date & Slot:</span>
                <span className="font-semibold">
                  {confirmedBooking.slot?.date || selectedDate} (
                  {confirmedBooking.slot?.startTime} – {confirmedBooking.slot?.endTime})
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-stone-400">Total Paid:</span>
                <span className="font-bold text-emerald-600">
                  ₹{confirmedBooking.totalAmount.toLocaleString()}
                </span>
              </div>
            </div>
          </div>

          {/* Actions */}
          <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
            <Link href="/my-bookings">
              <Button variant="primary" size="md">
                <Ticket className="w-4 h-4 mr-1.5" /> View in My Bookings
              </Button>
            </Link>

            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center justify-center px-4 py-2 rounded-lg text-sm font-medium border border-sandstone-300 dark:border-stone-700 hover:bg-sandstone-50 dark:hover:bg-stone-800 transition"
            >
              <Download className="w-4 h-4 mr-1.5" /> Print / Save Pass
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export default function BookingWizardPage() {
  return (
    <Suspense
      fallback={
        <div className="max-w-3xl mx-auto px-4 py-16 text-center text-xs text-stone-400">
          Loading booking reservation wizard...
        </div>
      }
    >
      <BookingWizardContent />
    </Suspense>
  );
}
