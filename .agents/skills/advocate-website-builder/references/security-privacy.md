# Security, Privacy, and Legal Confidentiality

## Owner authentication
- Exactly one role: OWNER.
- No public signup.
- No separate admin/editor roles.
- Use a secure password-hashing algorithm suitable for the actual runtime, with per-password salt and appropriate work factor. Do not store plaintext or reversible passwords.
- Never hardcode initial credentials in source code.
- Provide one-time secure Owner setup and require credential change where applicable.
- Validate sessions server-side on every protected operation.
- Session expiry, logout, throttling, temporary lockout, and suspicious-login logging are required.
- Do not leak whether a username/email exists through overly specific login errors.

## Authorization
- Protect every backend operation, not just dashboard routes.
- Public endpoints return only explicitly public fields.
- Owner-only endpoints require a valid Owner session.
- Check record visibility and ownership server-side.
- Never rely on hidden UI controls as access control.

## Confidential data
Treat as confidential:
- Consultation submissions and messages.
- Conflict-of-interest checks.
- Client identities and matter details.
- Court schedule, case number, agenda, and notes.
- Internal notes and documents.

These records must not be exposed in public pages, public APIs, search indexes, analytics, AI knowledge bases, or notifications.

## Data minimization and consent
- Collect only what is necessary for the current consultation stage.
- Do not request detailed case narratives or document uploads before appropriate conflict screening.
- Explain why data is collected and how it is used.
- Obtain consent before WhatsApp handoff or external AI processing where applicable.
- Provide retention/deletion handling consistent with legal obligations and the Owner's policy.

## AI privacy
- Do not pass confidential case information to an AI provider by default.
- Use public/legal knowledge base content only unless a specifically approved secure workflow exists.
- Do not train or expand public knowledge from client conversations.
- Do not expose another visitor's session or chat history.
- Avoid storing sensitive content in logs.

## Web security
- Validate and sanitize all input on the server.
- Escape rendered output.
- Prevent XSS, injection, CSRF where applicable, IDOR, session fixation, and unauthorized data access.
- Apply appropriate security headers and secure cookie/session settings where platform supports them.
- Keep secrets in server-side configuration.
- Use least privilege for external integrations.
- Do not expose raw exception details to users.

## Notifications and logs
- Notification content should be minimal; link Owner to authenticated dashboard for details.
- Audit important actions, login events, permission failures, publication changes, data exports, and restore operations.
- Never log passwords, API keys, raw tokens, or full sensitive case narratives.

## Legal content safeguards
- Verify official source before asserting legal citations.
- Clearly distinguish general information from case-specific legal advice.
- Do not promise outcomes.
- Respect client confidentiality and applicable professional duties.
