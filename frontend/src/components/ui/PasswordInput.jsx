"use client";

import React, { useState } from "react";
import { Lock, Eye, EyeOff } from "lucide-react";

/**
 * Shared password input with a keyboard-accessible show/hide visibility toggle.
 */
export function PasswordInput({
  value,
  onChange,
  placeholder = "••••••••",
  required = true,
  minLength,
  id,
  name,
  autoComplete,
}) {
  const [showPassword, setShowPassword] = useState(false);

  return (
    <div className="relative">
      <Lock className="w-4 h-4 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
      <input
        id={id}
        name={name}
        type={showPassword ? "text" : "password"}
        required={required}
        minLength={minLength}
        autoComplete={autoComplete}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        className="w-full pl-10 pr-10 py-2 text-sm bg-sandstone-50 dark:bg-stone-800 border border-sandstone-300 dark:border-stone-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-terracotta-500 text-stone-900 dark:text-stone-100"
      />
      <button
        type="button"
        onClick={() => setShowPassword((prev) => !prev)}
        aria-label={showPassword ? "Hide password" : "Show password"}
        aria-pressed={showPassword}
        className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-stone-400 hover:text-stone-600 dark:hover:text-stone-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-terracotta-500 rounded-md transition-colors cursor-pointer"
      >
        {showPassword ? (
          <EyeOff className="w-4 h-4" aria-hidden="true" />
        ) : (
          <Eye className="w-4 h-4" aria-hidden="true" />
        )}
      </button>
    </div>
  );
}
