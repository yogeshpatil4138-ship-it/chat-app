export default function TypingIndicator({ typingUsers }) {
  if (!typingUsers.length) return <div className="typing-slot" />;

  const label =
    typingUsers.length === 1
      ? `${typingUsers[0]} is typing`
      : `${typingUsers.join(', ')} are typing`;

  return (
    <div className="typing-slot">
      <span className="typing-dots">
        <i /><i /><i />
      </span>
      {label}
    </div>
  );
}
