const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

async function handleResponse(res) {
  const body = await res.json().catch(() => ({}));
  if (!res.ok || body.success === false) {
    throw new Error(body.error || `Request failed with status ${res.status}`);
  }
  return body.data;
}

export const api = {
  /** Fetch previous chat history so the UI has content after a refresh. */
  async getMessages() {
    const res = await fetch(`${API_URL}/api/messages`);
    return handleResponse(res);
  },

  /** REST fallback for sending a message (primary path is the socket). */
  async sendMessage(username, text) {
    const res = await fetch(`${API_URL}/api/messages`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username, text }),
    });
    return handleResponse(res);
  },
};
