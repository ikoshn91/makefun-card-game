// The Wind Keeper: a readable push-your-luck opponent. Its risk threshold
// is printed on the table, so you can predict — and Gust — its greedy hands.
import { bustRiskFromRemainingDeck } from './deck.js';
import { NIGHTS } from './config.js';

export function windKeeperTemper(night) {
  return NIGHTS[Math.min(night, NIGHTS.length) - 1];
}

// Returns 'draw' or 'bank' for the Keeper's current hand.
export function windKeeperDecides(keeperHand, remainingDeck, tablePoints, night, keeperScore, playerScore) {
  if (!keeperHand.length) return 'draw';
  const { risk } = bustRiskFromRemainingDeck(keeperHand, remainingDeck);
  let threshold = windKeeperTemper(night).keeperRisk;
  if (keeperScore < playerScore - 25) threshold += 0.08; // behind: pushes harder
  if (tablePoints >= 58) return 'bank';                  // never walks past a feast
  if (keeperHand.length >= 8) return 'bank';
  return risk > threshold ? 'bank' : 'draw';
}
