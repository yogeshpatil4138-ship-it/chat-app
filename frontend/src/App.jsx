import { useEffect } from 'react';
import { useChat } from './hooks/useChat';
import LoginScreen from './components/LoginScreen';
import Header from './components/Header';
import ChatWindow from './components/ChatWindow';
import TypingIndicator from './components/TypingIndicator';
import MessageInput from './components/MessageInput';

export default function App() {
  const {
    username,
    connectionState,
    messages,
    onlineUsers,
    typingUsers,
    error,
    clearError,
    login,
    logout,
    sendMessage,
    notifyTyping,
    markAsRead,
  } = useChat();

  // Auto-dismiss transient errors
  useEffect(() => {
    if (!error) return;
    const t = setTimeout(clearError, 4000);
    return () => clearTimeout(t);
  }, [error, clearError]);

  if (!username) {
    return <LoginScreen onLogin={login} connectionState={connectionState} error={error} />;
  }

  return (
    <div className="app-shell">
      <Header
        username={username}
        connectionState={connectionState}
        onlineUsers={onlineUsers}
        onLogout={logout}
      />
      <ChatWindow messages={messages} username={username} onMarkRead={markAsRead} />
      <TypingIndicator typingUsers={typingUsers.filter((u) => u !== username)} />
      <MessageInput onSend={sendMessage} onTyping={notifyTyping} disabled={connectionState !== 'online'} />
      {error && <div className="toast">{error}</div>}
    </div>
  );
}
