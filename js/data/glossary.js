// glossary.js — the single source of truth for jargon.
//
// Every term that appears anywhere in the UI is defined ONCE here, in plain language
// for a first-time student. The info buttons (ui/infoButton.js) read straight from this
// object, so a definition written here shows up identically everywhere it's referenced.
//
// Shape: id -> { term, symbol?, plain }
//   term   — the human-readable name shown in the popover heading
//   symbol — optional short symbol (e.g. "a", "r") shown as a chip
//   plain  — the definition, no assumed vocabulary, concrete and friendly

export const GLOSSARY = {
  'unit-cell': {
    term: 'Unit cell',
    plain:
      'The smallest repeating box that builds the whole crystal. Think of one floor tile that, copied over and over, tiles an entire floor — the unit cell is that tile, but in 3D.',
  },

  'lattice-parameter': {
    term: 'Lattice parameter',
    symbol: 'a',
    plain:
      'The length of one edge of the unit cell — basically how big the repeating box is. We label it with the letter "a".',
  },

  'atomic-radius': {
    term: 'Atomic radius',
    symbol: 'r',
    plain:
      'How big one atom is, measured from its centre to its edge. We treat atoms as tiny spheres and label this "r".',
  },

  'atoms-per-cell': {
    term: 'Atoms per cell',
    plain:
      'How many whole atoms belong to one unit cell. Atoms sitting on a corner or face are shared with neighbouring cells, so each only counts as a fraction — that is why the total can differ from the number of balls you see.',
  },

  'coordination-number': {
    term: 'Coordination number',
    symbol: 'CN',
    plain:
      'The number of atoms touching any one atom — its nearest neighbours. A bigger number means each atom is more surrounded, which usually goes hand-in-hand with tighter packing.',
  },

  'atomic-packing-factor': {
    term: 'Atomic packing factor',
    symbol: 'APF',
    plain:
      'The fraction of the unit cell that is actually filled by atoms, with the rest being empty gaps. 0.74 means 74% solid and 26% empty space. Higher means the atoms are packed more efficiently.',
  },

  'ball-and-stick': {
    term: 'Ball-and-stick view',
    plain:
      'A way of drawing the cell with atoms as small balls and sticks linking each atom to its nearest neighbours. Good for seeing the geometry and which atoms connect to which.',
  },

  'hard-sphere': {
    term: 'Hard-sphere view',
    plain:
      'A way of drawing the cell where each atom grows until it just touches its neighbours, like real atoms packed together. The empty space left between the spheres is exactly what the packing factor measures.',
  },

  'close-packed': {
    term: 'Close-packed',
    plain:
      'Stacked as tightly as equal spheres can possibly go. Both face-centered cubic and hexagonal close-packed reach this limit, filling about 74% of space.',
  },
};
