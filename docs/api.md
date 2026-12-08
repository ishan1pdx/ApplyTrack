# Application API

The backend runs at `http://localhost:3001`. Application routes require a session
cookie and return only the signed-in account's records. Passwords use salted
scrypt hashes; sessions store hashes of random tokens in SQLite and expire after
seven days. Login rotates the current session and logout invalidates it.

## Setup

Use Node.js 22 or newer, then run:

```bash
cd server
npm ci
npm start
```

SQLite creates `server/data/applytrack.sqlite` automatically. No database server
or manual table setup is needed. The file and its journal files are ignored by Git.
Restarting the backend keeps saved applications. `npm test` uses separate test databases.

Optional environment variables:

| Variable | Default | Purpose |
| --- | --- | --- |
| `PORT` | `3001` | API port |
| `HOST` | `127.0.0.1` | Local development binding |
| `DB_PATH` | `server/data/applytrack.sqlite` | SQLite file; relative overrides resolve from the working directory |
| `CLIENT_ORIGIN` | `http://localhost:5173,http://127.0.0.1:5173` | Comma-separated browser frontend origins |

## Authentication

| Method | Route | Response |
| --- | --- | --- |
| POST | `/api/auth/register` | `201`, `{ "user": { "id": 1, "email": "user@example.com" } }`, starts session |
| POST | `/api/auth/login` | `200`, same user response, starts session |
| GET | `/api/auth/me` | `200`, current user; `401` without a valid session |
| POST | `/api/auth/logout` | `204`, invalidates session and clears cookie |

Register and login accept `{ "email": "user@example.com", "password": "your-password" }`.
Emails are trimmed and case normalized. Passwords must have at least 8 characters
and at most 72 UTF-8 bytes. Invalid fields return 400 with field errors, duplicate
emails return 409, and incorrect credentials return 401. Authentication attempts
are limited to 30 per IP per 15 minutes per backend process; excess attempts return
429 with Retry-After. The current session uses an HttpOnly, SameSite=Lax cookie,
with Secure enabled in production (`NODE_ENV=production`). No passwords or session
tokens are returned in JSON.

Browser requests must use `credentials: 'include'`. CORS allows credentials only
for the configured frontend origins, and mutations from other browser origins
return 403. For production, use HTTPS and frontend/API hosts on the same site.
Use the same hostname for both local services. Cookie sessions survive backend
restarts. Old applications without an owner are preserved but cannot be accessed
through the API; they are never assigned to the first person who registers.

## Routes

| Method | Route | Response |
| --- | --- | --- |
| GET | `/api/health` | `200`, existing health response |
| GET | `/api/applications` | `200`, `{ "applications": [...] }` |
| GET | `/api/applications/:id` | `200`, `{ "application": {...} }` |
| POST | `/api/applications` | `201`, `{ "application": {...} }` |
| PATCH | `/api/applications/:id` | `200`, `{ "application": {...} }` |
| DELETE | `/api/applications/:id` | `204`, no response body |

List results are newest first. Optional `q` searches company or job title without
case sensitivity; optional `status` filters by an exact status. For example:
`/api/applications?q=developer&status=Applied`. Search is limited to 100 characters.
Omit `status` for all statuses. Unsupported query parameters return 400.
There is no pagination in this milestone.

## Fields

| Field | Type | Rule |
| --- | --- | --- |
| `company` | string | Required on create; trimmed; 1 to 100 characters |
| `jobTitle` | string | Required on create; trimmed; 1 to 100 characters |
| `status` | string | Saved, Applied, Interviewing, Offer, Rejected; defaults to Applied |
| `postingUrl` | string or null | Optional http/https URL; at most 2048 characters; empty/null clears it |
| `applicationDate` | string or null | Real date as YYYY-MM-DD; empty/null clears it |
| `interviewDate` | string or null | Real date as YYYY-MM-DD; empty/null clears it |
| `notes` | string or null | Optional; trimmed; at most 5000 characters; empty/null clears it |

For a new Applied record, an omitted `applicationDate` defaults to today's UTC
date. Explicit null stays null. For other statuses an omitted date is null.
PATCH changes only supplied fields and preserves all others; send at least one
field. Changing status does not automatically change dates.

The server adds `id` (integer), `createdAt`, and `updatedAt` (UTC ISO timestamps).
Do not include these server fields in a POST or PATCH. Unknown fields are rejected.
Use `applicationDate` instead of `appliedDate`, `postingUrl` instead of `jobLink`,
and `Interviewing` instead of `Interview` in requests.

## Frontend examples

```js
const API = 'http://localhost:3001/api';

const listResponse = await fetch(`${API}/applications`, { credentials: 'include' });
if (!listResponse.ok) throw new Error('Could not load applications.');
const { applications } = await listResponse.json();

const saveResponse = await fetch(`${API}/applications`, {
  method: 'POST',
  credentials: 'include',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    company: 'Cedar Labs',
    jobTitle: 'Frontend Developer',
    status: 'Applied',
    postingUrl: 'https://example.com/jobs/123',
    applicationDate: '2026-12-04',
    interviewDate: null,
    notes: '',
  }),
});
const saved = await saveResponse.json();
if (!saveResponse.ok) throw new Error(saved.error);
const application = saved.application;
```

Use the returned `application.id` in the existing `/ticket/:id` frontend route.
The API resource is `/api/applications/:id`. Refresh the dashboard after a save or
delete. Only navigate away from a form after a successful response, and keep the
input visible if saving fails. DELETE returns no JSON, so do not call `.json()`
on a successful DELETE response.

## Errors

Invalid fields return `400`:

```json
{
  "error": "Validation failed.",
  "errors": { "company": "company is required." }
}
```

Map `errors.company`, `errors.jobTitle`, etc. to the corresponding form fields.
Errors about the body use `errors.body`. Other errors contain an `error` string:
invalid IDs use `400`, missing applications use `404`, malformed JSON uses `400`,
and request bodies larger than 32 KB use `413`. Unexpected server errors use `500`.

## Local checks

```bash
cd server
npm test
npm run dev
```

Check create, list, details, edit, and delete in the browser after connecting the
frontend. Refresh and restart the backend to confirm saved records persist.
Also check registration, login, logout, refresh, and isolation between two accounts.
Application routes return 401 without a session and 404 for another account’s ID.
