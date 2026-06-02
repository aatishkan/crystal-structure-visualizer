// structurePanel.js — renders the teaching column for one structure, from data.
//
// createStructurePanel({ actions }).render(structure, state) rebuilds the column:
// heading → key-number facts (with info buttons) → in-context explainers → real materials.
// Everything comes from the structure's data entry, so a new structure needs no UI changes.

import { infoButton } from './infoButton.js';
import { buildExplainers } from '../content/explainers.js';

const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);

export function createStructurePanel({ actions }) {
  const el = document.createElement('div');
  el.className = 'panel-content';

  function render(structure, state) {
    el.replaceChildren(
      buildHeader(structure),
      buildFacts(structure),
      ...buildExplainers(structure, state, actions),
      buildExamples(structure),
    );
    el.scrollTop = 0;
  }

  return { el, render };
}

function buildHeader(structure) {
  const header = document.createElement('header');
  header.className = 'sc-header';

  const title = document.createElement('h2');
  title.className = 'sc-title';
  title.textContent = cap(structure.fullName);

  const abbr = document.createElement('p');
  abbr.className = 'sc-abbr';
  abbr.textContent = `${structure.key} = ${structure.fullName}`;

  const summary = document.createElement('p');
  summary.className = 'sc-summary';
  summary.textContent = structure.summary;

  header.append(title, abbr, summary);
  return header;
}

function buildFacts(structure) {
  const wrap = document.createElement('div');
  wrap.className = 'facts';

  wrap.append(
    fact('atoms-per-cell', 'Atoms per cell', String(structure.atomsPerCell)),
    fact('coordination-number', 'Coordination number', String(structure.coordination)),
    fact('atomic-packing-factor', 'Packing factor',
      `${(structure.apf * 100).toFixed(1)}%`),
  );
  return wrap;
}

function fact(termId, labelText, value) {
  const item = document.createElement('div');
  item.className = 'fact';

  const label = document.createElement('div');
  label.className = 'fact__label';
  label.append(labelText, infoButton(termId));

  const val = document.createElement('div');
  val.className = 'fact__value';
  val.textContent = value;

  item.append(val, label);
  return item;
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
