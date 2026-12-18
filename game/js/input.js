// Keyboard and button input wiring.
export function wireInput(handlers) {
  document.getElementById('drawBtn').addEventListener('click', handlers.onDraw);
  document.getElementById('bankBtn').addEventListener('click', handlers.onBank);
  document.getElementById('gustBtn').addEventListener('click', handlers.onGust);
  document.getElementById('helpBtn').addEventListener('click', handlers.onHelp);
  document.getElementById('muteBtn').addEventListener('click', handlers.onMute);
  document.addEventListener('keydown', (event) => {
    if (event.repeat) return;
    const key = event.key.toLowerCase();
    if (key === ' ' || key === 'enter') { event.preventDefault(); handlers.onDrawOrStart(); }
    else if (key === 'b') handlers.onBank();
    else if (key === 'g') handlers.onGust();
    else if (key === 'h') handlers.onHelp();
    else if (key === 'm') handlers.onMute();
  });
}
