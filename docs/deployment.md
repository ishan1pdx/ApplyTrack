# Free deployment with Railway

The production server serves the React build and API from one HTTPS address.
SQLite stores accounts, sessions, and applications on an attached volume.
Live site: https://applytrack-production-63ee7950.up.railway.app
The production service uses a 500 MB persistent volume mounted at /data. Use the Free plan and do not upgrade to Hobby.

## Account and GitHub service

1. Sign up at https://railway.com using GitHub. New accounts start with a free
   trial; check the limits shown in your account. Do not add a paid subscription.
2. Create a project from `ishan1pdx/ApplyTrack`. Use the repository root, not
   `server/`, because the build needs both the frontend and backend.
3. Deploy the reviewed final-preparation branch, or main after PR #8 is reviewed
   and merged. The older main version does not yet serve the frontend build.
4. Use the Node.js/Railpack builder with Node 24 (the repository .nvmrc specifies it).
5. Configure the build command:

   ```bash
   npm install --include=dev && npm --prefix server ci --omit=dev && npm run build
   ```

6. Set the start command to `node server/index.js` and healthcheck to `/api/health`.
7. Attach the Free plan's persistent volume to the app service at `/data` before
   registering real accounts. The free volume allowance is currently 0.5 GB.
   Do not deploy an extra Postgres service; this app already uses SQLite.

Railpack mounts Vite cache inside node_modules. Use npm install in the build
command: a second root npm ci failed with EBUSY when removing that cache.

## Environment and domain

| Variable | Value |
| --- | --- |
| NODE_ENV | production |
| HOST | 0.0.0.0 |
| DB_PATH | /data/applytrack.sqlite |
| CLIENT_ORIGIN | https://YOUR-ASSIGNED-DOMAIN.up.railway.app |

Use Railway's assigned PORT. Generate a public domain in the service's networking
settings, then set CLIENT_ORIGIN to that exact HTTPS origin and redeploy. Leave
VITE_API_URL unset: production uses `/api` on the same origin. Enable Free-plan
sleeping/serverless mode if the dashboard requires selecting it. Keep one app
instance attached to the volume. Do not remove the volume during redeployment.

The app creates the database schema at startup, when the volume is mounted.
Do not initialize a database in the build or pre-deploy step, where the volume
is unavailable.

## Free-plan limits

Railway's live pricing and Free-plan pages checked December 8, 2026 list $0/month,
$5 of monthly resource credits, no credit card, and 0.5 GB volume storage. Older
indexed documentation may still mention $1. Confirm the allowance displayed in
your account. Free services sleep when idle; if resource credits run out they
stop until the next cycle or an upgrade. Do not upgrade without deciding to pay.
A public URL must remain available through grading, so monitor remaining credit.

## Acceptance checks

- Open `/api/health`, `/login`, and `/register` over HTTPS.
- Register an account; add, view, edit, search, filter, and delete an application.
- Refresh a details URL directly, including `/ticket/ID/edit`.
- Log out and verify private routes redirect to login.
- Register a second account and verify it cannot access the first account's records.
- Restart the service and verify accounts and saved applications remain.
- Check desktop and phone layouts, browser errors, and failed saves.
- Add the verified live URL to the README and each student's journal.

## Sources and alternative

- Free plan: https://docs.railway.com/pricing/free-plan
- Pricing: https://railway.com/pricing
- Persistent volumes: https://docs.railway.com/volumes
- Node.js: https://docs.railway.com/guides/node

alwaysdata remains a free alternative that supports Node and persistent storage:
https://www.alwaysdata.com/en/offers/ and
https://help.alwaysdata.com/en/docs/web-hosting/languages/nodejs/configuration/.
