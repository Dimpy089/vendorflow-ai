# VendorFlow API
Express + MongoDB API for VendorFlow AI.

## Setup
1. `cp .env.example .env` and set `MONGODB_URI` and a strong `JWT_SECRET`.
2. `npm install`
3. `npm run seed` (optional demo admin and sample vendors)
4. `npm run dev`

API base: `http://localhost:5000/api`. Health: `/health` is available at `/api/health`.
Authentication uses an HTTP-only JWT cookie. For local development the frontend and API use credentialed CORS.

## Main endpoints
- `POST /auth/register`, `POST /auth/login`, `POST /auth/logout`, `GET /auth/me`
- `GET /vendors/dashboard`, `GET /vendors`, `POST /vendors`
- `GET /vendors/:id`, `GET /vendors/:id/activity`
- `POST /vendors/:id/reverify`, `PATCH /vendors/:id/decision`
- `POST /vendors/:id/request-information`, `POST /vendors/:id/documents`
- `GET /vendors/notifications`

Vendor creation accepts multipart form data and document fields named `doc_incorporation`, `doc_tax_certificate`, `doc_bank_proof`, `doc_address_proof`, `doc_compliance`, or `doc_other`.
