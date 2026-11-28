# 🏛️ HeritageSmart — Complete System Architecture & Folder Map

> **Architecture Overview**  
> HeritageSmart is structured into a clean, decoupled **Frontend and Backend Separation**:  
> - **`frontend/`**: Next.js 14 App Router application containing all user-facing interfaces, responsive layouts, client components, state management contexts, PWA assets, and Route Handlers (`app/api/`).
> - **`backend/`**: Standalone backend resources including the Prisma ORM relational schema & database, Machine Learning crowd evaluation modules, automated test suites, configuration registries, and backend utility services.
> - **Root**: Workspace coordination, project documentation, database maintenance scripts, and root-level orchestration commands.

---

## 🎨 1. FRONTEND DIRECTORY (`frontend/`)

Everything powering the client interface and App Router full-stack runtime.

```
frontend/
├── public/                     # Static media & PWA service worker
│   ├── icons/                  # 192px and 512px PWA icons
│   ├── images/destinations/    # High-resolution monument imagery
│   ├── manifest.json           # Web App Manifest (PWA)
│   └── sw.js                   # Zero-Network Offline Service Worker
├── src/
│   ├── app/                    # Next.js 14 App Router
│   │   ├── (auth)/             # Authentication views (/login, /register)
│   │   ├── admin/              # Administrator operations (/analytics, /volunteers, etc.)
│   │   ├── api/                # Full-Stack REST Route Handlers (/api/sites, /api/auth, etc.)
│   │   ├── book/ & booking/    # Time-slot reservation flows
│   │   ├── live-crowd/         # Real-time telemetry dashboard
│   │   ├── map/                # Leaflet OpenStreetMap GIS view
│   │   ├── my-bookings/        # Tourist reservations & offline passes
│   │   ├── offline/            # Zero-network offline fallback screen
│   │   ├── saved-sites/        # Bookmarked destinations screen
│   │   ├── sites/              # Catalog & dynamic detail views
│   │   ├── staff/scan/         # Turnstile gate QR camera scanner
│   │   ├── globals.css         # Tailwind & theme styles
│   │   ├── layout.js           # Root layout & providers
│   │   └── page.js             # Landing page with hero carousel
│   ├── components/             # Reusable UI widgets & modals
│   │   ├── ui/                 # Design primitives (Button, Card, Skeleton)
│   │   ├── BookmarkButton.jsx  # Destination bookmark button
│   │   ├── CrowdBadge.jsx      # Real-time occupancy badge
│   │   ├── LiveCounter.jsx     # Live telemetry visualizer
│   │   ├── MonumentMap.jsx     # Leaflet interactive map
│   │   ├── Navbar.jsx          # Public & operational navbars
│   │   ├── PwaRegister.jsx     # PWA registration & offline notification
│   │   ├── QrScanner.jsx       # HTML5 turnstile camera scanner
│   │   ├── Sidebar.jsx         # Role-based navigation sidebar
│   │   └── SiteCard.jsx        # Monument display card
│   ├── context/                # React Context providers (AuthContext, SidebarContext)
│   ├── hooks/                  # Custom React hooks (useAuth, useSavedSites, useSidebar)
│   ├── lib/                    # Client & server helper libraries (prisma, auth, etc.)
│   ├── services/               # Centralized frontend API client methods
│   ├── styles/                 # Color tokens and design constants
│   └── middleware.js           # Edge Route Protection Middleware
├── jsconfig.json               # Path alias mapping (@/* -> ./src/*)
├── next.config.js              # Next.js framework configuration
├── package.json                # Frontend package dependencies & scripts
├── postcss.config.js           # PostCSS configuration
└── tailwind.config.js          # Tailwind theme & content configuration
```

---

## ⚙️ 2. BACKEND DIRECTORY (`backend/`)

Backend-specific resources, Prisma ORM, database storage, machine learning, and automated tests.

```
backend/
├── lib/
│   └── prisma.js               # Standalone PrismaClient singleton for backend scripts
├── ml/
│   └── evaluate.py             # ML benchmark evaluation pipeline (MAE, RMSE)
├── prisma/
│   ├── dev.db                  # Active SQLite database file
│   ├── migrations/             # Versioned relational database migrations
│   ├── schema.prisma           # Prisma relational database schema
│   └── seed.js                 # Seeding script (destinations, slots, accounts, QR tokens)
├── src/
│   ├── config/index.js         # Centralized backend configuration registry
│   ├── controllers/README.md   # Architectural documentation for future controller decoupling
│   ├── middleware/README.md    # Architectural documentation for future Express middleware
│   ├── routes/README.md        # Architectural documentation for future route definitions
│   ├── services/index.js       # Pure backend calculations (crowd scoring & telemetry)
│   └── utils/index.js          # Backend date & slot formatting utilities
├── tests/
│   ├── test_flows.js           # End-to-end automated test suite (32 assertions)
│   └── test_scan_system.js     # QR cryptographic signing & gate scan verification (13 assertions)
├── package.json                # Backend dependencies, seeds, and test runner scripts
├── .env                        # Backend environment configuration
└── .env.example                # Example backend environment variables
```

---

## 📁 3. ROOT-LEVEL DIRECTORY

Workspace coordination, shared documentation, and project automation.

```
smart-tourism-platform/
├── backend/                    # Backend services, tests, ML & database
├── frontend/                   # Next.js web application & API route handlers
├── docs/                       # Project documentation & presentation guides
│   ├── PROJECT_STRUCTURE.md    # This structural blueprint
│   ├── TEST_REPORT.md          # Test execution reports
│   └── VIVA_NOTES.md           # Academic & technical viva presentation guide
├── scripts/                    # Project utility scripts
│   ├── generate-icons.js       # PWA icon generator
│   └── seed_additional_sites.js# Expanded destination seeder
├── .env                        # Root environment variables
├── .env.example                # Root environment variables example
├── .gitignore                  # Git exclusion rules
├── package.json                # Workspace orchestration scripts
└── README.md                   # Comprehensive project documentation
```

---

## 🚀 Commands Reference

| Action | Root Command | Sub-directory Command |
| :--- | :--- | :--- |
| **Start Dev Server** | `npm run dev` | `cd frontend && npm run dev` |
| **Production Build** | `npm run build` | `cd frontend && npm run build` |
| **Start Production** | `npm start` | `cd frontend && npm start` |
| **Run E2E Tests** | `npm test` | `cd backend && npm test` |
| **Run QR Scan Tests**| `npm run test:scan` | `cd backend && npm run test:scan` |
| **Reseed Database** | `npm run seed` | `cd backend && npm run seed` |
| **Prisma Studio** | `npx prisma studio --schema=backend/prisma/schema.prisma` | `cd backend && npx prisma studio` |
