const express = require('express');
const cors = require('cors');
const path = require('node:path');
const createAuth = require('./auth');
const applicationRoutes = require('./routes/applications');

function createApp(db, options = {}) {
  const app = express();
  const origins = options.origins || (process.env.CLIENT_ORIGIN || 'http://localhost:5173,http://127.0.0.1:5173')
    .split(',').map((origin) => origin.trim()).filter(Boolean);


  app.use(cors({ origin: origins, credentials: true }));
  app.use((req, res, next) => {
    const origin = req.get('origin');
    if (!['GET', 'HEAD', 'OPTIONS'].includes(req.method) && origin && !origins.includes(origin)) {
      return res.status(403).json({ error: 'Request origin is not allowed.' });
    }
    return next();
  });
  app.use(express.json({ limit: '32kb', strict: false }));

  app.get('/api/health', (req, res) => {
    res.status(200).json({ status: 'ok', message: 'ApplyTrack API is running' });
  });
  const auth = createAuth(db, options);
  app.use('/api/auth', auth.router);
  app.use('/api/applications', auth.requireUser, (req, res, next) => {
    res.set('Cache-Control', 'no-store');
    next();
  }, applicationRoutes(db));
  app.use('/api', (req, res) => res.status(404).json({ error: 'Route not found.' }));
  if (options.frontendDirectory) {
    const directory = path.resolve(options.frontendDirectory);
    app.use(express.static(directory));
    app.get('/{*page}', (req, res, next) => {
      if (path.extname(req.path) || !req.accepts('html')) return next();
      return res.sendFile(path.join(directory, 'index.html'));
    });
  }
  app.use((req, res) => res.status(404).json({ error: 'Route not found.' }));
  app.use((error, req, res, _next) => {
    if (error.type === 'entity.parse.failed') {
      return res.status(400).json({ error: 'Request body must be valid JSON.' });
    }
    if (error.type === 'entity.too.large') {
      return res.status(413).json({ error: 'Request body is too large.' });
    }
    console.error(error);
    return res.status(500).json({ error: 'An unexpected server error occurred.' });
  });
  return app;
}

module.exports = createApp;
