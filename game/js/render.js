// Rendering: SVG card art per suit, the risk meter, lantern lives, overlays.
import { SUITS, SPECIALS, NIGHTS, FESTIVAL_TARGET, suitOrSpecial } from './config.js';
import { bustRiskFromRemainingDeck, dangerSuitsInHand } from './deck.js';
import { detectCombosInHand } from './combos.js';
import { tablePointsOf } from './state.js';
import { windKeeperTemper } from './opponent.js';

const $ = (id) => document.getElementById(id);
let artSerial = 0;

function suitMotifSvg(card, meta) {
  const c = meta.main, d = meta.deep, s = meta.soft;
  if (card.special === 'moon') return `
    <circle cx="50" cy="62" r="30" fill="${s}"/><circle cx="64" cy="52" r="26" fill="${d}"/>
    <path d="M22 30 l3 7 7 3 -7 3 -3 7 -3 -7 -7 -3 7 -3z" fill="#ffe9a3"/>
    <path d="M78 92 l2.4 5.6 5.6 2.4 -5.6 2.4 -2.4 5.6 -2.4 -5.6 -5.6 -2.4 5.6 -2.4z" fill="#ffe9a3"/>`;
  if (card.special === 'flame') return `
    <path d="M50 18 C66 44 80 56 80 80 a30 30 0 1 1 -60 0 C20 58 38 44 50 18z" fill="${c}"/>
    <path d="M50 52 C60 68 68 74 68 88 a18 18 0 1 1 -36 0 C32 74 42 66 50 52z" fill="#ffd166"/>
    <path d="M50 78 C55 86 58 89 58 96 a8 8 0 1 1 -16 0 C42 89 46 85 50 78z" fill="#fff3c4"/>`;
  if (card.special === 'shield') return `
    <path d="M50 16 L82 28 V62 C82 88 68 104 50 116 C32 104 18 88 18 62 V28z" fill="${c}" stroke="${s}" stroke-width="4"/>
    <ellipse cx="50" cy="64" rx="17" ry="22" fill="#ff8c42"/>
    <path d="M38 48 h24 M36 64 h28 M38 80 h24" stroke="#8f1d00" stroke-width="3" fill="none"/>
    <rect x="42" y="36" width="16" height="7" rx="3" fill="${d}"/><rect x="42" y="86" width="16" height="7" rx="3" fill="${d}"/>`;
  if (card.suit === 'sun') {
    let rays = '';
    for (let i = 0; i < 12; i++) {
      const a = (i * Math.PI) / 6;
      rays += `<line x1="${50 + 26 * Math.cos(a)}" y1="${64 + 26 * Math.sin(a)}" x2="${50 + 40 * Math.cos(a)}" y2="${64 + 40 * Math.sin(a)}" stroke="${c}" stroke-width="6" stroke-linecap="round"/>`;
    }
    return `${rays}<circle cx="50" cy="64" r="24" fill="${c}" stroke="${s}" stroke-width="4"/>
      <circle cx="42" cy="60" r="3.4" fill="${d}"/><circle cx="58" cy="60" r="3.4" fill="${d}"/>
      <path d="M40 72 Q50 80 60 72" stroke="${d}" stroke-width="4" fill="none" stroke-linecap="round"/>`;
  }
  if (card.suit === 'wave') return `
    <path d="M6 52 Q26 30 46 52 T86 52 V122 H6z" fill="${c}" opacity="0.55"/>
    <path d="M6 74 Q26 52 46 74 T86 74 V122 H6z" fill="${c}" opacity="0.8"/>
    <path d="M6 96 Q26 76 46 96 T86 96 V122 H6z" fill="${d}"/>
    <circle cx="68" cy="38" r="15" fill="none" stroke="${s}" stroke-width="6"/>
    <circle cx="68" cy="38" r="6" fill="${s}"/>
    <circle cx="28" cy="34" r="4" fill="${s}"/><circle cx="40" cy="24" r="3" fill="${s}"/>`;
  if (card.suit === 'bloom') {
    let petals = '';
    for (let i = 0; i < 6; i++) {
      petals += `<ellipse cx="50" cy="38" rx="14" ry="26" fill="${c}" stroke="${s}" stroke-width="2.5" transform="rotate(${i * 60} 50 64)"/>`;
    }
    return `${petals}<circle cx="50" cy="64" r="15" fill="#ffd166" stroke="${d}" stroke-width="3"/>
      <circle cx="45" cy="60" r="2.6" fill="${d}"/><circle cx="55" cy="60" r="2.6" fill="${d}"/><circle cx="50" cy="69" r="2.6" fill="${d}"/>`;
  }
  // star
  return `<path d="M50 20 L60 52 L94 52 L66 72 L77 106 L50 85 L23 106 L34 72 L6 52 L40 52z"
      fill="${c}" stroke="${s}" stroke-width="3.5" stroke-linejoin="round"/>
    <path d="M50 38 L55 55 L73 55 L59 66 L64 84 L50 73 L36 84 L41 66 L27 55 L45 55z" fill="${s}" opacity="0.85"/>
    <circle cx="18" cy="26" r="3.4" fill="#fff"/><circle cx="84" cy="24" r="2.8" fill="#fff"/><circle cx="80" cy="112" r="3" fill="#fff"/>`;
}

export function renderCardArt(card, extraClass = '') {
  const meta = suitOrSpecial(card);
  const id = `g${++artSerial}`;
  const bigValue = card.special === 'flame' ? '×2' : String(card.value);
  const ribbon = card.special ? meta.name.toUpperCase() : meta.name.split(' ')[1].toUpperCase();
  return `<div class="card ${extraClass}" style="--main:${meta.main};--deep:${meta.deep};--soft:${meta.soft}">
    <svg viewBox="0 0 100 140" preserveAspectRatio="none" aria-hidden="true">
      <defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="${meta.deep}"/><stop offset="0.55" stop-color="#1b1440"/><stop offset="1" stop-color="${meta.deep}"/>
      </linearGradient></defs>
      <rect width="100" height="140" fill="url(#${id})"/>
      <circle cx="50" cy="64" r="46" fill="${meta.main}" opacity="0.16"/>
      ${suitMotifSvg(card, meta)}
    </svg>
    <div class="corner tl">${bigValue}<span>${meta.glyph}</span></div>
    <div class="corner br">${bigValue}<span>${meta.glyph}</span></div>
    <div class="ribbon">${ribbon}</div>
  </div>`;
}

export function renderLanternLives(lit, total = 3) {
  let html = '';
  for (let i = 0; i < total; i++) {
    html += `<span class="life ${i < lit ? 'lit' : 'dark'}" title="lantern">🏮</span>`;
  }
  return html;
}

function renderHand(side, sizeClass) {
  const danger = new Set(dangerSuitsInHand(side.hand));
  if (!side.hand.length) return `<div class="empty-hand">— no cards yet —</div>`;
  return side.hand.map((card, i) => {
    const cls = `${sizeClass}${card.suit && danger.has(card.suit) ? ' danger' : ''}${card.special ? ' special' : ''}`;
    const tilt = (i - (side.hand.length - 1) / 2) * 2.2;
    return `<div class="card-slot" style="transform:rotate(${tilt}deg)">${renderCardArt(card, cls)}</div>`;
  }).join('');
}

export function renderRiskMeter(state) {
  const who = state.phase === 'keeper' ? 'keeper' : 'player';
  const { risk, dangerCards, cardsLeft } = bustRiskFromRemainingDeck(state[who].hand, state.deck);
  const pct = Math.round(risk * 100);
  const level = pct >= 35 ? 'hot' : pct >= 18 ? 'warm' : 'cool';
  const danger = dangerSuitsInHand(state[who].hand)
    .map((s) => `${SUITS[s].glyph} ${SUITS[s].name.split(' ')[1]} ×2`).join('  ');
  $('riskMeter').className = `risk ${level}`;
  $('riskMeter').innerHTML = `
    <div class="risk-label">⚠ BUST RISK — NEXT CARD</div>
    <div class="risk-pct">${pct}%</div>
    <div class="risk-bar"><div class="risk-fill" style="width:${Math.min(100, pct * 2)}%"></div></div>
    <div class="risk-note">${dangerCards} danger cards of ${cardsLeft} left${danger ? ` · ${danger}` : ''}</div>`;
  return risk;
}

export function renderTable(state) {
  const night = NIGHTS[state.night - 1];
  $('nightLabel').textContent = `🌙 NIGHT ${state.night} / 3`;
  $('targetLabel').textContent = `TARGET ${FESTIVAL_TARGET} · checkpoint ${night.checkpoint}`;
  $('playerScore').textContent = state.player.score;
  $('keeperScore').textContent = state.keeper.score;
  $('playerLives').innerHTML = renderLanternLives(state.player.lanterns);
  $('keeperLives').innerHTML = renderLanternLives(state.keeper.lanterns);
  $('keeperMood').textContent = `≋ Wind Keeper · ${night.keeperMood}`;
  $('keeperHand').innerHTML = renderHand(state.keeper, 'small');
  $('playerHand').innerHTML = renderHand(state.player, 'big');
  $('deckCount').textContent = state.deck.length;
  const who = state.phase === 'keeper' ? 'keeper' : 'player';
  const combos = detectCombosInHand(state[who].hand);
  $('tablePoints').innerHTML =
    `<span class="tp-label">${who === 'keeper' ? 'KEEPER TABLE' : 'ON THE TABLE'}</span>` +
    `<span class="tp-value">${tablePointsOf(state[who])}</span>` +
    (combos.length ? `<span class="tp-combo">+${combos.reduce((s, c) => s + c.points, 0)} combo</span>` : '');
  $('comboBadges').innerHTML = combos.map((c) => `<span class="combo-badge">✦ ${c.name} +${c.points}</span>`).join('');
  $('message').textContent = state.message || '';
  $('gustLabel').textContent = state.gustArmed
    ? '≋ GUST ARMED — will blow Keeper’s best card'
    : `≋ Gust tokens: ${state.gustTokens} (Rainbow earns one)`;
  renderRiskMeter(state);
  // Demo cover shows the live decision: buttons lit, as on the player's turn.
  const playerTurn = state.screen === 'playing' && state.phase === 'player';
  $('drawBtn').disabled = !playerTurn;
  $('bankBtn').disabled = !playerTurn || !state.player.hand.length;
  $('gustBtn').disabled = state.gustTokens < 1 || state.gustArmed || state.screen !== 'playing';
  $('stage').classList.toggle('shake', !!state.shake);
  renderBanner(state);
  renderConfetti(state);
  $('rainLayer').style.display = state.rain ? 'block' : 'none';
}

function renderBanner(state) {
  const el = $('banner');
  if (!state.banner) { el.style.display = 'none'; return; }
  el.style.display = 'flex';
  el.className = `banner ${state.banner.kind}`;
  el.innerHTML = `<div class="banner-big">${state.banner.big}</div><div class="banner-small">${state.banner.small || ''}</div>`;
}

const CONFETTI_COLORS = ['#ffb02e', '#17c3b2', '#ff5d8f', '#9b5de5', '#ffd166', '#f4f1de'];
export function renderConfetti(state) {
  const layer = $('confettiLayer');
  if (!state.confetti) { layer.innerHTML = ''; return; }
  let seed = 1234567;
  const rnd = () => { seed = (seed * 1103515245 + 12345) % 2147483648; return seed / 2147483648; };
  let html = '';
  for (let i = 0; i < state.confetti; i++) {
    const x = rnd() * 100, y = rnd() * 72, r = rnd() * 360, c = CONFETTI_COLORS[i % CONFETTI_COLORS.length];
    html += `<span class="confetti" style="left:${x}%;top:${y}%;background:${c};transform:rotate(${r}deg)"></span>`;
  }
  layer.innerHTML = html;
}

export function suitLegendHtml() {
  const suits = Object.values(SUITS).map((s) =>
    `<span class="legend-chip" style="--main:${s.main}">${s.glyph} ${s.name}</span>`).join('');
  const specials = Object.values(SPECIALS).map((s) =>
    `<div class="special-line"><b style="color:${s.main}">${s.glyph} ${s.name}</b> — ${s.blurb.split('— ')[1]}</div>`).join('');
  return `<div class="legend-row">${suits}</div><div class="specials">${specials}</div>`;
}
