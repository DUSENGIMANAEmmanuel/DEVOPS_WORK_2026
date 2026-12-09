const test = require('node:test');
const assert = require('node:assert/strict');
const request = require('supertest');
const Database = require('better-sqlite3');
const { createApp } = require('../src-app');

function setup() {
  const db = new Database(':memory:');
  db.exec(`
    CREATE TABLE requests (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      full_name TEXT NOT NULL,
      email TEXT NOT NULL,
      category TEXT NOT NULL,
      description TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'Pending'
        CHECK(status IN ('Pending', 'In Progress', 'Completed')),
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    )
  `);
  return { app: createApp(db), db };
}

test('health endpoint returns ok', async () => {
  const { app, db } = setup();
  const res = await request(app).get('/health');
  assert.equal(res.status, 200);
  assert.equal(res.body.status, 'ok');
  db.close();
});

test('a user can create and retrieve a request', async () => {
  const { app, db } = setup();
  const created = await request(app).post('/api/requests').send({
    fullName: 'Alex User',
    email: 'alex@example.com',
    category: 'Computer repair',
    description: 'My computer does not start.'
  });
  assert.equal(created.status, 201);
  assert.equal(created.body.status, 'Pending');

  const list = await request(app).get('/api/requests');
  assert.equal(list.status, 200);
  assert.equal(list.body.length, 1);
  assert.equal(list.body[0].full_name, 'Alex User');
  db.close();
});

test('invalid email is rejected', async () => {
  const { app, db } = setup();
  const res = await request(app).post('/api/requests').send({
    fullName: 'Alex User',
    email: 'not-an-email',
    category: 'Other',
    description: 'A test request.'
  });
  assert.equal(res.status, 400);
  db.close();
});

test('a request status can be updated', async () => {
  const { app, db } = setup();
  const created = await request(app).post('/api/requests').send({
    fullName: 'Alex User',
    email: 'alex@example.com',
    category: 'Network',
    description: 'Internet is down.'
  });
  const updated = await request(app)
    .patch(`/api/requests/${created.body.id}/status`)
    .send({ status: 'Completed' });
  assert.equal(updated.status, 200);
  assert.equal(updated.body.status, 'Completed');
  db.close();
});

test('a request can be deleted', async () => {
  const { app, db } = setup();
  const created = await request(app).post('/api/requests').send({
    fullName: 'Alex User',
    email: 'alex@example.com',
    category: 'Other',
    description: 'Please help.'
  });
  const removed = await request(app).delete(`/api/requests/${created.body.id}`);
  assert.equal(removed.status, 200);
  const list = await request(app).get('/api/requests');
  assert.equal(list.body.length, 0);
  db.close();
});
