import CardItem from './CardItem';
import { isDeadCard } from '../utils/gameLogic';

export default function PlayerHand({ player, hand, chips, selectedCard, isActive, onSelectCard, onDiscardDead }) {
  return (
    <div className={`player-hand ${isActive ? 'hand-active' : 'hand-inactive'}`}>
      <div className="hand-label">
        <span className={`player-badge badge-${player}`}>Your Hand</span>
        {isActive && <span className="turn-indicator">Your Turn — select a card</span>}
      </div>
      <div className="hand-cards">
        {hand.map((card, i) => {
          const dead = isDeadCard(card, chips, player);
          return (
            <div key={`${card}-${i}`} className="card-wrapper">
              <CardItem
                card={card}
                selected={selectedCard === card}
                dimmed={!isActive}
                onClick={isActive ? () => onSelectCard(card) : undefined}
              />
              {dead && isActive && (
                <button className="dead-discard" onClick={() => onDiscardDead(i)}>
                  ✕ Dead
                </button>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
