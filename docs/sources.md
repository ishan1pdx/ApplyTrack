# Libraries, tools, and outside sources

This lists the tools directly visible in the repository and the documentation
consulted for final deployment preparation. Each student must add any tutorials,
videos, articles, or assistance they actually used to their own journal. This
list cannot establish a complete personal source history.

## Frontend

- React and React DOM: https://react.dev/
- React Router: https://reactrouter.com/
- Vite: https://vite.dev/
- Vite React plugin: https://github.com/vitejs/vite-plugin-react
- Oxlint: https://oxc.rs/docs/guide/usage/linter
- JavaScript and browser APIs: https://developer.mozilla.org/en-US/docs/Web/JavaScript
- The existing project includes React/Vite starter assets and template styles.

## Backend

- Node.js: https://nodejs.org/api/
- Express: https://expressjs.com/
- cors: https://github.com/expressjs/cors
- better-sqlite3: https://github.com/WiseLibs/better-sqlite3
- SQLite: https://sqlite.org/docs.html
- Node crypto (scrypt, randomBytes, SHA-256, timingSafeEqual): https://nodejs.org/api/crypto.html
- Node test runner and assertions: https://nodejs.org/api/test.html

## Hosting and packaging

- Railway Free plan: https://docs.railway.com/pricing/free-plan
- Railway pricing: https://railway.com/pricing
- Railway persistent volumes: https://docs.railway.com/volumes

- alwaysdata Free personal plan: https://www.alwaysdata.com/en/offers/
- alwaysdata Node.js setup: https://help.alwaysdata.com/en/docs/web-hosting/languages/nodejs/configuration/
- alwaysdata site configuration: https://help.alwaysdata.com/en/docs/web-hosting/sites/add-a-site/

## Final verification tools

- Playwright: https://playwright.dev/
- Chromium binary for headless checks: https://github.com/Sparticuz/chromium
- Prior automated DOM checks used jsdom and Testing Library in temporary QA tooling:
  https://github.com/jsdom/jsdom and https://testing-library.com/

Verification tools are not runtime dependencies of the deployed application.
