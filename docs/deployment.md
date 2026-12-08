# Free deployment with alwaysdata

This deployment keeps React, Express, cookie sessions, and SQLite. The production
server serves both the built frontend and `/api` from the same HTTPS address.
The deployment has not yet been performed: an account owner must create the free
hosting account and provide access. No live URL has been verified.

## Account and release

1. Create the Free personal plan at https://www.alwaysdata.com/en/offers/.
   Choose the free plan, not the paid trial. Select Node.js 24 under Environment > Node.js.
2. Enable SSH access in the hosting dashboard. Keep passwords and SSH keys private.
3. On your computer, clone the public repository and build the frontend:

   ```bash
   git clone https://github.com/ishan1pdx/ApplyTrack.git
   cd ApplyTrack
   npm ci
   npm run build
   tar --exclude=server/node_modules --exclude=server/data --exclude='*.sqlite*' -czf applytrack-release.tar.gz dist server
   ```

4. Upload `applytrack-release.tar.gz` through SFTP or SCP using the SSH details
   shown in your alwaysdata account. Do not upload local `.env` or database files.
5. In the hosting account's SSH terminal, extract into a new app directory and
   install server dependencies (replace ACCOUNT with the actual account name):

   ```bash
   mkdir -p /home/ACCOUNT/applytrack
   tar -xzf applytrack-release.tar.gz -C /home/ACCOUNT/applytrack
   cd /home/ACCOUNT/applytrack/server
   npm ci --omit=dev
   mkdir -p /home/ACCOUNT/applytrack-data
   ```

Build the frontend locally to keep the hosting account's memory usage low. The
server dependency installation must run on the host so the SQLite native binary
matches its OS and Node.js version.

## Site configuration

In Web > Sites, add or edit a Node.js site:

| Setting | Value |
| --- | --- |
| Address | ACCOUNT.alwaysdata.net |
| Command | `node /home/ACCOUNT/applytrack/server/index.js` |
| Working directory | `/home/ACCOUNT/applytrack` |
| NODEJS_VERSION | `24` |
| NODE_ENV | `production` |
| CLIENT_ORIGIN | `https://ACCOUNT.alwaysdata.net` |
| DB_PATH | `/home/ACCOUNT/applytrack-data/applytrack.sqlite` |

Use the host/port assigned by the hosting dashboard. The app reads HOST, then IP,
and PORT from the environment. Set HOST to the address shown by the dashboard if
neither HOST nor IP is supplied. Enable redirection from HTTP to HTTPS. Production
session cookies require HTTPS. No VITE_API_URL is needed for this same-origin setup.

Keep the database directory outside release directories. Do not remove it when
uploading a new build. Run one application instance against this SQLite file.

## Acceptance checks

- Open `/api/health`, `/login`, and `/register` over HTTPS.
- Register an account; add, view, edit, search, filter, and delete an application.
- Refresh a details URL directly, including `/ticket/ID/edit`.
- Log out and verify private routes redirect to login.
- Register a second account and verify it cannot access the first account's records.
- Restart the site and verify both accounts and saved applications still exist.
- Check desktop and narrow mobile layouts, browser console errors, and failed saves.
- Copy the verified live URL to the README and each student's journal before submission.

## Sources and limitations

The free personal plan is advertised as 1 GB disk, 256 MB RAM, and one-quarter CPU.
It uses an alwaysdata.net address and has inactivity rules. Check current limits
and keep the account active through grading. No paid resources are required by
this configuration.

- Free plan: https://www.alwaysdata.com/en/offers/
- Node.js setup: https://help.alwaysdata.com/en/docs/web-hosting/languages/nodejs/configuration/
- Site setup: https://help.alwaysdata.com/en/docs/web-hosting/sites/add-a-site/
- Free account inactivity: https://help.alwaysdata.com/en/docs/admin-billing/profile/suspension/
