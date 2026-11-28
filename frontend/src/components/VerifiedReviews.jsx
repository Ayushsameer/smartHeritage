// components/VerifiedReviews.jsx
// Displays post-visit category ratings & permits reviews exclusively from verified visitors
// Demonstrates authentic feedback integrity (requires Booking.status === "USED") with interactive popup modal

"use client";

import React, { useState, useEffect } from "react";
import {
  Star,
  ShieldCheck,
  Sparkles,
  AlertCircle,
  CheckCircle2,
  MessageSquare,
  X,
  Lock,
} from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { Button } from "./ui/Button";
import { Skeleton } from "./ui/Skeleton";

export function VerifiedReviews({ siteId }) {
  const { user } = useAuth();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showReviewModal, setShowReviewModal] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState(null);
  const [successMsg, setSuccessMsg] = useState(null);

  // Form State
  const [cleanliness, setCleanliness] = useState(5);
  const [crowdManagement, setCrowdManagement] = useState(5);
  const [facilities, setFacilities] = useState(5);
  const [overall, setOverall] = useState(5);
  const [comment, setComment] = useState("");

  const fetchReviews = () => {
    if (!siteId) return;
    fetch(`/api/reviews?siteId=${siteId}`)
      .then((res) => res.json())
      .then((json) => setData(json))
      .catch((e) => console.error("Reviews load error:", e))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchReviews();
  }, [siteId]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!user) {
      setErrorMsg("Please sign in with a verified visitor account to submit feedback.");
      return;
    }

    setSubmitting(true);
    setErrorMsg(null);
    setSuccessMsg(null);

    try {
      const res = await fetch("/api/reviews", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          siteId,
          cleanliness,
          crowdManagement,
          facilities,
          overall,
          comment,
        }),
      });

      const outcome = await res.json();
      if (!res.ok) throw new Error(outcome.error || "Failed to submit review.");

      setSuccessMsg("Thank you! Your verified visitor feedback has been published.");
      setComment("");
      setShowReviewModal(false);
      fetchReviews();
    } catch (err) {
      setErrorMsg(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return <Skeleton className="h-48 w-full rounded-2xl" />;
  }

  const reviews = data?.reviews || [];
  const summary = data?.summary || {
    total: 0,
    avgOverall: "0.0",
    avgCleanliness: "0.0",
    avgCrowdManagement: "0.0",
    avgFacilities: "0.0",
  };

  return (
    <div className="space-y-6">
      {/* Success Notification */}
      {successMsg && (
        <div className="p-4 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-800 dark:text-emerald-300 rounded-2xl text-xs border border-emerald-200 dark:border-emerald-800 flex items-center justify-between shadow-xs">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>{successMsg}</span>
          </div>
          <button
            type="button"
            onClick={() => setSuccessMsg(null)}
            className="text-stone-400 hover:text-stone-600"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Ratings Breakdown Card */}
      <div className="bg-sandstone-50/60 dark:bg-stone-900/60 p-6 rounded-2xl border border-sandstone-200 dark:border-stone-800 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div className="flex items-center gap-4">
          <div className="text-center p-4 bg-white dark:bg-stone-850 rounded-2xl shadow-xs border border-sandstone-300 dark:border-stone-700 min-w-[90px]">
            <span className="text-3xl font-extrabold font-serif text-stone-900 dark:text-stone-100 block">
              {summary.avgOverall}
            </span>
            <div className="flex text-amber-500 justify-center my-1">
              {[1, 2, 3, 4, 5].map((i) => (
                <Star
                  key={i}
                  className={`w-3.5 h-3.5 ${
                    i <= Math.round(Number(summary.avgOverall))
                      ? "fill-amber-400 text-amber-500"
                      : "text-stone-300"
                  }`}
                />
              ))}
            </div>
            <span className="text-[10px] text-stone-600 dark:text-stone-400 block uppercase tracking-wider font-semibold">
              {summary.total} Verified
            </span>
          </div>

          <div className="space-y-1">
            <h3 className="font-serif font-bold text-base text-stone-900 dark:text-stone-100">
              Verified Visitor Feedback
            </h3>
            <p className="text-xs text-stone-500 max-w-sm">
              Reviews are restricted exclusively to visitors whose QR pass was scanned at the turnstile gate.
            </p>
          </div>
        </div>

        {/* Write Review Button Trigger */}
        <Button
          variant="primary"
          size="md"
          onClick={() => {
            setErrorMsg(null);
            setShowReviewModal(true);
          }}
          className="text-xs font-bold shrink-0 bg-terracotta-600 hover:bg-terracotta-500 shadow-xs"
        >
          <MessageSquare className="w-4 h-4 mr-1.5" /> Write Verified Review
        </Button>
      </div>

      {/* Category Progress Bars */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
        <div className="p-3 bg-white dark:bg-stone-900 rounded-xl border border-sandstone-200 dark:border-stone-800 space-y-1.5">
          <div className="flex justify-between font-semibold">
            <span>Cleanliness & Hygiene</span>
            <span className="text-emerald-700 dark:text-emerald-400 font-bold">
              {summary.avgCleanliness} / 5
            </span>
          </div>
          <div className="h-1.5 w-full bg-sandstone-200 dark:bg-stone-800 rounded-full overflow-hidden">
            <div
              className="h-full bg-emerald-500 rounded-full transition-all duration-500"
              style={{ width: `${(Number(summary.avgCleanliness) / 5) * 100}%` }}
            />
          </div>
        </div>

        <div className="p-3 bg-white dark:bg-stone-900 rounded-xl border border-sandstone-200 dark:border-stone-800 space-y-1.5">
          <div className="flex justify-between font-semibold">
            <span>Crowd Management</span>
            <span className="text-indigo-700 dark:text-indigo-400 font-bold">
              {summary.avgCrowdManagement} / 5
            </span>
          </div>
          <div className="h-1.5 w-full bg-sandstone-200 dark:bg-stone-800 rounded-full overflow-hidden">
            <div
              className="h-full bg-indigo-500 rounded-full transition-all duration-500"
              style={{ width: `${(Number(summary.avgCrowdManagement) / 5) * 100}%` }}
            />
          </div>
        </div>

        <div className="p-3 bg-white dark:bg-stone-900 rounded-xl border border-sandstone-200 dark:border-stone-800 space-y-1.5">
          <div className="flex justify-between font-semibold">
            <span>Amenities & Facilities</span>
            <span className="text-terracotta-700 dark:text-terracotta-400 font-bold">
              {summary.avgFacilities} / 5
            </span>
          </div>
          <div className="h-1.5 w-full bg-sandstone-200 dark:bg-stone-800 rounded-full overflow-hidden">
            <div
              className="h-full bg-amber-500 rounded-full transition-all duration-500"
              style={{ width: `${(Number(summary.avgFacilities) / 5) * 100}%` }}
            />
          </div>
        </div>
      </div>

      {/* Reviews List */}
      <div className="space-y-3 pt-2">
        {reviews.length === 0 ? (
          <div className="p-8 text-center bg-sandstone-50/50 dark:bg-stone-900/50 rounded-2xl border border-dashed border-sandstone-300 dark:border-stone-800 text-xs text-stone-500 space-y-2">
            <MessageSquare className="w-8 h-8 text-stone-400 mx-auto" />
            <p className="font-medium">No reviews published yet.</p>
            <p className="text-[11px] text-stone-400 max-w-xs mx-auto">
              Visited this monument? Click "Write Verified Review" above to share your feedback.
            </p>
          </div>
        ) : (
          reviews.map((rev) => (
            <div
              key={rev.id}
              className="p-4 rounded-xl border border-sandstone-200 dark:border-stone-800 bg-white dark:bg-stone-900 space-y-2 text-xs shadow-2xs"
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="font-bold text-stone-800 dark:text-stone-200">
                    {rev.user.name}
                  </span>
                  <span className="inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-100 dark:bg-emerald-950/80 text-emerald-800 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800">
                    <ShieldCheck className="w-3 h-3 text-emerald-600" /> Verified Turnstile Admission
                  </span>
                </div>
                <div className="flex text-amber-500">
                  {[1, 2, 3, 4, 5].map((i) => (
                    <Star
                      key={i}
                      className={`w-3 h-3 ${
                        i <= rev.overall ? "fill-amber-400 text-amber-500" : "text-stone-300"
                      }`}
                    />
                  ))}
                </div>
              </div>
              <p className="text-stone-700 dark:text-stone-300 leading-relaxed">
                {rev.comment}
              </p>
            </div>
          ))
        )}
      </div>

      {/* Review Submission Popup Modal */}
      {showReviewModal && (
        <div
          className="fixed inset-0 z-50 bg-black/70 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in duration-200"
          onClick={() => setShowReviewModal(false)}
        >
          <div
            className="bg-white dark:bg-stone-900 rounded-3xl max-w-lg w-full overflow-hidden shadow-2xl border border-sandstone-200 dark:border-stone-800 animate-in zoom-in-95 duration-200"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div className="p-5 bg-sandstone-50 dark:bg-stone-800/80 border-b border-sandstone-200 dark:border-stone-800 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="p-2 bg-terracotta-100 dark:bg-terracotta-950 text-terracotta-600 rounded-xl">
                  <MessageSquare className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="font-serif font-bold text-base text-stone-900 dark:text-stone-100">
                    Write Verified Review
                  </h3>
                  <span className="text-[11px] text-stone-500">
                    Requires a scanned gate admission on file
                  </span>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setShowReviewModal(false)}
                className="text-stone-400 hover:text-stone-600 p-1"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Body */}
            <form onSubmit={handleSubmit} className="p-6 space-y-4 text-xs">
              {errorMsg && (
                <div className="p-3 bg-rose-50 text-rose-800 rounded-xl text-xs border border-rose-200 flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
                  <span>{errorMsg}</span>
                </div>
              )}

              {/* 4 Ratings Selectors */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-stone-700 dark:text-stone-300 block mb-1">
                    Overall Experience
                  </label>
                  <select
                    value={overall}
                    onChange={(e) => setOverall(Number(e.target.value))}
                    className="w-full p-2.5 bg-sandstone-50 dark:bg-stone-800 border border-sandstone-300 dark:border-stone-700 rounded-xl text-stone-900 dark:text-stone-100 font-medium"
                  >
                    {[5, 4, 3, 2, 1].map((n) => (
                      <option key={n} value={n}>
                        ⭐ {n} Star{n > 1 ? "s" : ""}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="font-bold text-stone-700 dark:text-stone-300 block mb-1">
                    Cleanliness & Hygiene
                  </label>
                  <select
                    value={cleanliness}
                    onChange={(e) => setCleanliness(Number(e.target.value))}
                    className="w-full p-2.5 bg-sandstone-50 dark:bg-stone-800 border border-sandstone-300 dark:border-stone-700 rounded-xl text-stone-900 dark:text-stone-100 font-medium"
                  >
                    {[5, 4, 3, 2, 1].map((n) => (
                      <option key={n} value={n}>
                        {n} / 5 Rating
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="font-bold text-stone-700 dark:text-stone-300 block mb-1">
                    Crowd Control
                  </label>
                  <select
                    value={crowdManagement}
                    onChange={(e) => setCrowdManagement(Number(e.target.value))}
                    className="w-full p-2.5 bg-sandstone-50 dark:bg-stone-800 border border-sandstone-300 dark:border-stone-700 rounded-xl text-stone-900 dark:text-stone-100 font-medium"
                  >
                    {[5, 4, 3, 2, 1].map((n) => (
                      <option key={n} value={n}>
                        {n} / 5 Rating
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="font-bold text-stone-700 dark:text-stone-300 block mb-1">
                    Amenities & Restrooms
                  </label>
                  <select
                    value={facilities}
                    onChange={(e) => setFacilities(Number(e.target.value))}
                    className="w-full p-2.5 bg-sandstone-50 dark:bg-stone-800 border border-sandstone-300 dark:border-stone-700 rounded-xl text-stone-900 dark:text-stone-100 font-medium"
                  >
                    {[5, 4, 3, 2, 1].map((n) => (
                      <option key={n} value={n}>
                        {n} / 5 Rating
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Comment text area */}
              <div>
                <label className="font-bold text-stone-700 dark:text-stone-300 block mb-1">
                  Your Cultural Review
                </label>
                <textarea
                  required
                  rows={4}
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  placeholder="Describe your turnstile entry, crowd density, photography, and overall experience..."
                  className="w-full p-3 bg-sandstone-50 dark:bg-stone-800 border border-sandstone-300 dark:border-stone-700 rounded-xl text-stone-900 dark:text-stone-100 focus:ring-2 focus:ring-terracotta-500"
                />
              </div>

              <div className="p-3 bg-sandstone-50 dark:bg-stone-800/50 rounded-xl text-[11px] text-stone-500 flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>
                  Anti-Fraud System: Verified against physical volunteer gate scans (`USED` status).
                </span>
              </div>

              {/* Modal Actions */}
              <div className="pt-2 flex items-center justify-end gap-2.5 border-t border-sandstone-100 dark:border-stone-800">
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() => setShowReviewModal(false)}
                  className="text-xs"
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  variant="primary"
                  size="sm"
                  isLoading={submitting}
                  className="text-xs font-bold bg-terracotta-600 hover:bg-terracotta-500"
                >
                  Submit Verified Feedback
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
