// components/TicketSelector.jsx
// Interactive quantity selector for various ticket tiers (Adult, Foreign, Student, etc.)
// Enforces max 10 tickets per reservation rule and calculates live pricing
// "use client" is required for interactive counters

"use client";

import React from "react";
import { Plus, Minus, Tag, AlertTriangle } from "lucide-react";

export function TicketSelector({
  ticketTypes = [],
  quantities = {},
  onQuantityChange,
  maxTotal = 10,
  onConfirm = null,
  confirmLabel = "Continue to Booking Confirmation →",
}) {
  const currentTotalTickets = Object.values(quantities).reduce(
    (sum, q) => sum + (Number(q) || 0),
    0
  );

  const calculateTotalPrice = () => {
    return ticketTypes.reduce((total, type) => {
      const qty = quantities[type.id] || 0;
      return total + type.price * qty;
    }, 0);
  };

  const handleIncrement = (typeId) => {
    if (currentTotalTickets >= maxTotal) return;
    const current = quantities[typeId] || 0;
    onQuantityChange(typeId, current + 1);
  };

  const handleDecrement = (typeId) => {
    const current = quantities[typeId] || 0;
    if (current > 0) {
      onQuantityChange(typeId, current - 1);
    }
  };

  return (
    <div className="space-y-4">
      {/* Maximum tickets warning if limit approached */}
      {currentTotalTickets >= maxTotal && (
        <div className="flex items-center gap-2 p-3 bg-amber-50 dark:bg-amber-950/40 border border-amber-300 dark:border-amber-700 rounded-xl text-amber-800 dark:text-amber-300 text-xs">
          <AlertTriangle className="w-4 h-4 shrink-0 text-amber-600" />
          <span>
            Maximum reservation limit reached ({maxTotal} tickets per booking).
          </span>
        </div>
      )}

      {/* List of ticket tiers */}
      <div className="space-y-2.5">
        {ticketTypes.map((tier) => {
          const qty = quantities[tier.id] || 0;
          const subtotal = tier.price * qty;

          return (
            <div
              key={tier.id}
              className="flex items-center justify-between p-3.5 bg-white dark:bg-stone-900 border border-sandstone-200 dark:border-stone-800 rounded-xl hover:border-sandstone-300 transition"
            >
              <div>
                <div className="flex items-center gap-2">
                  <Tag className="w-3.5 h-3.5 text-terracotta-600" />
                  <span className="text-sm font-semibold text-stone-900 dark:text-stone-100">
                    {tier.name}
                  </span>
                </div>
                <div className="mt-0.5 text-xs text-stone-500">
                  {tier.price === 0 ? (
                    <span className="text-emerald-600 dark:text-emerald-400 font-bold">
                      Free Entry
                    </span>
                  ) : (
                    <span>₹{tier.price.toLocaleString()} per ticket</span>
                  )}
                </div>
                {tier.eligibility && (
                  <div className="mt-0.5 text-[11px] text-stone-400 dark:text-stone-500">
                    {tier.eligibility}
                  </div>
                )}
              </div>

              {/* Quantity Counter Buttons */}
              <div className="flex items-center gap-3">
                <div className="flex items-center border border-sandstone-300 dark:border-stone-700 rounded-lg overflow-hidden bg-sandstone-50 dark:bg-stone-800">
                  <button
                    type="button"
                    onClick={() => handleDecrement(tier.id)}
                    disabled={qty === 0}
                    className="p-1.5 hover:bg-sandstone-200 dark:hover:bg-stone-700 disabled:opacity-40 disabled:cursor-not-allowed transition text-stone-700 dark:text-stone-300"
                  >
                    <Minus className="w-3.5 h-3.5" />
                  </button>

                  <span className="w-9 text-center text-sm font-bold text-stone-900 dark:text-stone-100">
                    {qty}
                  </span>

                  <button
                    type="button"
                    onClick={() => handleIncrement(tier.id)}
                    disabled={currentTotalTickets >= maxTotal}
                    className="p-1.5 hover:bg-sandstone-200 dark:hover:bg-stone-700 disabled:opacity-40 disabled:cursor-not-allowed transition text-stone-700 dark:text-stone-300"
                  >
                    <Plus className="w-3.5 h-3.5" />
                  </button>
                </div>

                <div className="w-16 text-right">
                  <span className="text-xs font-semibold text-stone-900 dark:text-stone-100">
                    ₹{subtotal.toLocaleString()}
                  </span>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Live Total Bar */}
      <div className="p-4 bg-sandstone-100 dark:bg-stone-800/80 rounded-xl border border-sandstone-200 dark:border-stone-700 flex items-center justify-between">
        <div>
          <span className="text-xs text-stone-500 dark:text-stone-400 block">
            Selected Tickets
          </span>
          <span className="text-sm font-bold text-stone-900 dark:text-stone-100">
            {currentTotalTickets} of {maxTotal} tickets
          </span>
        </div>

        <div className="text-right">
          <span className="text-xs text-stone-500 dark:text-stone-400 block">
            Total Payable
          </span>
          <span className="text-xl font-extrabold text-terracotta-700 dark:text-terracotta-400 font-serif">
            ₹{calculateTotalPrice().toLocaleString()}
          </span>
        </div>
      </div>

      {/* Optional Confirm / Continue Action */}
      {onConfirm && (
        <button
          type="button"
          onClick={onConfirm}
          disabled={currentTotalTickets === 0}
          className="w-full py-3 px-4 rounded-xl bg-terracotta-600 hover:bg-terracotta-700 disabled:opacity-40 disabled:cursor-not-allowed text-white font-bold text-xs shadow-xs transition flex items-center justify-center gap-2"
        >
          {confirmLabel}
        </button>
      )}
    </div>
  );
}
