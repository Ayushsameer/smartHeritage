// app/register/page.js
// Registration Page for Tourists (Role: USER)

"use client";

import React, { useState, Suspense } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Landmark, Mail, User } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { Button } from "@/components/ui/Button";
import { PasswordInput } from "@/components/ui/PasswordInput";
import { BrandLogo } from "@/components/BrandLogo";

function RegisterForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirect = searchParams.get("redirect") || "/";

  const { register } = useAuth();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      await register(name, email, password);
      if (redirect && redirect !== "/" && redirect !== "/home") {
        router.push(redirect);
      } else {
        router.push("/home");
      }
    } catch (err) {
      setError(err.message || "Failed to register account");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-white dark:bg-stone-900 p-8 rounded-3xl border border-sandstone-200 dark:border-stone-800 shadow-md space-y-6">
      <div className="text-center space-y-3">
        <div className="flex justify-center pb-1">
          <BrandLogo variant="primary" size="md" alt="HeritageSmart National Tourism Portal" />
        </div>
        <h1 className="text-2xl font-serif font-bold text-stone-900 dark:text-stone-100">
          Create an Account
        </h1>
        <p className="text-xs text-stone-500">
          Join HeritageSmart to book slots, view crowd forecasts, and download QR passes.
        </p>
      </div>

      {error && (
        <div className="p-3 bg-rose-50 dark:bg-rose-950/40 text-rose-700 dark:text-rose-300 rounded-xl text-xs border border-rose-200 dark:border-rose-800">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="text-xs font-semibold text-stone-700 dark:text-stone-300 block mb-1">
            Full Name
          </label>
          <div className="relative">
            <User className="w-4 h-4 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Aarav Sharma"
              className="w-full pl-10 pr-3 py-2 text-sm bg-sandstone-50 dark:bg-stone-800 border border-sandstone-300 dark:border-stone-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-terracotta-500 text-stone-900 dark:text-stone-100"
            />
          </div>
        </div>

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
              onChange={(e) => setEmail(e.target.value)}
              placeholder="name@example.com"
              className="w-full pl-10 pr-3 py-2 text-sm bg-sandstone-50 dark:bg-stone-800 border border-sandstone-300 dark:border-stone-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-terracotta-500 text-stone-900 dark:text-stone-100"
            />
          </div>
        </div>

        <div>
          <label className="text-xs font-semibold text-stone-700 dark:text-stone-300 block mb-1">
            Password (min. 6 characters)
          </label>
          <PasswordInput
            required
            minLength={6}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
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
          Register Account
        </Button>
      </form>

      <p className="text-center text-xs text-stone-500">
        Already have an account?{" "}
        <Link
          href={`/login?redirect=${encodeURIComponent(redirect)}`}
          className="font-bold text-terracotta-600 hover:underline"
        >
          Sign In
        </Link>
      </p>
    </div>
  );
}

export default function RegisterPage() {
  return (
    <div className="max-w-md mx-auto px-4 py-16">
      <Suspense fallback={<div className="text-center p-8 text-xs text-stone-400">Loading registration...</div>}>
        <RegisterForm />
      </Suspense>
    </div>
  );
}
