// explainers.js — the concepts, taught IN CONTEXT on each structure's own tab.
//
// buildExplainers(structure, state, actions) returns an array of <section> elements.
// Every concept (atoms per cell, coordination, packing factor, r↔a) is explained using
// the CURRENT structure's own numbers, so APF is taught on the FCC tab with FCC's spheres,
// on the BCC tab with BCC's, and so on. Jargon words carry a glossary info button via term().

import { infoButton, term } from '../ui/infoButton.js';

// Tiny DOM helper: el('p', 'cls', 'text', term(...), ...) — children may be strings or nodes.
function el(tag, className, ...children) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  for (const c of children) if (c != null) node.append(c);
  return node;
}

function section(title, ...body) {
  return el('section', 'sc-section', el('h3', 'sc-section__title', title), ...body);
}

const pct = (apf) => `${(apf * 100).toFixed(1)}%`;

// A short remark tying coordination number to how tightly the structure packs.
const CN_NOTE = {
  6: 'Six is on the low side, which is a big part of why simple cubic leaves so much empty space.',
  8: 'The central atom gives every atom eight neighbours — more than simple cubic, so it packs tighter.',
  12: 'Twelve is the most neighbours equal-sized spheres can possibly have, which is exactly why this is one of the tightest packings there is.',
};

export function buildExplainers(structure, state, actions) {
  const name = structure.fullName;
  const emptyPct = pct(1 - structure.apf);

  // 1) What's in the box -------------------------------------------------
  const whatsInside = section(
    'What you’re looking at',
    el('p', null,
      'This box is the ', term('unit-cell'), ' — the smallest chunk that, repeated over and over, builds the whole crystal. ',
      `Counted carefully it holds `, el('strong', null, `${structure.atomsPerCell} `),
      structure.atomsPerCell === 1 ? 'atom' : 'atoms', ' ', term('atoms-per-cell', 'per cell'), '. ',
      'You may see more balls than that: atoms sitting on a corner or a face are shared with the neighbouring boxes, so each only counts as a fraction here.',
    ),
  );

  // 2) Coordination ------------------------------------------------------
  const coordination = section(
    'How many neighbours each atom has',
    el('p', null,
      `In ${name}, every atom is touched by `, el('strong', null, `${structure.coordination}`),
      ' others — that count is its ', term('coordination-number'), '. ',
      CN_NOTE[structure.coordination] ?? '',
    ),
  );

  // 3) Where atoms touch → r↔a ------------------------------------------
  const touching = section(
    'Where the atoms touch',
    el('p', null,
      'Imagine the atoms growing until they bump into each other. In ', `${name} `,
      'they first touch ', el('strong', null, structure.touchPlain), '. ',
      'Working out that geometry gives the exact link between the ', term('atomic-radius'),
      ' and the ', term('lattice-parameter'), ':',
    ),
    el('p', 'formula', structure.contact),
  );

  // 4) Packing factor — the centrepiece, tied to the hard-sphere view ----
  const inHardSphere = state.mode === 'hard-sphere';
  const tryBtn = el('button', 'try-btn', inHardSphere
    ? '← Back to the ball-and-stick view'
    : 'Show me in the hard-sphere view →');
  tryBtn.type = 'button';
  tryBtn.addEventListener('click', () =>
    actions.setMode(inHardSphere ? 'ball-stick' : 'hard-sphere'));

  const packing = section(
    'How full is the box? (packing factor)',
    el('p', null,
      'The ', term('atomic-packing-factor'), ' is the fraction of this box that is actually solid atom rather than empty gap. ',
      `For ${name} it is `, el('strong', null, `${pct(structure.apf)}`),
      ` — so roughly ${emptyPct} of the box is empty space between the atoms.`,
    ),
    el('p', null,
      inHardSphere
        ? 'You’re in the hard-sphere view right now: the atoms have grown until they just touch, and every gap you can see between them adds up to exactly that empty space.'
        : 'Want to see it? ',
      inHardSphere ? null : el('span', null, 'Switch to the ', term('hard-sphere'),
        ' view — the atoms grow until they touch, and the gaps left over are exactly that empty space.'),
    ),
    tryBtn,
  );

  return [whatsInside, coordination, touching, packing];
}
