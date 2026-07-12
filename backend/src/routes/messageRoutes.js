const express = require('express');
const { getMessages, postMessage } = require('../controllers/messageController');

const router = express.Router();

// GET  /api/messages  -> chat history
// POST /api/messages  -> send a message (REST fallback)
router.get('/messages', getMessages);
router.post('/messages', postMessage);

module.exports = router;
