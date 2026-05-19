import { cardValue, cardSuit, isRedSuit, isCorner } from '../data/boardData';

export default function Cell({ row, col, card, chip, isValid, isSeqHighlight, onClick }) {
  const corner = isCorner(row, col);
  const chipPlayer = chip?.startsWith('seq_') ? chip.slice(4) : chip;
  const isLocked = chip?.startsWith('seq_');
  const red = card ? isRedSuit(card) : false;
  const suitColor = red ? '#c0392b' : '#1a1a2e';

  let cellClass = 'cell';
  if (corner) cellClass += ' cell-free';
  if (isValid) cellClass += ' cell-valid';
  if (isSeqHighlight) cellClass += ' cell-seq';

  return (
    <div className={cellClass} onClick={onClick}>
      {corner ? (
        <div className="free-inner">
          <span className="free-star">★</span>
          <span className="free-label">FREE</span>
          {chip && (
            <div className={`chip chip-${chipPlayer}${isLocked ? ' chip-locked' : ''}`}>
              {isLocked && <span className="lock-dot" />}
            </div>
          )}
        </div>
      ) : (
        <>
          {/* Card face */}
          <div className="cell-card-face" style={{ color: suitColor }}>
            <div className="cell-corner tl">
              <span className="cv">{cardValue(card)}</span>
              <span className="cs">{cardSuit(card)}</span>
            </div>
            <div className="cell-suit-center">{cardSuit(card)}</div>
            <div className="cell-corner br">
              <span className="cv">{cardValue(card)}</span>
              <span className="cs">{cardSuit(card)}</span>
            </div>
          </div>
          {/* Chip overlay */}
          {chip && (
            <div className={`chip chip-${chipPlayer}${isLocked ? ' chip-locked' : ''}`}>
              {isLocked && <span className="lock-dot" />}
            </div>
          )}
        </>
      )}
    </div>
  );
}
