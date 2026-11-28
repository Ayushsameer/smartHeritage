# Backend Controllers

In the current Next.js full-stack architecture, API request handling is managed by Next.js App Router Route Handlers located at:
`frontend/src/app/api/`

### Active Endpoint Handlers:
- **Auth**: `frontend/src/app/api/auth/` (login, register, me, logout)
- **Destinations**: `frontend/src/app/api/sites/` (listing, details, search)
- **Bookings**: `frontend/src/app/api/bookings/` (slot reservation, pass issuance)
- **Crowd Telemetry**: `frontend/src/app/api/crowd/` (live stats, predictive forecasts)
- **Gate / Turnstile**: `frontend/src/app/api/staff/` & `/api/gate/` (QR verification, scan logs)
- **Admin**: `frontend/src/app/api/admin/` (volunteers, analytics, sustainability)
- **AI Chat**: `frontend/src/app/api/chat/` (Gemini Heritage Assistant)

When transitioning to a decoupled Express.js or Fastify microservice, controllers can be placed here to decouple business logic from Next.js server actions.
