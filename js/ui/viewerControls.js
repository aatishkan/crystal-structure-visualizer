// viewerControls.js — the controls that sit under the shared 3D viewer.
//
// createViewerControls({ onChange }) returns { el, sync(state) }.
// Generates the display-mode buttons (ball-and-stick / hard-sphere) and the
// edges / bonds / spin toggles, and emits state patches via onChange.
// (Extracted and generalised from the original ui.js.)

const MODE_HINT = {
  'ball-stick': 'Small balls linked by sticks — best for seeing the shape and the bonds.',
  'hard-sphere': 'Atoms grown until they touch — the gaps you see are the empty space.',
};

export function createViewerControls({ onChange }) {
  const el = document.createElement('div');
  el.className = 'viewer-controls';
  el.innerHTML = `
    <div class="vc-group">
      <span class="vc-label">View</span>
      <div class="seg seg-2" role="group" aria-label="Display mode">
        <button type="button" data-mode="ball-stick">Ball &amp; stick</button>
        <button type="button" data-mode="hard-sphere">Hard sphere</button>
      </div>
      <p class="vc-hint"></p>
    </div>
    <div class="vc-group vc-toggles">
      <label class="switch"><input type="checkbox" data-toggle="edges"> <span>Cell edges</span></label>
      <label class="switch"><input type="checkbox" data-toggle="bonds"> <span>Bonds</span></label>
      <label class="switch"><input type="checkbox" data-toggle="rotate"> <span>Spin</span></label>
    </div>
  `;

  const modeButtons = [...el.querySelectorAll('[data-mode]')];
  modeButtons.forEach((b) =>
    b.addEventListener('click', () => onChange({ mode: b.dataset.mode })));

  const toggleKey = { edges: 'edges', bonds: 'bonds', rotate: 'rotate' };
  el.querySelectorAll('[data-toggle]').forEach((input) =>
    input.addEventListener('change', () =>
      onChange({ [toggleKey[input.dataset.toggle]]: input.checked })));

  const hint = el.querySelector('.vc-hint');
  const bondsToggle = el.querySelector('[data-toggle="bonds"]');

  function sync(state) {
    modeButtons.forEach((b) => b.classList.toggle('active', b.dataset.mode === state.mode));
    el.querySelector('[data-toggle="edges"]').checked = state.edges;
    bondsToggle.checked = state.bonds;
    el.querySelector('[data-toggle="rotate"]').checked = state.rotate;

    // Bonds are a ball-and-stick concept; disable in hard-sphere mode.
    const hard = state.mode === 'hard-sphere';
    bondsToggle.disabled = hard;
    bondsToggle.closest('.switch').classList.toggle('disabled', hard);

    hint.textContent = MODE_HINT[state.mode] ?? '';
  }

  return { el, sync };
}
