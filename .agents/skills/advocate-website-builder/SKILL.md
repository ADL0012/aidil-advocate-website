---
name: advocate-website-builder
description: Use when building, modifying, debugging, testing, securing, or deploying the Aidil professional advocate website. Follow the approved project requirements for the Indonesian public website, Owner-only dashboard, Google Sheets database, Google Apps Script backend, AIDIL AI, legal information modules, consultation workflow, privacy, and zero-cost-first constraints.
---

# Advocate Website Builder — Aidil

## Purpose

This skill governs implementation work for the Aidil, S.H., M.H. professional advocate website. It supplements (and does not replace) the project's Master Prompt, workspace rules, or explicit instructions from the Owner.

The approved project brief and detailed references are in `references/`. Read only the references relevant to the current task, but always read `project-brief.md` before making architectural changes.

## Authority and conflict handling

1. The latest explicit instruction from the Owner takes precedence over older project notes.
2. The approved project brief in `references/project-brief.md` records settled decisions.
3. Do not silently change an approved decision, remove a required feature, or substitute a paid service.
4. If a requirement conflicts with platform limits, security, or another approved requirement, explain the conflict and propose the safest viable alternative before making a material change.
5. Do not invent the Owner's biography, credentials, client identities, contact details, case history, legal sources, or public claims. Use clearly marked placeholders until verified data is supplied.
6. The target operating cost is Rp0/month. Treat this as a constraint to optimize for, not a promise that third-party free quotas are unlimited. Never activate paid services, payment plans, or services requiring billing without the Owner's explicit approval.

## Required workflow

For every task:

1. Identify the affected module and read its relevant reference.
2. Inspect the existing workspace and current implementation before editing.
3. Preserve working code and existing data. Do not overwrite, delete, or migrate production data without a backup and explicit approval.
4. State a short implementation plan when the task is multi-step.
5. Implement the smallest complete change that satisfies the requirement.
6. Validate inputs and enforce authorization on the server/backend, not only in the UI.
7. Test success paths, failure paths, empty states, and unauthorized access.
8. Check mobile layout and accessibility for UI changes.
9. Report changed files, behavior implemented, tests performed, failures remaining, and next action.
10. Never claim a feature is complete unless it has actually been implemented and tested.

## Architecture guardrails

- Google Sheets is the primary structured database.
- Google Apps Script is the backend/API layer.
- The browser must never access the spreadsheet directly or receive spreadsheet credentials.
- Keep frontend, backend, data-access, validation, and domain logic separated.
- Use modular functions and consistent naming.
- Use stable unique IDs; never use sheet row numbers as permanent identifiers.
- Prefer batch reads/writes and minimize Apps Script/Sheets calls to respect quotas.
- Handle concurrent writes and partial failures where feasible.
- Keep configuration and secrets out of public frontend code and version control.
- Do not assume Google Drive is the selected file-storage system. File storage is deliberately deferred for a later decision.
- Do not add an external database, analytics provider, AI provider, messaging provider, or hosting service without explaining its cost, privacy implications, quotas, and setup requirements.

## Security and privacy guardrails

- There is one account role only: OWNER. The Owner performs all administrator and editor functions.
- No public registration and no separate administrator/editor roles.
- Enforce authentication and authorization server-side for every protected operation.
- Store passwords only using an appropriate password-hashing approach supported by the chosen runtime; never plaintext, reversible encryption, or a fast unsalted hash.
- Use secure session handling, expiry, logout, login throttling, and temporary lockout.
- Do not expose secrets, API keys, session tokens, or private records to the browser.
- Treat consultation, conflict-check, client, and internal court-schedule information as confidential.
- Public resources are readable without login; private data is not.
- Do not expose private records through predictable IDs, unprotected endpoints, public sheet links, or client-side filtering.
- Do not send confidential matter details to an AI provider unless the Owner has explicitly approved the workflow and the user has been appropriately informed/consented.
- Do not put confidential information in email/WhatsApp notifications. Use minimal notices and secure authenticated access.
- Keep audit logs for important Owner actions and security events.
- Provide privacy notices and collect only the minimum information needed.

## Product and UI guardrails

- Main visual direction: dark futuristic glassmorphism with a restrained gold accent, dark navy/black/gray surfaces, white text, translucent panels, and Bento Grid composition.
- Professional advocate identity, not a generic designer portfolio.
- Mobile-first responsive design for phone, tablet, and desktop.
- Main public navigation: Beranda, Profil, Layanan Hukum, Publikasi, Pusat Hukum, Konsultasi, Dokumentasi, Kontak.
- AIDIL AI is a floating assistant available throughout the public site, not a main navigation item.
- Include the running Adagium Hukum ticker, live digital clock/date, and one active advocate status: TERSEDIA, SIDANG, or ADVOKASI LAPANGAN.
- Avoid decorative controls that do nothing. Every visible action must work or be clearly disabled with an explanation.
- Use accessible labels, keyboard focus, sufficient contrast, and useful loading/error/empty states.

## Required modules

Preserve the approved modules:
- Public website and professional CV profile.
- Legal services catalogue with Owner-controlled availability.
- Publications: professional articles and academic works.
- Legal Center: regulations, decisions, literature/journals, Legal Dictionary, FAQ, document templates, Legal Research Center, Legal Document Assistant, Legal Case Analyzer.
- Consultation via AIDIL AI or direct form, both connected to one Owner workflow.
- Internal conflict-of-interest screening.
- Documentation gallery plus individual activity report/story pages.
- Private court hearing schedule.
- AIDIL AI with grounded legal references and clear limitations.
- Owner dashboard, statistics, notifications, settings, audit log, backup and restore.
- Running Adagium Hukum, digital clock, and advocate availability status.

## Legal-information quality

- Prefer official and verifiable legal sources.
- Never fabricate legislation, article numbers, court decisions, citations, quotations, or source URLs.
- Distinguish verified law, interpretation, assumptions, and uncertainty.
- Show source and date/status where available.
- Do not claim AI output is a final legal opinion or a guarantee of case outcome.
- Keep legal templates clearly labeled as starting points requiring case-specific review.

## Data and content workflow

- Use draft, pending publication, published, archived, and inactive states where appropriate to the module.
- Do not auto-publish content that requires Owner review.
- Validate and sanitize all user-supplied content.
- Escape rendered content to prevent script injection.
- Keep public/private visibility explicit and enforced by backend queries.

## Definition of done

A task is complete only when:
- The requested behavior is implemented, not just mocked.
- Relevant tests or manual verification are performed.
- No known critical regression is introduced.
- Unauthorized access is tested for protected data.
- Mobile behavior is checked for UI changes.
- The Owner receives an accurate summary of what is done and what remains.

## Reference files

Read the relevant file(s) before implementing:
- `references/project-brief.md` — approved product scope and decisions.
- `references/architecture.md` — frontend/backend/Sheets architecture.
- `references/database-schema.md` — proposed Sheets and data conventions.
- `references/security-privacy.md` — authentication, confidentiality, privacy.
- `references/modules-and-workflows.md` — public pages and business workflows.
- `references/ui-quality-and-testing.md` — visual, accessibility, performance, QA, deployment.
