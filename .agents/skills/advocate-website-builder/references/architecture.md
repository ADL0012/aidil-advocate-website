# Architecture and Engineering Guidance

## High-level architecture
Public browser UI and private Owner dashboard -> backend/API implemented with Google Apps Script -> Google Sheets primary structured database.

The browser must not call Google Sheets directly. Never expose spreadsheet IDs/credentials, Apps Script secrets, AI keys, or private sheet data in public client code.

## Suggested layers
1. Presentation: responsive pages, components, forms, client-side validation and state.
2. API client: a single controlled client for backend requests.
3. Backend routing: validate operation, session, permissions, request shape.
4. Domain services: profile, services, articles, legal center, consultations, conflict checks, AI, schedule, analytics, notifications.
5. Repository/data access: Sheets reads/writes, mapping, ID lookup, batch operations.
6. Shared utilities: validation, sanitization, date/time, errors, logging, configuration.

Keep modules small and cohesive. Avoid one giant script or duplicated data-access logic.

## Google Apps Script considerations
- Use `PropertiesService` for non-public configuration/secrets where appropriate; never return secrets to client.
- Use `LockService` for critical concurrent writes where appropriate.
- Use batch reads/writes; avoid per-cell calls and repeated full-sheet scans.
- Use pagination/filtering for growing sheets.
- Handle quotas, execution timeouts, retries, and partial failures.
- Validate all request payloads server-side.
- Return consistent success/error response shapes without leaking stack traces or private data.
- Use stable IDs, timestamps in a consistent format, and explicit status values.
- Do not rely on row numbers as record IDs.
- Protect initialization so it creates missing sheets/headers but never wipes existing records.
- Keep schema version/migration notes where useful.

## Frontend considerations
- Use semantic HTML and accessible controls.
- Provide loading, success, empty, and error states.
- Avoid fake buttons and dead links.
- Keep public and Owner route guards clear, while recognizing UI route guards are not security; backend authorization is mandatory.
- Do not cache confidential responses in public/shared caches.
- Escape content and prevent XSS.
- Avoid exposing private data in page source, browser storage, logs, or analytics.

## Deployment
Choose free hosting only after verifying current limits and compatibility with the Apps Script backend. Explain deployment tradeoffs, origin/CORS constraints, Apps Script web-app deployment permissions, and secret handling. Do not assume a custom domain is free.
