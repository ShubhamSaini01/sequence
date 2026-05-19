import { cardValue, cardSuit, isRedSuit, isTwoEyedJack, isOneEyedJack } from '../data/boardData';

export default function CardItem({ card, selected, dimmed, onClick }) {
  const red = isRedSuit(card);
  const isTwoEyed = isTwoEyedJack(card);
  const isOneEyed = isOneEyedJack(card);

  let cls = 'card-item';
  if (selected) cls += ' card-selected';
  if (dimmed) cls += ' card-dimmed';
  if (isTwoEyed) cls += ' card-wild';
  if (isOneEyed) cls += ' card-remove';

  return (
    <div className={cls} onClick={onClick}>
      <div className="card-corner top-left">
        <div style={{ color: red ? '#e74c3c' : '#1a1a2e' }}>{cardValue(card)}</div>
        <div style={{ color: red ? '#e74c3c' : '#1a1a2e' }}>{cardSuit(card)}</div>
      </div>
      <div className="card-center" style={{ color: red ? '#e74c3c' : '#1a1a2e' }}>
        <div className="card-center-suit">{cardSuit(card)}</div>
        {isTwoEyed && <div className="card-jack-label">WILD</div>}
        {isOneEyed && <div className="card-jack-label remove">REMOVE</div>}
      </div>
      <div className="card-corner bottom-right">
        <div style={{ color: red ? '#e74c3c' : '#1a1a2e' }}>{cardValue(card)}</div>
        <div style={{ color: red ? '#e74c3c' : '#1a1a2e' }}>{cardSuit(card)}</div>
      </div>
    </div>
  );
}
