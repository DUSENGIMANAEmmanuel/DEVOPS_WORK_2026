const express = require('express');
const path = require('path');

function createApp(db) {
  const app = express();

  app.use(express.json());
  app.use(express.urlencoded({ extended: false }));
  app.use(express.static(path.join(__dirname, 'public')));

  app.get('/api/requests', (req, res) => {
    const requests = db.prepare(
      'SELECT * FROM requests ORDER BY id DESC'
    ).all();
    res.json(requests);
  });

  app.post('/api/requests', (req, res) => {
    const { fullName, email, category, description } = req.body;

    if (![fullName, email, category, description].every(
      value => typeof value === 'string' && value.trim()
    )) {
      return res.status(400).json({
        error: 'Please fill in all fields.'
      });
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      return res.status(400).json({ error: 'Please enter a valid email.' });
    }

    const result = db.prepare(`
      INSERT INTO requests (full_name, email, category, description)
      VALUES (?, ?, ?, ?)
    `).run(
      fullName.trim(),
      email.trim(),
      category.trim(),
      description.trim()
    );

    const request = db.prepare(
      'SELECT * FROM requests WHERE id = ?'
    ).get(result.lastInsertRowid);

    res.status(201).json(request);
  });

  app.patch('/api/requests/:id/status', (req, res) => {
    const { status } = req.body;
    const allowed = ['Pending', 'In Progress', 'Completed'];

    if (!allowed.includes(status)) {
      return res.status(400).json({ error: 'Invalid status.' });
    }

    const result = db.prepare(
      'UPDATE requests SET status = ? WHERE id = ?'
    ).run(status, req.params.id);

    if (result.changes === 0) {
      return res.status(404).json({ error: 'Request not found.' });
    }

    const updated = db.prepare(
      'SELECT * FROM requests WHERE id = ?'
    ).get(req.params.id);

    res.json(updated);
  });

  app.delete('/api/requests/:id', (req, res) => {
    const result = db.prepare(
      'DELETE FROM requests WHERE id = ?'
    ).run(req.params.id);

    if (result.changes === 0) {
      return res.status(404).json({ error: 'Request not found.' });
    }

    res.json({ message: 'Request deleted successfully.' });
  });

  app.get('/health', (req, res) => {
    res.json({ status: 'ok', application: 'QuickFix' });
  });

  return app;
}

module.exports = { createApp };
