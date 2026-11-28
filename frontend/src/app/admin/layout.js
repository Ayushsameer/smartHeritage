// app/admin/layout.js
// Dedicated layout for Admin Console with sub-navigation tabs

"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  Landmark,
  CalendarDays,
  Activity,
  ShieldCheck,
  AlertTriangle,
} from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { Button } from "@/components/ui/Button";

export default function AdminLayout({ children }) {
  const pathname = usePathname();
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-12 text-center text-sm text-stone-500">
        Authenticating administrative session...
      </div>
    );
  }

  // Role Gate: Must be ADMIN
  if (!user || user.role !== "ADMIN") {
    return (
      <div className="max-w-md mx-auto px-4 py-20 text-center space-y-4">
        <div className="w-12 h-12 bg-rose-100 dark:bg-rose-950/60 text-rose-600 rounded-full flex items-center justify-center mx-auto">
          <AlertTriangle className="w-6 h-6" />
        </div>
        <h2 className="text-xl font-serif font-bold text-stone-900 dark:text-stone-100">
          Admin Access Required
        </h2>
        <p className="text-xs text-stone-500">
          You must be signed in with an administrative account (role: ADMIN) to view
          this control portal.
        </p>
        <div className="pt-2">
          <Link href="/login?redirect=/admin">
            <Button variant="primary" size="sm">
              Sign In as Admin (admin@demo.com)
            </Button>
          </Link>
        </div>
      </div>
    );
  }

  const adminTabs = [
    { label: "Dashboard", href: "/admin", icon: LayoutDashboard },
    { label: "Manage Sites", href: "/admin/sites", icon: Landmark },
    { label: "Manage Slots", href: "/admin/slots", icon: CalendarDays },
    { label: "Live Crowd Monitor", href: "/admin/live", icon: Activity },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      {/* Admin Top Navigation Strip */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-sandstone-200 dark:border-stone-800">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-terracotta-600 text-white flex items-center justify-center">
            <ShieldCheck className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-xl font-serif font-bold text-stone-900 dark:text-stone-100">
              HeritageSmart Admin Console
            </h1>
            <p className="text-xs text-stone-500">
              Logged in as {user.name} ({user.email})
            </p>
          </div>
        </div>

        {/* Tab Pills */}
        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar bg-sandstone-100 dark:bg-stone-900 p-1 rounded-xl border border-sandstone-200 dark:border-stone-800">
          {adminTabs.map((tab) => {
            const Icon = tab.icon;
            const isActive =
              tab.href === "/admin"
                ? pathname === "/admin"
                : pathname.startsWith(tab.href);

            return (
              <Link
                key={tab.href}
                href={tab.href}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors ${
                  isActive
                    ? "bg-white dark:bg-stone-800 text-terracotta-600 dark:text-terracotta-400 shadow-xs"
                    : "text-stone-600 dark:text-stone-400 hover:text-stone-900 hover:bg-white/40"
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                {tab.label}
              </Link>
            );
          })}
        </div>
      </div>

      {children}
    </div>
  );
}
