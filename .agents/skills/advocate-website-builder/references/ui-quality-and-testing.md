# UI, Accessibility, Performance, Testing, and Release

## Visual system
- Dark futuristic glassmorphism and Bento Grid.
- Black/dark navy/gray surfaces, white text, restrained gold accents.
- Floating/pill navigation, subtle translucent cards, soft shadows.
- Professional advocate identity.
- Consistent spacing, typography, borders, radii, and iconography.
- Avoid excessive animation and decorative clutter.

## Responsive
Design mobile-first, then tablet and desktop. Test common viewport widths. Prevent horizontal overflow. Make forms, menus, tables, calendar, chatbot, and dashboard usable on touch devices.

## Accessibility
- Semantic landmarks and headings.
- Labels for all form fields.
- Keyboard navigation and visible focus.
- Sufficient color contrast.
- Accessible error messages.
- Do not rely on color alone for status.
- Respect reduced-motion preference.
- Meaningful image alt text.

## Performance
Target Lighthouse Performance >= 90 on public pages under a documented test setup, where feasible.
- Optimize images after a file-storage/asset approach is decided.
- Lazy-load offscreen media.
- Minify production assets.
- Avoid unnecessary libraries.
- Cache only public data safely.
- Paginate large lists.
- Use batch Sheets operations.
- Handle slow networks and show loading states.

## Functional test checklist
- Every navigation link opens the correct page.
- Every visible button works or is clearly disabled.
- Search, filters, pagination, and forms work.
- Adagium ticker displays correct active entries and pauses appropriately.
- Clock updates seconds and respects configured timezone.
- Exactly one advocate status can be active.
- Owner CRUD works for each module.
- Public API cannot retrieve private data.
- Owner login, session expiry, logout, lockout, and protected API behavior work.
- Consultation and conflict workflow states are enforced.
- Tracking requires verification.
- Court schedule is private.
- AIDIL AI does not fabricate citations or claim unsupported capabilities.
- Notifications do not expose sensitive content.
- Backup and restore are tested on a safe copy before production.
- Mobile and desktop layouts are checked.

## Error handling
Use consistent user-friendly errors. Log technical details server-side without secrets or sensitive content. Never display fake success messages.

## Release checklist
- Confirm production config and deployment permissions.
- Confirm no secrets in frontend or repository.
- Confirm Owner account setup and recovery plan.
- Confirm public/private access boundaries.
- Confirm database backup before migration.
- Test deployed public site and Owner dashboard.
- Document known limitations, quotas, and deferred features.
- Do not call the project complete while critical bugs remain.
