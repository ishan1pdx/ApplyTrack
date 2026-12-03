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
  return db;
}

module.exports = { openDatabase };
