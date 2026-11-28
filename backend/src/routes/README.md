# Backend Routes

All REST API endpoints are currently routed by the Next.js App Router under `frontend/src/app/api/`:
- `GET /api/sites`
- `GET /api/sites/[slug]`
- `POST /api/auth/login`
- `POST /api/auth/register`
- `GET /api/auth/me`
- `POST /api/auth/logout`
- `POST /api/bookings`
- `GET /api/bookings/my-bookings`
- `GET /api/crowd/live`
- `GET /api/crowd/forecast`
- `POST /api/staff/scan`
- `POST /api/staff/scan/sync`
- `GET /api/staff/stats`
- `POST /api/chat`
- `GET /api/admin/volunteers`
- `GET /api/admin/analytics`

For standalone microservice decomposition, Express/Fastify route definitions mapping HTTP methods to controller actions will reside here.
