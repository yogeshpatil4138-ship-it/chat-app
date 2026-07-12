import { useState } from 'react';

export default function LoginScreen({ onLogin, connectionState, error }) {
  const [name, setName] = useState('');

  function handleSubmit(e) {
    e.preventDefault();
    if (!name.trim()) return;
    onLogin(name.trim());
  }

  return (
    <div className="login-screen">
      <div className="login-card">
        <div className="login-mark" aria-hidden="true">
          <span className="pulse-dot" />
        </div>
        <h1>Wire</h1>
        <p className="login-sub">Pick a name and join the line.</p>

        <form onSubmit={handleSubmit}>
          <input
            autoFocus
            maxLength={30}
            placeholder="Your name"
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
          <button type="submit" disabled={!name.trim() || connectionState === 'connecting'}>
            {connectionState === 'connecting' ? 'Connecting…' : 'Enter chat'}
          </button>
        </form>

        {error && <p className="login-error">{error}</p>}
        <p className="login-hint">No password needed — this is a demo login for the assignment.</p>
      </div>
    </div>
  );
}
