// frontend/src/services/index.js
// Client-side API Service layer for HeritageSmart
// Provides centralized HTTP helpers for frontend components to interact with API endpoints

export const api = {
  // Destinations
  getSites: () => fetch("/api/sites").then((r) => r.json()),
  getSiteBySlug: (slug) => fetch(`/api/sites/${slug}`).then((r) => r.json()),

  // Crowd Telemetry & Forecasts
  getCrowdForecast: (siteId, days = 7) =>
    fetch(`/api/crowd/forecast?siteId=${siteId}&days=${days}`).then((r) => r.json()),
  getLiveCrowd: (siteId) =>
    fetch(`/api/crowd/live?siteId=${siteId}`).then((r) => r.json()),

  // Auth
  getCurrentUser: () => fetch("/api/auth/me").then((r) => r.json()),
  logout: () => fetch("/api/auth/logout", { method: "POST" }).then((r) => r.json()),
};

export default api;
