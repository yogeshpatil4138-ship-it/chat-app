const Message = require('../models/Message');

// username -> Set of socket ids (a user can have several tabs/devices open)
const onlineUsers = new Map();

function addOnlineUser(username, socketId) {
  if (!onlineUsers.has(username)) onlineUsers.set(username, new Set());
  onlineUsers.get(username).add(socketId);
}

function removeOnlineUser(username, socketId) {
  const sockets = onlineUsers.get(username);
  if (!sockets) return;
  sockets.delete(socketId);
  if (sockets.size === 0) onlineUsers.delete(username);
}

function getOnlineUsernames() {
  return Array.from(onlineUsers.keys());
}

/**
 * Wires up all Socket.io events. Called once from server.js with the
 * `io` instance.
 */
function registerSocketHandlers(io) {
  io.on('connection', (socket) => {
    console.log(`[socket] connected: ${socket.id}`);

    // ---- Dummy username-based "login" ----
    // The client emits this right after connecting. There is no password /
    // token involved - it's just enough to tag messages and presence with
    // a human-readable name, per the assignment's "dummy authentication".
    socket.on('user:join', (username, ack) => {
      try {
        if (!username || !username.trim()) {
          if (typeof ack === 'function') ack({ success: false, error: 'Username required' });
          return;
        }
        const cleanName = username.trim().slice(0, 30);
        socket.data.username = cleanName;
        addOnlineUser(cleanName, socket.id);

        io.emit('users:online', getOnlineUsernames());
        socket.broadcast.emit('user:connected', cleanName);

        if (typeof ack === 'function') {
          ack({ success: true, onlineUsers: getOnlineUsernames() });
        }
      } catch (err) {
        console.error('[socket] user:join error', err);
        if (typeof ack === 'function') ack({ success: false, error: 'Server error' });
      }
    });

    // ---- Send message ----
    socket.on('message:send', (payload, ack) => {
      try {
        const username = socket.data.username;
        const text = payload && payload.text ? String(payload.text).trim() : '';

        if (!username) {
          if (typeof ack === 'function') ack({ success: false, error: 'Not authenticated' });
          return;
        }
        if (!text) {
          if (typeof ack === 'function') ack({ success: false, error: 'Message text is required' });
          return;
        }

        const message = Message.create({ username, text });

        // Broadcast to every connected client (including the sender, so
        // all tabs stay in sync and we have a single source of truth).
        io.emit('message:new', message);

        // Mark as delivered once broadcast succeeds, then let clients
        // know so the sender's UI can show a "delivered" tick.
        Message.updateStatus(message.id, 'delivered');
        io.emit('message:status', { id: message.id, status: 'delivered' });

        if (typeof ack === 'function') ack({ success: true, data: message });
      } catch (err) {
        console.error('[socket] message:send error', err);
        if (typeof ack === 'function') ack({ success: false, error: 'Server error' });
      }
    });

    // ---- Read receipts ----
    socket.on('message:read', ({ id } = {}) => {
      if (!id) return;
      Message.updateStatus(id, 'read');
      io.emit('message:status', { id, status: 'read' });
    });

    // ---- Typing indicator ----
    socket.on('typing:start', () => {
      if (!socket.data.username) return;
      socket.broadcast.emit('typing:update', { username: socket.data.username, isTyping: true });
    });

    socket.on('typing:stop', () => {
      if (!socket.data.username) return;
      socket.broadcast.emit('typing:update', { username: socket.data.username, isTyping: false });
    });

    // ---- Disconnect ----
    socket.on('disconnect', (reason) => {
      const username = socket.data.username;
      console.log(`[socket] disconnected: ${socket.id} (${reason})`);
      if (username) {
        removeOnlineUser(username, socket.id);
        io.emit('users:online', getOnlineUsernames());
        socket.broadcast.emit('user:disconnected', username);
      }
    });

    socket.on('error', (err) => {
      console.error('[socket] error on', socket.id, err);
    });
  });
}

module.exports = { registerSocketHandlers };
