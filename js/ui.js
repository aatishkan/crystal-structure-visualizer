// ui.js — wires the static control panel (in index.html) to app state.
//
// createUI({ onChange }) attaches event handlers and returns helpers that main.js
// calls to keep the panel in sync with state and to refresh the live readout.

const MODE_HINTS = {
  'ball-stick': 'Small atoms + nearest-neighbour bonds — shows geometry & coordination.',
  'hard-sphere': 'Atoms at true contact radius — the empty space you see equals the APF.',
};

export function createUI({ onChange }) {
  const $ = (sel) => document.querySelector(sel);

  const structureButtons = [...document.querySelectorAll('#structure-buttons button')];
  const modeButtons = [...document.querySelectorAll('#mode-buttons button')];
  const toggleEdges = $('#toggle-edges');
  const toggleBonds = $('#toggle-bonds');
  const toggleRotate = $('#toggle-rotate');

  structureButtons.forEach((btn) =>
    btn.addEventListener('click', () => onChange({ structure: btn.dataset.structure })));
  modeButtons.forEach((btn) =>
    btn.addEventListener('click', () => onChange({ mode: btn.dataset.mode })));
  toggleEdges.addEventListener('change', () => onChange({ edges: toggleEdges.checked }));
  toggleBonds.addEventListener('change', () => onChange({ bonds: toggleBonds.checked }));
  toggleRotate.addEventListener('change', () => onChange({ rotate: toggleRotate.checked }));

  // Reflect current state into the controls (active classes, checkbox states).
  function syncControls(state) {
    structureButtons.forEach((b) =>
      b.classList.toggle('active', b.dataset.structure === state.structure));
    modeButtons.forEach((b) =>
      b.classList.toggle('active', b.dataset.mode === state.mode));
    toggleEdges.checked = state.edges;
    toggleBonds.checked = state.bonds;
    toggleRotate.checked = state.rotate;

    // Bonds are a ball-and-stick concept; disable the toggle in hard-sphere mode.
    const hardSphere = state.mode === 'hard-sphere';
    toggleBonds.disabled = hardSphere;
    toggleBonds.closest('.switch').style.opacity = hardSphere ? 0.4 : 1;

    $('#mode-hint').textContent = MODE_HINTS[state.mode] ?? '';
  }

  // Fill the readout panel + legend note from a structure descriptor.
  function updateReadout(structure) {
    $('#readout-name').textContent = structure.key;
    $('#ro-atoms').textContent = structure.atomsPerCell;
    $('#ro-cn').textContent = structure.coordination;
    $('#ro-apf').textContent = `${structure.apf.toFixed(3)} · ${(structure.apf * 100).toFixed(1)}%`;
    $('#ro-relation').textContent = structure.contact;
    $('#ro-examples').textContent = structure.examples.join(', ');
    $('#legend-defining-note').textContent = structure.definingNote ?? '';
  }

  return { syncControls, updateReadout };
}
