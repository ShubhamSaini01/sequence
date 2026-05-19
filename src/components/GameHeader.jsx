export default function GameHeader({ sequences, mySide, currentPlayer, deckSize, gameOver, winner, onRestart }) {
  const opponentSide = mySide === 'p1' ? 'p2' : 'p1';
  const isMyTurn = currentPlayer === mySide;

  return (
    <header className="game-header">
      <h1 className="game-title">SEQUENCE</h1>

      <div className="score-row">
        {/* My score */}
        <div className={`score-block score-p1 ${isMyTurn && !gameOver ? 'score-active' : ''}`}>
          <span className="score-name">You</span>
          <span className="score-seqs">{sequences[mySide]} / 2</span>
          <div className="seq-pips">
            {[0, 1].map(i => (
              <div key={i} className={`seq-pip ${i < sequences[mySide] ? 'pip-filled-p1' : ''}`} />
            ))}
          </div>
        </div>

        <div className="header-center">
          {gameOver ? (
            <div className="game-over-badge">
              <div className="winner-text">
                {winner === mySide ? '🎉 You Win!' : 'Opponent Wins'}
              </div>
              <button className="restart-btn" onClick={onRestart}>Back to Lobby</button>
            </div>
          ) : (
            <div className="deck-info">
              <div className="deck-icon">🂠</div>
              <div className="deck-count">{deckSize} cards left</div>
              <div className="turn-status">{isMyTurn ? '⚡ Your turn' : '⏳ Their turn'}</div>
            </div>
          )}
        </div>

        {/* Opponent score */}
        <div className={`score-block score-p2 ${!isMyTurn && !gameOver ? 'score-active' : ''}`}>
          <span className="score-name">Opponent</span>
          <span className="score-seqs">{sequences[opponentSide]} / 2</span>
          <div className="seq-pips">
            {[0, 1].map(i => (
              <div key={i} className={`seq-pip ${i < sequences[opponentSide] ? 'pip-filled-p2' : ''}`} />
            ))}
          </div>
        </div>
      </div>
    </header>
  );
}
