// app/login/page.js
// Authentication Login Page with quick one-click demo credentials for evaluation

"use client";

import React, { useState, Suspense } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Landmark, Mail, ShieldCheck, User, QrCode } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { Button } from "@/components/ui/Button";
import { PasswordInput } from "@/components/ui/PasswordInput";
import { BrandLogo } from "@/components/BrandLogo";

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirect = searchParams.get("redirect") || "/";

  const { login } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [selectedDemo, setSelectedDemo] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const loggedUser = await login(email, password);
      // Smart Role-Based Redirect:
      // Respect explicit redirect ONLY if permitted for the authenticated role;
      // otherwise redirect ADMIN -> /admin, VOLUNTEER -> /staff/scan, USER -> /home
      const isAllowedRedirect =
        redirect &&
        redirect !== "/" &&
        redirect !== "/home" &&
        (!redirect.startsWith("/admin") || loggedUser?.role === "ADMIN") &&
        (!redirect.startsWith("/staff") || loggedUser?.role === "VOLUNTEER" || loggedUser?.role === "ADMIN");

      if (isAllowedRedirect) {
        router.push(redirect);
      } else if (loggedUser?.role === "ADMIN") {
        router.push("/admin");
      } else if (loggedUser?.role === "VOLUNTEER") {
        router.push("/staff/scan");
      } else {
        router.push("/home");
      }
    } catch (err) {
      setError(err.message || "Failed to sign in");
    } finally {
      setLoading(false);
    }
  };

  const fillDemoUser = () => {
    setEmail("user@demo.com");
    setPassword("user123");
    setSelectedDemo("tourist");
    setError(null);
  };

  const fillDemoAdmin = () => {
    setEmail("admin@demo.com");
    setPassword("admin123");
    setSelectedDemo("admin");
    setError(null);
  };

  const fillDemoStaff = () => {
    setEmail("volunteer.taj@demo.com");
    setPassword("volunteer123");
    setSelectedDemo("staff");
    setError(null);
  };

  const activeDemo =
    selectedDemo ||
    (email === "user@demo.com" && password === "user123"
      ? "tourist"
      : email === "admin@demo.com" && password === "admin123"
      ? "admin"
      : email === "volunteer.taj@demo.com" && password === "volunteer123"
      ? "staff"
      : null);

  return (
    <div className="bg-white dark:bg-stone-900 p-8 rounded-3xl border border-sandstone-200 dark:border-stone-800 shadow-md space-y-6">
      <div className="text-center space-y-3">
        <div className="flex justify-center pb-1">
          <BrandLogo variant="primary" size="md" alt="HeritageSmart National Tourism Portal" />
        </div>
        <h1 className="text-2xl font-serif font-bold text-stone-900 dark:text-stone-100">
          Welcome Back
        </h1>
        <p className="text-xs text-stone-500">
          Sign in to manage your tickets and monitor destination crowds.
        </p>
      </div>

      {process.env.NODE_ENV !== "production" && (
        <div className="p-3.5 bg-sandstone-100 dark:bg-stone-800/80 rounded-2xl border border-sandstone-200 dark:border-stone-700 text-xs space-y-2">
          <span className="font-bold text-stone-700 dark:text-stone-300 block text-[11px] uppercase tracking-wider">
            ⚡ Quick Demo Accounts (One-Click Fill - Dev Only):
          </span>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={fillDemoUser}
              className={`flex-1 py-1.5 px-2 rounded-lg font-medium text-[11px] flex items-center justify-center gap-1 transition-all duration-300 relative ${
                activeDemo === "tourist"
                  ? "bg-emerald-500/15 border-2 border-emerald-500 text-emerald-800 dark:text-emerald-300 font-bold shadow-[0_0_15px_rgba(16,185,129,0.45)] ring-2 ring-emerald-500/30 scale-[1.03]"
                  : "bg-white dark:bg-stone-900 border border-sandstone-300 dark:border-stone-700 text-stone-800 dark:text-stone-200 hover:border-emerald-500/50 hover:bg-emerald-50/50 dark:hover:bg-emerald-950/20"
              }`}
            >
              <User className={`w-3 h-3 ${activeDemo === "tourist" ? "text-emerald-500" : "text-emerald-600"}`} />
              <span>Tourist User</span>
              {activeDemo === "tourist" && (
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse ml-0.5" />
              )}
            </button>
            <button
              type="button"
              onClick={fillDemoAdmin}
              className={`flex-1 py-1.5 px-2 rounded-lg font-medium text-[11px] flex items-center justify-center gap-1 transition-all duration-300 relative ${
                activeDemo === "admin"
                  ? "bg-[#E85A16]/15 border-2 border-[#E85A16] text-[#E85A16] dark:text-[#F2B632] font-bold shadow-[0_0_15px_rgba(232,90,22,0.5)] ring-2 ring-[#E85A16]/30 scale-[1.03]"
                  : "bg-white dark:bg-stone-900 border border-sandstone-300 dark:border-stone-700 text-stone-800 dark:text-stone-200 hover:border-[#E85A16]/50 hover:bg-orange-50/50 dark:hover:bg-orange-950/20"
              }`}
            >
              <ShieldCheck className={`w-3 h-3 ${activeDemo === "admin" ? "text-[#E85A16] dark:text-[#F2B632]" : "text-terracotta-600"}`} />
              <span>Site Admin</span>
              {activeDemo === "admin" && (
                <span className="w-1.5 h-1.5 rounded-full bg-[#E85A16] dark:bg-[#F2B632] animate-pulse ml-0.5" />
              )}
            </button>
            <button
              type="button"
              onClick={fillDemoStaff}
              className={`flex-1 py-1.5 px-2 rounded-lg font-medium text-[11px] flex items-center justify-center gap-1 transition-all duration-300 relative ${
                activeDemo === "staff"
                  ? "bg-amber-500/15 border-2 border-amber-500 text-amber-800 dark:text-amber-300 font-bold shadow-[0_0_15px_rgba(245,158,11,0.5)] ring-2 ring-amber-500/30 scale-[1.03]"
                  : "bg-white dark:bg-stone-900 border border-sandstone-300 dark:border-stone-700 text-stone-800 dark:text-stone-200 hover:border-amber-500/50 hover:bg-amber-50/50 dark:hover:bg-amber-950/20"
              }`}
            >
              <QrCode className={`w-3 h-3 ${activeDemo === "staff" ? "text-amber-500" : "text-amber-600"}`} />
              <span>Gate Staff</span>
              {activeDemo === "staff" && (
                <span className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-pulse ml-0.5" />
              )}
            </button>
          </div>
        </div>
      )}

      {error && (
        <div className="p-3 bg-rose-50 dark:bg-rose-950/40 text-rose-700 dark:text-rose-300 rounded-xl text-xs border border-rose-200 dark:border-rose-800">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="text-xs font-semibold text-stone-700 dark:text-stone-300 block mb-1">
            Email Address
          </label>
          <div className="relative">
            <Mail className="w-4 h-4 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="email"
              required
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                if (selectedDemo) setSelectedDemo(null);
              }}
              placeholder="name@example.com"
              className="w-full pl-10 pr-3 py-2 text-sm bg-sandstone-50 dark:bg-stone-800 border border-sandstone-300 dark:border-stone-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-terracotta-500 text-stone-900 dark:text-stone-100"
            />
          </div>
        </div>

        <div>
          <label className="text-xs font-semibold text-stone-700 dark:text-stone-300 block mb-1">
            Password
          </label>
          <PasswordInput
            required
            value={password}
            onChange={(e) => {
              setPassword(e.target.value);
              if (selectedDemo) setSelectedDemo(null);
            }}
            placeholder="••••••••"
          />
        </div>

        <Button
          type="submit"
          variant="primary"
          size="md"
          className="w-full mt-2"
          isLoading={loading}
        >
          Sign In
        </Button>
      </form>

      <p className="text-center text-xs text-stone-500">
        Don't have an account?{" "}
        <Link
          href={`/register?redirect=${encodeURIComponent(redirect)}`}
          className="font-bold text-terracotta-600 hover:underline"
        >
          Register Here
        </Link>
      </p>
    </div>
  );
}

export default function LoginPage() {
  return (
    <div className="max-w-md mx-auto px-4 py-16">
      <Suspense fallback={<div className="text-center p-8 text-xs text-stone-400">Loading sign in...</div>}>
        <LoginForm />
      </Suspense>
    </div>
  );
}
