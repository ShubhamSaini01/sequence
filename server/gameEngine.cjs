const { BOARD, isJack, isTwoEyedJack, isOneEyedJack, isCorner, createDeck } = require('./boardData.cjs');

const HAND_SIZE = 7;
const SEQUENCES_TO_WIN = 2;

function initGame() {
  const deck  = createDeck();
  const p1Hand = deck.splice(0, HAND_SIZE);
  const p2Hand = deck.splice(0, HAND_SIZE);
  return {
    chips: Array.from({ length: 10 }, () => Array(10).fill(null)),
    deck,
    hands: { p1: p1Hand, p2: p2Hand },
    currentPlayer: 'p1',
    sequences: { p1: 0, p2: 0 },
    seqCells: [],
    winner: null,
  };
}

function findCardPositions(card) {
  const pos = [];
  for (let r = 0; r < 10; r++)
    for (let c = 0; c < 10; c++)
      if (BOARD[r][c] === card) pos.push([r, c]);
  return pos;
}

function isDeadCard(card, chips) {
  if (isJack(card)) return false;
  return findCardPositions(card).every(([r, c]) => chips[r][c] !== null);
}

function getValidCells(card, chips, player) {
  const opponent = player === 'p1' ? 'p2' : 'p1';
  if (isTwoEyedJack(card)) {
    const cells = [];
    for (let r = 0; r < 10; r++)
      for (let c = 0; c < 10; c++)
        if (!isCorner(r, c) && chips[r][c] === null) cells.push([r, c]);
    return cells;
  }
  if (isOneEyedJack(card)) {
    const cells = [];
    for (let r = 0; r < 10; r++)
      for (let c = 0; c < 10; c++)
        if (chips[r][c] === opponent) cells.push([r, c]);
    return cells;
  }
  return findCardPositions(card).filter(([r, c]) => chips[r][c] === null);
}

// ── Sequence detection ─────────────────────────────────────────────────────

function getAllLines() {
  const lines = [];
  for (let r = 0; r < 10; r++)
    for (let c = 0; c <= 5; c++)
      lines.push([[r,c],[r,c+1],[r,c+2],[r,c+3],[r,c+4]]);
  for (let c = 0; c < 10; c++)
    for (let r = 0; r <= 5; r++)
      lines.push([[r,c],[r+1,c],[r+2,c],[r+3,c],[r+4,c]]);
  for (let r = 0; r <= 5; r++)
    for (let c = 0; c <= 5; c++)
      lines.push([[r,c],[r+1,c+1],[r+2,c+2],[r+3,c+3],[r+4,c+4]]);
  for (let r = 0; r <= 5; r++)
    for (let c = 4; c < 10; c++)
      lines.push([[r,c],[r+1,c-1],[r+2,c-2],[r+3,c-3],[r+4,c-4]]);
  return lines;
}

function detectSequences(chips) {
  const found = { p1: [], p2: [] };
  for (const line of getAllLines()) {
    for (const player of ['p1', 'p2']) {
      const matches = line.every(([r, c]) => {
        if (isCorner(r, c)) return true;
        return chips[r][c] === player || chips[r][c] === `seq_${player}`;
      });
      if (matches) {
        const key = line.map(([r,c]) => `${r},${c}`).join('|');
        const dup = found[player].some(s => s.map(([r,c]) => `${r},${c}`).join('|') === key);
        if (!dup) found[player].push(line);
      }
    }
  }
  return found;
}

function lockSequenceCells(chips, sequences) {
  const next = chips.map(row => [...row]);
  for (const player of ['p1', 'p2'])
    for (const seq of sequences[player])
      for (const [r, c] of seq)
        if (!isCorner(r, c) && next[r][c] === player)
          next[r][c] = `seq_${player}`;
  return next;
}

// ── Public API ─────────────────────────────────────────────────────────────

function applyMove(state, player, card, row, col) {
  const { currentPlayer, chips, deck, hands } = state;

  if (currentPlayer !== player) return { error: 'Not your turn' };

  const cardIdx = hands[player].indexOf(card);
  if (cardIdx === -1) return { error: 'Card not in hand' };

  const validCells = getValidCells(card, chips, player);
  if (!validCells.some(([r, c]) => r === row && c === col)) return { error: 'Invalid move' };

  const opponent = player === 'p1' ? 'p2' : 'p1';
  let newChips = chips.map(r => [...r]);

  if (chips[row][col] === opponent) {
    newChips[row][col] = null; // one-eyed jack remove
  } else {
    newChips[row][col] = player;
  }

  const detected = detectSequences(newChips);
  newChips = lockSequenceCells(newChips, detected);

  const seqCounts = { p1: detected.p1.length, p2: detected.p2.length };
  const seqCells  = [...detected.p1.flat(), ...detected.p2.flat()];

  const winner = seqCounts[player] >= SEQUENCES_TO_WIN ? player : null;

  // Remove used card, draw new one
  const newHand = hands[player].filter((_, i) => i !== cardIdx);
  let newDeck = deck;
  if (newDeck.length > 0) {
    const [drawn, ...rest] = newDeck;
    newHand.push(drawn);
    newDeck = rest;
  }

  return {
    ...state,
    chips: newChips,
    deck: newDeck,
    hands: { ...hands, [player]: newHand },
    currentPlayer: winner ? player : opponent,
    sequences: seqCounts,
    seqCells,
    winner,
  };
}

function applyDiscardDead(state, player, cardIndex) {
  const { hands, deck } = state;
  const card = hands[player][cardIndex];
  if (!card || !isDeadCard(card, state.chips)) return { error: 'Not a dead card' };

  const newHand = hands[player].filter((_, i) => i !== cardIndex);
  let newDeck = deck;
  if (newDeck.length > 0) {
    const [drawn, ...rest] = newDeck;
    newHand.push(drawn);
    newDeck = rest;
  }

  const opponent = player === 'p1' ? 'p2' : 'p1';
  return { ...state, deck: newDeck, hands: { ...hands, [player]: newHand }, currentPlayer: opponent };
}

function clientView(state, player) {
  const opponent = player === 'p1' ? 'p2' : 'p1';
  return {
    hand: state.hands[player],
    opponentHandSize: state.hands[opponent].length,
    chips: state.chips,
    currentPlayer: state.currentPlayer,
    sequences: state.sequences,
    seqCells: state.seqCells,
    winner: state.winner,
    deckSize: state.deck.length,
  };
}

module.exports = { initGame, applyMove, applyDiscardDead, clientView, getValidCells, isDeadCard };
