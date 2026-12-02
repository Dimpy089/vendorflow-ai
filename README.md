# VendorFlow AI — Vendor Onboarding & Verification

A portfolio-quality MERN application implementing the PS-2 vendor onboarding case study: collect vendor details, inspect supporting documents, run explainable consistency checks, assign a decision, request missing information, and preserve an audit trail.

## What is implemented
- React + Vite procurement workspace with responsive dashboard, vendor directory, registration form, detailed verification record, activity timeline and communication center.
- Express API with MongoDB/Mongoose persistence, JWT authentication in HTTP-only cookies, role field, validation, centralized errors, rate limiting and file upload restrictions.
- Rule-based verification engine with explicit pass/warning/fail outcomes:
  - Required incorporation, tax certificate and bank proof document presence
  - Legal entity name vs bank account holder consistency
  - Indian GSTIN format validation when GSTIN is selected
  - IFSC format validation
  - Duplicate tax ID/email check
- Decision states: approved, pending, rejected. Critical issues prevent manual approval.
- Vendor clarification requests saved to the notification center; optional SMTP email delivery when configured.
- Re-verification, document uploads, dashboard metrics and activity history.
- Seed data and demo credentials.

## Architecture
`frontend/` is a React SPA. `backend/` exposes REST endpoints and persists users, vendors, activities and notifications in MongoDB. Uploaded files are stored in `backend/uploads/` for this local demo.

## Run locally
Prerequisites: Node.js 18+, MongoDB 6+ (local or Atlas).

1. Configure backend:
   ```bash
   cd backend
   cp .env.example .env
   # Set MONGODB_URI and JWT_SECRET in .env
   npm install
   npm run seed
   npm run dev
   ```
2. In a second terminal configure frontend:
   ```bash
   cd frontend
   npm install
   npm run dev
   ```
3. Open http://localhost:5173.

Demo login: `admin@vendorflow.demo` / `VendorFlow@123`.

## Environment configuration
See `backend/.env.example`. `MONGODB_URI` and `JWT_SECRET` are required. SMTP variables are optional; without them clarification requests are persisted as in-app records. No external API key is required for the deterministic verification rules.

## API
| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/api/health` | Health check |
| POST | `/api/auth/register` | Create administrator |
| POST | `/api/auth/login` | Sign in |
| POST | `/api/auth/logout` | Sign out |
| GET | `/api/auth/me` | Current session |
| GET | `/api/vendors/dashboard` | Dashboard metrics and recent vendors |
| GET | `/api/vendors` | Search, filter and paginate |
| POST | `/api/vendors` | Submit and verify vendor (multipart) |
| GET | `/api/vendors/:id` | Vendor detail |
| GET | `/api/vendors/:id/activity` | Audit timeline and notifications |
| POST | `/api/vendors/:id/reverify` | Run verification again |
| PATCH | `/api/vendors/:id/decision` | Reviewer decision |
| POST | `/api/vendors/:id/request-information` | Create clarification request |
| POST | `/api/vendors/:id/documents` | Add documents |
| GET | `/api/vendors/notifications` | Communication center |

Document form fields: `doc_incorporation`, `doc_tax_certificate`, `doc_bank_proof`, `doc_address_proof`, `doc_compliance`, `doc_other`. Allowed file types: PDF, JPG, PNG; max 10 MB per file.

## Verification assumptions and limitations
This implementation deliberately distinguishes **format checks** from authoritative verification. A syntactically valid GSTIN or IFSC is not proof that a government registration or bank account is genuine. The app does not connect to government, bank, sanctions, or identity registries. Production rollout should integrate approved verification providers and human review for uncertain matches. Document upload is currently a presence check; OCR extraction is not enabled until a documented provider is configured. These assumptions should be stated during the case-study demo.

Duplicate detection currently flags exact tax ID or email matches. Bank-name matching normalizes punctuation and case, but does not perform fuzzy legal-name adjudication. This is intentionally conservative: critical mismatches are rejected for correction/review rather than silently approved.

## Tests
- `cd backend && npm test` runs the included unit tests for the verification rules.
- `cd frontend && npm run build` creates the production frontend bundle.
- Confirm `GET /api/health`, login, submission, re-verification and clarification flow against a running MongoDB before recording the live demo.

## Production hardening opportunities
Use private object storage for uploaded files, antivirus scanning, encrypted field-level storage for bank account numbers, immutable audit logs, CSRF protection for cookie auth, role-specific reviewer permissions, external registry checks, OCR with human confirmation, and a transactional email provider.
