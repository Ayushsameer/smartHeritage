// frontend/src/lib/geoDistance.js
// HERITAGESMART — GEOSPATIAL DISTANCE & NEARBY DISCOVERY UTILITIES
// Implements the Haversine formula for spherical distance calculation on Earth (R = 6371 km).
// Computes client-side distance, nearest destination ranking, and formatting.

const EARTH_RADIUS_KM = 6371.0;

/**
 * Calculates great-circle distance between two points on Earth using Haversine formula.
 *
 * @param {number} lat1 - Latitude of point 1 in degrees
 * @param {number} lon1 - Longitude of point 1 in degrees
 * @param {number} lat2 - Latitude of point 2 in degrees
 * @param {number} lon2 - Longitude of point 2 in degrees
 * @returns {number|null} Distance in kilometres (km), or null if coordinates are invalid
 */
export function calculateHaversineDistance(lat1, lon1, lat2, lon2) {
  if (
    lat1 === null || lat1 === undefined || lon1 === null || lon1 === undefined ||
    lat2 === null || lat2 === undefined || lon2 === null || lon2 === undefined
  ) {
    return null;
  }

  const pLat1 = Number(lat1);
  const pLon1 = Number(lon1);
  const pLat2 = Number(lat2);
  const pLon2 = Number(lon2);

  if (
    isNaN(pLat1) || isNaN(pLon1) || isNaN(pLat2) || isNaN(pLon2) ||
    pLat1 < -90 || pLat1 > 90 || pLat2 < -90 || pLat2 > 90 ||
    pLon1 < -180 || pLon1 > 180 || pLon2 < -180 || pLon2 > 180
  ) {
    return null;
  }

  // Convert degrees to radians
  const toRad = (deg) => (deg * Math.PI) / 180;
  const dLat = toRad(pLat2 - pLat1);
  const dLon = toRad(pLon2 - pLon1);
  const radLat1 = toRad(pLat1);
  const radLat2 = toRad(pLat2);

  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(radLat1) * Math.cos(radLat2) * Math.sin(dLon / 2) * Math.sin(dLon / 2);

  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  const distanceKm = EARTH_RADIUS_KM * c;

  // Round to 2 decimal places for sensible precision
  return Math.round(distanceKm * 100) / 100;
}

/**
 * Formats kilometre distance into human-friendly representation.
 *
 * @param {number} distanceKm - Distance in km
 * @returns {string} Formatted string e.g. "2.4 km", "850 m", "120 km"
 */
export function formatDistance(distanceKm) {
  if (distanceKm === null || distanceKm === undefined || isNaN(distanceKm)) {
    return "Distance unavailable";
  }

  const d = Number(distanceKm);
  if (d < 1) {
    const meters = Math.round(d * 1000);
    return `${meters} m away`;
  }
  if (d < 10) {
    return `${d.toFixed(1)} km away`;
  }
  if (d < 100) {
    return `${d.toFixed(1)} km away`;
  }
  return `${Math.round(d).toLocaleString()} km away`;
}

/**
 * Filters, calculates distance, and ranks destinations by proximity to user coordinates.
 * Excludes duplicates and sites with missing coordinates.
 *
 * @param {{ latitude: number, longitude: number }} userCoords - User's coordinates
 * @param {Array} destinations - Destination catalog
 * @param {number} limit - Maximum number of nearest sites to return (default: 5)
 * @returns {{
 *   nearest: Array,
 *   allRanked: Array,
 *   totalEligible: number,
 *   userCoords: { latitude: number, longitude: number }
 * }}
 */
export function findNearestDestinations(userCoords, destinations = [], limit = 5) {
  if (
    !userCoords ||
    isNaN(Number(userCoords.latitude)) ||
    isNaN(Number(userCoords.longitude)) ||
    !Array.isArray(destinations)
  ) {
    return {
      nearest: [],
      allRanked: [],
      totalEligible: 0,
      userCoords: null,
    };
  }

  const uLat = Number(userCoords.latitude);
  const uLon = Number(userCoords.longitude);

  const seenIds = new Set();
  const eligible = [];

  for (const site of destinations) {
    if (!site) continue;
    const siteId = site.id || site.destinationId;
    if (seenIds.has(siteId)) continue; // Prevent duplicates

    if (
      site.latitude === null ||
      site.latitude === undefined ||
      site.longitude === null ||
      site.longitude === undefined
    ) {
      continue; // Exclude missing coordinates
    }

    const lat = Number(site.latitude);
    const lon = Number(site.longitude);

    if (isNaN(lat) || isNaN(lon) || (lat === 0 && lon === 0)) {
      continue; // Exclude invalid coordinates
    }

    const dist = calculateHaversineDistance(uLat, uLon, lat, lon);
    if (dist === null) continue;

    seenIds.add(siteId);
    eligible.push({
      ...site,
      distanceKm: dist,
      formattedDistance: formatDistance(dist),
    });
  }

  // Sort strictly by increasing distance (nearest first)
  eligible.sort((a, b) => a.distanceKm - b.distanceKm);

  // Assign 1-indexed proximity ranks
  const allRanked = eligible.map((site, index) => ({
    ...site,
    proximityRank: index + 1,
  }));

  const nearest = allRanked.slice(0, limit);

  return {
    nearest,
    allRanked,
    totalEligible: allRanked.length,
    userCoords: { latitude: uLat, longitude: uLon },
  };
}

/**
 * Popular Indian heritage travel hubs for manual location fallback.
 */
export const PRESET_HERITAGE_HUBS = [
  { name: "Agra (Taj & Fort)", city: "Agra", state: "Uttar Pradesh", latitude: 27.1767, longitude: 78.0081 },
  { name: "Delhi NCR (Red Fort & Qutub)", city: "Delhi", state: "Delhi", latitude: 28.6139, longitude: 77.209 },
  { name: "Jaipur (Pink City & Amer)", city: "Jaipur", state: "Rajasthan", latitude: 26.9124, longitude: 75.7873 },
  { name: "Amritsar (Golden Temple)", city: "Amritsar", state: "Punjab", latitude: 31.634, longitude: 74.8723 },
  { name: "Chhatrapati Sambhaji Nagar (Ajanta & Ellora)", city: "Aurangabad", state: "Maharashtra", latitude: 19.8762, longitude: 75.3433 },
  { name: "Bhopal / Sanchi (Stupa Region)", city: "Bhopal", state: "Madhya Pradesh", latitude: 23.2599, longitude: 77.4126 },
  { name: "Hampi / Vijayanagara", city: "Hampi", state: "Karnataka", latitude: 15.335, longitude: 76.46 },
  { name: "Puri / Konark (Sun Temple)", city: "Konark", state: "Odisha", latitude: 19.8876, longitude: 86.0945 },
  { name: "Mumbai (Gateway & Coastal)", city: "Mumbai", state: "Maharashtra", latitude: 19.076, longitude: 72.8777 },
  { name: "Bengaluru (Deccan Gateway)", city: "Bengaluru", state: "Karnataka", latitude: 12.9716, longitude: 77.5946 },
];
