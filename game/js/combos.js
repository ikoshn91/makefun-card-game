// Combo detection: shown live as badges, paid out when you bank.
import { SUITS } from './config.js';

export function detectCombosInHand(hand) {
  const combos = [];
  const values = hand.filter((c) => c.suit).map((c) => c.value);
  const byValue = {};
  for (const v of values) byValue[v] = (byValue[v] || 0) + 1;
  const pairs = Object.values(byValue).filter((n) => n >= 2).length;
  if (pairs) combos.push({ id: 'pair', name: pairs > 1 ? `PAIR ×${pairs}` : 'PAIR', points: pairs * 5 });
  const unique = [...new Set(values)].sort((a, b) => a - b);
  let run = 1, bestRun = 1;
  for (let i = 1; i < unique.length; i++) {
    run = unique[i] === unique[i - 1] + 1 ? run + 1 : 1;
    bestRun = Math.max(bestRun, run);
  }
  if (bestRun >= 3) combos.push({ id: 'straight', name: 'STRAIGHT', points: 10 });
  const suitsPresent = new Set(hand.filter((c) => c.suit).map((c) => c.suit));
  if (suitsPresent.size === Object.keys(SUITS).length) {
    combos.push({ id: 'rainbow', name: 'RAINBOW + GUST', points: 15, earnsGust: true });
  }
  return combos;
}

export function scoreCombosAtBank(hand) {
  const combos = detectCombosInHand(hand);
  return {
    combos,
    comboPoints: combos.reduce((sum, c) => sum + c.points, 0),
    earnsGust: combos.some((c) => c.earnsGust),
  };
}
