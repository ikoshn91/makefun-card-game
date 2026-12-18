// Nine Lanterns — static game configuration: suits, specials, nights, keeper temper.
export const SUITS = {
  sun:   { id: 'sun',   name: 'Amber Sun',   glyph: '☀', main: '#ffb02e', deep: '#b85c00', soft: '#ffe3a3' },
  wave:  { id: 'wave',  name: 'Teal Wave',   glyph: '≈', main: '#17c3b2', deep: '#046a73', soft: '#b8fff4' },
  bloom: { id: 'bloom', name: 'Rose Bloom',  glyph: '✿', main: '#ff5d8f', deep: '#a4133c', soft: '#ffd3e2' },
  star:  { id: 'star',  name: 'Violet Star', glyph: '★', main: '#9b5de5', deep: '#4c1d95', soft: '#e4d4ff' },
};
export const SPECIALS = {
  moon:   { id: 'moon',   name: 'Wild Moon',      glyph: '☾', main: '#f4f1de', deep: '#5b5f97', soft: '#ffffff', value: 7,
            blurb: 'Wild Moon — safe 7 points, counts as no suit.' },
  flame:  { id: 'flame',  name: 'Double Flame',   glyph: '♨', main: '#ff6b35', deep: '#8f1d00', soft: '#ffd8b8', value: 0,
            blurb: 'Double Flame — doubles the points on your table.' },
  shield: { id: 'shield', name: 'Shield Lantern', glyph: '⛨', main: '#ffd166', deep: '#7a5200', soft: '#fff3c4', value: 4,
            blurb: 'Shield Lantern — blocks one bust, then is spent.' },
};
export const NIGHTS = [
  { night: 1, checkpoint: 30,  keeperRisk: 0.30, keeperMood: 'Banks at 30% risk' },
  { night: 2, checkpoint: 70,  keeperRisk: 0.38, keeperMood: 'Greedier — banks at 38% risk' },
  { night: 3, checkpoint: 110, keeperRisk: 0.46, keeperMood: 'Reckless — banks at 46% risk' },
];
export const FESTIVAL_TARGET = 110;
export const STARTING_LANTERNS = 3;
export const BUST_AT_COPIES = 3;
export function suitOrSpecial(card) {
  return card.special ? SPECIALS[card.special] : SUITS[card.suit];
}
