# HeritageSmart – Smart Tourism Platform
> **B.Tech Computer Science & Engineering (3rd Year Academic Project)**  
> *A full-stack, real-time smart tourism management system for Indian heritage destinations.*

---

## 1. Project Overview & Motivation

India’s iconic monuments and heritage destinations—such as the **Taj Mahal**, **Red Fort**, and **Amer Fort**—frequently experience severe overtourism, unmanaged queues, and sudden overcrowding spikes during peak weekend hours. Traditional ticketing systems sell passes without regard to instantaneous site capacity, leading to stampede risks, degradation of historical masonry, and poor tourist experiences.

**HeritageSmart** is an intelligent web platform that solves this challenge by integrating:
1. **Dynamic Crowd Forecasting**: Hourly predictive footfall curves (8:00 AM – 6:00 PM) identifying optimal low-density visiting windows.
2. **Time-Slot Admission Scheduling**: Regulated booking windows with seat quota caps, eliminating physical queues.
3. **Simulated Real-Time Gate Telemetry**: IoT-ready turnstile entry/exit logging with live 3.5-second polling and real-time trend charts.
4. **Digital QR Code E-Passes**: Instant scannable verification for gate marshals.
5. **Administrative Incident Management**: Multi-destination telemetry console with automatic **>85% critical crowd red alerts**.

---

## 2. Key Features

- **Responsive Role-Based Sidebar Layout (`components/Sidebar.jsx`)**:
  - Automatically adapts navigation menus based on `user.role` from `AuthContext` (Tourist menu for `USER`, Admin menu for `ADMIN`).
  - **Tourist Menu**: Home, All Sites, Live Crowd, My Bookings, Saved Sites, Best Time to Visit, Map View, Compare Sites.
  - **Admin Menu**: Dashboard, Manage Sites, Ticket Types, Time Slots, Live Monitor, All Bookings, Revenue, Users.
  - Grouped under clear section headings (*Explore*, *My Account*, *Tools* / *Overview*, *Management*, *Operations & Users*).
  - Desktop collapsible to icon-only mode with state persisted in `localStorage`.
  - Mobile slide-in drawer with hamburger menu, focus trap, and Escape key dismissal.
  - Active link indicator via Next.js `usePathname()`.
  - Live red alert badge pulsating on *"Live Crowd"* and *"Live Monitor"* when any site is above 85% capacity.
  - Mini widget: *"Least crowded site right now"* with `CrowdBadge`.
  - Bottom controls: user profile card, dark mode toggle, English/Hindi language toggle, and logout button.

- **Home Page**:
  - Hero search and filter bar.
  - *"Least Crowded Right Now"* section dynamically surfacing sites below 35% occupancy.
  - Featured destination directory with live crowd density badges and starting prices.
- **Destination Explorer (`/sites`)**:
  - Live client-side search across destination name, city, state, and dynasty.
  - Multi-faceted filters for State, Category (FORT, TEMPLE, MONUMENT, PALACE), UNESCO status, and Crowd Level.
  - Sort by Name, Price, or Instant Occupancy using React `useMemo`.
- **Destination Detail Page (`/sites/[slug]`) – 7 Interactive Tabs**:
  1. **Overview**: High-resolution gallery, key facts, visiting hours, and visitor tips (photography, dress code, security).
  2. **History**: Cultural narrative paired with an interactive vertical chronological milestone timeline.
  3. **Tickets**: ASI-aligned tier pricing (Indian Adult, Foreign Tourist, Student, Child) with instant booking CTA.
  4. **Crowd Forecast**: 8 AM to 6 PM color-coded bar chart with highlight for the best 2-hour visit window.
  5. **Time Slots**: 7-day date selector with capacity meters and status pills (*Available*, *Filling Fast*, *Sold Out*).
  6. **Live Stats**: Real-time counter of visitors currently inside, occupancy %, today's entry/exit counts, and a 30-point live line chart updating every ~3.5s.
  7. **Map & GIS**: SSR-safe interactive Leaflet OpenStreetMap with custom coordinates marker and directions.
- **3-Step Guided Booking Wizard (`/booking/[siteId]`)**:
  - Step progress indicator with back/forward navigation.
  - Step 1: Select date and available time slot (prevents overselling full slots).
  - Step 2: Configure ticket quantities with live price calculation (strict cap of max 10 tickets per booking).
  - Step 3: Atomic database reservation using **Prisma Transactions** and instant QR code generation via `qrcode.react`.
- **Tourist Reservations Portal (`/my-bookings`)**:
  - Digital admission tickets with printable/scannable QR codes and booking codes.
- **Administrative Portal (`/admin/*`)**:
  - **Dashboard**: Aggregate KPIs (Total Reservations, Total Revenue, Today's Footfall, Monitored Turnstiles) and recent bookings table.
  - **Manage Sites**: Complete CRUD interface for heritage destinations.
  - **Manage Slots**: Automated bulk slot generator for custom date ranges.
  - **Live Crowd Monitor**: Real-time multi-site table with automatic **Red Alert** when occupancy exceeds 85%, plus interactive **+1 In / +1 Out** turnstile simulation buttons for viva demonstration.

### Novelty Features (Smart Intelligence Layer)
- **Predictive Crowd Intelligence (`lib/forecast.js`)**:
  - Recency-weighted multi-factor statistical model combining 90 days of synthetic historical records, gazetted Indian festival calendars, seasonal tourism waves, and meteorological dampeners.
  - Generates 90% confidence prediction intervals (`minPercent` to `maxPercent`) and optimal 2-hour low-crowd visit windows.
- **Smart Time-Slot Recommendation Engine (`lib/slotRecommender.js`)**:
  - Multi-objective linear scoring algorithm balancing crowd avoidance ($w=0.50$), seat availability ($w=0.20$), ambient weather comfort ($w=0.15$), and tourist preference ($w=0.15$).
  - Highlights top 3 slots with plain-language viva-explainable justifications and "Green Hour" nudges.
- **Meteorological Intelligence & Weather Strip (`lib/weather.js` & `components/WeatherStrip.jsx`)**:
  - Live 7-day forecast via Open-Meteo API (free, zero API keys required) with 1-hour in-memory cache and offline climate fallback.
  - Outdoor Comfort Score (15–100) factoring in temperature extremes and precipitation probability.
- **Crowd-Aware Alternative Destinations (`lib/alternatives.js`)**:
  - Automatically triggered when monument occupancy exceeds 60% or when slots fill up.
  - Recommends top 3 nearby cultural alternatives using Haversine spherical distance, crowd delta, and architectural similarity with direct comparison shortcuts.
- **Sustainable Heritage Tourism Dashboard (`/admin/sustainability`)**:
  - Evaluates regional city pressure (Agra, Delhi, Jaipur, Amritsar) and flags over-congested (>80%) vs under-utilized (<40%) monuments with visitor redistribution proposals.
- **Model Evaluation & Benchmarking Console (`/admin/model-evaluation`)**:
  - Real-time empirical evaluation comparing Historical Baseline vs Production Multi-Factor JS Model vs ML Ensemble.
  - Demonstrates **55% error reduction (MAE ±6.2% vs Baseline ±13.8%)** on hold-out test series with 24-point validation charts.
- **Executive Operations Analytics (`/admin/analytics`)**:
  - Visualizes diurnal footfall surges (8:00 AM – 6:00 PM), weekday vs weekend activity index, and turnstile no-show rates.
- **Multi-Day AI Itinerary Planner (`/planner`)**:
  - Nearest-neighbour sequence generator tailoring 1-3 day heritage routes by starting city, budget tier, interests, and kid-friendliness.
- **Verified Post-Visit Reviews (`components/VerifiedReviews.jsx`)**:
  - Strict verification gate permitting feedback on Cleanliness, Crowd Management, and Facilities only from verified visitors who attended the monument.
- **Floating AI Heritage Assistant (`components/HeritageAssistant.jsx`)**:
  - Interactive knowledge assistant answering questions exclusively from verified ASI database facts with transparent source attribution.

---

## 3. Technology Stack

| Layer | Technology | Justification |
| :--- | :--- | :--- |
| **Framework** | **Next.js 14 (App Router)** | Modern hybrid SSR/CSR architecture, file-based routing, and route handlers. |
| **Language** | **JavaScript (ES6+)** | Accessible, intermediate-friendly, and easy to explain during academic evaluation. |
| **Styling** | **Tailwind CSS** | Custom sandstone/terracotta heritage palette, responsive mobile-first UI, and Dark Mode. |
| **Icons** | **Lucide React** | Clean, accessible SVG iconography. |
| **Charts** | **Recharts** | Declarative charting for hourly crowd forecast bars and real-time live visitor lines. |
| **Database** | **SQLite with Prisma ORM** | Zero-configuration local database requiring no cloud credentials or Docker. |
| **Authentication** | **JWT in httpOnly Cookie** | Stateless, secure authentication with role authorization (`USER` vs `ADMIN`). |
| **Password Security** | **bcryptjs** | Industry-standard salted password hashing. |
| **QR Code Engine** | **qrcode.react** | SVG QR code generator for digital turnstile passes. |
| **GIS Mapping** | **Leaflet + OpenStreetMap** | Free, open-source tile map requiring no API keys. |
| **Real-Time Data** | **Short Polling (3.5s)** | Robust, lightweight polling via custom `useLiveStats` hook with automatic background pausing. |

---

## 4. Setup & Installation Instructions

The project is structured with a decoupled **Frontend and Backend Separation**:
- `frontend/`: Next.js 14 App Router, UI, PWA Service Worker & Route Handlers
- `backend/`: Prisma ORM schema, SQLite database, ML evaluation, and automated E2E tests

### Prerequisites
- Node.js (v18.x, v20.x, v22.x, or v24.x)
- npm (v9.x or later)

### Option A: Quickstart from Root (Recommended)
```bash
# 1. Install dependencies
npm install

# 2. Seed demonstration database (8 destinations, 288 slots, accounts, QR tokens)
npm run seed

# 3. Start development server (serves on http://localhost:3000)
npm run dev

# 4. Run automated test suites (in a separate terminal)
npm test
npm run test:scan
```

### Option B: Running Frontend and Backend Separately
```bash
# Frontend:
cd frontend
npm run dev      # Starts Next.js on http://localhost:3000

# Backend:
cd backend
npm run seed     # Seeds SQLite database
npm test         # Runs automated E2E test suite
npm run test:scan# Runs QR code & turnstile verification tests
```
Open **[http://localhost:3000](http://localhost:3000)** in your browser.

---

## 5. Demo Credentials & Viva Test Passcodes

### User Accounts
| Role | Email | Password | Permissions & Scope |
| :--- | :--- | :--- | :--- |
| **Tourist (User)** | `user@demo.com` | `user123` | Browse destinations, filter by crowd level, reserve slots, view signed QR passes, cancel reservations. |
| **Gate Volunteer (Taj Mahal)** | `volunteer.taj@demo.com` | `volunteer123` | Turnstile admission scanner (`/staff/scan`) assigned to Taj Mahal (East Gate Turnstile A), walk-in logging. |
| **Gate Volunteer (Red Fort)** | `volunteer.redfort@demo.com` | `volunteer123` | Turnstile admission scanner (`/staff/scan`) assigned to Red Fort (Lahori Gate Turnstile), walk-in logging. |
| **Site Administrator** | `admin@demo.com` | `admin123` | Executive dashboard, CRUD destinations, bulk slot generator, volunteer management, scan audit log, live monitor. |

*Note: The login page includes convenient one-click demo credentials filling buttons.*

### Instant Viva Demo Passcodes (Testable on `/staff/scan`)
| Booking Reference | Destination | Test Scenario | Expected Turnstile Result |
| :--- | :--- | :--- | :--- |
| **`HS-TAJ-7711`** | Taj Mahal | Valid Active Admission (Today's Window) | **ALLOWED - 3 Tickets** (Green card, turnstile opens, entries logged) |
| **`HS-TAJ-8822`** | Taj Mahal | Anti-Duplicate Re-entry Attempt | **ALREADY_USED** (Red card: previously scanned at East Gate) |
| **`HS-RED-3344`** | Red Fort | Wrong Destination Attempt | **WRONG_SITE** (Red card: valid for Red Fort, not Taj Mahal) |
| **`HS-TAJ-9900`** | Taj Mahal | Revoked / Cancelled Reservation | **CANCELLED** (Red card: reservation was cancelled) |
| *(Any Corrupted String)* | Any | Tampered Cryptographic Signature | **INVALID** (Red card: tampered cryptographic signature) |

---

## 6. Ticket QR & Volunteer Scan Architecture

```mermaid
sequenceDiagram
    actor Tourist
    participant Browser as Tourist Client (/my-bookings)
    participant API as Booking API (/api/bookings)
    participant DB as SQLite (Prisma DB)
    actor Volunteer as Gate Marshal
    participant Scanner as Mobile Scanner (/staff/scan)
    participant ScanAPI as Scan Engine (/api/staff/scan)
    participant LiveMonitor as Live Monitor (/admin/live)

    Tourist->>Browser: Selects Time Slot & Ticket Tiers (Max 10)
    Browser->>API: POST /api/bookings { siteId, slotId, items }
    API->>DB: Atomic Tx: Lock slot, verify capacity, decrement available seats
    API->>API: Generate cryptographically signed QR Token (JWT HMAC-SHA256)
    API-->>Browser: Reservation Confirmed + Signed QR Code
    Tourist->>Volunteer: Presents Signed QR Pass at Gate Turnstile
    Volunteer->>Scanner: Scans QR via Camera (html5-qrcode) or Code Input
    Scanner->>ScanAPI: POST /api/staff/scan { token }
    ScanAPI->>DB: Single Atomic Prisma Transaction ($transaction):
    Note over ScanAPI,DB: 1. Validate Cryptographic Signature (JWT verify)<br/>2. Verify Status != CANCELLED<br/>3. Verify Status != USED (Anti-Duplicate Check)<br/>4. Verify Site == Volunteer's Assigned Site<br/>5. Verify Date == Today<br/>6. Verify Time within Slot Window (+/- 15 min grace)
    DB->>DB: Update Booking (status = USED, checkedInAt = now, checkedInById = volunteerId)
    DB->>DB: Increment TimeSlot.checkedIn (+N seats)
    DB->>DB: Create EntryLog (type: ENTRY, source: SCAN, gate: assignedGate)
    DB->>DB: Create ScanLog (result: ALLOWED, volunteerId, timestamp)
    ScanAPI-->>Scanner: HTTP 200 { success: true, result: ALLOWED, count: N }
    Scanner-->>Volunteer: Full-Screen Green Result Card (3-second auto-reset)
    LiveMonitor->>DB: Polling /api/live/[siteId] (every 3.5s)
    DB-->>LiveMonitor: Live inside count increases, verified counter +N
```

---

## 7. System Architecture & Component Diagram

```mermaid
flowchart TD
    subgraph ClientLayer["Frontend Client (Next.js 14 & React 18)"]
        UI_Home["Home Page (SSR)"]
        UI_Sites["Sites Explorer (Client Filter useMemo)"]
        UI_Detail["Site Detail Tabs (SSR + CSR)"]
        UI_Booking["Booking Wizard (3-Step Progress)"]
        UI_Admin["Admin Live Monitor (3.5s Polling)"]
    end

    subgraph APILayer["Next.js Route Handlers (/api/*)"]
        API_Auth["/api/auth (JWT Cookie)"]
        API_Sites["/api/sites (Sites CRUD)"]
        API_Slots["/api/slots (Capacity Check)"]
        API_Crowd["/api/crowd/[siteId] (Forecast Engine)"]
        API_Live["/api/live/[siteId] (Telemetry Stream)"]
        API_Entry["/api/entry (Turnstile Scan In/Out)"]
        API_Bookings["/api/bookings (Prisma $transaction)"]
    end

    subgraph LogicLayer["Core Platform Libraries"]
        CrowdEng["lib/crowdEngine.js (Predictive Curves)"]
        LiveSim["lib/liveSimulator.js (Turnstile Generator)"]
        AuthLib["lib/auth.js (JWT & Bcrypt)"]
    end

    subgraph StorageLayer["Database (SQLite via Prisma ORM)"]
        DB_User[(User)]
        DB_Site[(Site)]
        DB_Slot[(TimeSlot)]
        DB_Booking[(Booking & BookingItem)]
        DB_Log[(EntryLog)]
    end

    UI_Home -->|Server Fetch| API_Sites
    UI_Detail -->|Polls every 3.5s| API_Live
    UI_Booking -->|POST Reservation| API_Bookings
    UI_Admin -->|Simulates Gate Scan| API_Entry

    API_Crowd --> CrowdEng
    API_Live --> LiveSim
    API_Live --> CrowdEng
    API_Entry --> LiveSim

    API_Bookings -->|Atomic Transaction| DB_Slot
    API_Bookings -->|Create Record| DB_Booking
    API_Sites --> DB_Site
    API_Slots --> DB_Slot
    LiveSim --> DB_Log
    API_Auth --> DB_User
```

---

## 8. Entity Relationship (ER) Diagram

```mermaid
erDiagram
    User ||--o{ Booking : "places"
    User ||--o{ Booking : "validates (volunteer)"
    User ||--o{ ScanLog : "records"
    Site ||--o{ HistoryEvent : "has"
    Site ||--o{ TicketType : "offers"
    Site ||--o{ TimeSlot : "schedules"
    Site ||--o{ Booking : "receives"
    Site ||--o{ EntryLog : "records"
    Site ||--o{ ScanLog : "receives"
    Site ||--o{ User : "assigns (volunteer)"
    TimeSlot ||--o{ Booking : "reserves"
    Booking ||--|{ BookingItem : "contains"
    Booking ||--o{ ScanLog : "evaluated_in"
    TicketType ||--o{ BookingItem : "specifies"

    User {
        int id PK
        string name
        string email UK
        string password
        string role "USER | ADMIN | VOLUNTEER"
        int assignedSiteId FK "nullable"
        string assignedGate "nullable"
        boolean isActive "default true"
        datetime createdAt
    }

    Site {
        int id PK
        string slug UK
        string name
        string city
        string state
        float latitude
        float longitude
        string category "FORT | TEMPLE | MONUMENT | PALACE"
        string shortDescription
        string history
        string builtYear
        string dynasty
        boolean isUnesco
        string openingTime
        string closingTime
        int maxCapacity
        string dataMode "SIMULATED | REAL | HYBRID"
        string imageUrl
    }

    HistoryEvent {
        int id PK
        int siteId FK
        string year
        string title
        string description
    }

    TicketType {
        int id PK
        int siteId FK
        string name
        float price
    }

    TimeSlot {
        int id PK
        int siteId FK
        string date "YYYY-MM-DD"
        string startTime
        string endTime
        int capacity
        int booked
        int checkedIn "default 0"
    }

    Booking {
        int id PK
        int userId FK
        int siteId FK
        int slotId FK
        string bookingCode UK
        string qrToken "Signed JWT"
        float totalAmount
        string status "CONFIRMED | USED | CANCELLED"
        datetime checkedInAt "nullable"
        int checkedInById FK "nullable"
        datetime createdAt
    }

    BookingItem {
        int id PK
        int bookingId FK
        int ticketTypeId FK
        int quantity
    }

    EntryLog {
        int id PK
        int siteId FK
        string type "ENTRY | EXIT"
        string source "SIMULATED | SCAN | MANUAL"
        string gate "Turnstile name"
        datetime timestamp
    }

    ScanLog {
        int id PK
        int bookingId FK "nullable"
        int volunteerId FK
        int siteId FK
        string result "ALLOWED | ALREADY_USED | WRONG_SITE | WRONG_DATE | OUTSIDE_SLOT | CANCELLED | INVALID"
        string message
        datetime timestamp
    }
```

---

## 9. REST API Reference

| Endpoint | Method | Role | Description |
| :--- | :--- | :--- | :--- |
| `/api/auth/register` | `POST` | Public | Registers a new tourist account (`USER`). |
| `/api/auth/login` | `POST` | Public | Authenticates credentials and issues `httpOnly` cookie with volunteer metadata. |
| `/api/auth/logout` | `POST` | Public | Clears session cookie. |
| `/api/auth/me` | `GET` | Public | Returns currently authenticated user session. |
| `/api/sites` | `GET` | Public | Returns all sites with starting price and current crowd status. |
| `/api/sites` | `POST` | `ADMIN` | Adds a new heritage destination. |
| `/api/sites/[slug]` | `GET` | Public | Returns single site details with history, tickets, and coordinates. |
| `/api/sites/[slug]` | `PUT` | `ADMIN` | Updates destination details. |
| `/api/sites/[slug]` | `DELETE` | `ADMIN` | Deletes destination and cascades related records. |
| `/api/slots` | `GET` | Public | Returns time slots for a site and date with `booked`, `checkedIn`, remaining seats, and status. |
| `/api/slots` | `POST` | `ADMIN` | Creates single slot or bulk generates slots across date range. |
| `/api/crowd/[siteId]` | `GET` | Public | Computes 8 AM to 6 PM hourly forecast array and optimal 2-hour window. |
| `/api/live/[siteId]` | `GET` | Public | Polled live telemetry: visitors inside, rate/min, today entries/exits, verified scans, sourceLabel. |
| `/api/entry` | `POST` | Public/Scanner | Turnstile scan endpoint: logs `ENTRY` or `EXIT` event. |
| `/api/bookings` | `GET` | User/Admin | Returns user bookings (or all bookings if admin with `?all=true`). |
| `/api/bookings` | `POST` | `USER` | Atomic reservation with signed JWT `qrToken` generation and slot cap verification. |
| `/api/bookings` | `PATCH` | User/Admin | Cancels booking and releases reserved seats back to the slot in a Prisma transaction. |
| `/api/staff/scan` | `POST` | `VOLUNTEER`/`ADMIN` | 6-check atomic turnstile validator (signature, duplicate, site, date, grace period) updating `USED` and logging scans. |
| `/api/staff/walk-in` | `POST` | `VOLUNTEER`/`ADMIN` | Fast `+1/+N Walk-in` or `-1/-N Exit` turnstile adjustment logged to `EntryLog`. |
| `/api/staff/stats` | `GET` | `VOLUNTEER`/`ADMIN` | Returns volunteer gate profile, today's scanned count, and recent turnstile scans. |
| `/api/admin/volunteers` | `GET`/`POST`/`PUT` | `ADMIN` | Volunteer gate marshal CRUD: create, edit gate/site assignment, toggle active/disabled status. |
| `/api/admin/scan-history` | `GET` | `ADMIN` | Filterable audit log of all turnstile scans by site, volunteer, and outcome. |
| `/api/admin/sites/mode` | `PUT` | `ADMIN` | Updates destination `dataMode` (`SIMULATED`, `REAL`, `HYBRID`). |
| `/api/sites/[slug]/alternatives` | `GET` | Public | Recommends top 3 nearby less-crowded alternative monuments using Haversine distance and crowd relief. |
| `/api/reviews` | `GET`/`POST` | Verified User | Category-wise ratings (Cleanliness, Crowd Management, Facilities); submission strictly requires `USED` booking. |
| `/api/admin/model-evaluation` | `GET` | `ADMIN` | Computes MAE, RMSE, and 24-point hold-out validation series for Baseline vs Multi-Factor vs ML models. |
| `/api/admin/sustainability` | `GET` | `ADMIN` | Regional city tourism pressure, over-congested vs under-utilized sites, and carrying capacity nudges. |
| `/api/admin/analytics` | `GET` | `ADMIN` | Diurnal hourly surge profiles, weekday vs weekend footfall indices, and turnstile no-show rates. |

---

## 9. Limitations & Edge Cases

1. **Simulated vs Physical Hardware**: In production, turnstiles utilize RFID or optical barcode hardware. For academic demonstration without proprietary hardware, `lib/liveSimulator.js` generates realistic footfall based on diurnal curves.
2. **SQLite Single-Writer Concurrency**: SQLite is ideal for demonstration and academic evaluation due to zero-installation requirements; for production deployment exceeding 10,000 concurrent writes, migrating to PostgreSQL or MySQL via Prisma requires changing only one line in `schema.prisma`.
3. **Short Polling vs WebSockets**: Polling every 3.5s is implemented for simplicity and HTTP firewall compatibility; polling pauses automatically when the browser tab is hidden to conserve bandwidth.

---

## 10. Future Scope

1. **Physical IoT Gate Scanner Integration**: Direct ESP32 / Raspberry Pi barcode reader integration posting to `/api/entry`.
2. **Commercial Payment Gateway**: Integration with Razorpay / Stripe sandbox for authentic card/UPI transactions.
3. **Machine Learning Predictive Modeling**: Replacing static baseline multipliers with an LSTM / XGBoost model trained on historical holiday footfall and meteorological weather forecasts.
4. **WebSocket / SSE Stream**: Bi-directional event stream for millisecond-level turnstile updates.
5. **Multilingual Audio Companion**: Text-to-speech audio narration in English, Hindi, and regional Indian languages.
