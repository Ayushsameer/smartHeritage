// lib/offlineStorage.js
// Client-Side IndexedDB & LocalStorage Hybrid Store for Zero-Network Operation
// Caches admission passes for tourists and queues cryptographic scans for gate marshals.

const DB_NAME = "HeritageSmartOfflineDB";
const DB_VERSION = 1;

/**
 * Open or upgrade the client IndexedDB database
 */
function openDB() {
  return new Promise((resolve, reject) => {
    if (typeof window === "undefined" || !window.indexedDB) {
      return reject(new Error("IndexedDB not supported on this platform"));
    }

    const request = indexedDB.open(DB_NAME, DB_VERSION);

    request.onupgradeneeded = (event) => {
      const db = event.target.result;

      // 1. Passes Store: Tourist booked tickets with QR codes
      if (!db.objectStoreNames.contains("passes")) {
        const passStore = db.createObjectStore("passes", { keyPath: "bookingCode" });
        passStore.createIndex("siteId", "site.id", { unique: false });
      }

      // 2. Offline Scans Store: Turnstile admissions recorded while disconnected
      if (!db.objectStoreNames.contains("offline_scans")) {
        const scanStore = db.createObjectStore("offline_scans", {
          keyPath: "id",
          autoIncrement: true,
        });
        scanStore.createIndex("bookingCode", "bookingCode", { unique: false });
        scanStore.createIndex("isSynced", "isSynced", { unique: false });
      }
    };

    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

// ----------------------------------------------------
// 1. TOURIST E-PASSES OFFLINE CACHING
// ----------------------------------------------------

/**
 * Cache tourist bookings in IndexedDB and localStorage (for double reliability)
 */
export async function cacheBookingsOffline(bookings) {
  if (!bookings || !Array.isArray(bookings) || bookings.length === 0) return;

  try {
    // 1. Write to localStorage as quick fallback
    try {
      localStorage.setItem("heritage_offline_passes", JSON.stringify(bookings));
      localStorage.setItem("heritage_passes_cached_at", new Date().toISOString());
    } catch (e) {}

    // 2. Write to IndexedDB
    const db = await openDB();
    const tx = db.transaction("passes", "readwrite");
    const store = tx.objectStore("passes");

    for (const booking of bookings) {
      if (booking.bookingCode) {
        store.put(booking);
      }
    }

    return new Promise((resolve, reject) => {
      tx.oncomplete = () => resolve(true);
      tx.onerror = () => reject(tx.error);
    });
  } catch (err) {
    console.warn("[offlineStorage] Could not cache passes in IndexedDB:", err);
  }
}

/**
 * Retrieve cached bookings when offline
 */
export async function getOfflineBookings() {
  try {
    // Try IndexedDB first
    const db = await openDB();
    const tx = db.transaction("passes", "readonly");
    const store = tx.objectStore("passes");
    const request = store.getAll();

    const passes = await new Promise((resolve, reject) => {
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });

    if (passes && passes.length > 0) {
      return passes;
    }
  } catch (e) {
    console.warn("[offlineStorage] IndexedDB read failed, falling back to localStorage:", e);
  }

  // Fallback to localStorage
  try {
    const raw = localStorage.getItem("heritage_offline_passes");
    if (raw) return JSON.parse(raw);
  } catch (e) {}

  return [];
}

// ----------------------------------------------------
// 2. GATE VOLUNTEER TURNSTILE OFFLINE SCAN QUEUE
// ----------------------------------------------------

/**
 * Check if a booking was already scanned locally while offline (Replay Protection)
 */
export async function isBookingScannedOffline(bookingCode) {
  if (!bookingCode) return false;

  try {
    const db = await openDB();
    const tx = db.transaction("offline_scans", "readonly");
    const store = tx.objectStore("offline_scans");
    const index = store.index("bookingCode");
    const request = index.getAll(bookingCode);

    const matches = await new Promise((resolve, reject) => {
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });

    return Boolean(matches && matches.length > 0);
  } catch (e) {
    // Fallback localStorage check
    try {
      const raw = localStorage.getItem("heritage_offline_scans");
      if (raw) {
        const list = JSON.parse(raw);
        return list.some((s) => s.bookingCode === bookingCode);
      }
    } catch (err) {}
    return false;
  }
}

/**
 * Record an admission scan conducted while offline
 */
export async function recordOfflineScan(scanData) {
  const record = {
    ...scanData,
    scannedAt: new Date().toISOString(),
    isSynced: false,
  };

  try {
    const db = await openDB();
    const tx = db.transaction("offline_scans", "readwrite");
    const store = tx.objectStore("offline_scans");
    store.add(record);

    await new Promise((resolve, reject) => {
      tx.oncomplete = () => resolve(true);
      tx.onerror = () => reject(tx.error);
    });
  } catch (e) {
    console.warn("[offlineStorage] IndexedDB scan write failed, using localStorage:", e);
  }

  // Also append to localStorage queue for redundancy
  try {
    const raw = localStorage.getItem("heritage_offline_scans");
    const list = raw ? JSON.parse(raw) : [];
    list.push(record);
    localStorage.setItem("heritage_offline_scans", JSON.stringify(list));
  } catch (e) {}

  return record;
}

/**
 * Retrieve all pending offline scans awaiting server sync
 */
export async function getPendingOfflineScans() {
  try {
    const db = await openDB();
    const tx = db.transaction("offline_scans", "readonly");
    const store = tx.objectStore("offline_scans");
    const index = store.index("isSynced");
    const request = index.getAll(IDBKeyRange.only(false));

    const pending = await new Promise((resolve, reject) => {
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });

    if (pending && pending.length > 0) return pending;
  } catch (e) {}

  // Fallback to localStorage
  try {
    const raw = localStorage.getItem("heritage_offline_scans");
    if (raw) {
      const list = JSON.parse(raw);
      return list.filter((s) => !s.isSynced);
    }
  } catch (e) {}

  return [];
}

/**
 * Mark offline scans as successfully synchronized with ASI central server
 */
export async function markScansSynced(bookingCodes) {
  if (!bookingCodes || bookingCodes.length === 0) return;

  try {
    const db = await openDB();
    const tx = db.transaction("offline_scans", "readwrite");
    const store = tx.objectStore("offline_scans");
    const request = store.openCursor();

    request.onsuccess = (event) => {
      const cursor = event.target.result;
      if (cursor) {
        if (bookingCodes.includes(cursor.value.bookingCode)) {
          const updated = { ...cursor.value, isSynced: true, syncedAt: new Date().toISOString() };
          cursor.update(updated);
        }
        cursor.continue();
      }
    };
  } catch (e) {}

  // Also clean/mark in localStorage
  try {
    const raw = localStorage.getItem("heritage_offline_scans");
    if (raw) {
      let list = JSON.parse(raw);
      list = list.map((s) =>
        bookingCodes.includes(s.bookingCode)
          ? { ...s, isSynced: true, syncedAt: new Date().toISOString() }
          : s
      );
      localStorage.setItem("heritage_offline_scans", JSON.stringify(list));
    }
  } catch (e) {}
}
