# ApplyTrack

A job application tracker for CS 465 Full Stack Web Development.

## Team
- Ishan Dhar
- Aidan Brennan
- Abhi Akkal

## Project structure
- client/ — React frontend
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

The React screens and validated form are in the repo; connecting them is ongoing.
React currently runs from the repository root. The planned move to `client/`
is separate from the backend work.

This milestone uses a shared local application list. Authentication and per-user
access are still required before deploying a private tracker.

Run backend checks from `server/` with `npm test`.

## Libraries
- Express: https://expressjs.com/
- better-sqlite3: https://github.com/WiseLibs/better-sqlite3
- cors: https://github.com/expressjs/cors
