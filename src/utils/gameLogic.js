import { BOARD, isCorner, isTwoEyedJack, isOneEyedJack, isJack } from '../data/boardData';

// Returns all [row, col] positions on the board matching the given card
export function findCardPositions(card) {
  const positions = [];
  for (let r = 0; r < 10; r++) {
    for (let c = 0; c < 10; c++) {
      if (BOARD[r][c] === card) positions.push([r, c]);
    }
  }
  return positions;
}

// Check whether a card has no valid moves (all matching cells are occupied)
export function isDeadCard(card, chips, currentPlayer) {
  if (isJack(card)) return false;
  const positions = findCardPositions(card);
  return positions.every(([r, c]) => chips[r][c] !== null);
}

// Returns valid cell coordinates the current player can interact with given the selected card
export function getValidCells(card, chips, currentPlayer) {
  if (!card) return [];
  const opponent = currentPlayer === 'p1' ? 'p2' : 'p1';

  if (isTwoEyedJack(card)) {
    // Can place on any empty non-corner cell
    const cells = [];
    for (let r = 0; r < 10; r++) {
      for (let c = 0; c < 10; c++) {
        if (!isCorner(r, c) && chips[r][c] === null) cells.push([r, c]);
      }
    }
    return cells;
  }

  if (isOneEyedJack(card)) {
    // Can remove any opponent chip that is NOT part of a completed sequence
    const cells = [];
    for (let r = 0; r < 10; r++) {
      for (let c = 0; c < 10; c++) {
        if (chips[r][c] === opponent) cells.push([r, c]);
      }
    }
    return cells;
  }

  // Normal card: can place on matching empty cells
  return findCardPositions(card).filter(([r, c]) => chips[r][c] === null);
}

// Detect all sequences of 5 for each player. Returns { p1: [[cells...], ...], p2: [...] }
// A sequence is 5 in a row (H/V/D). Corners count as any player's chip.
export function detectSequences(chips) {
  const found = { p1: [], p2: [] };

  const lines = getAllLines();
  for (const line of lines) {
    for (const player of ['p1', 'p2']) {
      if (lineIsSequence(line, chips, player)) {
        // Avoid duplicates: check if this exact set of cells is already recorded
        const key = line.map(([r, c]) => `${r},${c}`).join('|');
        const existing = found[player].some(
          (seq) => seq.map(([r, c]) => `${r},${c}`).join('|') === key
        );
        if (!existing) found[player].push(line);
      }
    }
  }
  return found;
}

function lineIsSequence(cells, chips, player) {
  return cells.every(([r, c]) => {
    if (isCorner(r, c)) return true; // FREE corner counts for anyone
    return chips[r][c] === player || chips[r][c] === `seq_${player}`;
  });
}

function getAllLines() {
  const lines = [];
  // Horizontal
  for (let r = 0; r < 10; r++) {
    for (let c = 0; c <= 5; c++) {
      lines.push([[r, c], [r, c + 1], [r, c + 2], [r, c + 3], [r, c + 4]]);
    }
  }
  // Vertical
  for (let c = 0; c < 10; c++) {
    for (let r = 0; r <= 5; r++) {
      lines.push([[r, c], [r + 1, c], [r + 2, c], [r + 3, c], [r + 4, c]]);
    }
  }
  // Diagonal ↘
  for (let r = 0; r <= 5; r++) {
    for (let c = 0; c <= 5; c++) {
      lines.push([[r, c], [r + 1, c + 1], [r + 2, c + 2], [r + 3, c + 3], [r + 4, c + 4]]);
    }
  }
  // Diagonal ↙
  for (let r = 0; r <= 5; r++) {
    for (let c = 4; c < 10; c++) {
      lines.push([[r, c], [r + 1, c - 1], [r + 2, c - 2], [r + 3, c - 3], [r + 4, c - 4]]);
    }
  }
  return lines;
}

// Lock sequence cells by upgrading 'p1' → 'seq_p1' etc.
export function lockSequenceCells(chips, sequences) {
  const next = chips.map((row) => [...row]);
  for (const player of ['p1', 'p2']) {
    for (const seq of sequences[player]) {
      for (const [r, c] of seq) {
        if (!isCorner(r, c) && (next[r][c] === player)) {
          next[r][c] = `seq_${player}`;
        }
      }
    }
  }
  return next;
}

// Count completed sequences, accounting for cell sharing between sequences
export function countSequences(chips) {
  const seqs = detectSequences(chips);
  return { p1: seqs.p1.length, p2: seqs.p2.length };
}

export function initChips() {
  return Array.from({ length: 10 }, () => Array(10).fill(null));
}
