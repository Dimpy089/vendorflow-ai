# VendorFlow interview demo — 5-minute walkthrough

## Suggested sequence
1. Sign in with the seeded demo account.
2. Open the dashboard and explain the pipeline counts, approval rate, verification score and recent submissions.
3. Open Northstar Components (happy path). Walk through the workflow execution record, the passed checks, uploaded documents and audit timeline.
4. Open BluePeak Logistics (missing-document edge case). Explain why it is pending and create a clarification request. Show the request in Notifications.
5. Open Cedar Labs (bank-account-name mismatch edge case). Explain why a critical cross-field mismatch produces a rejected decision.
6. Optionally submit a new vendor from the registration form with a malformed GSTIN or IFSC, then open the resulting verification record.
7. Explain the distinction between deterministic format/consistency checks and authoritative external registry verification.

## What to say about the design
- I built the happy path first, then made the verification rules return explicit check results and issue codes.
- Missing evidence produces a pending state so the vendor can correct it; critical inconsistencies are rejected.
- The system does not claim that a syntactically valid identifier proves a real-world identity.
- Every decision and clarification request is represented in an activity or notification record.
- The workflow is human-in-the-loop: a reviewer can keep a record pending or reject it, while critical flags and missing mandatory documents prevent approval.

## Demo data
- Northstar Components: all required documents and consistent bank identity (happy path).
- BluePeak Logistics: missing required tax and bank documents (pending).
- Cedar Labs: bank account holder does not match legal entity (rejected).

Demo login: `admin@vendorflow.demo` / `VendorFlow@123`.
