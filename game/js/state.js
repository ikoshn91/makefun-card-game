// Game state and the push-your-luck rules: draw, bank, bust, gust, nights.
import { buildDeck, shuffleDeck, makeSeededRandom, countSuitsInHand } from './deck.js';
import { scoreCombosAtBank } from './combos.js';
import { FESTIVAL_TARGET, STARTING_LANTERNS, BUST_AT_COPIES } from './config.js';

function freshSide() {
  return { score: 0, lanterns: STARTING_LANTERNS, hand: [], bonus: 0, lastBanked: 0 };
}

export function newFestivalGame(seed) {
  return {
    screen: 'title', phase: 'player', night: 1, seed,
    random: makeSeededRandom(seed),
    player: freshSide(), keeper: freshSide(),
    deck: [], gustTokens: 0, gustArmed: false,
    message: '', banner: null, shake: false, confetti: 0, rain: false,
    keeperRiskShown: 0, demo: false,
  };
}

export function tablePointsOf(side) {
  return side.hand.reduce((sum, c) => sum + c.value, 0) + side.bonus;
}

export function startHandFor(state, who) {
  state[who].hand = [];
  state[who].bonus = 0;
  state.deck = shuffleDeck(buildDeck(), state.random);
  state.phase = who;
}

// Draw one card for `who`. Returns an event describing what happened.
export function drawCardFor(state, who) {
  const side = state[who];
  if (!state.deck.length) return { type: 'empty' };
  const card = state.deck.pop();
  if (card.special === 'flame') {
    const doubled = tablePointsOf(side);
    side.bonus += doubled;
    side.hand.push(card);
    return { type: 'double', card, doubled };
  }
  side.hand.push(card);
  if (card.suit && countSuitsInHand(side.hand)[card.suit] >= BUST_AT_COPIES) {
    const shieldIndex = side.hand.findIndex((c) => c.special === 'shield');
    if (shieldIndex >= 0) {
      side.hand.splice(shieldIndex, 1);      // shield is spent
      side.hand.splice(side.hand.indexOf(card), 1); // bust card blown away
      return { type: 'shield', card };
    }
    side.lanterns -= 1;
    return { type: 'bust', card, lostPoints: tablePointsOf(side) };
  }
  return { type: 'draw', card };
}

export function bankHandFor(state, who) {
  const side = state[who];
  const { comboPoints, earnsGust, combos } = scoreCombosAtBank(side.hand);
  const total = tablePointsOf(side) + comboPoints;
  side.score += total;
  side.lastBanked = total;
  if (who === 'player' && earnsGust) state.gustTokens += 1;
  side.hand = []; side.bonus = 0;
  return { type: 'bank', total, comboPoints, combos, earnsGust };
}

export function clearBustedHand(state, who) {
  state[who].hand = []; state[who].bonus = 0;
}

// Gust: blow the Keeper's highest-value table card away. Returns it or null.
export function blowGustAtKeeper(state) {
  const hand = state.keeper.hand;
  if (!hand.length) return null;
  let highest = 0;
  for (let i = 1; i < hand.length; i++) if (hand[i].value > hand[highest].value) highest = i;
  const [blown] = hand.splice(highest, 1);
  return blown;
}

// After a full night (player hand + keeper hand): win, loss, or next night.
export function evaluateFestivalEnd(state) {
  if (state.player.lanterns <= 0) return 'loss';
  if (state.keeper.lanterns <= 0) return 'win';
  if (state.night >= 3) {
    const lit = state.player.score >= FESTIVAL_TARGET;
    return lit && state.player.score > state.keeper.score ? 'win' : 'loss';
  }
  return null;
}
