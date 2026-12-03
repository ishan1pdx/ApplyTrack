const express = require('express');
const { STATUS_OPTIONS, validateApplication } = require('../validation');

function applicationRoutes(db) {
  const router = express.Router();
  const find = db.prepare('SELECT * FROM applications WHERE id = ?');
  const insert = db.prepare(`
    INSERT INTO applications
      (company, jobTitle, status, postingUrl, applicationDate, interviewDate, notes, createdAt, updatedAt)
    VALUES (@company, @jobTitle, @status, @postingUrl, @applicationDate, @interviewDate, @notes, @createdAt, @updatedAt)
  `);
  const update = db.prepare(`
    UPDATE applications SET company=@company, jobTitle=@jobTitle, status=@status,
      postingUrl=@postingUrl, applicationDate=@applicationDate, interviewDate=@interviewDate,
      notes=@notes, updatedAt=@updatedAt WHERE id=@id
  `);
  const remove = db.prepare('DELETE FROM applications WHERE id = ?');
  const list = db.prepare(`
    SELECT * FROM applications
    WHERE (@status = '' OR status = @status)
      AND (instr(lower(company), lower(@q)) > 0 OR instr(lower(jobTitle), lower(@q)) > 0)
    ORDER BY id DESC
  `);

  router.get('/', (req, res) => {
    const q = req.query.q ?? '';
    const status = req.query.status ?? '';
    if (Object.keys(req.query).some((key) => !['q', 'status'].includes(key))
        || typeof q !== 'string' || q.length > 100 || typeof status !== 'string'
        || (status && !STATUS_OPTIONS.includes(status))) {
      return res.status(400).json({ error: 'Use a search string of at most 100 characters and a valid status.' });
    }
    return res.json({ applications: list.all({ q: q.trim(), status }) });
  });

  router.post('/', (req, res) => {
    const { errors, values } = validateApplication(req.body);
    if (Object.keys(errors).length) return res.status(400).json({ error: 'Validation failed.', errors });
    const now = new Date().toISOString();
    const result = insert.run({ ...values, createdAt: now, updatedAt: now });
    const application = find.get(Number(result.lastInsertRowid));
    return res.status(201).location(`/api/applications/${application.id}`).json({ application });
  });

  router.param('id', (req, res, next, id) => {
    if (!/^[1-9]\d*$/.test(id) || !Number.isSafeInteger(Number(id))) {
      return res.status(400).json({ error: 'Application ID must be a positive integer.' });
    }
    const application = find.get(Number(id));
    if (!application) return res.status(404).json({ error: 'Application not found.' });
    res.locals.application = application;
    return next();
  });

  router.get('/:id', (req, res) => res.json({ application: res.locals.application }));

  router.patch('/:id', (req, res) => {
    const { errors, values } = validateApplication(req.body, res.locals.application);
    if (Object.keys(errors).length) return res.status(400).json({ error: 'Validation failed.', errors });
    const id = res.locals.application.id;
    update.run({ ...values, id, updatedAt: new Date().toISOString() });
    return res.json({ application: find.get(id) });
  });

  router.delete('/:id', (req, res) => {
    remove.run(res.locals.application.id);
    return res.status(204).end();
  });
  return router;
}

module.exports = applicationRoutes;
