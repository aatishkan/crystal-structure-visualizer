// densityBar.js — the persistent packing-density indicator.
//
// Because the structures now live on separate tabs, the headline insight — packing gets
// denser, SC 52% → BCC 68% → FCC & HCP 74% — could get lost. This bar keeps it on screen
// in every tab: a track where the fill width = the current structure's packing factor, with
// labelled ticks for all four and the active one highlighted.
//
// createDensityBar(structures, order) returns { el, setActive(key) }.

export function createDensityBar(structures, order) {
  const el = document.createElement('div');
  el.className = 'density';
  el.innerHTML = `
    <div class="density-head">
      <span class="density-title">Packing density</span>
      <span class="density-readout"></span>
    </div>
    <div class="density-track">
      <div class="density-fill"></div>
      <div class="density-ticks"></div>
    </div>
    <div class="density-caption">more space filled, denser packing →</div>
  `;

  const fill = el.querySelector('.density-fill');
  const readout = el.querySelector('.density-readout');
  const ticksEl = el.querySelector('.density-ticks');

  // Group structures by APF so coincident values (FCC & HCP at 0.740) share one tick.
  const byApf = new Map();
  for (const key of order) {
    const apf = structures[key].apf;
    if (!byApf.has(apf)) byApf.set(apf, []);
    byApf.get(apf).push(key);
  }

  const tickByKey = new Map();
  for (const [apf, keys] of byApf) {
    const tick = document.createElement('div');
    tick.className = 'density-tick';
    tick.style.left = `${apf * 100}%`;
    // Abbreviations only — the live percentage is shown in the readout above, so the
    // ticks stay uncluttered even where BCC (68%) and FCC/HCP (74%) sit close together.
    tick.innerHTML =
      `<span class="density-tick__dot"></span>` +
      `<span class="density-tick__label">${keys.join('·')}</span>`;
    ticksEl.append(tick);
    keys.forEach((k) => tickByKey.set(k, tick));
  }

  function setActive(key) {
    const apf = structures[key].apf;
    fill.style.width = `${apf * 100}%`;
    readout.textContent = `${key}: atoms fill ${(apf * 100).toFixed(1)}% of the cell`;
    for (const [k, tick] of tickByKey) {
      tick.classList.toggle('active', structures[k].apf === apf);
    }
  }

  return { el, setActive };
}
