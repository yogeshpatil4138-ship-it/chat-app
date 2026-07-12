require('dotenv').config();

const http = require('http');
const express = require('express');
const cors = require('cors');
const { Server } = require('socket.io');

const messageRoutes = require('./src/routes/messageRoutes');
const { registerSocketHandlers } = require('./src/socket/socketHandler');
const { errorHandler, notFound } = require('./src/middleware/errorHandler');

const PORT = process.env.PORT || 5000;
const CLIENT_ORIGIN = (process.env.CLIENT_ORIGIN || 'http://localhost:3000')
  .split(',')
  .map((s) => s.trim());

const app = express();
const server = http.createServer(app);

const io = new Server(server, {
  cors: {
    origin: CLIENT_ORIGIN,
    methods: ['GET', 'POST'],
  },
});

// Make io reachable from REST controllers (e.g. to broadcast a message
// that came in over the plain HTTP endpoint).
app.set('io', io);

app.use(cors({ origin: CLIENT_ORIGIN }));
app.use(express.json());

app.get('/health', (req, res) => res.json({ status: 'ok', uptime: process.uptime() }));
app.use('/api', messageRoutes);

app.use(notFound);
app.use(errorHandler);

registerSocketHandlers(io);

server.listen(PORT, () => {
  console.log(`Chat backend listening on http://localhost:${PORT}`);
});
