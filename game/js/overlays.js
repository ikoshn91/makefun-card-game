// Title, help, win and loss overlays.
import { renderCardArt, renderLanternLives, suitLegendHtml } from './render.js';
import { FESTIVAL_TARGET } from './config.js';

const $ = (id) => document.getElementById(id);

function sampleFanHtml() {
  const samples = [
    { suit: 'sun', value: 9, special: null }, { suit: 'wave', value: 7, special: null },
    { suit: null, value: 7, special: 'moon' }, { suit: 'bloom', value: 8, special: null },
    { suit: 'star', value: 6, special: null },
  ];
  return `<div class="title-fan">${samples.map((c, i) =>
    `<div class="card-slot" style="transform:rotate(${(i - 2) * 7}deg) translateY(${Math.abs(i - 2) * 10}px)">${renderCardArt(c, 'medium')}</div>`).join('')}</div>`;
}

export function showTitleOverlay() {
  $('overlay').style.display = 'flex';
  $('overlay').innerHTML = `<div class="panel title-panel">
    <div class="title-kicker">🏮 A PUSH-YOUR-LUCK CARD GAME 🏮</div>
    <h1 class="game-title">NINE LANTERNS</h1>
    <div class="game-subtitle">Sembilan Lentera · you vs the Wind Keeper</div>
    ${sampleFanHtml()}
    <div class="two-line-rules">
      Draw lantern cards to pile points on the table — <b>BANK</b> to keep them.<br>
      A 3rd card of the same suit <b>BUSTS</b>: table points lost, one of your 3 lanterns goes dark.
    </div>
    ${suitLegendHtml()}
    <div class="title-goal">Light the festival: reach <b>${FESTIVAL_TARGET}</b> across 3 nights and beat the Keeper.
      Combos pay at bank — Pair +5 · Straight +10 · Rainbow +15 &amp; a Gust ≋</div>
    <button id="startBtn" class="huge-btn start">▶ START — NIGHT 1</button>
    <div class="keys-line">Space draw · B bank · G gust · H help · M mute</div>
  </div>`;
}

export function showHelpOverlay() {
  $('overlay').style.display = 'flex';
  $('overlay').innerHTML = `<div class="panel help-panel">
    <h2>HOW TO PLAY</h2>
    <ul class="help-list">
      <li><b>DRAW</b> (Space) — take a lantern card. Points sit <b>on the table</b>, unbanked.</li>
      <li><b>BANK</b> (B) — secure table points + combo bonuses into your score.</li>
      <li><b>BUST</b> — a 3rd card of the same suit: table points vanish, 1 lantern life goes dark.</li>
      <li><b>RISK METER</b> — the honest chance the next card busts, from the real remaining deck.</li>
      <li><b>Combos</b> — Pair +5 each · Straight (3 in a row) +10 · Rainbow (all 4 suits) +15 and a Gust token.</li>
      <li><b>GUST</b> (G) — arm a gust: it blows away the Wind Keeper's highest table card on its hand.</li>
      <li><b>Wind Keeper</b> — plays its own hand after yours; its risk threshold is printed on the table.</li>
      <li><b>Win</b> — reach ${FESTIVAL_TARGET} by the end of Night 3, ahead of the Keeper (or snuff its 3 lanterns).</li>
      <li><b>Lose</b> — your 3 lanterns go dark, or Night 3 ends short of the target.</li>
    </ul>
    ${suitLegendHtml()}
    <button id="closeHelpBtn" class="huge-btn">CLOSE (H)</button>
  </div>`;
}

export function showEndOverlay(state, won) {
  $('overlay').style.display = 'flex';
  const headline = won ? '🎆 FESTIVAL LIT — YOU WIN!' : '🌧 THE WIND WINS';
  const sub = won
    ? 'Nine lanterns blaze over the rooftops. The Keeper bows and drifts away.'
    : 'The last lantern sputters out. The festival waits for another night.';
  $('overlay').innerHTML = `<div class="panel end-panel ${won ? 'won' : 'lost'}">
    <h1 class="end-title">${headline}</h1>
    <div class="end-sub">${sub}</div>
    <div class="final-scores">
      <div class="final-side you"><div class="final-name">YOU</div><div class="final-score">${state.player.score}</div>
        <div class="final-lives">${renderLanternLives(state.player.lanterns)}</div></div>
      <div class="final-vs">vs</div>
      <div class="final-side keeper"><div class="final-name">WIND KEEPER</div><div class="final-score">${state.keeper.score}</div>
        <div class="final-lives">${renderLanternLives(state.keeper.lanterns)}</div></div>
    </div>
    <div class="end-meta">Target ${FESTIVAL_TARGET} · Nights played ${state.night} / 3 · Gust tokens left ${state.gustTokens}</div>
    <button id="againBtn" class="huge-btn start">${won ? '▶ PLAY AGAIN' : '↻ TRY AGAIN'}</button>
    <div class="keys-line">Space draw · B bank · G gust · H help · M mute</div>
  </div>`;
}

export function hideOverlay() { $('overlay').style.display = 'none'; $('overlay').innerHTML = ''; }
