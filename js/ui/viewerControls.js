// viewerControls.js — the control bar that floats over the fullscreen viewer.
//
// Modelled on the Unit Cell Visualizer's grouped on/off buttons:
//   • Hard sphere — the hero toggle (drives the grow-until-touching morph)
//   • Cell edges / Bonds — on/off toggle buttons
//   • Spin — a quieter toggle for auto-rotation
//
// createViewerControls({ onChange }) -> { el, sync(state) }. Buttons emit state patches.

export function createViewerControls({ onChange }) {
  const el = document.createElement('div');
  el.className = 'controls';
  el.innerHTML = `
    <button type="button" class="ctrl ctrl--hero" data-act="hard" aria-pressed="false">
      <span class="ctrl__dot"></span> Hard sphere
    </button>
    <div class="ctrl-group" role="group" aria-label="Display options">
      <button type="button" class="ctrl" data-act="edges" aria-pressed="true">Cell edges</button>
      <button type="button" class="ctrl" data-act="bonds" aria-pressed="true">Bonds</button>
      <button type="button" class="ctrl" data-act="fractional" aria-pressed="false">Atom shares</button>
    </div>
    <button type="button" class="ctrl ctrl--quiet" data-act="spin" aria-pressed="false">Spin</button>
  `;

  const btn = (act) => el.querySelector(`[data-act="${act}"]`);
  const pressed = (b) => b.getAttribute('aria-pressed') === 'true';

  btn('hard').addEventListener('click', () =>
    onChange({ mode: pressed(btn('hard')) ? 'ball-stick' : 'hard-sphere' }));
  btn('edges').addEventListener('click', () => onChange({ edges: !pressed(btn('edges')) }));
  btn('bonds').addEventListener('click', () => onChange({ bonds: !pressed(btn('bonds')) }));
  btn('spin').addEventListener('click', () => onChange({ rotate: !pressed(btn('spin')) }));
  btn('fractional').addEventListener('click', () => onChange({ fractional: !pressed(btn('fractional')) }));

  function setPressed(act, on) {
    const b = btn(act);
    b.setAttribute('aria-pressed', on ? 'true' : 'false');
    b.classList.toggle('active', on);
  }

  function sync(state) {
    const hard = state.mode === 'hard-sphere';
    setPressed('hard', hard);
    setPressed('edges', state.edges);
    setPressed('bonds', state.bonds);
    setPressed('spin', state.rotate);
    setPressed('fractional', state.fractional);

    // Bonds are a ball-and-stick cue; in hard-sphere mode they're faded out, so disable.
    const bondsBtn = btn('bonds');
    bondsBtn.disabled = hard;
    bondsBtn.classList.toggle('ctrl--disabled', hard);
  }

  return { el, sync };
}
