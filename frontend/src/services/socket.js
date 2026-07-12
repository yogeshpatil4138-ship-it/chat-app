import { io } from 'socket.io-client';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

// autoConnect is false so we only open the socket once the user has
// "logged in" with a username (see LoginScreen / useChat hook).
export const socket = io(API_URL, {
  autoConnect: false,
  // Let Socket.io negotiate the transport itself (starts on long-polling,
  // upgrades to WebSocket if possible). Forcing 'websocket' first causes a
  // hard failure instead of a graceful fallback on some Windows setups
  // where antivirus/VPN software blocks the WS upgrade outright.
  transports: ['polling', 'websocket'],
});
