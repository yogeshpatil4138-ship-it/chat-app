const { randomUUID } = require('crypto');
const store = require('../config/db');

const Message = {
  /**
   * Persist a new chat message.
   * @param {{username: string, text: string}} data
   * @returns {object} the stored message
   */
  create({ username, text }) {
    const data = store.read();
    const message = {
      id: randomUUID(),
      username,
      text,
      status: 'sent',
      createdAt: new Date().toISOString(),
    };
    data.messages.push(message);
    store.write(data);
    return message;
  },

  /**
   * Fetch chat history, oldest first.
   * @param {number} limit
   */
  findAll(limit = 200) {
    const { messages } = store.read();
    // Stored append-only (oldest -> newest); return the most recent
    // `limit` entries while preserving chronological order.
    return messages.slice(-limit);
  },

  /**
   * Update the delivery/read status of a message.
   */
  updateStatus(id, status) {
    const data = store.read();
    const message = data.messages.find((m) => m.id === id);
    if (message) {
      message.status = status;
      store.write(data);
    }
  },
};

module.exports = Message;
