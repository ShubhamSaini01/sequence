export default function OpponentHand({ count, isActive }) {
  return (
    <div className={`player-hand ${isActive ? 'hand-active' : 'hand-inactive'}`}>
      <div className="hand-label">
        <span className="player-badge badge-p2">Opponent</span>
        {isActive && <span className="turn-indicator">Their Turn</span>}
      </div>
      <div className="hand-cards">
        {Array.from({ length: count }).map((_, i) => (
          <div key={i} className="card-back" />
        ))}
      </div>
    </div>
  );
}
