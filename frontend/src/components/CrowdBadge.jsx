// components/CrowdBadge.jsx
// Visual badge displaying crowd density classification with color indicators and percentage

import React from "react";
import { Users, AlertTriangle, CheckCircle, Flame } from "lucide-react";
import { getCrowdLevel } from "@/lib/crowdEngine";

export function CrowdBadge({
  occupancyPercent = 0,
  level = null,
  size = "md",
  showPercent = true,
  className = "",
}) {
  const levelInfo = level ? { ...level } : getCrowdLevel(occupancyPercent);

  // Icon corresponding to severity
  const getIcon = () => {
    switch (levelInfo.key) {
      case "LOW":
        return <CheckCircle className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />;
      case "MODERATE":
        return <Users className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />;
      case "HIGH":
        return <AlertTriangle className="w-3.5 h-3.5 text-orange-600 dark:text-orange-400" />;
      case "VERY_HIGH":
      default:
        return <Flame className="w-3.5 h-3.5 text-rose-600 dark:text-rose-400" />;
    }
  };

  const sizes = {
    sm: "text-xs px-2 py-0.5 gap-1.5",
    md: "text-xs md:text-sm px-2.5 py-1 gap-2",
    lg: "text-sm md:text-base px-3.5 py-1.5 gap-2.5 font-medium",
  };

  return (
    <span
      className={`inline-flex items-center rounded-full border shadow-xs transition-colors ${
        levelInfo.bgColor
      } ${levelInfo.borderColor} ${levelInfo.textColor} ${sizes[size] || sizes.md} ${className}`}
      title={levelInfo.description}
    >
      <span
        className="w-2 h-2 rounded-full animate-pulse"
        style={{ backgroundColor: levelInfo.badgeColor }}
      />
      {getIcon()}
      <span className="font-semibold">{levelInfo.label}</span>
      {showPercent && occupancyPercent !== undefined && (
        <span className="opacity-80 font-normal">
          ({Math.round(occupancyPercent)}%)
        </span>
      )}
    </span>
  );
}
