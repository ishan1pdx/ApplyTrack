const express = require('express');
const cors = require('cors');
const applicationRoutes = require('./routes/applications');

function createApp(db, options = {}) {
  const app = express();
  const origins = options.origins || (process.env.CLIENT_ORIGIN || 'http://localhost:5173,http://127.0.0.1:5173')
    .split(',').map((origin) => origin.trim()).filter(Boolean);

  app.use(cors({ origin: origins }));
  app.use(express.json({ limit: '32kb', strict: false }));

  app.get('/api/health', (req, res) => {
    res.status(200).json({ status: 'ok', message: 'ApplyTrack API is running' });
  });
  app.use('/api/applications', applicationRoutes(db));
  app.use((req, res) => res.status(404).json({ error: 'Route not found.' }));
  app.use((error, req, res, next) => {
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
