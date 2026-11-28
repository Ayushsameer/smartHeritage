// components/ui/Button.jsx
// Reusable button component supporting multiple aesthetic variants, sizes, and loading state
// Aligned with official HeritageSmart brand guidelines.

import React from "react";
import { Loader2 } from "lucide-react";

export function Button({
  children,
  variant = "primary",
  size = "md",
  isLoading = false,
  disabled = false,
  className = "",
  onClick,
  type = "button",
  ...props
}) {
  const baseStyles =
    "inline-flex items-center justify-center font-medium rounded-xl transition-all duration-200 focus:outline-hidden focus:ring-2 focus:ring-[#D99016]/40 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed select-none active:scale-[0.98]";

  const variants = {
    primary:
      "bg-gradient-to-r from-[#E85A16] to-[#D99016] hover:brightness-105 text-white font-bold shadow-md shadow-orange-950/20",
    gold:
      "bg-gradient-to-r from-[#D99016] to-[#F2B632] hover:brightness-105 text-[#17120F] font-bold shadow-md shadow-amber-950/20",
    secondary:
      "bg-[#FAF3E6] hover:bg-[#F4E8CE] text-[#211A16] dark:bg-[#2C231E] dark:hover:bg-[#382C25] dark:text-[#F4E8CE] border border-[#EADBBF] dark:border-[#382C25]",
    outline:
      "border border-[#806A53]/35 dark:border-[#382C25] hover:bg-[#FAF3E6] dark:hover:bg-[#211A16] text-[#211A16] dark:text-[#F4E8CE]",
    ghost:
      "hover:bg-[#FAF3E6] dark:hover:bg-[#211A16] text-[#211A16] dark:text-[#F4E8CE]",
    danger:
      "bg-rose-600 hover:bg-rose-700 text-white shadow-sm focus:ring-rose-500",
    success:
      "bg-emerald-600 hover:bg-emerald-700 text-white shadow-sm focus:ring-emerald-500",
  };

  const sizes = {
    sm: "text-xs px-3 py-1.5 gap-1.5",
    md: "text-sm px-4 py-2 gap-2",
    lg: "text-base px-6 py-2.5 gap-2.5",
  };

  return (
    <button
      type={type}
      disabled={disabled || isLoading}
      onClick={onClick}
      className={`${baseStyles} ${variants[variant] || variants.primary} ${
        sizes[size] || sizes.md
      } ${className}`}
      {...props}
    >
      {isLoading && <Loader2 className="w-4 h-4 animate-spin shrink-0" />}
      {children}
    </button>
  );
}
