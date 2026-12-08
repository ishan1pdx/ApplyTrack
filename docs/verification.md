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

## Hosted checks still required

Follow the acceptance list in deployment.md after creating the free account.
Verify HTTPS cookies, the assigned host/port, direct route refresh, both users'
data isolation, and persistence after a hosting restart. Record the actual live
URL in the README and individual journals. Do not label the deployment complete
until these checks pass on that URL.
