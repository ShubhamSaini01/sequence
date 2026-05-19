import { useState } from 'react';

export default function Lobby({ onCreateRoom, onJoinRoom, error }) {
  const [code, setCode] = useState('');

  return (
    <div className="lobby">
      <h1 className="lobby-title">SEQUENCE</h1>
      <p className="lobby-subtitle">Classic board game — online multiplayer</p>

      <div className="lobby-cards">
        <div className="lobby-card">
          <h2>Create Game</h2>
          <p>Start a new game and share the code with your friend.</p>
          <button className="btn-primary" onClick={onCreateRoom}>Create Room</button>
        </div>

        <div className="lobby-divider">OR</div>

        <div className="lobby-card">
          <h2>Join Game</h2>
          <p>Enter the room code your friend shared with you.</p>
          <input
            className="code-input"
            placeholder="Enter code"
            value={code}
            onChange={e => setCode(e.target.value.toUpperCase())}
            maxLength={6}
            onKeyDown={e => e.key === 'Enter' && code.length >= 4 && onJoinRoom(code)}
          />
          <button
            className="btn-primary"
            disabled={code.length < 4}
            onClick={() => onJoinRoom(code)}
          >
            Join Room
          </button>
        </div>
      </div>

      {error && <div className="lobby-error">{error}</div>}
    </div>
  );
}
