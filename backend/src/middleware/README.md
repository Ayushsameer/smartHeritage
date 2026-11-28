# Backend Middleware

In this architecture, edge route protection and JWT authentication verification are orchestrated by:
1. `frontend/src/middleware.js`: Edge middleware protecting `/admin/*` and `/staff/*` routes.
2. `frontend/src/lib/auth.js`: Token validation utilities (`verifyToken`, `getAuthenticatedUser`) consumed inside API Route Handlers.

For an independent Express.js/Fastify backend service, Express middleware functions (e.g. `authMiddleware`, `roleGuard`, `rateLimiter`) can be organized in this directory.
