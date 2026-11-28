// components/BrandLogo.jsx
// Official HeritageSmart Brand Logo Component
// Renders the 4 official HeritageSmart brand assets:
// 1. Primary/Horizontal Dark Logo (Navbar, Expanded Sidebar, Dark backgrounds)
// 2. Light Theme Horizontal Logo (Light theme navbar, Light cards, Print)
// 3. Compact Emblem (Collapsed Sidebar, compact nav)
// 4. Favicon / App Icon (App icons, squircle placements)

"use client";

import React from "react";
import Image from "next/image";

export function BrandLogo({
  variant = "horizontal", // "horizontal" | "primary" | "emblem" | "icon" | "favicon"
  mode = "auto", // "auto" | "dark" | "light"
  className = "",
  size = "md", // "xs" | "sm" | "md" | "lg" | "xl"
  priority = false,
  alt = "HeritageSmart – National Tourism Portal",
}) {
  // Dimensions map based on variant and size.
  // Horizontal/Primary logo has exact 3:1 aspect ratio (1024x341)
  // Emblem and Icon have exact 1:1 aspect ratio (1024x1024)
  const dimensions = {
    horizontal: {
      xs: { width: 108, height: 36 },
      sm: { width: 135, height: 45 },
      md: { width: 165, height: 55 },
      lg: { width: 210, height: 70 },
      xl: { width: 270, height: 90 },
    },
    primary: {
      xs: { width: 108, height: 36 },
      sm: { width: 135, height: 45 },
      md: { width: 165, height: 55 },
      lg: { width: 210, height: 70 },
      xl: { width: 270, height: 90 },
    },
    emblem: {
      xs: { width: 24, height: 24 },
      sm: { width: 32, height: 32 },
      md: { width: 40, height: 40 },
      lg: { width: 48, height: 48 },
      xl: { width: 64, height: 64 },
    },
    icon: {
      xs: { width: 24, height: 24 },
      sm: { width: 32, height: 32 },
      md: { width: 40, height: 40 },
      lg: { width: 48, height: 48 },
      xl: { width: 64, height: 64 },
    },
    favicon: {
      xs: { width: 16, height: 16 },
      sm: { width: 32, height: 32 },
      md: { width: 48, height: 48 },
      lg: { width: 64, height: 64 },
      xl: { width: 128, height: 128 },
    },
  };

  const dim = dimensions[variant]?.[size] || dimensions.horizontal.md;

  // Resolve official source paths
  const getSources = () => {
    switch (variant) {
      case "emblem":
        return {
          dark: "/brand/logos/heritagesmart-emblem.png",
          light: "/brand/logos/heritagesmart-emblem.png",
        };
      case "icon":
      case "favicon":
        return {
          dark: "/brand/logos/heritagesmart-app-icon.png",
          light: "/brand/logos/heritagesmart-app-icon.png",
        };
      case "primary":
      case "horizontal":
      default:
        return {
          dark: "/brand/logos/heritagesmart-primary-dark.png",
          light: "/brand/logos/heritagesmart-primary-light.png",
        };
    }
  };

  const sources = getSources();

  if (mode === "dark") {
    return (
      <div className={`inline-flex items-center justify-center shrink-0 ${className}`}>
        <Image
          src={sources.dark}
          alt={alt}
          width={dim.width}
          height={dim.height}
          priority={priority}
          className="object-contain max-w-full h-auto"
        />
      </div>
    );
  }

  if (mode === "light") {
    return (
      <div className={`inline-flex items-center justify-center shrink-0 ${className}`}>
        <Image
          src={sources.light}
          alt={alt}
          width={dim.width}
          height={dim.height}
          priority={priority}
          className="object-contain max-w-full h-auto"
        />
      </div>
    );
  }

  // Auto mode: Renders dark logo on dark background, light logo on light background
  return (
    <div className={`inline-flex items-center justify-center shrink-0 ${className}`}>
      {/* Light Theme Logo (Shown when HTML lacks .dark) */}
      <Image
        src={sources.light}
        alt={alt}
        width={dim.width}
        height={dim.height}
        priority={priority}
        className="block dark:hidden object-contain max-w-full h-auto"
      />
      {/* Dark Theme Logo (Shown when HTML has .dark) */}
      <Image
        src={sources.dark}
        alt={alt}
        width={dim.width}
        height={dim.height}
        priority={priority}
        className="hidden dark:block object-contain max-w-full h-auto"
      />
    </div>
  );
}
