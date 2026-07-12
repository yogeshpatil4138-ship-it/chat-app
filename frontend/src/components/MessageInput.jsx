import { useState } from 'react';

export default function MessageInput({ onSend, onTyping, disabled }) {
  const [text, setText] = useState('');

  function handleSubmit(e) {
    e.preventDefault();
    if (!text.trim()) return;
    onSend(text);
    setText('');
  }

  return (
    <form className="message-input" onSubmit={handleSubmit}>
      <input
        placeholder={disabled ? 'Reconnecting…' : 'Type a message'}
        value={text}
        disabled={disabled}
        onChange={(e) => {
          setText(e.target.value);
          onTyping();
        }}
      />
      <button type="submit" disabled={disabled || !text.trim()} aria-label="Send message">
        Send
      </button>
    </form>
  );
}
