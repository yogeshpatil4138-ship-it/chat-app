import { useEffect, useRef } from 'react';
import MessageBubble from './MessageBubble';

export default function ChatWindow({ messages, username, onMarkRead }) {
  const bottomRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages.length]);

  // Mark any messages from other people as read once they're rendered.
  useEffect(() => {
    messages
      .filter((m) => m.username !== username && m.status !== 'read')
      .forEach((m) => onMarkRead(m.id));
  }, [messages, username, onMarkRead]);

  if (messages.length === 0) {
    return (
      <div className="chat-window empty">
        <p>No messages yet. Say hello 👋</p>
      </div>
    );
  }

  return (
    <div className="chat-window">
      {messages.map((message) => (
        <MessageBubble key={message.id} message={message} isOwn={message.username === username} />
      ))}
      <div ref={bottomRef} />
    </div>
  );
}
