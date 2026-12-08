const { randomBytes, createHash, scrypt, timingSafeEqual } = require('node:crypto');
const { promisify } = require('node:util');
const express = require('express');
const deriveKey = promisify(scrypt);
const COOKIE = 'applytrack_session';
const MAX_AGE = 7 * 24 * 60 * 60 * 1000;
const digest = (value) => createHash('sha256').update(value).digest('hex');

function createAuth(db, { secureCookies = process.env.NODE_ENV === 'production' } = {}) {
  const router = express.Router();
  const cookieOptions = { httpOnly: true, secure: secureCookies, sameSite: 'lax', path: '/' };
  const attempts = new Map();
  const publicUser = (user) => ({ id: user.id, email: user.email });
  function token(req) {
    const cookie = (req.headers.cookie || '').split(';').map((part) => part.trim())
      .find((part) => part.startsWith(`${COOKIE}=`));
    return cookie ? cookie.slice(COOKIE.length + 1) : '';
  }
  function clearSession(req, res) {
    db.prepare('DELETE FROM sessions WHERE tokenHash = ?').run(digest(token(req)));
    res.clearCookie(COOKIE, cookieOptions);
  }
  function startSession(req, res, user) {
    db.prepare('DELETE FROM sessions WHERE tokenHash = ?').run(digest(token(req)));
    const value = randomBytes(32).toString('hex');
    db.prepare('DELETE FROM sessions WHERE expiresAt <= ?').run(Date.now());
    db.prepare('INSERT INTO sessions (tokenHash, userId, expiresAt) VALUES (?, ?, ?)')
      .run(digest(value), user.id, Date.now() + MAX_AGE);
    res.cookie(COOKIE, value, { ...cookieOptions, maxAge: MAX_AGE });
  }
  function requireUser(req, res, next) {
    const user = db.prepare(`SELECT users.id, users.email FROM users JOIN sessions
      ON sessions.userId = users.id WHERE sessions.tokenHash = ? AND sessions.expiresAt > ?`)
      .get(digest(token(req)), Date.now());
    if (!user) return res.status(401).json({ error: 'Please log in to continue.' });
    req.user = user;
    return next();
  }
  router.use((req, res, next) => {
    res.set('Cache-Control', 'no-store');
    if (!['/login', '/register'].includes(req.path) || req.method !== 'POST') return next();
    const now = Date.now();
    for (const [key, attempt] of attempts) if (attempt.until <= now) attempts.delete(key);
    const key = req.ip;
    const attempt = attempts.get(key) || { count: 0, until: now + 15 * 60 * 1000 };
    if (attempt.count >= 30) {
      res.set('Retry-After', String(Math.ceil((attempt.until - now) / 1000)));
      return res.status(429).json({ error: 'Too many attempts. Please try again later.' });
    }
    attempt.count += 1;
    attempts.set(key, attempt);
    return next();
  });
  function credentials(req, res, next) {
    const body = req.body;
    if (!body || typeof body !== 'object' || Array.isArray(body)) {
      return res.status(400).json({ error: 'Validation failed.', errors: { body: 'Send an email and password.' } });
    }
    const errors = {};
    const email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : '';
    if (email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) errors.email = 'Enter a valid email address.';
    if (typeof body.password !== 'string' || body.password.length < 8 || Buffer.byteLength(body.password) > 72) {
      errors.password = 'Use at least 8 characters and at most 72 bytes.';
    }
    if (Object.keys(errors).length) return res.status(400).json({ error: 'Validation failed.', errors });
    req.credentials = { email, password: body.password };
    return next();
  }
  router.post('/register', credentials, async (req, res) => {
    const { email, password } = req.credentials;
    const salt = randomBytes(16).toString('hex');
    const passwordHash = (await deriveKey(password, salt, 64)).toString('hex');
    let user;
    try {
      const result = db.prepare('INSERT INTO users (email, passwordHash, salt) VALUES (?, ?, ?)')
        .run(email, passwordHash, salt);
      user = { id: Number(result.lastInsertRowid), email };
    } catch (error) {
      if (error.code === 'SQLITE_CONSTRAINT_UNIQUE') {
        return res.status(409).json({ error: 'An account with that email already exists.', errors: { email: 'An account with that email already exists.' } });
      }
      throw error;
    }
    startSession(req, res, user);
    return res.status(201).json({ user: publicUser(user) });
  });
  router.post('/login', credentials, async (req, res) => {
    const { email, password } = req.credentials;
    const user = db.prepare('SELECT * FROM users WHERE email = ?').get(email);
    const actual = await deriveKey(password, user ? user.salt : 'missing-account', 64);
    if (!user || !timingSafeEqual(actual, Buffer.from(user.passwordHash, 'hex'))) {
      return res.status(401).json({ error: 'Email or password is incorrect.' });
    }
    startSession(req, res, user);
    return res.json({ user: publicUser(user) });
  });
  router.get('/me', requireUser, (req, res) => res.json({ user: publicUser(req.user) }));
  router.post('/logout', (req, res) => {
    clearSession(req, res);
    return res.status(204).end();
  });
  return { router, requireUser };
}
module.exports = createAuth;
