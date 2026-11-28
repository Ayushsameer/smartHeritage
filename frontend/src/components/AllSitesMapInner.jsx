// components/AllSitesMapInner.jsx
// Leaflet OpenStreetMap displaying all heritage sites, user location beacon,
// and location-aware nearby destination rank pins. Rendered only on the client.

"use client";

import React, { useEffect, useRef, useMemo } from "react";
import Link from "next/link";
import { MapContainer, TileLayer, Marker, Popup, useMap } from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { Navigation, Route, ExternalLink, MapPin, Award } from "lucide-react";
import { getDestinationPhoto, DEFAULT_FALLBACK_IMAGE } from "@/lib/destinationPhotos";

// Standard Leaflet heritage marker pin
const defaultHeritageIcon = L.icon({
  iconUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
  iconRetinaUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png",
  shadowUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41],
});

// User location marker: high-visibility blue pulsing beacon
const userLocationIcon = L.divIcon({
  className: "user-gps-marker",
  html: `
    <div style="position:relative; width:28px; height:28px; display:flex; align-items:center; justify-content:center;">
      <div style="position:absolute; width:28px; height:28px; border-radius:50%; background:rgba(37,99,235,0.28); animation:pulse 1.8s cubic-bezier(0.4, 0, 0.6, 1) infinite;"></div>
      <div style="position:absolute; width:18px; height:18px; border-radius:50%; background:#2563eb; border:3px solid #ffffff; box-shadow:0 2px 8px rgba(0,0,0,0.4);"></div>
    </div>
  `,
  iconSize: [28, 28],
  iconAnchor: [14, 14],
  popupAnchor: [0, -14],
});

// Top 5 rank badge icon generator for nearest heritage sites
function createRankedIcon(rank, isNearest = false) {
  const bg = isNearest ? "#c84c27" : "#8e5f43";
  return L.divIcon({
    className: `ranked-monument-marker rank-${rank}`,
    html: `
      <div style="position:relative; display:flex; flex-direction:column; align-items:center;">
        <div style="background:${bg}; color:#ffffff; font-weight:800; font-size:11px; padding:2px 7px; border-radius:12px; border:2px solid #ffffff; box-shadow:0 3px 8px rgba(0,0,0,0.38); white-space:nowrap; display:flex; align-items:center; gap:3px;">
          <span>#${rank}</span>
          ${isNearest ? '<span style="font-size:9px; background:#ffffff; color:#c84c27; padding:0 3px; border-radius:4px;">NEAREST</span>' : ""}
        </div>
        <div style="width:0; height:0; border-left:6px solid transparent; border-right:6px solid transparent; border-top:7px solid ${bg}; margin-top:-1px;"></div>
      </div>
    `,
    iconSize: [40, 36],
    iconAnchor: [20, 34],
    popupAnchor: [0, -32],
  });
}

/**
 * Leaflet map controller managing flyTo, fitBounds, and popup triggers
 */
function MapController({ center, zoom, bounds, targetSite, markerRefs }) {
  const map = useMap();

  // Fit bounds when new location / top 5 bounds are computed
  useEffect(() => {
    if (bounds && Array.isArray(bounds) && bounds.length >= 2) {
      try {
        map.fitBounds(bounds, {
          padding: [50, 50],
          maxZoom: 12,
          animate: true,
        });
      } catch (e) {
        console.error("Map fitBounds error:", e);
      }
    } else if (center) {
      map.setView(center, zoom || 5, { animate: true });
    }
  }, [bounds, center, zoom, map]);

  // Programmatic pan and popup trigger when "Show on Map" is clicked
  useEffect(() => {
    if (targetSite && targetSite.latitude && targetSite.longitude) {
      map.flyTo([targetSite.latitude, targetSite.longitude], 13, {
        animate: true,
        duration: 1.2,
      });

      const marker = markerRefs.current[targetSite.id || targetSite.destinationId];
      if (marker) {
        setTimeout(() => {
          marker.openPopup();
        }, 600);
      }
    }
  }, [targetSite, map, markerRefs]);

  return null;
}

export default function AllSitesMapInner({
  sites = [],
  userCoords = null,
  userLocationLabel = "Your Location",
  targetSite = null,
  nearestSites = [],
}) {
  const markerRefs = useRef({});
  const defaultCenter = [22.8, 78.5]; // Central India default

  // Create lookup of proximity rank by site ID
  const rankMap = useMemo(() => {
    const map = new Map();
    nearestSites.forEach((site) => {
      const id = site.id || site.destinationId;
      map.set(id, site.proximityRank);
    });
    return map;
  }, [nearestSites]);

  // Compute map bounds encompassing user and the 5 nearest sites
  const mapBounds = useMemo(() => {
    if (!userCoords || isNaN(userCoords.latitude) || isNaN(userCoords.longitude)) {
      return null;
    }

    const points = [[userCoords.latitude, userCoords.longitude]];

    nearestSites.slice(0, 5).forEach((site) => {
      if (site.latitude && site.longitude) {
        points.push([Number(site.latitude), Number(site.longitude)]);
      }
    });

    if (points.length >= 2) {
      return L.latLngBounds(points);
    }
    return null;
  }, [userCoords, nearestSites]);

  return (
    <div className="h-[600px] w-full rounded-2xl overflow-hidden border border-sandstone-200 dark:border-stone-800 shadow-sm z-0 relative">
      <MapContainer
        center={defaultCenter}
        zoom={5}
        scrollWheelZoom={true}
        className="h-full w-full"
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />

        <MapController
          center={defaultCenter}
          zoom={5}
          bounds={mapBounds}
          targetSite={targetSite}
          markerRefs={markerRefs}
        />

        {/* 1. User Position Marker (if location obtained) */}
        {userCoords && !isNaN(userCoords.latitude) && !isNaN(userCoords.longitude) && (
          <Marker
            position={[userCoords.latitude, userCoords.longitude]}
            icon={userLocationIcon}
            zIndexOffset={1000} // Keep user marker on top
          >
            <Popup>
              <div className="p-2 text-center font-sans max-w-[220px]">
                <div className="inline-flex items-center gap-1 text-[11px] font-bold text-blue-600 uppercase tracking-wider mb-1">
                  <Navigation className="w-3.5 h-3.5" />
                  <span>You Are Here</span>
                </div>
                <h4 className="font-bold text-stone-900 text-xs font-serif leading-tight">
                  {userLocationLabel}
                </h4>
                <p className="text-[11px] text-stone-500 font-mono mt-0.5">
                  {userCoords.latitude.toFixed(4)}° N, {userCoords.longitude.toFixed(4)}° E
                </p>
                <p className="text-[10px] text-stone-400 mt-1">
                  Showing nearest Indian heritage sites from this location.
                </p>
              </div>
            </Popup>
          </Marker>
        )}

        {/* 2. Destination Markers */}
        {sites.map((site) => {
          const lat = Number(site.latitude);
          const lon = Number(site.longitude);
          if (isNaN(lat) || isNaN(lon) || (lat === 0 && lon === 0)) {
            return null; // Skip invalid coordinates
          }

          const siteId = site.id || site.destinationId;
          const rank = rankMap.get(siteId);
          const isRanked = Boolean(rank && rank <= 5);
          const icon = isRanked ? createRankedIcon(rank, rank === 1) : defaultHeritageIcon;

          const directionsUrl = userCoords
            ? `https://www.google.com/maps/dir/?api=1&origin=${userCoords.latitude},${userCoords.longitude}&destination=${lat},${lon}`
            : `https://www.google.com/maps/dir/?api=1&destination=${lat},${lon}`;

          return (
            <Marker
              key={siteId}
              position={[lat, lon]}
              icon={icon}
              ref={(ref) => {
                if (ref) markerRefs.current[siteId] = ref;
              }}
            >
              <Popup>
                <div className="p-1.5 text-center font-sans max-w-[220px]">
                  {(() => {
                    const photo = getDestinationPhoto(site);
                    const imgPath = site.imageUrl || photo.imagePath;
                    return (
                      <img
                        src={imgPath}
                        alt={photo.alt || `${site.name} - ${site.city}`}
                        className="w-full h-24 object-cover rounded-lg mb-2"
                        loading="lazy"
                        onError={(e) => {
                          e.currentTarget.src = DEFAULT_FALLBACK_IMAGE;
                        }}
                      />
                    );
                  })()}

                  {isRanked && (
                    <span className="inline-block px-2 py-0.5 rounded-full text-[10px] font-bold bg-terracotta-100 text-terracotta-700 mb-1">
                      #{rank} Nearest Destination
                    </span>
                  )}

                  <h4 className="font-bold text-stone-900 text-xs font-serif leading-tight">
                    {site.name}
                  </h4>
                  <p className="text-[11px] text-stone-500 mb-1">
                    {site.city}, {site.state}
                  </p>

                  {site.formattedDistance && (
                    <p className="text-xs font-bold text-emerald-700 font-mono mb-2">
                      📍 {site.formattedDistance}
                    </p>
                  )}

                  <div className="flex flex-col gap-1.5 pt-1 border-t border-sandstone-200">
                    <a
                      href={`/sites/${site.slug}`}
                      className="w-full py-1.5 px-2 bg-terracotta-600 hover:bg-terracotta-700 text-white text-[11px] font-bold rounded-lg transition"
                    >
                      Details & Booking
                    </a>
                    <a
                      href={directionsUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="w-full py-1 px-2 border border-sandstone-300 hover:border-terracotta-500 text-stone-700 text-[10px] font-semibold rounded-lg flex items-center justify-center gap-1 transition"
                    >
                      <Route className="w-3 h-3 text-blue-600" />
                      <span>Get Directions</span>
                      <ExternalLink className="w-2.5 h-2.5 text-stone-400" />
                    </a>
                  </div>
                </div>
              </Popup>
            </Marker>
          );
        })}
      </MapContainer>
    </div>
  );
}
