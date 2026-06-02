// structures.js — PURE DATA for the four metallic crystal structures.
//
// No Three.js here. Every number is a physical fact (verified, not approximated):
//   - atomsPerCell : atoms belonging to one conventional unit cell
//   - coordination : nearest-neighbour count (CN)
//   - apf          : atomic packing factor (published value)
//   - rOverA       : contact radius r as a fraction of the lattice parameter a,
//                    derived from the touching direction (so 2·rOverA = nn-distance/a)
//   - contact      : precise touching relation (formula)
//   - examples     : real materials that adopt the structure ({ symbol, name })
//
// Plain-language fields (fullName, summary, touchPlain) feed the student-facing UI.
// They never change the physics — the numbers above stay exactly as verified.
//
// Atom *positions* are generated in builder.js from these descriptors. We tag each
// site as 'corner' (shared / cube-corner / hexagon-corner) or 'defining' (the atom
// that distinguishes the structure: body centre, face centres, or the HCP mid-layer).

const SQRT3 = Math.sqrt(3);
const SQRT2 = Math.sqrt(2);

// All eight cube corners, in fractional coordinates.
const CUBE_CORNERS = [
  [0, 0, 0], [1, 0, 0], [0, 1, 0], [0, 0, 1],
  [1, 1, 0], [1, 0, 1], [0, 1, 1], [1, 1, 1],
];

// The six cube-face centres.
const FACE_CENTERS = [
  [0.5, 0.5, 0], [0.5, 0.5, 1],   // ±z faces
  [0.5, 0, 0.5], [0.5, 1, 0.5],   // ±y faces
  [0, 0.5, 0.5], [1, 0.5, 0.5],   // ±x faces
];

export const STRUCTURES = {
  SC: {
    key: 'SC',
    name: 'Simple Cubic',
    fullName: 'simple cubic',
    summary:
      'The simplest way to stack atoms: one at each of the eight corners of a cube, with nothing in between. It leaves so much empty space that almost no real metal uses it.',
    lattice: 'cubic',
    atomsPerCell: 1,
    coordination: 6,
    apf: 0.524,
    rOverA: 1 / 2,                 // 2r = a  (atoms touch along the cube edge)
    contact: '2r = a  (cube edge)',
    touchPlain: 'straight along each edge of the cube',
    examples: [{ symbol: 'α-Po', name: 'Polonium (α form)' }],
    definingNote: '(none — corners only)',
    sites: CUBE_CORNERS.map((pos) => ({ pos, role: 'corner' })),
  },

  BCC: {
    key: 'BCC',
    name: 'Body-Centered Cubic',
    fullName: 'body-centered cubic',
    summary:
      'A cube with an atom at each corner plus one extra atom sitting right in the middle. That central atom props the structure open and lets it pack noticeably tighter than simple cubic.',
    lattice: 'cubic',
    atomsPerCell: 2,
    coordination: 8,
    apf: 0.680,
    rOverA: SQRT3 / 4,             // 4r = a√3  (touch along the body diagonal)
    contact: '4r = a√3  (body diagonal)',
    touchPlain: 'along the long diagonal that cuts corner-to-corner through the centre of the cube',
    examples: [
      { symbol: 'Fe-α', name: 'Iron (α, the everyday form)' },
      { symbol: 'Cr', name: 'Chromium' },
      { symbol: 'W', name: 'Tungsten' },
    ],
    definingNote: '(body centre)',
    sites: [
      ...CUBE_CORNERS.map((pos) => ({ pos, role: 'corner' })),
      { pos: [0.5, 0.5, 0.5], role: 'defining' },
    ],
  },

  FCC: {
    key: 'FCC',
    name: 'Face-Centered Cubic',
    fullName: 'face-centered cubic',
    summary:
      'A cube with atoms at the eight corners and one in the middle of each of the six faces. This is one of the two tightest ways to stack equal spheres — there is no way to fit more in.',
    lattice: 'cubic',
    atomsPerCell: 4,
    coordination: 12,
    apf: 0.740,
    rOverA: SQRT2 / 4,             // 4r = a√2  (touch along the face diagonal)
    contact: '4r = a√2  (face diagonal)',
    touchPlain: 'along the diagonal drawn across each face of the cube',
    examples: [
      { symbol: 'Al', name: 'Aluminium' },
      { symbol: 'Cu', name: 'Copper' },
      { symbol: 'Au', name: 'Gold' },
      { symbol: 'Ni', name: 'Nickel' },
    ],
    definingNote: '(face centres)',
    sites: [
      ...CUBE_CORNERS.map((pos) => ({ pos, role: 'corner' })),
      ...FACE_CENTERS.map((pos) => ({ pos, role: 'defining' })),
    ],
  },

  HCP: {
    key: 'HCP',
    name: 'Hexagonal Close-Packed',
    fullName: 'hexagonal close-packed',
    summary:
      'Atoms stacked in close-packed layers in a repeating A-B-A-B pattern, which gives the cell a hexagonal shape. It packs exactly as tightly as face-centered cubic — the two are different answers to the same "how do I stack spheres tightest" question.',
    lattice: 'hcp',
    atomsPerCell: 6,              // hexagonal-prism convention
    coordination: 12,
    apf: 0.740,
    rOverA: 1 / 2,                // 2r = a  (atoms touch in the close-packed plane)
    cOverA: 1.633,               // ideal c/a for touching hard spheres = √(8/3)
    contact: '2r = a · ideal c/a = 1.633',
    touchPlain: 'side-by-side with their neighbours within each flat close-packed layer',
    examples: [
      { symbol: 'Mg', name: 'Magnesium' },
      { symbol: 'Zn', name: 'Zinc' },
      { symbol: 'Ti', name: 'Titanium' },
    ],
    definingNote: '(mid-layer atoms)',
    // HCP atom positions are generated geometrically in builder.js from a, c.
  },
};

export const STRUCTURE_ORDER = ['SC', 'BCC', 'FCC', 'HCP'];
