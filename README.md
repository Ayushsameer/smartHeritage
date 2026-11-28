# HeritageSmart – Smart Tourism Platform

> **Live Deployment:** [https://smart-heritage-khaki.vercel.app/](https://smart-heritage-khaki.vercel.app/)  
> **GitHub Repository:** [Ayushsameer/smartHeritage](https://github.com/Ayushsameer/smartHeritage)  
> *A full-stack, AI-powered smart tourism and crowd intelligence platform for 16 iconic Indian heritage destinations.*

---

## 1. Project Overview & Motivation

India’s iconic monuments and heritage destinations—such as the **Taj Mahal**, **Red Fort**, **Amer Fort**, **Hampi**, and **Ellora Caves**—frequently experience severe overtourism, unmanaged ticket queues, and sudden overcrowding spikes during peak hours. Traditional ticketing sells passes without regard to instantaneous site capacity, creating stampede risks, monument wear, and poor visitor experiences.

**HeritageSmart** solves this with a unified, cloud-backed platform integrating:
1. **Dynamic Crowd Forecasting**: Hourly predictive footfall curves (`8:00 AM – 6:00 PM`) with confidence intervals and optimal 2-hour low-density visiting windows.
2. **Time-Slot Admission Scheduling**: Regulated booking windows with seat quota caps and **Indian Adult starting tariff** transparency (`From ₹X` / `Free Entry`).
3. **Real-Time Gate Telemetry**: IoT-ready turnstile entry/exit logging backed by **MongoDB Atlas** with live polling and real-time trend charts.
4. **Cryptographic Digital QR E-Passes**: Signed JWT QR tickets with 6-point turnstile validation and Gate Staff visitor search.
5. **Conversational AI Tourist Guide & Ticket Concierge**: Gemini-powered multilingual guide, itinerary planner, and conversational slot booking.
6. **Administrative Operations Console**: Multi-destination telemetry monitor with automatic **>85% critical crowd alerts**, sustainability redistribution, and model evaluation.

---

## 2. Key Features

### Public & Tourist Experience
- **Editorial Landing (`/`) & Public Explore (`/explore`)**: Showcases curated UNESCO and national heritage monuments with live crowd badges and destination previews.
- **Application Home (`/home`)**: Hero slider, live telemetry highlights, *"Open Destinations — Live Crowd Status"*, and complete **16-monument catalog** displaying verified Indian Adult starting prices (`From ₹30` – `From ₹100`, and `Free Entry` for Golden Temple & Jallianwala Bagh).
- **Destination Explorer (`/sites`)**: Client-side search across name, city, state, and dynasty; multi-faceted filters (State, Category, UNESCO status, Crowd Level) and sorting by Name, Price, or Occupancy.
- **Destination Detail Pages (`/sites/[slug]`)**:
  - **7 Interactive Tabs**: Overview, History & AI Storyteller, Tickets (ASI-aligned tiers), Crowd Forecast, Time Slots (7-day selector), Live Stats, and Interactive Leaflet GIS Map.
  - **Culturally Similar Destinations**: Heritage-aware alternative recommender (`AlternativeDestinations`) when sites are crowded or for sister-monument discovery, with direct `Book Slot` actions.
  - Primary CTA (`Reserve Your Visit`) linking directly to the booking wizard.
- **3-Step Guided Booking Wizard (`/booking/[siteId]`)**:
  - Date & time-slot selection with live seat availability.
  - Multi-tier ticket selection (Indian Adult, Foreign Tourist, Student, Child, etc.) with live total calculation.
  - Atomic MongoDB slot reservation and instant cryptographic QR pass generation (`qrcode.react`).
- **My Bookings (`/my-bookings`) & Saved Sites (`/saved-sites`)**: Digital QR passes, cancellation support, and personalized saved destinations.
- **AI Planner & Tourist Guide (`/planner` & Floating Assistant)**:
  - Multi-day itinerary generator and conversational AI Tourist Guide / AI Ticket Booking powered by Google Gemini (`gemini-3.8-flash`), with persisted conversation history and saved plans in MongoDB Atlas.
- **Authentication (`/login` & `/register`)**:
  - JWT `httpOnly` cookie authentication with `bcryptjs` password hashing, role-based redirects (`USER`, `VOLUNTEER`, `ADMIN`), accessible Show/Hide Password toggle, and dev-only quick demo login buttons.

### Gate Staff Portal (`/staff/scan`)
- **Camera & Manual QR Scanner**: Validates cryptographic JWT signature, cancellation status, anti-duplicate `USED` check, assigned monument gate, date, and slot grace window.
- **Visitor & Booking Search (`/api/staff/search`)**: Search visitors by booking reference, name, email, or ID with automatic staff site-isolation (`assignedSiteId`).
- **Walk-In & Exit Logging (`/api/staff/walk-in`, `/api/staff/authorize-entry`)**: Instant turnstile occupancy updates synced to MongoDB Atlas.

### Administrative Portal (`/admin/*`)
- **Dashboard & Analytics (`/admin`, `/admin/analytics`, `/admin/revenue`)**: Aggregate KPIs, diurnal footfall surges, and turnstile no-show metrics.
- **Live Crowd Monitor (`/admin/live`)**: Multi-site real-time occupancy table with automatic **>85% Red Alerts** and turnstile simulation controls.
- **Management Consoles**: Manage Sites (`/admin/sites`), Time Slots (`/admin/slots`), Bookings (`/admin/bookings`), Tickets (`/admin/tickets`), Users (`/admin/users`), Gate Volunteers (`/admin/volunteers`), and Scan History (`/admin/scan-history`).
- **Sustainability & Model Evaluation (`/admin/sustainability`, `/admin/model-evaluation`)**: Regional city carrying-capacity pressure analysis and MAE/RMSE forecasting benchmarks.

---

## 3. Technology Stack

| Layer | Technology | Purpose |
| :--- | :--- | :--- |
| **Full-Stack Framework** | **Next.js 14 (App Router)** | Hybrid SSR/CSR pages and serverless `/api/*` backend route handlers. |
| **UI & Styling** | **React 18 + Tailwind CSS** | Custom heritage dark/light theme, responsive sidebar layout, accessible components. |
| **Database** | **MongoDB Atlas** | Cloud single source of truth (`heritagesmart` database, native `mongodb` driver). |
| **AI Engine** | **Google Gemini (`gemini-3.8-flash`)** | Conversational AI Tourist Guide, storytelling, and smart ticket concierge. |
| **Authentication** | **JWT (`httpOnly` cookies) + `bcryptjs`** | Stateless role-based access control (`USER`, `VOLUNTEER`, `ADMIN`). |
| **QR & Turnstiles** | **`qrcode.react` + `html5-qrcode`** | Cryptographically signed QR ticket generation and camera scanning. |
| **Charts & Maps** | **Recharts + Leaflet (OpenStreetMap)** | Crowd forecast charts, live telemetry graphs, and interactive GIS maps. |
| **Hosting** | **Vercel** | Production deployment serving both frontend UI and `/api/*` backend routes. |

---

## 4. Repository Structure

```text
smart-tourism-platform/
├── frontend/                   # Full-stack Next.js 14 application (UI + /api/* backend)
│   ├── public/                 # Static assets & monument photography
│   ├── src/
│   │   ├── app/                # App Router pages & /api/* route handlers
│   │   ├── components/         # Reusable UI, charts, maps, modals & cards
│   │   ├── context/            # AuthContext, LanguageContext, ThemeContext
│   │   └── lib/                # MongoDB services, crowdEngine, forecast, AI & auth
│   ├── .env.example            # Frontend/API environment variable template
│   └── package.json
├── backend/                    # Shared Node services, ML assets & test suites
│   ├── src/services/           # MongoDB-backed service modules
│   ├── tests/                  # Automated integration & flow test scripts
│   └── package.json
├── docs/                       # Architecture, viva notes & project documentation
├── scripts/                    # Verification, asset & archived migration scripts
├── package.json                # Monorepo workspace root scripts
└── README.md
```

---

## 5. Local Setup & Installation

### Prerequisites
- **Node.js** (v18+ / v20+ / v22+ / v24+)
- **npm** (v9+)
- **MongoDB Atlas** connection URI (`heritagesmart` database)

### Steps
```bash
# 1. Install workspace dependencies
npm install

# 2. Configure environment variables
# Copy frontend/.env.example to frontend/.env.local and fill in:
#   MONGODB_URI, JWT_SECRET, QR_SECRET, NEXT_PUBLIC_APP_URL, GEMINI_API_KEY

# 3. Start the development server (http://localhost:3000)
npm run dev
```

### Deployment (Vercel)
Both the frontend and all `/api/*` backend routes deploy together from **`frontend/`**:
- **Root Directory:** `frontend`
- **Framework Preset:** `Next.js`
- **Environment Variables:** `MONGODB_URI`, `JWT_SECRET`, `QR_SECRET`, `NEXT_PUBLIC_APP_URL` (Config), `GEMINI_API_KEY`, `GEMINI_MODEL`, `ALLOW_DEMO_AUTH`
- **MongoDB Atlas Network Access:** Allow `0.0.0.0/0` for serverless connectivity.

---

## 6. Monitored Heritage Destinations & Indian Adult Tariffs

| # | Destination | City, State | Indian Adult Entry |
| :-: | :--- | :--- | :--- |
| 1 | **Agra Fort** | Agra, Uttar Pradesh | `From ₹50` |
| 2 | **Ajanta Caves** | Aurangabad, Maharashtra | `From ₹40` |
| 3 | **Akbar's Tomb, Sikandra** | Agra, Uttar Pradesh | `From ₹35` |
| 4 | **Amer Fort** | Jaipur, Rajasthan | `From ₹100` |
| 5 | **Ellora Caves** | Aurangabad, Maharashtra | `From ₹40` |
| 6 | **Fatehpur Sikri** | Agra, Uttar Pradesh | `From ₹50` |
| 7 | **Golden Temple** | Amritsar, Punjab | `Free Entry` |
| 8 | **Great Stupa at Sanchi** | Sanchi, Madhya Pradesh | `From ₹40` |
| 9 | **Group of Monuments at Hampi** | Hampi, Karnataka | `From ₹40` |
| 10 | **Hawa Mahal** | Jaipur, Rajasthan | `From ₹50` |
| 11 | **Jallianwala Bagh Memorial** | Amritsar, Punjab | `Free Entry` |
| 12 | **Konark Sun Temple** | Konark, Odisha | `From ₹40` |
| 13 | **Qutub Minar** | New Delhi, Delhi | `From ₹40` |
| 14 | **Red Fort (Lal Qila)** | New Delhi, Delhi | `From ₹35` |
| 15 | **Taj Mahal** | Agra, Uttar Pradesh | `From ₹50` |
| 16 | **Tomb of Itimad-ud-Daulah** | Agra, Uttar Pradesh | `From ₹30` |

---

## 7. Demo Accounts (Dev / Evaluation)

| Role | Email | Password | Access Scope |
| :--- | :--- | :--- | :--- |
| **Tourist (`USER`)** | `user@demo.com` | `user123` | Explore monuments, book slots, view QR passes, save sites, AI concierge. |
| **Gate Staff (`VOLUNTEER`)** | `volunteer.taj@demo.com` | `volunteer123` | `/staff/scan` QR turnstile scanner, visitor search, walk-in logging (Taj Mahal). |
| **Site Admin (`ADMIN`)** | `admin@demo.com` | `admin123` | `/admin` console, CRUD destinations/slots, live monitor, analytics, volunteers. |

---

## 8. Core REST API Endpoints (`/api/*`)

| Category | Endpoints |
| :--- | :--- |
| **Auth** | `POST /api/auth/register`, `POST /api/auth/login`, `POST /api/auth/logout`, `GET /api/auth/me` |
| **Destinations & Slots** | `GET/POST /api/sites`, `GET/PUT/DELETE /api/sites/[slug]`, `GET /api/sites/[slug]/alternatives`, `GET/POST /api/slots` |
| **Crowd & Telemetry** | `GET /api/crowd/[siteId]`, `GET /api/live/[siteId]`, `POST /api/entry`, `GET /api/best-time` |
| **Bookings & Reviews** | `GET/POST/PATCH /api/bookings`, `GET/POST /api/reviews`, `GET/POST /api/user/saved-sites` |
| **Gate Staff** | `POST /api/staff/scan`, `POST /api/staff/scan/sync`, `GET /api/staff/search`, `POST /api/staff/authorize-entry`, `POST /api/staff/walk-in`, `GET /api/staff/stats` |
| **AI & Planner** | `POST /api/assistant/chat`, `GET /api/assistant/history`, `POST /api/assistant/storyteller`, `POST /api/assistant/tts`, `POST /api/planner/concierge`, `GET/POST /api/planner/conversations`, `GET/POST /api/planner/saved-plans` |
| **Admin** | `GET /api/admin/analytics`, `GET /api/admin/model-evaluation`, `GET /api/admin/sustainability`, `GET /api/admin/scan-history`, `PUT /api/admin/sites/mode`, `GET/POST/PUT /api/admin/volunteers` |
