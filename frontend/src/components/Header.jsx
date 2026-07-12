export default function Header({ username, connectionState, onlineUsers, onLogout }) {
  const otherOnline = onlineUsers.filter((u) => u !== username);

  return (
    <header className="chat-header">
      <div className="chat-header-left">
        <span className={`status-dot ${connectionState}`} aria-hidden="true" />
        <div>
          <h2>Wire</h2>
          <p className="chat-header-sub">
            {connectionState === 'online'
              ? otherOnline.length > 0
                ? `${otherOnline.length} other${otherOnline.length > 1 ? 's' : ''} online`
                : 'Waiting for others to join'
              : 'Reconnecting…'}
          </p>
        </div>
      </div>
      <div className="chat-header-right">
        <span className="me-badge">{username}</span>
        <button className="logout-btn" onClick={onLogout}>
          Leave
        </button>
      </div>
    </header>
  );
}
