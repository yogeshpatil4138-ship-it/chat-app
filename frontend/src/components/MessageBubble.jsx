function formatTime(iso) {
  const d = new Date(iso);
  return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

function StatusTick({ status }) {
  if (status === 'read') return <span className="tick tick-read" title="Read">✓✓</span>;
  if (status === 'delivered') return <span className="tick" title="Delivered">✓✓</span>;
  return <span className="tick" title="Sent">✓</span>;
}

export default function MessageBubble({ message, isOwn }) {
  return (
    <div className={`bubble-row ${isOwn ? 'own' : ''}`}>
      <div className="bubble">
        {!isOwn && <div className="bubble-author">{message.username}</div>}
        <div className="bubble-text">{message.text}</div>
        <div className="bubble-meta">
          <span className="bubble-time">{formatTime(message.createdAt)}</span>
          {isOwn && <StatusTick status={message.status} />}
        </div>
      </div>
    </div>
  );
}
