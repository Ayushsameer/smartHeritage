// components/ui/Card.jsx
// Modular card layout primitives aligned with official HeritageSmart brand design system.

import React from "react";

export function Card({ className = "", children, ...props }) {
  return (
    <div
      className={`bg-white dark:bg-[#211A16] border border-[#EADBBF] dark:border-[#382C25] rounded-2xl shadow-xs dark:shadow-none hover:border-[#D99016]/40 transition-all duration-300 ${className}`}
      {...props}
    >
      {children}
    </div>
  );
}

export function CardHeader({ className = "", children, ...props }) {
  return (
    <div
      className={`p-5 pb-3 border-b border-[#FAF3E6] dark:border-[#382C25]/80 ${className}`}
      {...props}
    >
      {children}
    </div>
  );
}

export function CardTitle({ className = "", children, ...props }) {
  return (
    <h3
      className={`text-lg font-bold text-[#211A16] dark:text-[#F4E8CE] font-serif ${className}`}
      {...props}
    >
      {children}
    </h3>
  );
}

export function CardDescription({ className = "", children, ...props }) {
  return (
    <p
      className={`text-sm text-[#806A53] dark:text-[#C5B7A1] mt-1 ${className}`}
      {...props}
    >
      {children}
    </p>
  );
}

export function CardContent({ className = "", children, ...props }) {
  return (
    <div className={`p-5 ${className}`} {...props}>
      {children}
    </div>
  );
}

export function CardFooter({ className = "", children, ...props }) {
  return (
    <div
      className={`p-5 pt-3 border-t border-[#FAF3E6] dark:border-[#382C25]/80 flex items-center justify-between ${className}`}
      {...props}
    >
      {children}
    </div>
  );
}
