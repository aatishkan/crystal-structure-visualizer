// structures.js — PURE DATA for the four metallic crystal structures.
//
// No Three.js here. Every number is a physical fact (verified, not approximated):
//   - atomsPerCell : atoms belonging to one conventional unit cell
//   - coordination : nearest-neighbour count (CN)
//   - apf          : atomic packing factor (published value)
//   - rOverA       : contact radius r as a fraction of the lattice parameter a,
//                    derived from the touching direction (so 2·rOverA = nn-distance/a)
//   - contact      : human-readable touching relation
//   - examples     : real elements that adopt the structure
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
    lattice: 'cubic',
    atomsPerCell: 1,
    coordination: 6,
    apf: 0.524,
    rOverA: 1 / 2,                 // 2r = a  (atoms touch along the cube edge)
    contact: '2r = a  (cube edge)',
    examples: ['α-Po'],
    definingNote: '(none — corners only)',
    sites: CUBE_CORNERS.map((pos) => ({ pos, role: 'corner' })),
  },

  BCC: {
    key: 'BCC',
    name: 'Body-Centered Cubic',
    lattice: 'cubic',
    atomsPerCell: 2,
    coordination: 8,
    apf: 0.680,
    rOverA: SQRT3 / 4,             // 4r = a√3  (touch along the body diagonal)
    contact: '4r = a√3  (body diagonal)',
    examples: ['Fe-α', 'Cr', 'W'],
    definingNote: '(body centre)',
    sites: [
      ...CUBE_CORNERS.map((pos) => ({ pos, role: 'corner' })),
      { pos: [0.5, 0.5, 0.5], role: 'defining' },
    ],
  },

  FCC: {
    key: 'FCC',
    name: 'Face-Centered Cubic',
    lattice: 'cubic',
    atomsPerCell: 4,
    coordination: 12,
    apf: 0.740,
    rOverA: SQRT2 / 4,             // 4r = a√2  (touch along the face diagonal)
    contact: '4r = a√2  (face diagonal)',
    examples: ['Al', 'Cu', 'Au', 'Ni'],
    definingNote: '(face centres)',
    sites: [
      ...CUBE_CORNERS.map((pos) => ({ pos, role: 'corner' })),
      ...FACE_CENTERS.map((pos) => ({ pos, role: 'defining' })),
    ],
  },

  HCP: {
    key: 'HCP',
    name: 'Hexagonal Close-Packed',
    lattice: 'hcp',
    atomsPerCell: 6,              // hexagonal-prism convention
    coordination: 12,
    apf: 0.740,
    rOverA: 1 / 2,                // 2r = a  (atoms touch in the close-packed plane)
    cOverA: 1.633,               // ideal c/a for touching hard spheres = √(8/3)
    contact: '2r = a · ideal c/a = 1.633',
    examples: ['Mg', 'Zn', 'Ti'],
    definingNote: '(mid-layer atoms)',
    // HCP atom positions are generated geometrically in builder.js from a, c.
  },
};

export const STRUCTURE_ORDER = ['SC', 'BCC', 'FCC', 'HCP'];
