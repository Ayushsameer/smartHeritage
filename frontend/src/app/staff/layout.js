// app/staff/layout.js
// Role-gated layout for Gate Staff / Volunteer Operations (/staff/*)

"use client";

import React from "react";
import Link from "next/link";
import { ShieldAlert } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { Button } from "@/components/ui/Button";

export default function StaffLayout({ children }) {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-12 text-center text-sm text-stone-500">
        Verifying gate staff authorization...
      </div>
    );
  }

  if (!user || (user.role !== "VOLUNTEER" && user.role !== "ADMIN")) {
    return (
      <div className="max-w-md mx-auto px-4 py-20 text-center space-y-4">
        <div className="w-12 h-12 bg-amber-100 dark:bg-amber-950/60 text-amber-600 rounded-full flex items-center justify-center mx-auto">
          <ShieldAlert className="w-6 h-6" />
        </div>
        <h2 className="text-xl font-serif font-bold text-stone-900 dark:text-stone-100">
          Gate Staff Access Required
        </h2>
        <p className="text-xs text-stone-500">
          You must be signed in with an authorized Gate Staff (VOLUNTEER) or Administrator (ADMIN) account to access turnstile operations.
        </p>
        <div className="pt-2">
          <Link href="/login?redirect=/staff/scan">
            <Button variant="primary" size="sm">
              Sign In as Gate Staff
            </Button>
          </Link>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}
