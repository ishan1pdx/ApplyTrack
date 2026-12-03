const createApp = require('./app');
const { openDatabase } = require('./database');

const db = openDatabase();
const app = createApp(db);
const port = process.env.PORT || 3001;
const host = process.env.HOST || '127.0.0.1';

const server = app.listen(port, host, () => {
  console.log(`ApplyTrack API listening on http://localhost:${port}`);
});

function shutdown() {
  server.close(() => {
    db.close();
  });
}
process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);
