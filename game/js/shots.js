// Deterministic demo states for screenshots (?shot=cover|title|win|loss).
// Real renders of the game's own code with fixed hands — nothing composited.
import { buildDeck } from './deck.js';
import { newFestivalGame } from './state.js';

const card = (suit, value) => ({ suit, value, special: null });
const special = (name, value) => ({ suit: null, value, special: name });

// Remove the shown cards from a fresh deck so the risk meter maths is real.
function remainingDeckAfter(shown) {
  const deck = buildDeck();
  for (const c of shown) {
    const i = deck.findIndex((d) => d.suit === c.suit && d.value === c.value && d.special === c.special);
    if (i >= 0) deck.splice(i, 1);
  }
  return deck;
}

export function buildShotState(name, seed) {
  const state = newFestivalGame(seed);
  state.demo = true;
  if (name === 'cover') {
    // The tensest moment: two suits at ×2, a Rainbow banked in hand, 41% risk.
    state.screen = 'playing'; state.phase = 'player'; state.night = 2;
    state.player.score = 84; state.player.lanterns = 2;
    state.player.hand = [card('sun', 9), card('wave', 8), card('sun', 7), card('bloom', 6), card('wave', 5), card('star', 4)];
    state.keeper.score = 71; state.keeper.lanterns = 3;
    state.keeper.hand = [card('star', 8), card('bloom', 9), card('sun', 5), card('wave', 6)];
    state.deck = remainingDeckAfter([...state.player.hand, ...state.keeper.hand]);
    state.gustTokens = 1;
    state.message = 'Rainbow + Straight in hand! One more card… or bank 64?';
  } else if (name === 'win') {
    state.screen = 'win'; state.night = 3; state.confetti = 130;
    state.player.score = 147; state.player.lanterns = 2;
    state.keeper.score = 118; state.keeper.lanterns = 1;
    state.player.hand = [card('sun', 9), card('bloom', 8), card('star', 7)];
    state.keeper.hand = [card('wave', 6), card('star', 5)];
    state.deck = remainingDeckAfter([...state.player.hand, ...state.keeper.hand]);
    state.gustTokens = 1;
  } else if (name === 'loss') {
    state.screen = 'loss'; state.night = 3; state.rain = true;
    state.player.score = 96; state.player.lanterns = 0;
    state.keeper.score = 121; state.keeper.lanterns = 2;
    state.player.hand = [card('sun', 9), card('sun', 8), card('sun', 4)];
    state.keeper.hand = [card('wave', 9), card('bloom', 7), card('star', 6)];
    state.deck = remainingDeckAfter([...state.player.hand, ...state.keeper.hand]);
  } else {
    state.screen = 'title'; state.night = 1;
    state.player.hand = [card('sun', 9), card('wave', 7), card('bloom', 8)];
    state.keeper.hand = [card('star', 6), card('wave', 5)];
    state.deck = remainingDeckAfter([...state.player.hand, ...state.keeper.hand]);
  }
  return state;
}
