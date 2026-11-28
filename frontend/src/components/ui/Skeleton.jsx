// components/ui/Skeleton.jsx
// Smooth placeholder skeleton loader

export function Skeleton({ className = "" }) {
  return (
    <div
      className={`animate-pulse rounded-md bg-sandstone-200/80 dark:bg-stone-800 ${className}`}
    />
  );
}
