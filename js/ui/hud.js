// hud.js — the quiet corner readout (a HUD, not a content column).
//
// createHUD() -> { el, update(structure, mode) }.
// Shows name, atoms/cell, coordination number, packing factor. In hard-sphere mode the
// packing factor is emphasized and the empty-space % appears, so the number on screen and
// the gaps in the viewer read as the same fact.

export function createHUD() {
  const el = document.createElement('div');
  el.className = 'hud';
  el.innerHTML = `
    <div class="hud__name">
      <span class="hud__abbr"></span>
      <span class="hud__full"></span>
    </div>
    <dl class="hud__stats">
      <div><dt>atoms / cell</dt><dd class="hud__atoms"></dd></div>
      <div><dt>coordination</dt><dd class="hud__cn"></dd></div>
      <div class="hud__apf-row"><dt>packing factor</dt><dd class="hud__apf"></dd></div>
    </dl>
    <p class="hud__empty"></p>
  `;

  const abbr = el.querySelector('.hud__abbr');
  const full = el.querySelector('.hud__full');
  const atoms = el.querySelector('.hud__atoms');
  const cn = el.querySelector('.hud__cn');
  const apf = el.querySelector('.hud__apf');
  const empty = el.querySelector('.hud__empty');

  function update(structure, mode) {
    abbr.textContent = structure.key;
    full.textContent = structure.fullName;
    atoms.textContent = structure.atomsPerCell;
    cn.textContent = structure.coordination;
    apf.textContent = `${(structure.apf * 100).toFixed(1)}%`;

    const hard = mode === 'hard-sphere';
    el.classList.toggle('hud--hard', hard);
    empty.textContent = hard
      ? `${((1 - structure.apf) * 100).toFixed(1)}% empty — exactly the gaps you see`
      : '';
  }

  return { el, update };
}
