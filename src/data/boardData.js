// The 10x10 board. null = FREE corner (counts as wild chip for any player).
// Each non-Jack card appears exactly twice. Board is symmetric:
// top-left/bottom-right mirror (Spades/Hearts) and top-right/bottom-left mirror (Diamonds/Clubs).
export const BOARD = [
  [null, '2S', '3S', '4S', '5S', '2D', '3D', '4D', '5D', null],
  ['6S', '7S', '8S', '9S', 'TS', '6D', '7D', '8D', '9D', 'TD'],
  ['QS', 'KS', 'AS', '2H', '3H', 'QD', 'KD', 'AD', '2C', '3C'],
  ['4H', '5H', '6H', '7H', '8H', '4C', '5C', '6C', '7C', '8C'],
  ['9H', 'TH', 'QH', 'KH', 'AH', '9C', 'TC', 'QC', 'KC', 'AC'],
  ['AC', 'KC', 'QC', 'TC', '9C', 'AH', 'KH', 'QH', 'TH', '9H'],
  ['8C', '7C', '6C', '5C', '4C', '8H', '7H', '6H', '5H', '4H'],
  ['3C', '2C', 'AD', 'KD', 'QD', '3H', '2H', 'AS', 'KS', 'QS'],
  ['TD', '9D', '8D', '7D', '6D', 'TS', '9S', '8S', '7S', '6S'],
  [null, '5D', '4D', '3D', '2D', '5S', '4S', '3S', '2S', null],
];

// Jacks: JD and JC are two-eyed (wild - place anywhere).
//        JS and JH are one-eyed (remove opponent chip).
export const TWO_EYED_JACKS = ['JD', 'JC'];
export const ONE_EYED_JACKS = ['JS', 'JH'];

export function isJack(card) {
  return card && card[0] === 'J';
}
export function isTwoEyedJack(card) {
  return TWO_EYED_JACKS.includes(card);
}
export function isOneEyedJack(card) {
  return ONE_EYED_JACKS.includes(card);
}
export function isCorner(row, col) {
  return (row === 0 || row === 9) && (col === 0 || col === 9);
}

// Build a shuffled double deck (104 cards: 2 copies each of all 52 cards including Jacks)
export function createDeck() {
  const suits = ['S', 'H', 'D', 'C'];
  const values = ['2', '3', '4', '5', '6', '7', '8', '9', 'T', 'J', 'Q', 'K', 'A'];
  const deck = [];
  for (const suit of suits) {
    for (const value of values) {
      deck.push(value + suit);
      deck.push(value + suit);
    }
  }
  return shuffle(deck);
}

export function shuffle(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

// --- Card display helpers ---

const VALUE_DISPLAY = {
  '2': '2', '3': '3', '4': '4', '5': '5', '6': '6',
  '7': '7', '8': '8', '9': '9', 'T': '10',
  'J': 'J', 'Q': 'Q', 'K': 'K', 'A': 'A',
};

const SUIT_SYMBOL = { S: '♠', H: '♥', D: '♦', C: '♣' };

export function cardValue(card) {
  return VALUE_DISPLAY[card[0]] ?? card[0];
}
export function cardSuit(card) {
  return SUIT_SYMBOL[card[1]] ?? card[1];
}
export function isRedSuit(card) {
  return card[1] === 'H' || card[1] === 'D';
}
export function cardLabel(card) {
  if (isTwoEyedJack(card)) return 'J★ Wild';
  if (isOneEyedJack(card)) return 'J✕ Remove';
  return cardValue(card) + cardSuit(card);
}
