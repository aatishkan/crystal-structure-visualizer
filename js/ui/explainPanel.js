// explainPanel.js — the collapsible "Explain this" drawer.
//
// This is where the words live now: collapsed by default, it slides out (from the right
// on desktop, up as a bottom sheet on mobile) and reuses the existing per-structure
// explainer sections (content/explainers.js) and glossary info buttons — the same content
// that used to be center stage, moved out of the way for the user who wants it.
//
// createExplainPanel({ actions }) -> { trigger, drawer, render(structure, state), close }.

import { buildExplainers } from '../content/explainers.js';

const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);

export function createExplainPanel({ actions }) {
  // Trigger button (placed in the control bar by main.js).
  const trigger = document.createElement('button');
  trigger.type = 'button';
  trigger.className = 'explain-toggle';
  trigger.setAttribute('aria-expanded', 'false');
  trigger.setAttribute('aria-controls', 'explain-drawer');
  trigger.innerHTML = 'Explain this <span aria-hidden="true">▸</span>';

  // The drawer itself.
  const drawer = document.createElement('aside');
  drawer.id = 'explain-drawer';
  drawer.className = 'explain-drawer';
  drawer.setAttribute('aria-label', 'Explanation');
  drawer.setAttribute('aria-hidden', 'true');
  drawer.innerHTML = `
    <header class="explain-drawer__head">
      <h2 class="explain-drawer__title"></h2>
      <button type="button" class="explain-drawer__close" aria-label="Close explanation">&times;</button>
    </header>
    <div class="explain-drawer__body"></div>
  `;

  const titleEl = drawer.querySelector('.explain-drawer__title');
  const bodyEl = drawer.querySelector('.explain-drawer__body');
  const closeBtn = drawer.querySelector('.explain-drawer__close');

  let open = false;

  function setOpen(next) {
    open = next;
    drawer.classList.toggle('open', open);
    drawer.setAttribute('aria-hidden', open ? 'false' : 'true');
    trigger.setAttribute('aria-expanded', open ? 'true' : 'false');
    trigger.classList.toggle('active', open);
    if (open) {
      closeBtn.focus();
    } else {
      trigger.focus();
    }
  }

  trigger.addEventListener('click', () => setOpen(!open));
  closeBtn.addEventListener('click', () => setOpen(false));
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && open) setOpen(false);
  });

  function render(structure, state) {
    titleEl.textContent = `${cap(structure.fullName)} · ${structure.key}`;
    bodyEl.replaceChildren(
      ...buildExplainers(structure, state, actions),
      buildExamples(structure),
    );
    bodyEl.scrollTop = 0;
  }

  return {
    trigger,
    drawer,
    render,
    close: () => setOpen(false),
  };
}

function buildExamples(structure) {
  const section = document.createElement('section');
  section.className = 'sc-section examples';

  const title = document.createElement('h3');
  title.className = 'sc-section__title';
  title.textContent = 'Real materials with this structure';
  section.append(title);

  const list = document.createElement('ul');
  list.className = 'example-list';
  for (const ex of structure.examples) {
    const li = document.createElement('li');
    li.innerHTML = `<span class="example__sym">${ex.symbol}</span> <span class="example__name">${ex.name}</span>`;
    list.append(li);
  }
  section.append(list);
  return section;
}
