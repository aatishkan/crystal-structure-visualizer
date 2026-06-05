// structureSelect.js — the structure-picker dropdown (data-driven).
//
// createStructureSelect(order, structures, onSelect) -> { el, setValue(key) }.
// Generated from STRUCTURE_ORDER, so adding a structure stays a single data entry.

export function createStructureSelect(order, structures, onSelect) {
  const el = document.createElement('div');
  el.className = 'picker';

  const label = document.createElement('label');
  label.className = 'picker__label';
  label.htmlFor = 'structure-select';
  label.textContent = 'Structure';

  const select = document.createElement('select');
  select.id = 'structure-select';
  select.className = 'picker__select';
  select.setAttribute('aria-label', 'Select a structure');

  for (const key of order) {
    const opt = document.createElement('option');
    opt.value = key;
    opt.textContent = `${key} — ${structures[key].fullName}`;
    select.append(opt);
  }
  select.addEventListener('change', () => onSelect(select.value));

  el.append(label, select);

  return {
    el,
    setValue(key) { select.value = key; },
  };
}
