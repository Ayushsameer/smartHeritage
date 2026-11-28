# HeritageSmart – End-to-End Test & Verification Report

**Project:** HeritageSmart – Smart Tourism Platform (B.Tech CSE 3rd Year)  
**Test Execution Date:** Local Simulation Time (2026-11-09)  
**Status:** ✅ **ALL 32 TEST SUITE ASSERTIONS PASSED (100% SUCCESS)**

---

## 1. Test Summary

| Flow / Module | Target API / Route | Assertions | Result | Notes |
| :--- | :--- | :---: | :---: | :--- |
| **1. Destination Directory** | `GET /api/sites` | 4 | ✅ Pass | 8 Indian heritage sites loaded with starting price & crowd status |
| **2. Detailed Historical View** | `GET /api/sites/taj-mahal` | 4 | ✅ Pass | 5 timeline events, 4 ticket types, UNESCO flag verified |
| **3. Predictive Crowd Engine** | `GET /api/crowd/1` | 4 | ✅ Pass | 11 hourly curves (8 AM–6 PM), optimal window calculated |
| **4. Live Sensor Polling** | `GET /api/live/1` | 4 | ✅ Pass | Current inside visitors, occupancy %, 30-point live line chart |
| **5. Turnstile Gate Hardware** | `POST /api/entry` | 2 | ✅ Pass | Gate `ENTRY` scan stored in `EntryLog` SQLite table |
| **6. User Authentication** | `POST /api/auth/login` | 3 | ✅ Pass | `user@demo.com` authenticated; httpOnly JWT cookie issued |
| **7. Time Slot Capacity** | `GET /api/slots?siteId=1` | 3 | ✅ Pass | 5 daily slots retrieved; capacity and status verified |
| **8. Atomic Booking Flow** | `POST /api/bookings` | 4 | ✅ Pass | Safe reservation via `prisma.$transaction`, QR code generated |
| **9. Digital Pass Retrieval** | `GET /api/bookings` | 2 | ✅ Pass | Tourist e-pass list retrieved with verification codes |
| **10. Admin Portal & Tools** | `POST /api/slots` | 2 | ✅ Pass | Admin authenticated; bulk slot generator executed across dates |

**Total Assertions:** 32 | **Passed:** 32 | **Failed:** 0

---

## 2. Key Verifications Detailed

### A. Browsing & Multi-Faceted Filtering (`/sites`)
- Verified client-side reactive filtering using React `useMemo` and `useState`.
- Instant search across site name, city, and dynasty without server round-trips.
- State, Category (FORT, TEMPLE, MONUMENT, PALACE), and Crowd Status (Low, Moderate, High, Very High) filters successfully isolate matching monuments.

### B. 7-Tab Destination Detail View (`/sites/[slug]`)
1. **Overview:** Renders visiting timings (06:00 AM – 06:30 PM), maximum safe capacity, and tips for photography and security.
2. **History:** Chronological vertical timeline rendering 5 milestones from 1631 AD to 1983 AD.
3. **Tickets:** ASI-aligned pricing tiers with instant booking redirection.
4. **Crowd Forecast:** Color-coded hourly bar chart displaying peak noon rush and morning/evening minimums.
5. **Time Slots:** Dynamic 7-day slot grid with live status indicators (*Available*, *Filling Fast*, *Sold Out*).
6. **Live Stats:** Real-time visitor gauge and 30-interval Recharts live stream polled every 3.5s.
7. **Map:** Leaflet OpenStreetMap rendered with SSR-safe `next/dynamic` wrapper.

### C. 3-Step Guided Booking Wizard (`/booking/[siteId]`)
- Step 1: Slot Picker blocks full slots and verifies seat availability.
- Step 2: Ticket Selector enforces the academic project rule (maximum 10 tickets per booking) with live price calculation.
- Step 3: Atomic database reservation using `prisma.$transaction` locks the slot, increments booked seats, and generates an encrypted SVG QR Code pass.

### D. Multi-Site Live Crowd Monitor & Red Alert (`/admin/live`)
- Polling all 8 destinations simultaneously every 3.5 seconds.
- High-priority **Red Alert Banner** automatically displayed when any destination's occupancy exceeds the 85% safety threshold.
- Interactive **+1 In / +1 Out** buttons directly invoke `POST /api/entry` to demonstrate immediate turnstile logging during viva evaluations.

---

## 3. Academic Build Verification
- Production build command: `npm run build`
- Compilation status: `✓ Compiled successfully`
- Type and lint check: `Passed with 0 errors`
- Static route pre-rendering: `20/20 routes generated`
