import { useCallback, useEffect, useRef, useState } from 'react';
import { socket } from '../services/socket';
import { api } from '../services/api';

const TYPING_TIMEOUT_MS = 1500;

export function useChat() {
  const [username, setUsername] = useState(null);
  const [connectionState, setConnectionState] = useState('idle'); // idle | connecting | online | offline
  const [messages, setMessages] = useState([]);
  const [onlineUsers, setOnlineUsers] = useState([]);
  const [typingUsers, setTypingUsers] = useState(new Set());
  const [error, setError] = useState(null);

  const typingTimeoutRef = useRef(null);

  // ---- Load chat history once, regardless of socket state, so a
  // reload always shows previous messages (assignment requirement). ----
  useEffect(() => {
    api
      .getMessages()
      .then((history) => setMessages(history))
      .catch((err) => setError(err.message));
  }, []);

  // ---- Wire up socket listeners once ----
  useEffect(() => {
    function onConnect() {
      setConnectionState('online');
    }
    function onDisconnect() {
      setConnectionState('offline');
    }
    function onConnectError(err) {
      setConnectionState('offline');
      setError(`Connection error: ${err.message}`);
    }
    function onNewMessage(message) {
      setMessages((prev) => {
        if (prev.some((m) => m.id === message.id)) return prev; // avoid dupes
        return [...prev, message];
      });
    }
    function onMessageStatus({ id, status }) {
      setMessages((prev) => prev.map((m) => (m.id === id ? { ...m, status } : m)));
    }
    function onOnlineUsers(users) {
      setOnlineUsers(users);
    }
    function onTypingUpdate({ username: who, isTyping }) {
      setTypingUsers((prev) => {
        const next = new Set(prev);
        if (isTyping) next.add(who);
        else next.delete(who);
        return next;
      });
    }

    socket.on('connect', onConnect);
    socket.on('disconnect', onDisconnect);
    socket.on('connect_error', onConnectError);
    socket.on('message:new', onNewMessage);
    socket.on('message:status', onMessageStatus);
    socket.on('users:online', onOnlineUsers);
    socket.on('typing:update', onTypingUpdate);

    return () => {
      socket.off('connect', onConnect);
      socket.off('disconnect', onDisconnect);
      socket.off('connect_error', onConnectError);
      socket.off('message:new', onNewMessage);
      socket.off('message:status', onMessageStatus);
      socket.off('users:online', onOnlineUsers);
      socket.off('typing:update', onTypingUpdate);
    };
  }, []);

  const login = useCallback((name) => {
    setConnectionState('connecting');
    setError(null);
    socket.connect();
    socket.emit('user:join', name, (ack) => {
      if (ack && ack.success) {
        setUsername(name);
        setOnlineUsers(ack.onlineUsers || []);
        setConnectionState('online');
      } else {
        setError((ack && ack.error) || 'Could not join chat');
        setConnectionState('offline');
        socket.disconnect();
      }
    });
  }, []);

  const logout = useCallback(() => {
    socket.disconnect();
    setUsername(null);
    setConnectionState('idle');
    setOnlineUsers([]);
    setTypingUsers(new Set());
  }, []);

  const sendMessage = useCallback(
    (text) => {
      if (!text.trim()) return;

      if (socket.connected) {
        socket.emit('message:send', { text }, (ack) => {
          if (!ack || !ack.success) {
            setError((ack && ack.error) || 'Message failed to send');
          }
        });
      } else {
        // Graceful fallback if the socket ever drops mid-session.
        api
          .sendMessage(username, text)
          .then((message) => setMessages((prev) => [...prev, message]))
          .catch((err) => setError(err.message));
      }

      socket.emit('typing:stop');
      clearTimeout(typingTimeoutRef.current);
    },
    [username]
  );

  const notifyTyping = useCallback(() => {
    if (!socket.connected) return;
    socket.emit('typing:start');
    clearTimeout(typingTimeoutRef.current);
    typingTimeoutRef.current = setTimeout(() => {
      socket.emit('typing:stop');
    }, TYPING_TIMEOUT_MS);
  }, []);

  const markAsRead = useCallback((id) => {
    if (socket.connected) socket.emit('message:read', { id });
  }, []);

  return {
    username,
    connectionState,
    messages,
    onlineUsers,
    typingUsers: Array.from(typingUsers),
    error,
    clearError: () => setError(null),
    login,
    logout,
    sendMessage,
    notifyTyping,
    markAsRead,
  };
}
