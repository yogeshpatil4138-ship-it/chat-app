const path = require('path');
const fs = require('fs');

// A minimal, dependency-free JSON-file store. Chosen over better-sqlite3 /
// sqlite3 because both require a native (node-gyp) build step that fails
// out of the box on many Windows machines without Visual Studio Build
// Tools installed. For a small chat-history table this flat file is more
// than fast enough, and `npm install` stays 100% pure-JS.
//
// Storage shape on disk: { "messages": [ {...}, {...} ] }

const DB_PATH = process.env.DB_PATH || './data/chat.json';
const resolvedPath = path.resolve(__dirname, '../../', DB_PATH);

const dir = path.dirname(resolvedPath);
if (!fs.existsSync(dir)) {
  fs.mkdirSync(dir, { recursive: true });
}

if (!fs.existsSync(resolvedPath)) {
  fs.writeFileSync(resolvedPath, JSON.stringify({ messages: [] }, null, 2));
}

function read() {
  try {
    const raw = fs.readFileSync(resolvedPath, 'utf-8');
    return JSON.parse(raw);
  } catch (err) {
    console.error('[db] failed to read store, resetting to empty:', err.message);
    const empty = { messages: [] };
    fs.writeFileSync(resolvedPath, JSON.stringify(empty, null, 2));
    return empty;
  }
}

function write(data) {
  // Synchronous write is fine at this scale and keeps the model layer
  // simple (no async/await needed just to persist a chat message).
  fs.writeFileSync(resolvedPath, JSON.stringify(data, null, 2));
}

module.exports = { read, write };
