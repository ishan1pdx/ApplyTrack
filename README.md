# ApplyTrack

A job application tracker for CS 465 Full Stack Web Development.

Live site: https://applytrack-production-63ee7950.up.railway.app

## Team
- Ishan Dhar
- Aidan Brennan
- Abhi Akkal

## Project structure
- src/ — React screens and styles
- client/src/ — Shared React components and API clients
- server/ — Express backend

## Run the backend

Requires Node.js 22 or newer.

Open a terminal in the repository folder:

```bash
cd server
npm install
npm start
```

For development with automatic restarts:

```bash
npm run dev
```

## Health check

Open http://localhost:3001/api/health

Expected response:

```json
{"status":"ok","message":"ApplyTrack API is running"}
```

## Current progress

The backend supports SQLite persistence and application create, list, details,
update, and delete routes, including validation and local frontend CORS.
See [the API guide](docs/api.md) for fields, responses, setup, and frontend examples.

The React screens use the application API, including search and status filters.
Registration and login use persistent cookie sessions. Each account can access
only its own applications. Existing records created before accounts were added
stay in the database without an owner and are hidden from all accounts.

## Run the frontend

From the repository root, in a second terminal:

```bash
npm ci
npm run dev
```

Open http://localhost:5173 and create an account. Keep both frontend and backend
running. Use the same hostname for both (localhost or 127.0.0.1) so cookies work.
To use another API address, set `VITE_API_URL` before starting or building Vite,
for example `https://example.com/api`. Set the backend's `CLIENT_ORIGIN` to the
exact frontend origin. Production uses secure cookies when `NODE_ENV=production`
and needs HTTPS. Deploy the frontend and API on the same site so SameSite=Lax
cookies work. Hosting and the final browser demo still need to be verified.

Run backend checks from `server/` with `npm test`.

## Libraries
- Express: https://expressjs.com/
- better-sqlite3: https://github.com/WiseLibs/better-sqlite3
- cors: https://github.com/expressjs/cors

## Deployment and submission

The production server serves the React build and API from one origin. Follow
[the free deployment guide](docs/deployment.md). The live site is linked above. It uses a Railway service and a persistent SQLite
volume. See the verification record for deployment acceptance checks.

See [the submission checklist](docs/submission-checklist.md) for remaining journal,
review, and contribution evidence, and [the source list](docs/sources.md) for the
libraries and documentation used. Each student should add their own actual sources.
