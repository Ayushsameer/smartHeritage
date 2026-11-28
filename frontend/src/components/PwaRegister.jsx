// components/PwaRegister.jsx
// Registers the PWA service worker and handles online/offline event broadcasts

"use client";

import { useEffect, useState } from "react";
import { WifiOff, Download } from "lucide-react";

export function PwaRegister() {
  const [isOffline, setIsOffline] = useState(false);
  const [installPrompt, setInstallPrompt] = useState(null);
  const [installed, setInstalled] = useState(false);

  useEffect(() => {
    // 1. Initial connection check
    if (typeof window !== "undefined") {
      setIsOffline(!navigator.onLine);

      const handleOnline = () => setIsOffline(false);
      const handleOffline = () => setIsOffline(true);

      window.addEventListener("online", handleOnline);
      window.addEventListener("offline", handleOffline);

      // 2. Service Worker registration: Only active in production mode to prevent dev CSS/HMR interception
      if ("serviceWorker" in navigator) {
        if (process.env.NODE_ENV !== "production") {
          navigator.serviceWorker.getRegistrations().then((registrations) => {
            for (const registration of registrations) {
              registration.unregister();
            }
          });
          if ("caches" in window) {
            caches.keys().then((names) => {
              for (const name of names) {
                if (name.startsWith("heritage-smart")) caches.delete(name);
              }
            });
          }
        } else {
          navigator.serviceWorker
            .register("/sw.js")
            .then((registration) => {
              registration.onupdatefound = () => {
                const installingWorker = registration.installing;
                if (installingWorker) {
                  installingWorker.onstatechange = () => {
                    if (installingWorker.state === "installed" && navigator.serviceWorker.controller) {
                      console.log("[PWA] New version ready for zero-network operation.");
                    }
                  };
                }
              };
            })
            .catch((err) => {
              console.warn("[PWA] Service Worker registration failed:", err);
            });
        }
      }

      // 3. Listen for Install Prompt
      window.addEventListener("beforeinstallprompt", (e) => {
        e.preventDefault();
        setInstallPrompt(e);
      });

      window.addEventListener("appinstalled", () => {
        setInstalled(true);
        setInstallPrompt(null);
      });

      return () => {
        window.removeEventListener("online", handleOnline);
        window.removeEventListener("offline", handleOffline);
      };
    }
  }, []);

  const handleInstallClick = async () => {
    if (!installPrompt) return;
    installPrompt.prompt();
    const { outcome } = await installPrompt.userChoice;
    if (outcome === "accepted") {
      setInstallPrompt(null);
    }
  };

  return (
    <>
      {/* Offline Toast Banner */}
      {isOffline && (
        <aside
          role="status"
          aria-live="polite"
          className="fixed bottom-4 left-4 z-50 bg-stone-900/95 text-amber-300 border border-amber-600/60 px-4 py-2.5 rounded-2xl shadow-2xl flex items-center gap-3 backdrop-blur-md text-xs animate-in slide-in-from-bottom-2"
        >
          <span className="w-2.5 h-2.5 rounded-full bg-amber-400 animate-ping shrink-0" />
          <div className="flex items-center gap-2">
            <WifiOff className="w-4 h-4 text-amber-400 shrink-0" />
            <span>
              <strong>Zero-Network Mode Active:</strong> Serving cached passes & local cryptographic validation.
            </span>
          </div>
        </aside>
      )}

      {/* Install PWA Prompt Banner (If available) */}
      {installPrompt && !installed && (
        <aside
          role="complementary"
          aria-label="Install App"
          className="fixed bottom-4 right-4 z-40 bg-stone-900/95 border border-sandstone-700 p-3 rounded-2xl shadow-2xl flex items-center gap-3 backdrop-blur-md text-xs text-stone-200 hidden md:flex"
        >
          <div className="w-8 h-8 rounded-lg bg-terracotta-600 text-white flex items-center justify-center font-bold shrink-0">
            <Download className="w-4 h-4" />
          </div>
          <div>
            <p className="font-bold text-stone-100">Install HeritageSmart</p>
            <p className="text-[10px] text-stone-400">Offline-ready turnstile app</p>
          </div>
          <button
            type="button"
            onClick={handleInstallClick}
            className="px-3 py-1.5 bg-terracotta-600 hover:bg-terracotta-700 text-white font-bold rounded-xl text-xs transition"
          >
            Install
          </button>
        </aside>
      )}
    </>
  );
}
