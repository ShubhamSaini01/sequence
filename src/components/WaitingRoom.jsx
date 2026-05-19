export default function WaitingRoom({ roomCode }) {
  return (
    <div className="waiting-room">
      <h1 className="lobby-title">SEQUENCE</h1>
      <div className="waiting-card">
        <div className="waiting-spinner" />
        <h2>Waiting for opponent…</h2>
        <p>Share this code with your friend:</p>
        <div className="room-code">{roomCode}</div>
        <p className="waiting-hint">They can join at the same URL and enter this code.</p>
      </div>
    </div>
  );
}
