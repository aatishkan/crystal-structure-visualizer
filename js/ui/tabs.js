// tabs.js — generates the tab bar from the structure list (data-driven).
//
// createTabs(order, structures, onSelect) returns { el, setActive(key) }.
// Implements the ARIA tablist pattern: roving tabindex + arrow/Home/End keyboard nav.

export function createTabs(order, structures, onSelect) {
  const el = document.createElement('div');
  el.className = 'tabs';
  el.setAttribute('role', 'tablist');
  el.setAttribute('aria-label', 'Crystal structures');

  const buttons = order.map((key) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'tab';
    btn.id = `tab-${key}`;
    btn.dataset.key = key;
    btn.setAttribute('role', 'tab');
    btn.setAttribute('aria-selected', 'false');
    btn.setAttribute('aria-controls', 'content-col');
    btn.tabIndex = -1;
    btn.innerHTML =
      `<span class="tab__abbr">${key}</span>` +
      `<span class="tab__name">${structures[key].fullName}</span>`;
    btn.addEventListener('click', () => onSelect(key));
    el.append(btn);
    return btn;
  });

  // Arrow-key navigation between tabs (and Home/End).
  el.addEventListener('keydown', (e) => {
    const idx = buttons.indexOf(document.activeElement);
    if (idx < 0) return;
    let next = null;
    if (e.key === 'ArrowRight' || e.key === 'ArrowDown') next = (idx + 1) % buttons.length;
    else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') next = (idx - 1 + buttons.length) % buttons.length;
    else if (e.key === 'Home') next = 0;
    else if (e.key === 'End') next = buttons.length - 1;
    if (next === null) return;
    e.preventDefault();
    buttons[next].focus();
    onSelect(buttons[next].dataset.key);
  });

  function setActive(key) {
    buttons.forEach((btn) => {
      const on = btn.dataset.key === key;
      btn.classList.toggle('active', on);
      btn.setAttribute('aria-selected', on ? 'true' : 'false');
      btn.tabIndex = on ? 0 : -1;
    });
  }

  return { el, setActive };
}
