# Verification record

Final preparation was checked locally on December 8, 2026, using Node 24 and
Chromium 158. A passing local check does not establish that public deployment
or a hosted database restart has been verified.

## Repeatable repository checks

From the root:

```bash
npm ci
npm --prefix server ci
npm run build
npm run lint
npm --prefix server test
```

The production build and lint pass. All 13 backend tests pass, covering CRUD,
invalid inputs and bodies, search/filter combinations, database persistence,
CORS, account registration/login, session rotation/logout/expiry, ownership,
legacy migration, request throttling, and production SPA routing.

## Browser checks performed

A temporary Playwright harness opened the production frontend build served by
Express against a disposable SQLite database. Each flow passed at both desktop
1366 x 900 and mobile 390 x 844 viewports:

- Visiting a private route without a session redirects to login.
- Registration validates fields and opens a signed-in dashboard.
- Empty application submissions show required-field errors.
- Create application, open details, and refresh the direct details URL.
- Edit status, notes, and interview date; changes are displayed afterward.
- Search and status filtering produce matching and empty-result states.
- Logout returns to login and private routes stay protected.
- Login restores the account's saved applications.
- Delete cancellation preserves the record; confirmation removes it.
- No horizontal overflow was detected in the tested views.
- No uncaught browser page errors were observed.

Screenshots of the dashboard, forms, and details were visually inspected. Backend
tests and the prior DOM harness separately check cross-account access and failed
save recovery. This is not an accessibility audit or exhaustive device coverage.

## Hosted acceptance results

Live site: https://applytrack-production-63ee7950.up.railway.app

Railway deployment f201ad01-3203-49cb-8046-e985241c0722 reached SUCCESS from
main commit 4161021. A 500 MB volume is mounted at /data, with the SQLite file
at /data/applytrack.sqlite. The service has sleeping enabled and a 0.5 GB memory
limit. No paid plan upgrade was performed.

Synthetic acceptance checks passed over HTTPS for health, registration, login,
logout, Secure/HttpOnly/SameSite cookie attributes, required-field validation,
create/read/update, combined search and status filtering, unauthenticated access,
and cross-account read/edit/delete isolation. Direct SPA routes returned the
frontend correctly. The deployed login screen was also inspected in the browser.

After restarting the service, the same account, session, and application were
still available. The synthetic application was deleted and its test session
logged out after the persistence check. This confirms persistence across the
observed restart, not a guarantee of future provider availability. Keep an eye
on free-plan credits and account limits through grading.
