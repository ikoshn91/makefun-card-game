// Nine Lanterns — game orchestration: turns, Keeper animation, endings.
import { newFestivalGame, startHandFor, drawCardFor, bankHandFor, clearBustedHand,
         blowGustAtKeeper, evaluateFestivalEnd, tablePointsOf } from './state.js';
import { renderTable } from './render.js';
import { showTitleOverlay, showHelpOverlay, showEndOverlay, hideOverlay } from './overlays.js';
import { wireInput } from './input.js';
import { buildShotState } from './shots.js';
import { windKeeperDecides } from './opponent.js';
import { cardLabel } from './deck.js';
import * as sound from './audio.js';

const params = new URLSearchParams(location.search);
const seed = Number(params.get('seed')) || 20261218;
let state = newFestivalGame(seed);
let helpOpen = false;
let keeperTimer = null;

function refresh() { renderTable(state); }

function showBanner(big, small, kind, ms = 1600) {
  state.banner = { big, small, kind };
  refresh();
  setTimeout(() => { state.banner = null; refresh(); }, ms);
}

function startFestival() {
  sound.ensureAudioStarted();
  sound.playAmbientPad();
  const fresh = newFestivalGame(seed + Math.floor(Math.random() * 100000));
  state = fresh;
  state.screen = 'playing';
  hideOverlay();
  beginPlayerHand('Night 1 — draw lanterns, bank before the third suit!');
}

function beginPlayerHand(message) {
  startHandFor(state, 'player');
  state.keeper.hand = []; state.keeper.bonus = 0;
  state.message = message;
  refresh();
}

function onDraw() {
  if (state.demo || state.screen !== 'playing' || state.phase !== 'player' || helpOpen) return;
  sound.ensureAudioStarted();
  const event = drawCardFor(state, 'player');
  if (event.type === 'bust') return playerBusts(event);
  if (event.type === 'shield') {
    sound.playShieldClang();
    state.message = `🛡 Shield Lantern blocks the ${cardLabel(event.card)} bust!`;
    showBanner('🛡 SHIELD SAVES YOU!', 'The bust card is blown away', 'shield', 1400);
    return;
  }
  sound.playDrawFlip();
  state.message = event.type === 'double'
    ? `♨ Double Flame! Table doubled (+${event.doubled})`
    : `Drew ${cardLabel(event.card)} — draw again or bank?`;
  refresh();
}

function playerBusts(event) {
  sound.playBustThud();
  state.shake = true;
  state.message = `💥 BUST! Third suit — ${event.lostPoints} table points lost, a lantern goes dark.`;
  showBanner('💥 BUST!', `−${event.lostPoints} points · lantern snuffed`, 'bust', 1800);
  setTimeout(() => {
    state.shake = false;
    clearBustedHand(state, 'player');
    if (state.player.lanterns <= 0) return finishFestival('loss');
    beginKeeperHand();
  }, 1900);
}

function onBank() {
  if (state.demo || state.screen !== 'playing' || state.phase !== 'player' || !state.player.hand.length || helpOpen) return;
  sound.ensureAudioStarted();
  const event = bankHandFor(state, 'player');
  sound.playBankChime(event.total >= 40);
  state.confetti = event.total >= 40 ? 90 : 0;
  state.message = `🏮 Banked +${event.total}${event.comboPoints ? ` (combo +${event.comboPoints})` : ''}` +
    (event.earnsGust ? ' · ≋ Gust token earned!' : '');
  showBanner(`+${event.total} BANKED`, event.combos.map((c) => c.name).join(' · ') || 'Safe in your score', 'bank', 1500);
  setTimeout(() => { state.confetti = 0; beginKeeperHand(); }, 1600);
}

function beginKeeperHand() {
  startHandFor(state, 'keeper');
  state.message = '≋ The Wind Keeper draws… watch its risk meter.';
  refresh();
  keeperTimer = setTimeout(keeperStep, 850);
}

function keeperStep() {
  if (state.screen !== 'playing' || state.phase !== 'keeper') return;
  const decision = windKeeperDecides(state.keeper.hand, state.deck,
    tablePointsOf(state.keeper), state.night, state.keeper.score, state.player.score);
  if (decision === 'bank') {
    const event = bankHandFor(state, 'keeper');
    sound.playBankChime(false);
    state.message = `≋ Keeper banks +${event.total}.`;
    showBanner(`KEEPER +${event.total}`, 'The wind keeps its points', 'keeper', 1300);
    setTimeout(endOfNight, 1400);
    return;
  }
  const event = drawCardFor(state, 'keeper');
  if (event.type === 'bust') {
    sound.playBustThud();
    state.shake = true;
    state.message = `💥 Keeper BUSTS on ${cardLabel(event.card)}! One of its lanterns goes dark.`;
    showBanner('≋ KEEPER BUSTS!', `−${event.lostPoints} points · its lantern snuffed`, 'bust', 1700);
    setTimeout(() => {
      state.shake = false;
      clearBustedHand(state, 'keeper');
      endOfNight();
    }, 1800);
    return;
  }
  sound.playDrawFlip();
  state.message = event.type === 'shield'
    ? '🛡 Keeper’s Shield blocks its bust!'
    : `≋ Keeper drew ${cardLabel(event.card)}…`;
  refresh();
  // An armed Gust strikes once the Keeper has something worth blowing away.
  if (state.gustArmed && state.keeper.hand.length >= 3 && tablePointsOf(state.keeper) >= 18) {
    keeperTimer = setTimeout(() => {
      const blown = blowGustAtKeeper(state);
      state.gustArmed = false;
      sound.playGustWhoosh();
      state.message = `≋ GUST! The Keeper's ${cardLabel(blown)} is blown off the table!`;
      showBanner('≋ GUST!', `${cardLabel(blown)} blown away`, 'gust', 1400);
      keeperTimer = setTimeout(keeperStep, 1500);
    }, 700);
    return;
  }
  keeperTimer = setTimeout(keeperStep, 950);
}

function endOfNight() {
  const end = evaluateFestivalEnd(state);
  if (end) return finishFestival(end);
  state.night += 1;
  beginPlayerHand(`🌙 Night ${state.night} — the Keeper grows greedier. Your draw!`);
}

function finishFestival(result) {
  state.screen = result;
  state.phase = 'between';
  if (result === 'win') { state.confetti = 150; sound.playWinFanfare(); }
  else { state.rain = true; sound.playLossRain(); }
  refresh();
  showEndOverlay(state, result === 'win');
  document.getElementById('againBtn').addEventListener('click', startFestival);
}

function onGust() {
  if (state.demo || state.gustTokens < 1 || state.gustArmed || state.screen !== 'playing') return;
  sound.ensureAudioStarted();
  state.gustTokens -= 1;
  state.gustArmed = true;
  sound.playGustWhoosh();
  state.message = '≋ Gust armed — it will blow the Keeper’s best card away.';
  refresh();
}

function onHelp() {
  if (state.demo) return;
  helpOpen = !helpOpen;
  if (helpOpen) {
    showHelpOverlay();
    document.getElementById('closeHelpBtn').addEventListener('click', onHelp);
  } else if (state.screen === 'title') { showTitleOverlay(); wireTitle(); }
  else if (state.screen === 'win' || state.screen === 'loss') {
    showEndOverlay(state, state.screen === 'win');
    document.getElementById('againBtn').addEventListener('click', startFestival);
  } else hideOverlay();
}

function onMute() {
  sound.ensureAudioStarted();
  const muted = sound.toggleMute();
  document.getElementById('muteBtn').textContent = muted ? '🔇' : '🔊';
}

function wireTitle() {
  document.getElementById('startBtn').addEventListener('click', startFestival);
}

function onDrawOrStart() {
  if (helpOpen) return onHelp();
  if (state.screen === 'title') return startFestival();
  if (state.screen === 'win' || state.screen === 'loss') return startFestival();
  onDraw();
}

// Boot: deterministic screenshot states, or the title screen.
const shot = params.get('shot');
if (shot) {
  state = buildShotState(shot, seed);
  document.body.classList.add('shot');
  refresh();
  if (shot === 'title') showTitleOverlay();
  if (shot === 'win') showEndOverlay(state, true);
  if (shot === 'loss') showEndOverlay(state, false);
} else {
  startHandFor(state, 'player');
  state.player.hand = [
    { suit: 'sun', value: 9, special: null }, { suit: 'wave', value: 7, special: null },
    { suit: 'bloom', value: 8, special: null },
  ];
  state.keeper.hand = [
    { suit: 'star', value: 6, special: null }, { suit: 'wave', value: 5, special: null },
  ];
  state.message = 'Welcome to the festival table.';
  refresh();
  showTitleOverlay();
  wireTitle();
}
wireInput({ onDraw, onBank, onGust, onHelp, onMute, onDrawOrStart });
