# HeritageSmart – Smart Tourism & Crowd Intelligence Platform

> **B.Tech Computer Science & Engineering Academic Project**  
> *A full-stack, AI-assisted smart tourism, time-slot ticketing, and crowd intelligence platform for 16 Indian heritage destinations, powered by Next.js 14 and MongoDB Atlas.*

---

## Table of Contents

1. [Project Overview & Motivation](#1-project-overview--motivation)
2. [Key Features](#2-key-features)
3. [Novelty Features & Smart Intelligence Layer](#3-novelty-features--smart-intelligence-layer)
4. [Technology Stack](#4-technology-stack)
5. [Project Architecture](#5-project-architecture)
6. [Folder Structure](#6-folder-structure)
7. [Setup & Installation Instructions](#7-setup--installation-instructions)
8. [Environment Configuration](#8-environment-configuration)
9. [User Roles, Permissions & Demo Accounts](#9-user-roles-permissions--demo-accounts)
10. [Complete Application Workflows](#10-complete-application-workflows)
11. [Database Architecture & MongoDB Collections](#11-database-architecture--mongodb-collections)
12. [Entity Relationships & Database Diagrams](#12-entity-relationships--database-diagrams)
13. [REST API Reference](#13-rest-api-reference)
14. [Authentication & Security Architecture](#14-authentication--security-architecture)
15. [Crowd Prediction & ML Methodology](#15-crowd-prediction--ml-methodology)
16. [QR Ticket & Gate Verification Architecture](#16-qr-ticket--gate-verification-architecture)
17. [AI Concierge & AI Ticket Booking Architecture](#17-ai-concierge--ai-ticket-booking-architecture)
18. [Limitations & Edge Cases](#18-limitations--edge-cases)
19. [Future Scope](#19-future-scope)
20. [Visual Assets & Documentation](#20-visual-assets--documentation)

---

## 1. Project Overview & Motivation

India’s iconic monuments and heritage destinations—such as the **Taj Mahal**, **Red Fort**, **Amer Fort**, **Qutub Minar**, and **Group of Monuments at Hampi**—frequently experience severe overtourism, unmanaged queues, and sudden overcrowding spikes during peak weekend hours and festivals. Traditional ticketing systems sell passes without regard to instantaneous site capacity, leading to stampede risks, degradation of historical masonry, and poor tourist experiences.

**HeritageSmart** addresses this problem by combining capacity-aware digital ticketing with predictive crowd intelligence across **16 curated Indian heritage sites**:

1. **Dynamic Crowd Forecasting**: Hourly predictive footfall curves (8:00 AM – 6:00 PM) identifying optimal low-density visiting windows.
2. **Time-Slot Admission Scheduling**: Regulated booking windows with seat quota caps (`capacity`, `booked`, `checkedIn`) to prevent overselling and eliminate physical queues.
3. **Simulated & Hybrid Gate Telemetry**: Turnstile entry/exit logging (`entry_logs`) with 3.5-second live polling, manual/QR scan check-ins, and real-time trend charts. *(Note: Simulated baseline telemetry is clearly distinguished from verified gate scans using `DataSourceBadge` and `dataMode`.)*
4. **Cryptographically Signed QR E-Passes**: Tamper-resistant `HS256` JWT QR tokens verified at monument gates via camera or manual reference lookup.
5. **AI Tourist Guide & Ticket Booking Concierge**: Conversational English, Hindi, and Hinglish assistant backed by Google Gemini (with deterministic ASI data fallbacks) and persistent MongoDB chat history.
6. **Administrative Operations & Sustainability**: Multi-destination telemetry console with **>85% critical crowd alerts**, regional carrying-capacity balancing, and chronological model benchmarking.

---

## 2. Key Features

### Tourist Features
- **Editorial Landing & Application Home (`/` & `/home`)**:
  - Public showcase (`/`) highlighting iconic destinations, platform capabilities, and live statistics.
  - Application home (`/home`) featuring `HeroSlider`, *"Open Destinations — Live Crowd Status"* (`Least Crowded Right Now`), and the full 16-monument catalog (`SiteCard`) displaying **Indian Adult** starting tariffs (`From ₹X` for paid monuments, `Free Entry` for Golden Temple and Jallianwala Bagh).
- **Responsive Role-Based Sidebar (`components/Sidebar.jsx`)**:
  - Adapts dynamically to `user.role` (`USER`, `VOLUNTEER`, `ADMIN`) from `AuthContext`.
  - Collapsible desktop sidebar persisted in `localStorage` and mobile slide-in drawer with Escape-key dismissal.
  - Live red alert indicator on *Live Crowd* / *Live Monitor* when any destination exceeds 85% occupancy, plus a *"Least crowded site right now"* quick widget.
  - Includes dark mode toggle, English/Hindi language toggle, and account controls.
- **Saved Sites (`/saved-sites`), Compare (`/compare`), Map View (`/map`), & Offline Access (`/offline`)**:
  - Bookmark favorite monuments (`saved_sites` collection), compare architectural features and crowd metrics side-by-side (`destinationComparison.js`), inspect all 16 sites on an interactive Leaflet OpenStreetMap (`AllSitesMap.jsx`), and view offline-cached passes (`offlineStorage.js`).

### Destination Explorer (`/sites` & `/explore`)
- Live client-side search across monument name, city, state, and dynasty.
- Multi-faceted filtering by State, Category (`FORT`, `TEMPLE`, `MONUMENT`, `PALACE`, etc.), UNESCO World Heritage status, and Crowd Level.
- Sorting by Name, Indian Adult starting price, or live occupancy percentage.

### Destination Detail Pages (`/sites/[slug]`)
Each of the 16 monuments features **7 interactive tabs** (`components/SiteDetailTabs.jsx`) plus **Discover Culturally Similar Destinations** (`components/AlternativeDestinations.jsx`):
1. **Overview**: High-resolution photography, architectural metadata (`builtYear`, `dynasty`), accessibility badges (`AccessibilityBadges.jsx`), visiting hours, and primary CTA (*Reserve Your Visit*).
2. **History**: Cultural narrative paired with `HeritageStoryteller.jsx` and a vertical chronological milestone timeline (`HistoryTimeline.jsx` from embedded `historyEvents`).
3. **Tickets**: ASI-aligned tariff tiers (`ticketTypes`) with direct booking navigation.
4. **Crowd Forecast**: 8:00 AM – 6:00 PM color-coded occupancy chart (`CrowdForecastChart.jsx`) with best 2-hour window recommendation and 7-day weather strip (`WeatherStrip.jsx`).
5. **Time Slots**: Interactive date selector (`SmartDatePicker.jsx`) with capacity meters and status badges (*Available*, *Filling Fast*, *Sold Out*).
6. **Live Stats**: Real-time visitor count (`LiveCounter.jsx`), occupancy percentage, today’s entries/exits, and a 30-point trend line updating via 3.5s polling.
7. **Map & GIS**: SSR-safe Leaflet OpenStreetMap (`SiteMap.jsx`) centered on monument coordinates.

### Ticket Booking System (`/booking/[siteId]` & `/my-bookings`)
- **3-Step Guided Booking Wizard**:
  1. Select date and open time slot (`SlotPicker.jsx`) with AI-scored slot recommendations.
  2. Configure multi-tier ticket quantities (`TicketSelector.jsx`) with a strict cap of **10 tickets per booking** and live fare calculation.
  3. Atomic MongoDB reservation (`bookings` + `time_slots` seat increment) generating a signed QR token (`qrcode.react`) and unique booking reference.
- **My Bookings (`/my-bookings`)**: Displays active, used, and cancelled reservations with scannable QR codes, printable pass details, and cancellation with automatic seat release.

### Gate Staff Operations (`/staff/scan`)
- **Dedicated Gate Marshal Dashboard**: Scoped to the volunteer’s `assignedSiteId` and `assignedGate` (e.g., Taj Mahal East Gate, Red Fort Lahori Gate).
- **Camera & Manual QR Verification**: Uses `html5-qrcode` for live camera scanning or manual booking reference entry (`/api/staff/scan`).
- **Visitor & Booking Search (`/api/staff/search`)**: Search visitors by booking reference, name, or email across MongoDB `bookings` and `users` while enforcing assigned-site isolation.
- **Walk-In & Exit Logging (`/api/staff/walk-in`)**: Quick `+1/+N` walk-in entry and `-1/-N` exit turnstile logging.
- **Offline Scan Sync (`/api/staff/scan/sync`)** and **Entry Authorization (`/api/staff/authorize-entry`)**: Resilient gate operations with audit logging to `scan_logs` and `entry_logs`.

### Admin Management Portal (`/admin/*`)
- **Executive Dashboard (`/admin`)**: Aggregate KPIs, recent reservations, and turnstile activity.
- **Destination & Tariff Management (`/admin/sites`, `/admin/tickets`)**: Create, edit, and delete heritage destinations and ticket types.
- **Time Slot Management (`/admin/slots`)**: Single-slot creation and bulk date-range slot generation.
- **Live Crowd Monitor (`/admin/live`)**: Multi-site live occupancy table with **>85% critical alerts**, telemetry `dataMode` switching (`SIMULATED`, `REAL`, `HYBRID`), and clearance controls (`/api/admin/clearance`).
- **Bookings, Revenue & Users (`/admin/bookings`, `/admin/revenue`, `/admin/users`)**: Reservation oversight, revenue summaries, and user management.
- **Volunteer & Scan Audit (`/admin/volunteers`, `/admin/scan-history`)**: Manage gate marshals (`VOLUNTEER` role, assigned site/gate, active toggle) and filterable scan audit history.

### AI-Powered Features
- **Floating AI Tourist Guide (`components/HeritageAssistant.jsx`)**: Conversational assistant in English, Hindi, and Hinglish answering monument, city, and platform queries with quick-action chips (`/api/assistant/chat`), plus audio narration (`/api/assistant/tts`) and storytelling (`/api/assistant/storyteller`).
- **AI Ticket Booking Concierge & Itinerary Planner (`/planner`)**: Multi-turn conversational booking and 1–3 day heritage itinerary generator (`/api/planner/concierge`, `/api/planner/generate`) with persistent conversations and saved plans stored in MongoDB Atlas.

### Crowd Intelligence & Prediction
- Multi-factor crowd forecasting (`lib/forecast.js`) combining 15,840 historical `crowd_history` records, destination profiles (`destinationProfiles.js`), Indian festival calendars (`festivalCalendar.js`), and Open-Meteo weather data (`weather.js`).
- Best-time-to-visit explorer (`/best-time`) and contextual crowd notifications (`ContextualCrowdNotification.jsx`, `HighCrowdModal.jsx`).

### Sustainability & Analytics
- **Regional Sustainability (`/admin/sustainability`)**: Evaluates city-level tourism pressure (Agra, Delhi, Jaipur, Amritsar, etc.), highlighting over-congested (>80%) vs under-utilized (<40%) monuments.
- **Operations Analytics (`/admin/analytics`)**: Diurnal hourly surge profiles, weekday vs weekend demand indices, and turnstile no-show rates.
- **Model Evaluation Console (`/admin/model-evaluation`)**: Chronological 80/20 hold-out benchmarking comparing Historical Mean Baseline, Multi-Factor Statistical Model, and Gradient-Boosted Tree surrogate.

---

## 3. Novelty Features & Smart Intelligence Layer

| Module | File | Key Innovation |
| :--- | :--- | :--- |
| **Multi-Factor Crowd Forecaster** | `frontend/src/lib/forecast.js` | Combines destination diurnal curves, Indian festival multipliers, seasonal waves, archival `crowd_history`, and meteorological dampeners with 90% confidence bands. |
| **Smart Slot Recommender** | `frontend/src/lib/slotRecommender.js` | Multi-objective linear scoring balancing crowd avoidance, seat availability, weather comfort, and user preference to surface top "Green Hour" slots. |
| **Weather Comfort Engine** | `frontend/src/lib/weather.js` | Integrates Open-Meteo 7-day forecasts (no API key required) with 1-hour caching and climate fallback to compute an Outdoor Comfort Score (15–100). |
| **Intent-Aware Alternatives** | `frontend/src/lib/alternatives.js` | Triggered at high occupancy; ranks culturally similar sister monuments using Haversine distance (`geoDistance.js`), dynasty affinity, crowd delta, and operating-hours feasibility. |
| **Site Operating State Machine** | `frontend/src/lib/siteOperatingService.js` | Enforces authentic ASI opening/closing schedules and weekly closure days (e.g., Taj Mahal closed on Fridays) in `Asia/Kolkata` time across UI and gate scanning. |
| **Chronological Model Benchmark** | `frontend/src/lib/modelEvaluation.js` | Zero-leakage 80/20 chronological split over MongoDB `crowd_history` computing MAE, RMSE, and MAPE across overall, weekday/weekend, and festival segments. |

---

## 4. Technology Stack

| Layer | Technology | Justification |
| :--- | :--- | :--- |
| **Full-Stack Framework** | **Next.js 14 (App Router)** | Unified SSR/CSR rendering, file-based routing, and serverless API route handlers (`/api/*`) deployable as a single application on Vercel. |
| **UI Library** | **React 18** | Component-driven architecture with hooks, Suspense boundaries, and responsive client state management. |
| **Language** | **JavaScript (ES6+)** | Consistent codebase across frontend UI, Next.js API routes, and backend service/test utilities. |
| **Styling** | **Tailwind CSS + PostCSS** | Custom heritage sandstone/terracotta/charcoal palette, dark mode support, and mobile-first responsive utilities. |
| **Icons & Charts** | **Lucide React & Recharts** | Crisp SVG iconography and declarative bar/line charts for hourly forecasts and live visitor trends. |
| **Database** | **MongoDB Atlas (`mongodb` v6)** | Cloud-hosted NoSQL document store serving as the **single source of truth** across all domains, with connection pooling and embedded subdocuments (`historyEvents`, `ticketTypes`, booking `items`). *(SQLite and Prisma were fully removed from active application code.)* |
| **Authentication** | **JWT (`jsonwebtoken`) in `httpOnly` Cookie** | Stateless `HS256` session tokens (`heritage_token`) protected against client-side XSS access. |
| **Password Hashing** | **bcryptjs** | Salted password hashing (10 salt rounds) protecting stored user credentials. |
| **QR Generation & Scanning** | **qrcode.react & html5-qrcode** | Client-side SVG QR rendering for tourist passes and browser camera barcode/QR scanning for gate staff. |
| **GIS Mapping** | **Leaflet + React-Leaflet + OpenStreetMap** | Open-source interactive monument maps without proprietary map API keys. |
| **Generative AI** | **Google Gemini REST API** | Powers conversational tourist guidance, storytelling, and itinerary planning with multi-key failover (`GEMINI_API_KEY`, `_1..3`) and deterministic offline fallbacks. |
| **Weather Data** | **Open-Meteo API** | Keyless 7-day meteorological forecasts used in comfort scoring and crowd prediction. |
| **ML Evaluation (Offline)** | **Python (`backend/ml/evaluate.py`)** | Offline benchmarking script operating on preserved historical SQLite snapshots in `backend/prisma/backups/`. |

---

## 5. Project Architecture

HeritageSmart is organized as a **Next.js 14 full-stack application** inside `frontend/`, where both UI pages and `/api/*` backend route handlers execute and connect directly to **MongoDB Atlas**. The `backend/` workspace holds shared CommonJS service modules, offline ML evaluation scripts, and automated integration test suites.

```mermaid
flowchart TD
    subgraph ClientLayer["Client Browser (Next.js 14 + React 18)"]
        UI_Public["Public & Tourist Pages (/, /home, /sites, /booking, /my-bookings)"]
        UI_Planner["AI Planner & Floating Assistant (/planner)"]
        UI_Staff["Gate Staff Scanner (/staff/scan)"]
        UI_Admin["Admin Console (/admin/*)"]
    end

    subgraph APILayer["Next.js Route Handlers (frontend/src/app/api/*)"]
        API_Auth["/api/auth/* (login, register, logout, me)"]
        API_Sites["/api/sites/*, /api/slots, /api/reviews, /api/user/saved-sites"]
        API_Bookings["/api/bookings (Atomic Reservation & Cancellation)"]
        API_Crowd["/api/crowd/[siteId], /api/live/[siteId], /api/entry, /api/best-time"]
        API_Staff["/api/staff/* (scan, scan/sync, search, walk-in, authorize-entry, stats)"]
        API_Admin["/api/admin/* (analytics, sustainability, model-evaluation, volunteers, clearance)"]
        API_AI["/api/assistant/* & /api/planner/*"]
    end

    subgraph ServiceLayer["Domain Services & Intelligence (frontend/src/lib/*)"]
        Svc_Data["destinationService, bookingService, userService, crowdService, reviewService, savedSitesService"]
        Svc_AI["gemini.js, conciergeEngine.js, conciergeStorageService.js, touristGuideEngine.js"]
        Svc_Crowd["crowdDataService.js, forecast.js, slotRecommender.js, alternatives.js, modelEvaluation.js"]
        Svc_Sec["auth.js (JWT + bcrypt), qrToken.js (HS256 QR), mongodb.js (Pool)"]
    end

    subgraph ExternalLayer["External APIs & Cloud Persistence"]
        Mongo[(MongoDB Atlas: heritagesmart)]
        Gemini["Google Gemini API"]
        OpenMeteo["Open-Meteo Weather API"]
    end

    UI_Public --> API_Sites
    UI_Public --> API_Bookings
    UI_Public --> API_Crowd
    UI_Planner --> API_AI
    UI_Staff --> API_Staff
    UI_Admin --> API_Admin

    APILayer --> ServiceLayer
    Svc_Data --> Svc_Sec
    Svc_Sec --> Mongo
    Svc_AI --> Mongo
    Svc_AI --> Gemini
    Svc_Crowd --> OpenMeteo
    Svc_Crowd --> Mongo
```

---

## 6. Folder Structure

```text
smart-tourism-platform/
├── .env.example                     # Root environment variable template
├── .gitignore                       # Root Git ignore rules
├── jsconfig.json                    # Root IDE path-alias configuration (@/* -> frontend/src/*)
├── package.json                     # Monorepo workspace scripts (dev, build, start, lint, test*)
├── README.md                        # Project documentation
│
├── frontend/                        # Production Next.js 14 Full-Stack App (UI + /api/* Backend)
│   ├── .env.example                 # Frontend environment template
│   ├── .gitignore                   # Next.js ignore rules (.next/, node_modules/, .env*)
│   ├── jsconfig.json                # Next.js path alias (@/* -> ./src/*)
│   ├── next.config.js               # Next.js configuration
│   ├── package.json                 # Frontend dependencies & scripts
│   ├── postcss.config.js            # PostCSS configuration
│   ├── tailwind.config.js           # Custom HeritageSmart Tailwind theme
│   ├── public/                      # Static assets, destination photography, PWA manifest
│   │   └── images/destinations/     # Curated heritage monument photography
│   └── src/
│       ├── middleware.js            # Route protection & role-based access control
│       ├── context/                 # AuthContext, ThemeContext, LanguageContext
│       ├── components/              # Reusable UI components & ui/ primitives
│       ├── lib/                     # MongoDB DAL, AI engines, crowd forecasting, auth, QR
│       │   └── assistant/           # Intent detection, destination recognition, Gemini provider
│       └── app/                     # Next.js App Router pages & /api/* route handlers
│           ├── api/                 # Backend REST API endpoints
│           ├── admin/               # Admin dashboard & analytics pages
│           ├── booking/[siteId]/    # 3-step guided booking wizard
│           ├── sites/               # Explorer (/sites) & 7-tab detail (/sites/[slug])
│           ├── staff/scan/          # Gate staff QR scanner & walk-in console
│           ├── planner/             # AI Itinerary & Ticket Booking Concierge
│           └── ...                  # /, /home, /explore, /live-crowd, /best-time, /map, /compare, /my-bookings, /saved-sites, /login, /register, /offline
│
├── backend/                         # Supporting Services, ML Benchmarking & Integration Tests
│   ├── .env.example                 # Backend environment template
│   ├── .gitignore                   # Node.js ignore rules
│   ├── package.json                 # Backend test scripts & dependencies
│   ├── ml/
│   │   ├── evaluate.py              # Offline Python benchmark script (reads archived SQLite)
│   │   └── results.json             # Saved evaluation metrics
│   ├── prisma/
│   │   └── backups/                 # Preserved historical SQLite pre/post-migration archives (inactive)
│   ├── src/
│   │   ├── config/                  # Backend configuration helpers
│   │   ├── services/                # CommonJS MongoDB service modules for tests/scripts
│   │   └── utils/                   # Shared backend utilities
│   └── tests/                       # Automated integration & flow test suites
│
├── docs/                            # Additional project & viva documentation
│   ├── PROJECT_STRUCTURE.md
│   ├── TEST_REPORT.md
│   └── VIVA_NOTES.md
│
└── scripts/                         # Utility, verification, and archived migration scripts
    └── archive/                     # Historical SQLite-to-MongoDB migration scripts
```

---

## 7. Setup & Installation Instructions

### Prerequisites
- **Node.js** v18.x, v20.x, v22.x, or v24.x
- **npm** v9.x or later
- A **MongoDB Atlas** cluster (database `heritagesmart`) with network access configured
- *(Optional)* A **Google Gemini API key** for live generative AI responses

### Local Development Setup

```bash
# 1. Clone the repository
git clone https://github.com/Ayushsameer/smartHeritage.git
cd smart-tourism-platform

# 2. Install workspace dependencies
npm install

# 3. Configure environment variables
# Copy frontend/.env.example to frontend/.env.local and fill in MONGODB_URI, JWT_SECRET, QR_SECRET, etc.

# 4. Start the Next.js development server (http://localhost:3000)
npm run dev
```

Or run directly inside `frontend/`:

```bash
cd frontend
npm install
npm run dev
```

Open **[http://localhost:3000](http://localhost:3000)** in your browser.

### Production Build & Deployment (Vercel)

Because Next.js App Router hosts both the frontend UI and all `/api/*` backend routes inside `frontend/`:

1. Import the repository on **Vercel**.
2. Set **Root Directory** to `frontend`.
3. Set **Framework Preset** to **`Next.js`** (keep Build Command and Output Directory overrides disabled).
4. Add all required environment variables in **Project Settings → Environment Variables** (ensure `NEXT_PUBLIC_APP_URL` is added as a **Config** variable, not a Secret).
5. In **MongoDB Atlas → Network Access**, allow **`0.0.0.0/0`** so Vercel serverless functions can connect.

---

## 8. Environment Configuration

Create `frontend/.env.local` (for local development) or configure these variables in your hosting provider:

| Variable | Required | Description |
| :--- | :--- | :--- |
| `MONGODB_URI` | **Yes** | MongoDB Atlas connection string (`mongodb+srv://...`). Never commit or expose this value. |
| `MONGODB_DB_NAME` | No | Target database name (defaults to `heritagesmart`). |
| `JWT_SECRET` | **Yes** | Signing key (32+ random characters) for `heritage_token` session JWTs (`HS256`). |
| `QR_SECRET` | **Prod: Yes** | Dedicated `HS256` signing key for admission QR tokens. In non-production, falls back to `JWT_SECRET` if unset. |
| `NEXT_PUBLIC_APP_URL` | **Yes** | Public base URL (e.g. `http://localhost:3000` locally or your Vercel URL in production). |
| `NODE_ENV` | Recommended | `development`, `production`, or `test`. |
| `ALLOW_DEMO_AUTH` | Dev Only | Set `"true"` in local development to allow `@demo.com` quick-login accounts. **Always rejected when `NODE_ENV=production`.** |
| `GEMINI_API_KEY` | Optional | Primary Google Gemini API key. If omitted or unavailable, deterministic ASI fallbacks activate automatically. |
| `GEMINI_API_KEY_1..3` | Optional | Additional failover keys used on `401`/`403` auth errors or `500`/`503` outages (not rotated on `429` rate limits). |
| `GEMINI_MODEL` | Optional | Preferred Gemini model (defaults in priority order starting from `gemini-3.6-flash` / `gemini-3.8-flash`). |

---

## 9. User Roles, Permissions & Demo Accounts

### Role-Based Access Control (RBAC)

| Role | Access Scope | Protected Routes |
| :--- | :--- | :--- |
| **`USER` (Tourist)** | Browse monuments, check forecasts, book/cancel slots, view QR passes, submit verified reviews (`USED` bookings), save sites, use AI Concierge. | `/booking/*`, `/my-bookings`, `/saved-sites`, `/planner` |
| **`VOLUNTEER` (Gate Staff)** | Access `/staff/scan`, scan & verify QR codes for their `assignedSiteId`, search visitors, authorize entry, and log walk-in/exit counts. | `/staff/*`, `/api/staff/*` |
| **`ADMIN` (Administrator)** | Full platform control: CRUD sites/tickets/slots, manage volunteers, view scan audit logs, monitor live crowd, view analytics/sustainability/model evaluation. | `/admin/*`, `/api/admin/*` |

### Local Development Demo Accounts

Available on `/login` when `NODE_ENV !== "production"` and `ALLOW_DEMO_AUTH="true"`:

| Role | Email | Password | Notes |
| :--- | :--- | :--- | :--- |
| **Tourist (`USER`)** | `user@demo.com` | `user123` | Standard tourist account with booking and planner access. |
| **Site Admin (`ADMIN`)** | `admin@demo.com` | `admin123` | Full administrative access across all 16 destinations. |
| **Gate Staff (`VOLUNTEER`)** | `volunteer.taj@demo.com` | `volunteer123` | Assigned to Taj Mahal gate turnstile verification. |

*(Additional demo staff/user records may exist in the seeded `users` collection; production environments strictly disable demo login.)*

---

## 10. Complete Application Workflows

### Ticket Booking & Seat Reservation Workflow

```mermaid
sequenceDiagram
    actor Tourist
    participant UI as Booking Wizard (/booking/[siteId])
    participant API as POST /api/bookings
    participant Auth as lib/auth.js
    participant Svc as lib/bookingService.js
    participant QR as lib/qrToken.js
    participant DB as MongoDB Atlas

    Tourist->>UI: Select Date, TimeSlot & Ticket Quantities (1–10)
    UI->>API: POST /api/bookings { siteId, slotId, items }
    API->>Auth: getCurrentUser() (verify httpOnly JWT cookie)
    API->>Svc: Validate site, slot & ticketTypes in MongoDB
    API->>Svc: incrementSlotBooked(slotId, totalTickets)
    Svc->>DB: Atomic findOneAndUpdate ($inc booked, capacity guard)
    alt Insufficient Capacity
        DB-->>API: Null / Conflict
        API-->>UI: HTTP 409/400 Capacity Error
    else Seats Reserved
        API->>QR: generateQrToken({ bookingCode, siteId, slotId, totalTickets })
        API->>Svc: createBooking({ ..., qrToken, status: "CONFIRMED" })
        Svc->>DB: Insert document into bookings collection
        API-->>UI: HTTP 201 { booking, qrToken }
        UI-->>Tourist: Render Digital Pass + QR Code
    end
```

### Cancellation & Seat Release Workflow
When a tourist or admin sends `PATCH /api/bookings` to cancel a `CONFIRMED` booking, the route updates the booking status to `CANCELLED` and atomically decrements `booked` seats on the corresponding `time_slots` document in MongoDB.

---

## 11. Database Architecture & MongoDB Collections

HeritageSmart uses **MongoDB Atlas** (`heritagesmart` database) as its **single source of truth**. SQLite and Prisma have been completely removed from active application runtime code and dependencies.

- **Connection Pooling (`frontend/src/lib/mongodb.js`)**: Caches the `MongoClient` and `Db` instance on `globalThis` (`_mongoClient`, `_mongoDb`) to prevent connection exhaustion across Next.js hot reloads and Vercel serverless invocations.
- **32-Bit Integer ID Allocation (`counters` collection)**: Domain services (`destinationService.js`, `bookingService.js`, `crowdService.js`, `reviewService.js`, `userService.js`) use atomic `findOneAndUpdate({ _id: "<entity>_id" }, { $inc: { seq: 1 } }, { upsert: true })` on `counters` (guarded against max existing `id` and 32-bit signed integer limits) to preserve clean numeric primary IDs alongside MongoDB `_id`.

### MongoDB Collections Inventory

| Collection | Description | Key Fields & Embedded Data |
| :--- | :--- | :--- |
| `users` | Tourist, Volunteer, and Admin accounts | `id`, `name`, `email`, `password` (bcrypt), `role`, `assignedSiteId`, `assignedGate`, `isActive`, `createdAt` |
| `destinations` | 16 heritage monuments | `id`, `slug`, `name`, `city`, `state`, `latitude`, `longitude`, `category`, `isUnesco`, `maxCapacity`, `dataMode`, accessibility flags, **embedded `historyEvents[]`**, **embedded `ticketTypes[]`** |
| `ticket_types` | Normalized ticket tariff tiers | `id`, `siteId`, `name`, `price`, `category` |
| `time_slots` | Scheduled entry windows | `id`, `siteId`, `date` (`YYYY-MM-DD`), `startTime`, `endTime`, `capacity`, `booked`, `checkedIn` |
| `bookings` | Tourist reservations & passes | `id`, `bookingCode` / `bookingRef`, `userId`, `siteId`, `slotId`, `qrToken`, `totalAmount`, `status` (`CONFIRMED`/`USED`/`CANCELLED`), `checkedInAt`, `checkedInById`, **embedded `items[]`**, optional `user`/`site`/`slot` summaries |
| `scan_logs` | Gate verification audit trail | `id`, `bookingId`, `volunteerId`, `siteId`, `result`, `message`, `volunteer`, `timestamp` |
| `entry_logs` | Turnstile entry/exit telemetry | `id`, `siteId`, `type` (`ENTRY`/`EXIT`), `source` (`SIMULATED`/`SCAN`/`WALK_IN`/`MANUAL`/`STAFF_CLEARANCE`), `gate`, `timestamp` |
| `crowd_history` | Historical hourly occupancy dataset | `id`, `siteId`, `date`, `hour`, `dayOfWeek`, `isWeekend`, `isHoliday`, `season`, `temperature`, `rain`, `occupancyPercent` |
| `reviews` | Verified visitor ratings & feedback | `id`, `userId`, `siteId`, `cleanliness`, `crowdManagement`, `facilities`, `rating`, `comment`, `createdAt` |
| `saved_sites` | User-bookmarked monuments | `userId`, `slug`, `savedAt` |
| `chat_conversations` | AI Concierge session metadata | `id`/`_id`, `userId`, `title`, `relatedSiteId`, `relatedBookingRef`, `bookingStatus`, `messageCount`, `lastMessage`, `updatedAt` |
| `chat_messages` | AI Concierge message history | `id`, `conversationId`, `role` (`user`/`assistant`), `content`, `metadata`, `timestamp` |
| `saved_plans` | Persisted AI itineraries & drafts | `id`/`_id`, `userId`, `conversationId`, `title`, `siteSlug`, `siteName`, `targetDate`, `timeSlot`, `visitorSummary`, `crowdRecommendation`, `relatedBookingCode` |
| `counters` | Atomic integer ID sequences | `_id` (`<collection>_id`), `seq` |

---

## 12. Entity Relationships & Database Diagrams

```mermaid
erDiagram
    USERS ||--o{ BOOKINGS : "places (userId)"
    USERS ||--o{ BOOKINGS : "checks_in (checkedInById)"
    USERS ||--o{ SCAN_LOGS : "records (volunteerId)"
    USERS ||--o{ REVIEWS : "writes (userId)"
    USERS ||--o{ SAVED_SITES : "bookmarks (userId)"
    USERS ||--o{ CHAT_CONVERSATIONS : "owns (userId)"
    USERS ||--o{ SAVED_PLANS : "saves (userId)"

    DESTINATIONS ||--o{ TICKET_TYPES : "offers (siteId)"
    DESTINATIONS ||--o{ TIME_SLOTS : "schedules (siteId)"
    DESTINATIONS ||--o{ BOOKINGS : "receives (siteId)"
    DESTINATIONS ||--o{ ENTRY_LOGS : "logs (siteId)"
    DESTINATIONS ||--o{ CROWD_HISTORY : "archives (siteId)"
    DESTINATIONS ||--o{ SCAN_LOGS : "audits (siteId)"
    DESTINATIONS ||--o{ REVIEWS : "rated_in (siteId)"
    DESTINATIONS ||--o{ USERS : "assigned_to (assignedSiteId)"

    TIME_SLOTS ||--o{ BOOKINGS : "reserves (slotId)"
    BOOKINGS ||--o{ SCAN_LOGS : "verified_by (bookingId)"
    CHAT_CONVERSATIONS ||--o{ CHAT_MESSAGES : "contains (conversationId)"

    DESTINATIONS {
        int id PK
        string slug UK
        string name
        string city
        string state
        int maxCapacity
        string dataMode
        array historyEvents "Embedded subdocuments"
        array ticketTypes "Embedded tariff tiers"
    }

    BOOKINGS {
        int id PK
        string bookingCode UK
        int userId FK
        int siteId FK
        int slotId FK
        string qrToken
        float totalAmount
        string status "CONFIRMED | USED | CANCELLED"
        array items "Embedded BookingItem[]"
    }

    TIME_SLOTS {
        int id PK
        int siteId FK
        string date
        string startTime
        string endTime
        int capacity
        int booked
        int checkedIn
    }

    USERS {
        int id PK
        string name
        string email UK
        string password
        string role "USER | VOLUNTEER | ADMIN"
        int assignedSiteId FK
        string assignedGate
        boolean isActive
    }
```

---

## 13. REST API Reference

All routes are implemented as Next.js App Router handlers under `frontend/src/app/api/`.

### Authentication
| Endpoint | Methods | Access | Purpose |
| :--- | :--- | :--- | :--- |
| `/api/auth/register` | `POST` | Public | Register a new `USER` account (hashes password with `bcryptjs`). |
| `/api/auth/login` | `POST` | Public | Authenticate credentials and set `httpOnly` `heritage_token` cookie. |
| `/api/auth/logout` | `POST` | Public | Clear `heritage_token` session cookie. |
| `/api/auth/me` | `GET` | Public | Return active decoded user session or `null`. |

### Destinations, Slots, Crowd & Reviews
| Endpoint | Methods | Access | Purpose |
| :--- | :--- | :--- | :--- |
| `/api/sites` | `GET`, `POST` | Public (`GET`) / `ADMIN` (`POST`) | List all 16 destinations with Indian Adult starting price and live crowd state; create new site. |
| `/api/sites/[slug]` | `GET`, `PUT`, `DELETE` | Public (`GET`) / `ADMIN` (`PUT`/`DELETE`) | Retrieve single destination with `historyEvents` & `ticketTypes`; update or delete site. |
| `/api/sites/[slug]/alternatives` | `GET` | Public | Intent-aware nearby alternative destinations ranked by affinity, crowd relief, distance, and feasibility. |
| `/api/slots` | `GET`, `POST` | Public (`GET`) / `ADMIN` (`POST`) | Query time slots by `siteId` & `date`; create single or bulk date-range slots. |
| `/api/crowd/[siteId]` | `GET` | Public | Compute hourly crowd forecast (8 AM – 6 PM) and recommended 2-hour window. |
| `/api/live/[siteId]` | `GET` | Public | Polled live telemetry: current inside count, occupancy %, today's entries/exits, verified scans. |
| `/api/entry` | `POST` | Public / Scanner | Record turnstile `ENTRY` or `EXIT` event in `entry_logs`. |
| `/api/best-time` | `GET` | Public | Multi-day crowd & weather suitability recommendations across monuments. |
| `/api/reviews` | `GET`, `POST` | Public (`GET`) / Verified `USER` (`POST`) | Fetch destination reviews; submit review (enforces `USED` booking verification). |
| `/api/user/saved-sites` | `GET`, `POST`, `DELETE` | Authenticated `USER` | Manage user-bookmarked heritage destinations (`saved_sites`). |

### Bookings
| Endpoint | Methods | Access | Purpose |
| :--- | :--- | :--- | :--- |
| `/api/bookings` | `GET`, `POST`, `PATCH` | Authenticated (`USER`/`ADMIN`) | Fetch user bookings (or `?all=true` for Admin); create atomic reservation + QR token; cancel booking & release seats. |

### Gate Staff Operations
| Endpoint | Methods | Access | Purpose |
| :--- | :--- | :--- | :--- |
| `/api/staff/scan` | `POST` | `VOLUNTEER` / `ADMIN` | Verify QR JWT or booking code (signature, status, site, date, slot window, anti-duplicate), mark `USED`, log `scan_logs` & `entry_logs`. |
| `/api/staff/scan/sync` | `POST` | `VOLUNTEER` / `ADMIN` | Synchronize offline-queued gate scans to MongoDB Atlas. |
| `/api/staff/authorize-entry` | `POST` | `VOLUNTEER` / `ADMIN` | Authorize verified gate admission and update entry telemetry. |
| `/api/staff/search` | `GET` | `VOLUNTEER` / `ADMIN` | Search visitors/bookings by reference, name, or email (scoped to `volunteer.assignedSiteId`). |
| `/api/staff/walk-in` | `POST` | `VOLUNTEER` / `ADMIN` | Log walk-in entries or exits directly to `entry_logs`. |
| `/api/staff/stats` | `GET` | `VOLUNTEER` / `ADMIN` | Retrieve volunteer gate profile, today's scan counts, and recent scans. |

### Admin Operations & Analytics
| Endpoint | Methods | Access | Purpose |
| :--- | :--- | :--- | :--- |
| `/api/admin/analytics` | `GET` | `ADMIN` | Diurnal footfall curves, weekday vs weekend demand, and no-show rates. |
| `/api/admin/sustainability` | `GET` | `ADMIN` | Regional city tourism pressure and carrying-capacity redistribution insights. |
| `/api/admin/model-evaluation` | `GET` | `ADMIN` | Chronological hold-out MAE/RMSE/MAPE evaluation from MongoDB `crowd_history`. |
| `/api/admin/scan-history` | `GET` | `ADMIN` | Filterable audit log of all gate scans across monuments and volunteers. |
| `/api/admin/volunteers` | `GET`, `POST`, `PUT` | `ADMIN` | Create, update gate/site assignment, and toggle active status for `VOLUNTEER` accounts. |
| `/api/admin/sites/mode` | `PUT` | `ADMIN` | Switch site telemetry mode (`SIMULATED`, `REAL`, `HYBRID`). |
| `/api/admin/clearance` | `POST` | `ADMIN` | Administrative gate/occupancy clearance action logged to `entry_logs`. |

### AI Assistant & Planner
| Endpoint | Methods | Access | Purpose |
| :--- | :--- | :--- | :--- |
| `/api/assistant/chat` | `POST` | Public | Floating AI Tourist Guide conversational endpoint (English, Hindi, Hinglish). |
| `/api/assistant/history` | `GET`, `DELETE` | Authenticated / Session | Retrieve or clear assistant chat history. |
| `/api/assistant/storyteller` | `POST` | Public | Generate curated monument historical storytelling (`storytellerEngine.js`). |
| `/api/assistant/tts` | `POST` | Public | Audio narration synthesis helper for accessibility/guide playback. |
| `/api/planner/concierge` | `POST` | Authenticated `USER` | Multi-turn AI Ticket Booking & itinerary concierge backed by Gemini + MongoDB. |
| `/api/planner/generate` | `POST` | Authenticated `USER` | Generate structured 1–3 day heritage itinerary. |
| `/api/planner/conversations` | `GET`, `POST` | Authenticated `USER` | List or create persistent concierge conversations (`chat_conversations`). |
| `/api/planner/conversations/[id]` | `GET`, `PATCH`, `DELETE` | Authenticated `USER` | Load messages, rename, or delete a conversation (`chat_messages`). |
| `/api/planner/saved-plans` | `GET`, `POST` | Authenticated `USER` | List or save heritage trip plans (`saved_plans`). |
| `/api/planner/saved-plans/[id]` | `GET`, `PATCH`, `DELETE` | Authenticated `USER` | Retrieve, update, or delete a saved plan. |

---

## 14. Authentication & Security Architecture

```mermaid
flowchart LR
    Client["Client Browser"] -->|POST /api/auth/login| LoginAPI["Login Handler"]
    LoginAPI -->|Lookup email| MongoUsers[("MongoDB: users")]
    LoginAPI -->|bcrypt.compare| Bcrypt["bcryptjs (10 salt rounds)"]
    Bcrypt -->|Valid| SignJWT["jwt.sign (HS256, 7d)"]
    SignJWT -->|Set httpOnly, SameSite=Lax cookie| Client
    Client -->|Subsequent Requests + heritage_token| Middleware["Next.js middleware.js & getCurrentUser()"]
    Middleware -->|Verify HS256 + Role Check| Protected["Protected Page / API Route"]
```

Key security controls verified in `frontend/src/lib/auth.js`, `qrToken.js`, and `gemini.js`:
- **`httpOnly` Cookie Storage**: `heritage_token` cannot be read by client-side JavaScript, mitigating XSS token theft. `secure: true` is automatically enforced when `NODE_ENV === "production"`.
- **Strict Algorithm Enforcement**: Both session JWTs (`auth.js`) and QR tokens (`qrToken.js`) enforce `HS256` verification to prevent algorithm confusion attacks.
- **No Hardcoded Secrets**: Missing `JWT_SECRET` (or missing `QR_SECRET` in production) throws an explicit configuration error rather than falling back to a default key.
- **Production Demo Lockout**: `ALLOW_DEMO_AUTH` is strictly ignored in production (`NODE_ENV === "production"`), ensuring `@demo.com` quick logins are never accepted on live deployments.
- **Credential Redaction**: `redactSecrets()` in `gemini.js` strips API keys (`AIza...`, `key=...`) and bearer tokens before logging or returning error messages.

---

## 15. Crowd Prediction & ML Methodology

### Crowd Data Flow

```mermaid
flowchart LR
    Hist[("MongoDB: crowd_history\n(15,840 records)")] --> Forecast["forecast.js\n(Hourly Curve + Confidence Band)"]
    Profiles["destinationProfiles.js\n(Diurnal Baselines & Schedules)"] --> Forecast
    Festivals["festivalCalendar.js\n(Gazetted & Pilgrimage Surges)"] --> Forecast
    Weather["weather.js\n(Open-Meteo 7-Day Forecast)"] --> Forecast

    EntryLogs[("MongoDB: entry_logs")] --> CrowdData["crowdDataService.js\n(Live Occupancy State)"]
    Forecast --> CrowdData
    OpState["siteOperatingService.js\n(Asia/Kolkata Open/Close)"] --> CrowdData

    CrowdData --> UI["/api/sites, /api/live/[siteId], /api/crowd/[siteId]"]
    Hist --> Eval["modelEvaluation.js\n(/admin/model-evaluation)"]
```

- **Production Forecasting (`frontend/src/lib/forecast.js`)**: Computes hourly occupancy curves (8:00 AM – 6:00 PM) with 90% confidence intervals by combining destination-specific diurnal profiles, Indian festival/holiday surge multipliers, seasonal tourism factors, archival `crowd_history` baselines, and Open-Meteo weather comfort dampeners.
- **Online Model Evaluation (`frontend/src/lib/modelEvaluation.js`)**: Reads chronological `crowd_history` documents from MongoDB Atlas and runs a strict **80/20 chronological train/test split** (preventing future data leakage) comparing:
  1. *Historical Mean Baseline* (`(siteId, dayOfWeek, hour)` empirical average)
  2. *Multi-Factor Statistical Model* (diurnal curves + holiday/weekend/weather factors)
  3. *ML Approximation* (tree-ensemble surrogate with temperature and harmonic hour features)
- **Offline Python Benchmark (`backend/ml/evaluate.py`)**: Standalone evaluation script operating on the archived SQLite snapshot in `backend/prisma/backups/` and outputting `backend/ml/results.json`.

---

## 16. QR Ticket & Gate Verification Architecture

```mermaid
sequenceDiagram
    actor Tourist
    participant Pass as Digital Pass (/my-bookings)
    actor Marshal as Gate Marshal
    participant Scanner as Scanner UI (/staff/scan)
    participant ScanAPI as POST /api/staff/scan
    participant DB as MongoDB Atlas

    Tourist->>Pass: Displays Signed QR Code (HS256 JWT)
    Tourist->>Marshal: Presents QR Pass at Turnstile
    Marshal->>Scanner: Scans QR (html5-qrcode) or enters Booking Code
    Scanner->>ScanAPI: POST /api/staff/scan { token }
    ScanAPI->>ScanAPI: 1. verifyQrToken(token) [HS256 signature]
    ScanAPI->>DB: Fetch booking & volunteer (assignedSiteId)
    Note over ScanAPI,DB: 2. Check status != CANCELLED<br/>3. Check status != USED (anti-duplicate)<br/>4. Check booking.siteId == volunteer.assignedSiteId<br/>5. Check booking date == today (Asia/Kolkata)<br/>6. Check current time within slot window (+/- grace)<br/>7. Check site operating state
    alt Validation Fails
        ScanAPI->>DB: Insert scan_logs (INVALID / ALREADY_USED / WRONG_SITE / etc.)
        ScanAPI-->>Scanner: HTTP 400/403 { success: false, result, message }
    else All Checks Pass
        ScanAPI->>DB: Update booking (status = USED, checkedInAt, checkedInById)
        ScanAPI->>DB: Increment time_slots.checkedIn (+totalTickets)
        ScanAPI->>DB: Insert entry_logs (type: ENTRY, source: SCAN)
        ScanAPI->>DB: Insert scan_logs (result: ALLOWED)
        ScanAPI-->>Scanner: HTTP 200 { success: true, result: ALLOWED }
    end
```

- Supports **offline-first resilience** via `offlineVerify.js` and `/api/staff/scan/sync` so gate staff can queue scans during brief connectivity drops and synchronize them to MongoDB Atlas once reconnected.

---

## 17. AI Concierge & AI Ticket Booking Architecture

- **Orchestration (`frontend/src/lib/gemini.js`)**: Routes generative prompts through Google Gemini models in priority order (`GEMINI_MODEL` / `gemini-3.6-flash` → `gemini-3.8-flash` → `gemini-3-flash-preview` → `gemini-flash-latest`), with controlled key failover only on `401`/`403` or `500`/`503` outages (never bypassing `429` rate limits).
- **Deterministic Fallback**: If no Gemini key is configured or the API is unreachable, `conciergeEngine.js`, `touristGuideEngine.js`, and `lib/assistant/*` seamlessly fall back to verified ASI monument dossiers, live MongoDB slot/crowd queries, and deterministic itinerary builders.
- **Persistent Memory (`frontend/src/lib/conciergeStorageService.js`)**:
  - Stores multi-turn sessions in `chat_conversations` and individual messages in `chat_messages`.
  - Persists structured draft and completed trip itineraries in `saved_plans`, linked to `userId`, `siteSlug`, `targetDate`, `timeSlot`, and `relatedBookingCode`.

---

## 18. Limitations & Edge Cases

1. **Simulated Telemetry vs Physical Hardware**: Monument turnstile counts in `SIMULATED` / `HYBRID` modes use diurnal curves (`liveSimulator.js`) rather than physical RFID/optical turnstile hardware. Live verified gate scans (`SCAN`, `WALK_IN`) are tracked separately in `entry_logs` and surfaced via `DataSourceBadge`.
2. **Short Polling vs Push Streams**: Live occupancy updates poll `/api/live/[siteId]` every ~3.5 seconds (pausing when the tab is hidden) rather than using WebSockets or Server-Sent Events, prioritizing compatibility with serverless hosting (Vercel).
3. **Academic Ticketing Simulation**: Ticket reservations generate verifiable digital passes and update MongoDB seat quotas without integrating a live commercial payment gateway (Razorpay/Stripe).
4. **Serverless Connection Pooling & Cold Starts**: On serverless platforms like Vercel, initial cold-start requests establish a pooled connection to MongoDB Atlas (`mongodb.js`), requiring `0.0.0.0/0` network access on Atlas.
5. **Regex Search Scaling**: Gate staff visitor search (`/api/staff/search`) uses case-insensitive MongoDB `$regex` matching; while instantaneous at current dataset sizes, large-scale production deployments would benefit from MongoDB Atlas Search or dedicated text indexes.
6. **Legacy Folder Context**: `backend/prisma/backups/` retains historical pre/post-migration SQLite archives solely for the offline Python script `backend/ml/evaluate.py`; active runtime code never reads SQLite or Prisma.

---

## 19. Future Scope

1. **Physical IoT Turnstile Integration**: Direct ESP32 / Raspberry Pi optical & QR hardware turnstiles posting real-time events to `/api/entry`.
2. **Commercial Payment Gateway**: Integration with Razorpay or Stripe UPI/card checkout before finalizing `CONFIRMED` bookings.
3. **Live ML Model Serving**: Replacing heuristic/surrogate crowd curves with a continuously retrained Python XGBoost/LSTM microservice.
4. **WebSocket / SSE Telemetry**: Event-driven real-time occupancy broadcasts to admin and gate staff consoles.
5. **Expanded Multilingual Audio Guides**: Offline-capable regional Indian language audio narration across all 16 monuments.

---

## 20. Visual Assets & Documentation

- **Curated Destination Photography**: Stored in `frontend/public/images/destinations/` and mapped via `frontend/src/lib/destinationPhotos.js` across all 16 heritage sites.
- **Additional Project Documentation**:
  - [docs/PROJECT_STRUCTURE.md](docs/PROJECT_STRUCTURE.md)
  - [docs/TEST_REPORT.md](docs/TEST_REPORT.md)
  - [docs/VIVA_NOTES.md](docs/VIVA_NOTES.md)
