const Database = require('better-sqlite3');
const fs = require('node:fs');
const path = require('node:path');

function openDatabase(filename = process.env.DB_PATH || path.join(__dirname, 'data', 'applytrack.sqlite')) {
  if (filename !== ':memory:') fs.mkdirSync(path.dirname(filename), { recursive: true });
  const db = new Database(filename);
  db.pragma('journal_mode = WAL');
  db.exec(`
    CREATE TABLE IF NOT EXISTS applications (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      company TEXT NOT NULL CHECK(length(trim(company)) BETWEEN 1 AND 100),
      jobTitle TEXT NOT NULL CHECK(length(trim(jobTitle)) BETWEEN 1 AND 100),
      status TEXT NOT NULL CHECK(status IN ('Saved','Applied','Interviewing','Offer','Rejected')),
      postingUrl TEXT NOT NULL DEFAULT '',
      applicationDate TEXT,
      interviewDate TEXT,
      notes TEXT NOT NULL DEFAULT '',
      createdAt TEXT NOT NULL,
      updatedAt TEXT NOT NULL
    )
  `);
  db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      email TEXT NOT NULL UNIQUE,
      passwordHash TEXT NOT NULL,
      salt TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS sessions (
      tokenHash TEXT PRIMARY KEY,
      userId INTEGER NOT NULL REFERENCES users(id),
      expiresAt INTEGER NOT NULL
    );
  `);
  if (!db.prepare('PRAGMA table_info(applications)').all().some((column) => column.name === 'userId')) {
    db.exec('ALTER TABLE applications ADD COLUMN userId INTEGER REFERENCES users(id)');
  }
  db.exec('CREATE INDEX IF NOT EXISTS applications_user ON applications(userId, id)');
  return db;
}

module.exports = { openDatabase };
