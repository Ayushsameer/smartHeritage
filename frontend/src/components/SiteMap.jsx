// components/SiteMap.jsx
// SSR-safe wrapper for Leaflet map component using Next.js dynamic import

"use client";

import dynamic from "next/dynamic";
import { Skeleton } from "./ui/Skeleton";

const DynamicMap = dynamic(() => import("./SiteMapInner"), {
  ssr: false,
  loading: () => (
    <div className="h-80 w-full flex items-center justify-center bg-sandstone-100 dark:bg-stone-800 rounded-xl">
      <Skeleton className="h-full w-full rounded-xl" />
    </div>
  ),
});

export function SiteMap(props) {
  return <DynamicMap {...props} />;
}
