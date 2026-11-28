// components/SiteMapInner.jsx
// Leaflet OpenStreetMap implementation rendered only in client environment

"use client";

import React, { useEffect } from "react";
import { MapContainer, TileLayer, Marker, Popup } from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";

// Fix default Leaflet icon paths in Next.js bundler
const customHeritageIcon = L.icon({
  iconUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
  iconRetinaUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png",
  shadowUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41],
});

export default function SiteMapInner({
  latitude,
  longitude,
  siteName,
  city,
  state,
}) {
  const position = [latitude || 28.6139, longitude || 77.209];

  return (
    <div className="h-80 w-full rounded-xl overflow-hidden border border-sandstone-200 dark:border-stone-800 shadow-sm z-0">
      <MapContainer
        center={position}
        zoom={14}
        scrollWheelZoom={false}
        className="h-full w-full"
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        <Marker position={position} icon={customHeritageIcon}>
          <Popup>
            <div className="p-1 text-center font-sans">
              <h5 className="font-bold text-stone-900 text-sm font-serif">{siteName}</h5>
              <p className="text-xs text-stone-600">
                {city}, {state}
              </p>
              <a
                href={`https://www.google.com/maps/dir/?api=1&destination=${position[0]},${position[1]}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-block mt-2 text-[11px] font-semibold text-terracotta-600 underline"
              >
                Get Directions ↗
              </a>
            </div>
          </Popup>
        </Marker>
      </MapContainer>
    </div>
  );
}
