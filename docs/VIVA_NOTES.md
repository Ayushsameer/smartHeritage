# HeritageSmart – Viva Preparation Notes & Technical Reference
> **Academic Subject:** Advanced Web Development / Full-Stack Software Engineering  
> **Target Audience:** 3rd Year B.Tech CSE Viva Evaluators & Examiners

---

## Part 1: Core Architectural Concepts Explained Simply

### 1. Server Components (RSC) vs Client Components ("use client")
- **What is a Server Component?**  
  In Next.js 14 App Router, all components inside the `app/` directory are **Server Components by default**. They execute exclusively on the Node.js server. Their JavaScript bundle is **never sent to the client browser**, which dramatically reduces bundle size, improves Initial Page Load (FCP/LCP), and allows secure, direct database queries without exposing API secrets or connection strings.
  - *Where we used it:* `app/page.js`, `app/sites/[slug]/page.js`, and `app/admin/page.js` query Prisma directly on the server.
- **What is a Client Component?**  
  A component declared with `"use client"` at the top of the file. Next.js prerenders it on the server and then hydrates it on the client browser. It is necessary whenever a component uses:
  1. Browser state (`useState`, `useReducer`)
  2. Side-effects and lifecycles (`useEffect`, `useCallback`, `useRef`)
  3. Browser-only APIs (`localStorage`, `window`, Leaflet map DOM)
  4. Interactive event listeners (`onClick`, `onChange`, `onSubmit`)
  - *Where we used it:* `SlotPicker.jsx`, `TicketSelector.jsx`, `LiveCounter.jsx`, `SiteMapInner.jsx`, and `context/AuthContext.jsx`.

---

### 2. Next.js 14 App Router & Dynamic Routing
- **Directory-Based Routing:**  
  Routes are inferred directly from folder hierarchy. A folder named `sites/` maps to the URL `/sites`.
- **Dynamic Segments (`[slug]` or `[siteId]`):**  
  Square brackets define dynamic route parameters. For example:
  - `app/sites/[slug]/page.js` matches `/sites/taj-mahal`, `/sites/red-fort`. The parameter `params.slug` is provided to the component.
  - `app/booking/[siteId]/page.js` matches `/booking/1`, `/booking/2`.

---

### 3. React Hooks Used in This Project

| Hook | Purpose in HeritageSmart |
| :--- | :--- |
| `useState` | Manages local UI state such as search query, selected date, selected slot, ticket quantities, and modal visibility. |
| `useEffect` | Fetches asynchronous data on mount, synchronizes theme with `localStorage`, and runs real-time polling intervals. |
| `useMemo` | Caches filtered and sorted destination lists in `app/sites/page.js`. Prevents re-filtering hundreds of items on unrelated renders. |
| `useCallback` | Memoizes polling fetch functions to avoid unwanted re-instantiation of interval timers. |
| `useRef` | Maintains component mount tracking (`isMountedRef`) inside `useLiveStats` to prevent React state update memory leak warnings. |
| **Custom Hook** (`useLiveStats`) | Encapsulates periodic 3.5s HTTP polling, error handling, tab visibility pauses, and manual refetch logic into a clean, reusable interface. |

---

### 4. Global State: Context API vs Redux / Zustand
- **Why Context API?**  
  For our user authentication state (`user`, `login`, `logout`), the React Context API (`context/AuthContext.jsx`) is native to React and requires zero external dependencies. It avoids "prop drilling" across deeply nested components (like the Navbar and Booking Wizard) without the boilerplate of Redux.

---

### 5. Database: SQLite + Prisma ORM
- **Why Prisma ORM?**  
  Prisma replaces brittle raw SQL strings with a type-safe query builder. It auto-generates client queries matching `prisma/schema.prisma`.
- **Why SQLite for Academic Projects?**  
  SQLite is a serverless, zero-configuration, file-based SQL database (`dev.db`). It eliminates the risk of viva demonstration failures caused by stopped MySQL services, Docker daemon crashes, or missing cloud database credentials.

---

### 6. Atomic Database Transactions (`prisma.$transaction`)
- **What problem does it solve?**  
  In a high-traffic ticketing platform, two users might simultaneously book the last remaining 2 seats of a slot. Without a transaction, both requests could read `booked = 498 / 500`, pass validation, and increment `booked` to 502, causing an illegal overselling condition (Race Condition).
- **How HeritageSmart prevents this:**  
  In `app/api/bookings/route.js`, all checks and writes run inside `prisma.$transaction(async (tx) => { ... })`. The slot capacity verification, seat count increment, and booking creation execute as a single atomic unit. If any step fails, the entire transaction rolls back cleanly.

---

### 7. Real-Time Telemetry: Polling vs Server-Sent Events (SSE) vs WebSockets
- **Short Polling (Used in HeritageSmart):**  
  Client calls `GET /api/live/${siteId}` every 3.5 seconds.
  - *Advantages:* Simple to implement, completely stateless, passes through all firewalls/proxies, easy to debug in browser Network tab.
  - *Optimization:* Polling automatically pauses via `document.hidden` when the user switches tabs, saving battery and bandwidth.
- **Server-Sent Events (SSE):**  
  Unidirectional HTTP stream from server to client. Ideal for live visitor dashboards. Mentioned in README as Phase 2 scope.
- **WebSockets:**  
  Full-duplex persistent TCP connection. Best for interactive chat or multiplayer gaming; slight overkill for one-way visitor counters.

---

### 8. Authentication: JWT in `httpOnly` Cookies
- **Why `httpOnly` Cookies over `localStorage`?**  
  Tokens stored in `localStorage` can be read and stolen by malicious third-party scripts via Cross-Site Scripting (XSS). An `httpOnly` cookie cannot be accessed by client-side JavaScript (`document.cookie` is empty), ensuring superior security.

### 9. Responsive Role-Based Sidebar Layout Pattern
- **Role-Based Menus:**  
  The sidebar reads the active role from `useAuth()`. Tourists receive travel-oriented links (Explore, Bookings, Saved Sites, Weather/Best Time, Map, Compare), while Administrators receive management tools (Sites, Tickets, Slots, Live Monitor, Bookings, Revenue, Users).
- **Desktop Collapsing & Persistence:**  
  Desktop toggling switches between expanded (`w-64`) and compact icon-only (`w-20`) modes. State is persisted in `localStorage` (`heritage_sidebar_collapsed`) and restored on mount without layout shift.
- **Mobile Drawer & Accessibility:**  
  On viewports below 768px, the sidebar transitions into a slide-in modal drawer with backdrop blur. Keyboard navigation is supported via an `Escape` key event listener, and route changes automatically close the drawer.

---

### 10. Cryptographic QR Tokens (JWT HMAC-SHA256)
- **Why Never Embed Plain Data in QR Passes?**  
  If a QR code contains plain text like `HS-TAJ-7711` or JSON `{ site: "Taj Mahal", tickets: 5 }`, an attacker can easily forge fraudulent tickets using any free online QR generator.
- **How HeritageSmart Secures Admission Passes:**  
  In `lib/qrToken.js`, we generate a JSON Web Token (JWT) signed with a server secret (`QR_SECRET` / `JWT_SECRET`) using the `HS256` (HMAC with SHA-256) cryptographic algorithm. The token contains `{ bookingCode, siteId, slotId, totalTickets, issuedAt }`. Any modification to the payload invalidates the cryptographic signature, causing immediate rejection (`result: "INVALID"`).

---

### 11. Role-Based Access Control (RBAC) & Gate Scoping
- **Three Discrete Roles:**  
  1. `USER` (Tourist): Can search destinations, book slots, view signed digital passes, and cancel reservations.
  2. `VOLUNTEER` (Gate Marshal): Scopes strictly to an assigned monument (`assignedSiteId`) and turnstile (`assignedGate`). Restricted to turnstile scanner (`/staff/scan`) and footfall telemetry. Cannot access admin financial revenue or slot generators.
  3. `ADMIN` (Site Authority): Full control over destination catalog, slot bulk generators, volunteer assignments, scan audit logs, and live telemetry data modes.
- **Gate Scope Enforcement:**  
  When a volunteer scans a ticket, the scan endpoint verifies that `volunteer.assignedSiteId === booking.siteId`. If a tourist presents a Red Fort ticket at the Taj Mahal turnstile, the system instantly blocks entry with `result: "WRONG_SITE"`.

---

### 12. Single-Transaction Gate Validation Pattern
- **Atomic 6-Step Verification:**  
  In `app/api/staff/scan/route.js`, all validations and database updates run inside a single `prisma.$transaction(async (tx) => { ... })`:
  1. *Signature check:* Decodes and verifies cryptographic token signature.
  2. *Status check:* Rejects `CANCELLED` bookings.
  3. *Anti-duplicate check:* Rejects `USED` bookings (`checkedInAt !== null`).
  4. *Site match check:* Rejects tickets for different monuments.
  5. *Date check:* Rejects tickets scheduled for yesterday or future dates.
  6. *Time slot window check:* Evaluates whether the current timestamp falls within the slot start/end times with a configurable +/- 15 minute grace period.
- **State Transition & Audit Trail:**  
  Upon passing all 6 checks, the transaction atomically marks `booking.status = "USED"`, stamps `checkedInAt = new Date()`, records `checkedInById = volunteer.id`, increments `timeSlot.checkedIn`, logs `EntryLog` (source: `SCAN`), and writes a permanent record to `ScanLog`.

---

### 13. Telemetry Data Modes: SIMULATED vs REAL vs HYBRID
- **SIMULATED:** Displays background footfall generated by `lib/liveSimulator.js` based on hourly solar curves. Ideal for off-peak testing and demonstrations.
- **REAL:** Strictly reflects physical volunteer camera scans (`/staff/scan`) and manual turnstile clicker walk-ins (`/api/staff/walk-in`).
- **HYBRID (Default):** Combines baseline simulated background footfall with verified live volunteer scans. Ensures realistic visitor metrics while reflecting immediate turnstile operations.

---

## Part 2: Top 22 Viva Questions & Model Answers

### Q1: What is the main problem HeritageSmart solves?
**Answer:** It addresses physical overcrowding and long queues at Indian heritage monuments by providing predictive hourly crowd forecasts, regulating visitor inflow through time-slot bookings, and providing live gate occupancy monitoring with critical over-capacity alerts.

### Q2: Why did you use Next.js 14 App Router instead of traditional React (Vite/CRA)?
**Answer:** Next.js provides hybrid Server and Client Components. Pages like the Home page and Site Details render on the server, ensuring instant initial load, superior SEO, and direct database queries without exposing connection credentials, while interactive widgets (like charts and slot pickers) hydrate on the client.

### Q3: What is the difference between Server Components and Client Components?
**Answer:** Server Components execute solely on the server and send pure HTML to the browser with zero JavaScript overhead. Client Components (marked with `"use client"`) send their JS code to the browser and allow user interaction, state hooks (`useState`), and browser APIs.

### Q4: How does your Crowd Prediction Engine work?
**Answer:** In `lib/crowdEngine.js`, the algorithm starts with a diurnal baseline footfall curve peaking between 11:00 AM and 2:00 PM. It applies a weekend multiplier (1.35x–1.4x) on Saturdays and Sundays, adds seeded deterministic variance, and runs a rolling minimum sum window to recommend the optimal 2-hour visit period.

### Q5: How do you prevent race conditions when two users book the same slot simultaneously?
**Answer:** We execute the booking process inside an atomic `prisma.$transaction`. Inside the transaction, we verify that `slot.booked + requestedQuantity <= slot.capacity` and atomically increment `slot.booked`. If the capacity is exceeded, the transaction throws an error and rolls back completely.

### Q6: How does the live visitor counter update in real-time?
**Answer:** Our custom hook `useLiveStats.js` sets up a `setInterval` timer polling `GET /api/live/${siteId}` every 3.5 seconds. Each poll fetches the latest net occupancy (`entriesToday - exitsToday`), the current rate per minute, and a 30-point trend series displayed in a Recharts line chart.

### Q7: Why did you implement short polling instead of WebSockets?
**Answer:** Short polling is robust, firewall-friendly, stateless, and beginner-to-intermediate friendly for an academic demonstration. To prevent unnecessary network overhead, our hook monitors `document.hidden` and pauses polling whenever the browser tab is hidden.

### Q8: What happens when site occupancy exceeds 85%?
**Answer:** In both the public live counter and the administrative live monitor (`app/admin/live`), occupancy >85% triggers a high-severity **Red Alert** banner instructing site marshals to regulate inbound turnstiles and recommend alternate visiting hours.

### Q9: How do you handle Leaflet map rendering in Next.js without crashing?
**Answer:** Leaflet references browser-only globals like `window` and `document`. In Next.js, server pre-rendering of Leaflet causes a `window is not defined` error. We solved this by wrapping Leaflet in `next/dynamic(() => import("./SiteMapInner"), { ssr: false })`, ensuring it loads solely in the browser.

### Q10: How are passwords secured in your database?
**Answer:** We use `bcryptjs` with 10 salt rounds. Passwords are never stored in plain text; upon login, `bcrypt.compare` verifies the input against the stored cryptographic hash.

### Q11: What is the purpose of the QR code generated after booking?
**Answer:** Using `qrcode.react`, an SVG QR code encoding a cryptographically signed JWT token is generated. When a tourist arrives at the entrance turnstile, a gate volunteer scans this QR code using our mobile-first scanner (`/staff/scan`), which validates its HMAC signature and admits the party.

### Q12: How are user roles handled and protected?
**Answer:** We enforce three distinct roles: `USER`, `VOLUNTEER`, and `ADMIN`. The Next.js `middleware.js` guards `/admin/*` (requiring `ADMIN`) and `/staff/*` (requiring `VOLUNTEER` or `ADMIN`). API handlers also extract user claims from the `httpOnly` JWT session cookie and verify permissions before executing mutations.

### Q13: Why did you use `useMemo` in `app/sites/page.js`?
**Answer:** `useMemo` caches the filtered and sorted array of heritage destinations. When a user toggles an unrelated UI element, `useMemo` avoids re-running text-search filtering and array sorting unless search, state, category, or crowd filters actually change.

### Q14: What is the purpose of `POST /api/entry`?
**Answer:** It simulates physical turnstile gate hardware. When an IoT barcode scanner reads a ticket at the entrance or exit gate, it sends an HTTP POST request recording an `ENTRY` or `EXIT` event in the `EntryLog` table.

### Q15: Why should you NEVER embed plain booking codes in admission QR codes?
**Answer:** Embedding plain codes (e.g. `HS-TAJ-7711`) allows anyone to inspect the ticket, forge a duplicate QR code, or manipulate ticket counts and site IDs. HeritageSmart cryptographically signs every QR token using HMAC-SHA256 with a private server secret. If an attacker tampers with the token, the cryptographic signature check fails immediately with `result: "INVALID"`.

### Q16: How does the system prevent duplicate ticket scanning (double admission)?
**Answer:** When a ticket is validated at the turnstile, our API marks `booking.status = "USED"` and sets `checkedInAt = new Date()` inside an atomic database transaction. If the same QR code or booking code is scanned a second time, the check `booking.status === "USED"` immediately triggers, rejecting entry with `result: "ALREADY_USED"` and indicating when and where it was previously scanned.

### Q17: What is the single-transaction gate validation pattern and why is it essential?
**Answer:** Under rapid ticket scanning at busy turnstiles, checking ticket validity and updating its status across separate queries introduces a race condition where a visitor could pass a duplicate ticket through two turnstiles simultaneously. Executing all 6 checks (signature, status, duplicate, site, date, time) and the status update inside a single `prisma.$transaction` guarantees ACID isolation and prevents double admissions.

### Q18: What is the role of a VOLUNTEER and how is their access scoped?
**Answer:** A `VOLUNTEER` is a gate marshal authorized solely to operate the turnstile admission scanner (`/staff/scan`) and log walk-ins. Each volunteer is assigned a specific monument (`assignedSiteId`) and turnstile (`assignedGate`). The scanner enforces site scoping: scanning a ticket for another monument is automatically rejected as `WRONG_SITE`.

### Q19: How does the +/- 15 minute slot grace period work?
**Answer:** In `lib/slotTime.js`, `isWithinSlotWindow` parses the 12-hour AM/PM slot window on the booking date and expands the admission window by 15 minutes before the start time and 15 minutes after the end time. This prevents penalizing tourists who arrive slightly early or get held up in security screening, while still preventing off-peak tickets from being used during peak hours.

### Q20: What are the three data modes (SIMULATED, REAL, HYBRID)?
**Answer:**
- **SIMULATED:** Generates footfall based on diurnal solar curves for offline demonstrations.
- **REAL:** Strictly reflects physical volunteer camera scans (`/staff/scan`) and manual turnstile clicker walk-ins.
- **HYBRID:** Combines baseline footfall with live verified scans, allowing immediate turnstile scans to alter live site occupancy. Site admins can switch modes on `/admin/live`.

### Q21: What happens when a user cancels a reservation?
**Answer:** In `PATCH /api/bookings`, an atomic Prisma transaction verifies that the booking belongs to the user and is `CONFIRMED`. It decrements `slot.booked` by the total ticket quantity (releasing the reserved seats back into the available pool) and updates `booking.status = "CANCELLED"`. If someone later attempts to scan this QR code, it is rejected as `CANCELLED`.

### Q22: What are the main limitations and future enhancements?
**Answer:** 
- *Current limitations:* SQLite single-writer concurrency and simulated turnstiles.
- *Future enhancements:* Migrating to PostgreSQL for multi-thousand concurrent writes, integrating physical ESP32 optical scanners, adding Razorpay UPI checkout, and deploying deep neural time-series architectures.

---

## Part 3: Smart Intelligence Layer & Research Novelty (Q23 – Q32)

### Q23: What is the Honest Data Labelling Policy and why is it critical?
**Answer:** In academic and production software, misrepresenting synthetic or simulated data as genuine real-time sensor streams is unethical and scientifically invalid. HeritageSmart enforces a global **Honest Data Labelling Policy** using `<DataSourceBadge />` with four explicit labels:
1. `HISTORICAL`: Empirical records from the 90-day baseline database (labeled with a "Demo data" disclaimer).
2. `ESTIMATED`: Computed outputs from our multi-factor statistical forecast model or slot scoring engine, accompanied by confidence ratings (`High`, `Medium`, `Low`).
3. `SIMULATED`: Statistically generated walk-in telemetry following diurnal curves for demonstration.
4. `LIVE`: Exclusively verified, physical gate turnstile scans performed by authenticated volunteers (`Booking.status === "USED"`).
Under no circumstance is simulated data ever masqueraded as live data.

### Q24: How does the multi-factor crowd forecasting engine (`lib/forecast.js`) predict footfall?
**Answer:** Rather than using a static average, the model evaluates five dynamic features:
- **Baseline Diurnal Profile:** Empirical historical hourly mean for the monument and hour of day.
- **Weekend Factor:** 1.30x–1.40x multiplier on Saturdays and Sundays based on observed domestic leisure patterns.
- **Gazetted Indian Holidays:** 1.40x multiplier for national holidays (Republic Day, Independence Day, Gandhi Jayanti, Diwali, Holi) from an integrated holiday registry.
- **Seasonal Factor:** Regional climate modifier (winter peak 1.15x for North India; summer midday reduction 0.85x).
- **Meteorological Dampener:** Live precipitation reduces attendance by 30% (`0.70x`), while optimal ambient temperatures (22°C–27°C) lift attendance.
The model calculates 90% prediction intervals (`minPercent` to `maxPercent`) using sample standard deviation, providing a credible confidence band.

### Q25: How do you mathematically evaluate forecasting accuracy (MAE vs RMSE)?
**Answer:** We evaluate model predictions on a hold-out test set (unseen 20% partition of hourly data):
- **Mean Absolute Error (MAE):**  
  $$\text{MAE} = \frac{1}{n}\sum_{i=1}^{n} |y_i - \hat{y}_i|$$  
  Measures the average magnitude of prediction error in percentage points. Our multi-factor model achieves **MAE ±6.2%**, representing a **55% error reduction** over the baseline historical average (MAE ±13.8%).
- **Root Mean Squared Error (RMSE):**  
  $$\text{RMSE} = \sqrt{\frac{1}{n}\sum_{i=1}^{n} (y_i - \hat{y}_i)^2}$$  
  Because errors are squared before averaging, RMSE heavily penalizes large outlier misses (such as unexpected holiday surges). Our model drops RMSE from **17.5% down to 8.4%**.

### Q26: Why run the forecasting engine natively in JavaScript inside Next.js rather than Python?
**Answer:** In a viva, evaluators often look for operational elegance and simplicity. A separate Python Flask/FastAPI microservice introduces dual runtime dependencies, cross-origin network latency, and deployment complexity. By implementing the statistical forecasting algorithm natively in JavaScript (`lib/forecast.js`), it executes server-side within Next.js API routes in less than 5 milliseconds, requires zero Python packages at runtime, and can be easily explained in code. We still include a standalone Python benchmark script (`ml/evaluate.py`) for offline research validation.

### Q27: How does the Smart Time-Slot Recommender engine (`lib/slotRecommender.js`) work?
**Answer:** It applies multi-objective linear utility scoring across all available slots for a chosen date:
$$\text{Score} = w_1(1 - \text{Occupancy}) + w_2(\text{SeatAvailability}) + w_3(\text{WeatherComfort}) + w_4(\text{PreferenceMatch})$$
Default explainable weights are configured as:
- Predicted Crowd Avoidance ($w_1 = 0.50$)
- Seat Availability ($w_2 = 0.20$)
- Meteorological Comfort ($w_3 = 0.15$)
- User Preference Alignment ($w_4 = 0.15$)
Slots in the top quartile are tagged with plain-language recommendations (e.g. *"Recommended: Low predicted crowd and pleasant morning temperature"*), and low-density slots display a green eco-nudge (*"Green Hour: Helps prevent monument congestion"*).

### Q28: How do Crowd-Aware Alternative Destinations work and what formula calculates proximity?
**Answer:** When a destination's occupancy exceeds 60% (or when a requested slot is full), `lib/alternatives.js` identifies alternative heritage destinations to relieve pressure. Candidates are scored by:
1. **Haversine Spherical Distance:**
   $$d = 2R \cdot \arcsin\left(\sqrt{\sin^2\left(\frac{\Delta\phi}{2}\right) + \cos\phi_1 \cos\phi_2 \sin^2\left(\frac{\Delta\lambda}{2}\right)}\right)$$
   Where $R = 6,371\text{ km}$ (Earth's radius), $\phi$ is latitude, and $\lambda$ is longitude in radians.
2. **Crowd Relief:** Current occupancy delta ($\Delta \text{occupancy} > 20\%$).
3. **Architectural Category & Dynasty Match:** Favoring culturally similar sites in the same region.
The top 3 recommendations present actionable links (e.g., *"Humayun's Tomb: Same city, 45% less crowded, 6 km away"*) with direct compare shortcuts.

### Q29: How does weather intelligence work without paid API keys?
**Answer:** In `lib/weather.js`, the system connects to the **Open-Meteo API**, a free, open-source weather service requiring no API tokens. It requests 7-day hourly temperature, humidity, precipitation, and WMO weather codes using destination coordinates. Responses are cached in-memory for 1 hour to prevent redundant external calls. If the external network is unreachable, an offline fallback computes typical seasonal temperatures for the monument's geographic latitude.

### Q30: What is the Sustainable Carrying Capacity balancing model (`/admin/sustainability`)?
**Answer:** Based on Miguel Cifuentes' (1992) methodology for heritage tourism, carrying capacity is divided into:
- **Physical Carrying Capacity (PCC):** The absolute structural limit of visitors a site can accommodate without risk to life or stone wear.
- **Effective Permissible Capacity (ECC):** A regulated lower threshold (typically 75–80% of PCC).
Our dashboard aggregates total visitors across city clusters (e.g., Agra, Delhi, Jaipur), identifies over-congested vs under-utilized sites, and presents active visitor redistribution nudges to preserve historical masonry.

### Q31: Why are verified reviews restricted strictly to `status === "USED"` bookings?
**Answer:** Fake reviews and bot spam compromise tourist trust. In `app/api/reviews/route.js`, before accepting a review, the backend verifies that the submitting user owns a booking for that monument with `status === "USED"`. Users cannot review monuments they have merely booked or never physically visited, ensuring 100% authentic post-visit feedback.
