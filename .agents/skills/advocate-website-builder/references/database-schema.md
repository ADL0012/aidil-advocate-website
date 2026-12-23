# Google Sheets Database Plan

Google Sheets is the primary structured database. One spreadsheet may contain the following sheets. The exact column schema must be designed before production writes; do not silently rename or remove established columns.

## Proposed sheets

### System
- SITE_SETTINGS
- ADMIN_USERS
- ADMIN_LOGS

### Profile
- PROFILE
- EDUCATION
- EXPERIENCE
- ORGANIZATIONS
- TRAINING
- AWARDS
- SKILLS

### Services and publishing
- SERVICES
- ARTICLES
- CATEGORIES
- TAGS

### Legal Center
- LEGAL_REFERENCES
- LEGAL_DOCUMENTS
- LEGAL_DICTIONARY
- FAQ
- DOCUMENT_TEMPLATES

### Consultation
- CONSULTATIONS
- CONFLICT_CHECKS
- APPOINTMENTS
- CONSULTATION_TRACKING

### Documentation and calendar
- GALLERY
- ADAGIUM_HUKUM
- COURT_SCHEDULE

### AI
- AI_SETTINGS
- AI_KNOWLEDGE
- AI_REFERENCES
- AI_SESSIONS
- AI_MESSAGES

### Analytics and operations
- ANALYTICS
- NOTIFICATIONS
- BACKUP_LOGS

## Column conventions
Use uppercase snake case. Common fields where relevant:
- ID: stable unique identifier.
- CREATED_AT, UPDATED_AT: consistent timestamp format.
- CREATED_BY, UPDATED_BY: Owner/system actor where relevant.
- STATUS: controlled enum, not arbitrary free text.
- IS_PUBLIC or VISIBILITY: explicit public/private state where relevant.

Not every sheet needs every common field. Define field types, required/optional status, allowed values, validation rules, and relationships for each sheet.

## Data integrity
- Use stable IDs, never permanent row numbers.
- Validate foreign-key-like references before writes.
- Avoid duplicate records where uniqueness is required.
- Use soft archive for important records where appropriate; hard delete only when justified.
- Preserve auditability for sensitive changes.
- Do not put passwords, raw session tokens, or API keys in general-purpose content sheets.
- Do not store confidential matter documents in public content tables.
- Use batch operations and locking for critical updates.
- Add a schema version and safe migration approach.
- Initialization must be idempotent and non-destructive.

## Suggested controlled states
Content: DRAFT, PENDING_PUBLICATION, PUBLISHED, ARCHIVED, INACTIVE as appropriate.
Service: ACTIVE, INACTIVE, UNDER_REVIEW, DRAFT.
Consultation: DITERIMA, DALAM_PENINJAUAN, MEMERLUKAN_INFORMASI_TAMBAHAN, DIJADWALKAN, SELESAI, DITOLAK.
Court schedule: TERJADWAL, DITUNDA, SELESAI.
Advocate availability: TERSEDIA, SIDANG, ADVOKASI_LAPANGAN; exactly one active.

## Important
Do not assume Google Drive as the file store. File storage is deferred. Until decided, implement metadata and UI placeholders only where needed; do not invent public file URLs or claim uploads work if no storage backend exists.
