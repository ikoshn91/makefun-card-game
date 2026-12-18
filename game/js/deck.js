// Deck building, seeded shuffling, and the honest bust-risk maths.
import { SUITS, SPECIALS, BUST_AT_COPIES } from './config.js';

export function makeSeededRandom(seed) {
  let a = (seed >>> 0) || 1;
  return function nextRandom() {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function buildDeck() {
  const deck = [];
  for (const suit of Object.keys(SUITS)) {
    for (let value = 1; value <= 9; value++) deck.push({ suit, value, special: null });
  }
  for (const special of Object.keys(SPECIALS)) {
    deck.push({ suit: null, value: SPECIALS[special].value, special });
    deck.push({ suit: null, value: SPECIALS[special].value, special });
  }
  return deck; // 36 suit cards + 6 specials = 42
}

export function shuffleDeck(deck, random) {
  const cards = deck.slice();
  for (let i = cards.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [cards[i], cards[j]] = [cards[j], cards[i]];
  }
  return cards;
}

export function countSuitsInHand(hand) {
  const counts = {};
  for (const card of hand) if (card.suit) counts[card.suit] = (counts[card.suit] || 0) + 1;
  return counts;
}

// Suits one card away from busting (already at BUST_AT_COPIES - 1 copies).
export function dangerSuitsInHand(hand) {
  const counts = countSuitsInHand(hand);
  return Object.keys(counts).filter((suit) => counts[suit] >= BUST_AT_COPIES - 1);
}

// Honest probability the NEXT card busts: remaining cards of danger suits
// divided by every card still in the deck. No fudging, no hidden state.
export function bustRiskFromRemainingDeck(hand, remainingDeck) {
  if (!remainingDeck.length) return { risk: 0, dangerCards: 0, cardsLeft: 0 };
  const danger = new Set(dangerSuitsInHand(hand));
  const dangerCards = remainingDeck.filter((card) => card.suit && danger.has(card.suit)).length;
  return { risk: dangerCards / remainingDeck.length, dangerCards, cardsLeft: remainingDeck.length };
}

export function cardLabel(card) {
  if (card.special) return SPECIALS[card.special].name;
  return `${SUITS[card.suit].name} ${card.value}`;
}
