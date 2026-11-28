// hooks/useLiveStats.js
// Custom React Hook: Real-Time Polling for Heritage Site Live Statistics
// Demonstrates:
// 1. Periodic polling using setInterval and fetch (3-5 seconds)
// 2. Lifecycle cleanup to prevent memory leaks on component unmount
// 3. Tab visibility detection to suspend polling when browser tab is hidden

"use client";

import { useState, useEffect, useCallback, useRef } from "react";

export function useLiveStats(siteId, intervalMs = 3500) {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isPolling, setIsPolling] = useState(true);
  const [lastUpdated, setLastUpdated] = useState(null);

  const isMountedRef = useRef(true);

  const fetchStats = useCallback(async () => {
    if (!siteId) return;

    try {
      const res = await fetch(`/api/live/${siteId}`);
      if (!res.ok) {
        throw new Error(`HTTP error! status: ${res.status}`);
      }
      const data = await res.json();

      if (isMountedRef.current) {
        setStats(data);
        setLastUpdated(new Date());
        setError(null);
      }
    } catch (err) {
      if (isMountedRef.current) {
        setError(err.message);
      }
    } finally {
      if (isMountedRef.current) {
        setLoading(false);
      }
    }
  }, [siteId]);

  useEffect(() => {
    isMountedRef.current = true;
    fetchStats(); // Initial immediate call

    if (!isPolling || !siteId) return;

    const timer = setInterval(() => {
      // Don't poll if page is in background to save battery and network bandwidth
      if (typeof document !== "undefined" && document.hidden) {
        return;
      }
      fetchStats();
    }, intervalMs);

    return () => {
      clearInterval(timer);
    };
  }, [siteId, intervalMs, isPolling, fetchStats]);

  useEffect(() => {
    return () => {
      isMountedRef.current = false;
    };
  }, []);

  const togglePolling = () => setIsPolling((prev) => !prev);

  return {
    stats,
    loading,
    error,
    isPolling,
    togglePolling,
    refetch: fetchStats,
    lastUpdated,
  };
}
