# Application API

The backend runs at `http://localhost:3001`. This milestone supports local
frontend integration with one shared application list. Login, sessions, and
per-user records are the next milestone. Do not deploy this version as a private
multi-user tracker. CORS is a browser integration setting, not access control.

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

const listResponse = await fetch(`${API}/applications`);
if (!listResponse.ok) throw new Error('Could not load applications.');
const { applications } = await listResponse.json();

const saveResponse = await fetch(`${API}/applications`, {
  method: 'POST',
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
Authentication will add a session requirement to these routes before deployment;
the application field names and success response shapes will remain the same.
