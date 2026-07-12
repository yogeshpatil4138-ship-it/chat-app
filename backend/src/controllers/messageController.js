const Message = require('../models/Message');

/**
 * GET /api/messages
 * Returns chat history (oldest -> newest).
 */
function getMessages(req, res, next) {
  try {
    const limit = Math.min(Number(req.query.limit) || 200, 500);
    const messages = Message.findAll(limit);
    res.json({ success: true, data: messages });
  } catch (err) {
    next(err);
  }
}

/**
 * POST /api/messages
 * Body: { username: string, text: string }
 *
 * This is a REST fallback for sending a message (e.g. clients without a
 * live socket connection yet). The primary real-time path is the
 * "message:send" socket event - see src/socket/socketHandler.js.
 */
function postMessage(req, res, next) {
  try {
    const { username, text } = req.body;

    if (!username || !username.trim()) {
      return res.status(400).json({ success: false, error: 'username is required' });
    }
    if (!text || !text.trim()) {
      return res.status(400).json({ success: false, error: 'text is required' });
    }

    const message = Message.create({ username: username.trim(), text: text.trim() });

    // Broadcast to everyone connected over Socket.io so REST-originated
    // messages still show up in real time.
    const io = req.app.get('io');
    if (io) {
      io.emit('message:new', message);
    }

    res.status(201).json({ success: true, data: message });
  } catch (err) {
    next(err);
  }
}

module.exports = { getMessages, postMessage };
