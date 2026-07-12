# Wire — Real-Time Chat App

A real-time chat application built with **React (Vite)** on the frontend and
**Node.js + Express + Socket.io** on the backend, with a small **JSON-file
store** for message persistence (see [Design decisions](#4-design-decisions)
for why).

```
chat-app/
├── backend/     Express API + Socket.io server + JSON-file storage
├── frontend/    React web client (Vite)
└── README.md    You are here
```

---

## 1. Project setup

**Prerequisites:** Node.js 18+ and npm.

```bash
git clone <your-repo-url>
cd chat-app
```

### Backend

```bash
cd backend
cp .env.example .env      # edit if needed (defaults work for local dev)
npm install
npm run dev                # nodemon, auto-restarts on changes
# or: npm start
```

The server starts on **http://localhost:5000**. A JSON data file is created
automatically at `backend/data/chat.json` on first run — no manual DB setup,
and importantly no native module compilation (see below), so this step
should never fail on a fresh machine.

Verify it's up: `curl http://localhost:5000/health` → `{"status":"ok",...}`

### Frontend

In a second terminal:

```bash
cd frontend
cp .env.example .env      # points VITE_API_URL at the backend
npm install
npm run dev
```

Open **http://localhost:3000**. Enter a username on the login screen and
start chatting. Open a second browser tab (or incognito window) with a
different username to see real-time delivery, typing indicators, and
online/offline status in action.

### Production build (frontend)

```bash
cd frontend
npm run build      # outputs static files to frontend/dist
npm run preview    # serve the build locally to sanity-check it
```

---

## 2. Environment variables

**backend/.env**

| Variable        | Description                                   | Default                 |
|-----------------|------------------------------------------------|--------------------------|
| `PORT`          | Port the API + Socket.io server listens on     | `5000`                   |
| `CLIENT_ORIGIN` | Comma-separated allowed CORS origin(s)         | `http://localhost:3000`  |
| `DB_PATH`       | Path to the JSON data file (auto-created)      | `./data/chat.json`       |

**frontend/.env**

| Variable       | Description                          | Default                 |
|----------------|----------------------------------------|--------------------------|
| `VITE_API_URL` | Base URL of the backend (REST + WS)   | `http://localhost:5000` |

---

## 3. API reference

| Method | Route            | Description                                   |
|--------|------------------|------------------------------------------------|
| GET    | `/health`        | Liveness check                                 |
| GET    | `/api/messages`  | Fetch chat history (oldest → newest, `?limit=`)|
| POST   | `/api/messages`  | Send a message — REST fallback (see below)     |

### Socket.io events

| Event (client → server) | Payload                    | Purpose |
|--------------------------|-----------------------------|---------|
| `user:join`              | `username`                 | Dummy login; registers presence |
| `message:send`           | `{ text }`                 | Send a chat message |
| `message:read`           | `{ id }`                   | Mark a message as read |
| `typing:start` / `typing:stop` | —                     | Typing indicator |

| Event (server → client) | Payload                             | Purpose |
|---------------------------|---------------------------------------|---------|
| `message:new`             | message object                       | New message broadcast |
| `message:status`          | `{ id, status }`                     | Delivered/read receipt update |
| `users:online`            | `string[]`                           | Full online-user list |
| `user:connected` / `user:disconnected` | `username`               | Presence change |
| `typing:update`           | `{ username, isTyping }`             | Someone started/stopped typing |

---

## 4. Design decisions

- **React (web) over React Native.** The brief marks React Native as
  "preferred" but explicitly allows React, and the submission environment
  here has no Android SDK / Xcode to produce a real APK. Building a web
  client kept the real-time logic testable end-to-end (it was actually run
  and smoke-tested — see below) rather than shipping unverified native
  code. All chat logic (hooks, socket wiring, REST client) is UI-framework
  agnostic and would port to React Native with minimal changes — mainly
  swapping DOM elements for `View`/`Text`/`TextInput` and AsyncStorage for
  any local caching.
- **A small JSON-file store** instead of Mongo/Postgres/SQLite. The first
  version of this project used `better-sqlite3`, but that package needs a
  native (`node-gyp`) build step, which fails out of the box on Windows
  machines without Visual Studio's C++ build tools installed — exactly the
  kind of setup friction a reviewer running this cold shouldn't hit. The
  JSON store is pure JS, zero native dependencies, auto-creates its file on
  first run, and is swap-in-replaceable: `src/models/Message.js` is the only
  file that would need to change to move to Mongo/Postgres/real SQLite
  later, since routes/controllers/sockets only ever talk to that model.
- **Socket.io is the primary send path**; `POST /api/messages` exists as a
  REST fallback (used only if the socket connection ever drops mid-session)
  and both paths funnel through the same `Message` model so history stays
  consistent either way.
- **Single shared `io.emit`** (rather than `socket.broadcast`) for new
  messages so a sender's other open tabs/devices also stay in sync — the
  server is the single source of truth for message state, not the client
  that sent it.
- **Layered backend structure** (`routes → controllers → models`,
  socket handling isolated in its own module) to keep REST and real-time
  concerns testable independently, per the "clean architecture" requirement.
- **Delivered/read ticks & typing indicator** were included as bonus items
  since they only needed a couple of extra socket events on top of the
  mandatory real-time channel.

## 5. Assumptions

- Single global chat room (no DM/rooms) — matches the brief, which
  describes one broadcast chat, not multi-room chat.
- "Username-based login" is intentionally a dummy/no-password flow, exactly
  as invited by the bonus section; no session tokens or accounts are
  persisted.
- Chat history returned by `GET /api/messages` is capped (default 200,
  max 500) to keep the initial load fast; older messages remain in the JSON
  data file.
- Two users can't currently claim the exact same username at the same
  time in a way that's enforced server-side beyond presence tracking — fine
  for a demo, would need real auth for production.

## 6. What was actually run and verified here

Both the backend (`npm install && node server.js`, hit with `curl` against
`/health`, `GET /api/messages`, and `POST /api/messages`) and the frontend
(`npm install && npm run build`) were executed in the sandbox that produced
this deliverable, so the code compiles and the REST/DB path works
end-to-end. Full manual two-browser real-time testing (Socket.io
broadcast, typing indicator, presence) should still be re-verified by you
after cloning, since it needs two live browser sessions.

## 7. Bonus features implemented

- ✅ Username-based login (dummy auth)
- ✅ Typing indicator
- ✅ Online/offline user status
- ✅ Message delivered/read status (double-tick, tick turns green on read)
- ✅ Message persistence (JSON-file store; see design decisions for why not SQLite)
- ⬜ Live deployment — not done in this deliverable (see below)

### Deploying it yourself (Render / Railway)

**Backend (Render Web Service or Railway):**
1. Point the service at the `backend/` folder, build command `npm install`,
   start command `npm start`.
2. Set env vars `PORT` (usually auto-provided), `CLIENT_ORIGIN` (your
   deployed frontend URL), `DB_PATH` (e.g. `./data/chat.json` — use a
   persistent disk/volume if your host wipes the filesystem on redeploy).

**Frontend (Render Static Site / Vercel / Netlify):**
1. Build command `npm install && npm run build`, publish directory `dist`.
2. Set `VITE_API_URL` to the deployed backend's URL.

## 8. On the APK requirement

No React Native / Android build tooling is available in this environment,
so no `.apk` was produced. The app runs as a responsive web client instead
(try it at a mobile viewport width — the layout adapts down to ~360px). If
a native build is a hard requirement, the cleanest path is re-pointing this
same `frontend/src` logic (hooks + services are framework-agnostic) into an
Expo project and running `eas build -p android`.
