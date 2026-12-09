const path = require('path');
const express = require('express');
const Database = require('better-sqlite3');
const { createApp } = require('./src-app');

const dbFile = process.env.DB_FILE || path.join(__dirname, 'data', 'quickfix.db');
const fs = require('fs');
fs.mkdirSync(path.dirname(dbFile), { recursive: true });

const db = new Database(dbFile);
db.pragma('journal_mode = WAL');
db.exec(`
  CREATE TABLE IF NOT EXISTS requests (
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

const app = createApp(db);
const PORT = process.env.PORT || 4000;//const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
  console.log(`QuickFix is running at http://localhost:${PORT}`);
});
