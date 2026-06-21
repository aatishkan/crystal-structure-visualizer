// builder.js — turns a structure descriptor (from structures.js) into Three.js meshes.
//
// Produces three sub-groups so the UI can toggle them independently:
//   atoms  — spheres (radius depends on display mode)
//   bonds  — cylinders between nearest-neighbour pairs (ball-and-stick only)
//   edges  — the unit-cell outline (cube or hexagonal prism)
//
// Physics note: in HARD-SPHERE mode the sphere radius is the TRUE contact radius
// r = rOverA · a, so spheres touch exactly along the correct direction and the empty
// space you see equals the atomic packing factor. In BALL-AND-STICK mode atoms use a
// small fixed radius purely to show geometry.

import * as THREE from 'three';

// Accent colors — mirror of the CSS custom properties in css/styles.css.
const COLOR = {
  corner: 0x5b8def,    // cool blue — corner / shared atoms
  defining: 0xe8913a,  // warm amber — body / face / interior atoms
  bond: 0x6a7686,
  edge: 0x46546a,
};

const A = 1;                 // lattice parameter in scene units; everything scales off this
const BALL_RADIUS = 0.18 * A; // ball-and-stick atom radius
const BOND_RADIUS = 0.045 * A;
const NN_TOL = 0.04;          // relative tolerance for "is this a nearest-neighbour pair"

const SPHERE_SEGMENTS = 40;

// Reusable materials (cheaper than one per mesh).
const atomMat = {
  corner: new THREE.MeshStandardMaterial({ color: COLOR.corner, metalness: 0.25, roughness: 0.45 }),
  defining: new THREE.MeshStandardMaterial({ color: COLOR.defining, metalness: 0.25, roughness: 0.45 }),
};
// transparent so the hard-sphere morph can fade bonds out (opacity tweened in main.js).
const bondMat = new THREE.MeshStandardMaterial({ color: COLOR.bond, metalness: 0.1, roughness: 0.7, transparent: true });
const edgeMat = new THREE.LineBasicMaterial({ color: COLOR.edge });

// ---------------------------------------------------------------------------
// Atom positions (centered on the origin so the cell sits in the middle).
// ---------------------------------------------------------------------------
function atomPositions(structure) {
  if (structure.lattice === 'cubic') {
    // Fractional sites → world, centered: world = (f - 0.5) · a.
    return structure.sites.map(({ pos, role }) => ({
      v: new THREE.Vector3(pos[0] - 0.5, pos[1] - 0.5, pos[2] - 0.5).multiplyScalar(A),
      role,
    }));
  }
  if (structure.lattice === 'hcp') {
    return hcpPositions(structure.cOverA);
  }
  throw new Error(`unknown lattice: ${structure.lattice}`);
}

// Hexagonal-prism HCP cell (6 atoms): 12 corners + 2 basal centers + 3 mid-layer.
// Verified: every nearest-neighbour distance comes out to exactly a (see contact rule).
function hcpPositions(cOverA) {
  const c = cOverA * A;
  const out = [];
  const half = c / 2;

  // 12 hexagon corners (circumradius a), top and bottom.
  for (let k = 0; k < 6; k++) {
    const th = (k * Math.PI) / 3; // 0°,60°,...,300°
    const x = A * Math.cos(th);
    const y = A * Math.sin(th);
    out.push({ v: new THREE.Vector3(x, +half, y), role: 'corner' });
    out.push({ v: new THREE.Vector3(x, -half, y), role: 'corner' });
  }

  // 2 basal face centers (top & bottom).
  out.push({ v: new THREE.Vector3(0, +half, 0), role: 'corner' });
  out.push({ v: new THREE.Vector3(0, -half, 0), role: 'corner' });

  // 3 mid-layer "B" atoms, in alternating triangular pockets at radius a/√3, z = 0.
  const rin = A / Math.sqrt(3);
  for (let k = 0; k < 3; k++) {
    const th = (Math.PI / 6) + (k * 2 * Math.PI) / 3; // 30°, 150°, 270°
    out.push({
      v: new THREE.Vector3(rin * Math.cos(th), 0, rin * Math.sin(th)),
      role: 'defining',
    });
  }
  return out;
}

// ---------------------------------------------------------------------------
// Bonds: connect every pair of drawn atoms separated by the contact distance.
// nnDist = 2·r = 2·rOverA·a — this is the touching distance, i.e. nearest neighbours.
// ---------------------------------------------------------------------------
function buildBonds(positions, structure) {
  const group = new THREE.Group();
  const nnDist = 2 * structure.rOverA * A;
  const lo = nnDist * (1 - NN_TOL);
  const hi = nnDist * (1 + NN_TOL);

  for (let i = 0; i < positions.length; i++) {
    for (let j = i + 1; j < positions.length; j++) {
      const d = positions[i].v.distanceTo(positions[j].v);
      if (d >= lo && d <= hi) {
        group.add(makeBond(positions[i].v, positions[j].v));
      }
    }
  }
  return group;
}

// A cylinder spanning p1→p2, oriented by rotating the default +Y axis onto the bond.
const Y_AXIS = new THREE.Vector3(0, 1, 0);
function makeBond(p1, p2) {
  const dir = new THREE.Vector3().subVectors(p2, p1);
  const len = dir.length();
  const geo = new THREE.CylinderGeometry(BOND_RADIUS, BOND_RADIUS, len, 16);
  const mesh = new THREE.Mesh(geo, bondMat);
  mesh.position.copy(p1).addScaledVector(dir, 0.5);
  mesh.quaternion.setFromUnitVectors(Y_AXIS, dir.normalize());
  return mesh;
}

// ---------------------------------------------------------------------------
// Unit-cell outline.
// ---------------------------------------------------------------------------
function buildEdges(structure) {
  if (structure.lattice === 'cubic') {
    const box = new THREE.BoxGeometry(A, A, A);
    const edges = new THREE.EdgesGeometry(box);
    box.dispose();
    return new THREE.LineSegments(edges, edgeMat);
  }
  // HCP: top hexagon + bottom hexagon + 6 vertical edges.
  const c = structure.cOverA * A;
  const half = c / 2;
  const corners = [];
  for (let k = 0; k < 6; k++) {
    const th = (k * Math.PI) / 3;
    corners.push([A * Math.cos(th), A * Math.sin(th)]);
  }
  const pts = [];
  const ring = (z) => {
    for (let k = 0; k < 6; k++) {
      const [x1, y1] = corners[k];
      const [x2, y2] = corners[(k + 1) % 6];
      pts.push(x1, z, y1, x2, z, y2);
    }
  };
  ring(+half);
  ring(-half);
  for (let k = 0; k < 6; k++) {
    const [x, y] = corners[k];
    pts.push(x, +half, y, x, -half, y);
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3));
  return new THREE.LineSegments(geo, edgeMat);
}

// ---------------------------------------------------------------------------
// Fractional-atoms support: unit-cell wall planes + the exact in-cell fraction.
//
// The "fractional atoms" view clips each atom to the cell. Both the clipping AND the
// arithmetic readout come from the SAME wall set, so the number and the wedge can't
// disagree. Fractions are derived in closed form — never hardcoded, never sampled.
// ---------------------------------------------------------------------------

// The cell's bounding walls as THREE.Plane (inward-pointing normals), from geometry.
function cellWalls(structure) {
  const walls = [];
  if (structure.lattice === 'cubic') {
    const h = A / 2;
    for (const f of [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]]) {
      // wall at +f·h has inward normal -f; constant h so the plane passes through f·h
      walls.push(new THREE.Plane(new THREE.Vector3(-f[0], -f[1], -f[2]), h));
    }
    return walls;
  }
  if (structure.lattice === 'hcp') {
    const apothem = A * Math.cos(Math.PI / 6);          // centre→side distance
    for (let m = 0; m < 6; m++) {
      const phi = Math.PI / 6 + (m * Math.PI) / 3;       // 30°,90°,…,330° (edge midpoints)
      walls.push(new THREE.Plane(new THREE.Vector3(-Math.cos(phi), 0, -Math.sin(phi)), apothem));
    }
    const hc = (structure.cOverA * A) / 2;
    walls.push(new THREE.Plane(new THREE.Vector3(0, -1, 0), hc)); // top cap
    walls.push(new THREE.Plane(new THREE.Vector3(0, 1, 0), hc));  // bottom cap
    return walls;
  }
  throw new Error(`cellWalls: unknown lattice ${structure.lattice}`);
}

const WALL_EPS = 1e-6;

// The walls a point sits exactly on (its centre lies in the plane).
function wallsAt(point, walls) {
  return walls.filter((w) => Math.abs(w.distanceToPoint(point)) < WALL_EPS);
}

// Solid angle (steradians) of the in-cell cone formed by these inward wall normals.
// Closed form for 0–3 walls — cube and hexagonal-prism vertices are 3-valent, so this
// covers every atom in these cells (and fails loudly if a future cell needs more).
function coneSolidAngle(normals) {
  const n = normals.length;
  const TAU = 2 * Math.PI;
  if (n === 0) return 2 * TAU;        // 4π — whole sphere (interior atom)
  if (n === 1) return TAU;            // 2π — hemisphere (face)
  const ang = (a, b) => a.angleTo(b);
  if (n === 2) return TAU - 2 * ang(normals[0], normals[1]);  // wedge (edge)
  if (n === 3) {
    // spherical excess of the triangle = 2π − Σ(pairwise normal angles)
    return TAU - (ang(normals[0], normals[1]) + ang(normals[0], normals[2]) + ang(normals[1], normals[2]));
  }
  throw new Error(`coneSolidAngle: ${n}-wall vertex unsupported (non 3-valent)`);
}

// In-cell visible fraction of an atom whose centre sits on `wallsOn`.
function atomFraction(wallsOn) {
  return coneSolidAngle(wallsOn.map((w) => w.normal)) / (4 * Math.PI);
}

const gcd = (a, b) => (b ? gcd(b, a % b) : a);
const FRACTION_GLYPH = {
  '1/8': '⅛', '1/6': '⅙', '1/4': '¼', '1/3': '⅓', '3/8': '⅜',
  '1/2': '½', '5/8': '⅝', '2/3': '⅔', '3/4': '¾',
};

// Exact rational recognition (tight ε) → glyph; null for a whole atom; decimal otherwise.
// This is exact recognition, not nearest-fraction snapping (a wrong value won't match).
function fractionLabel(f) {
  if (Math.abs(f - 1) < 1e-9) return null;
  for (let q = 2; q <= 12; q++) {
    const p = Math.round(f * q);
    if (p >= 1 && Math.abs(f - p / q) < 1e-9) {
      const g = gcd(p, q);
      const key = `${p / g}/${q / g}`;
      return FRACTION_GLYPH[key] || key;
    }
  }
  return f.toFixed(3);
}

// Build the "8 × ⅛ + 6 × ½ = 4" string from the actual atoms, grouped by their fraction.
function sharesBreakdown(positions, walls, atomsPerCell) {
  const groups = new Map(); // fraction → { f, count }
  let total = 0;
  for (const { v } of positions) {
    const f = atomFraction(wallsAt(v, walls));
    total += f;
    const key = f.toFixed(6);
    if (!groups.has(key)) groups.set(key, { f, count: 0 });
    groups.get(key).count += 1;
  }
  console.assert(Math.abs(total - atomsPerCell) < 1e-6,
    `fractional shares sum ${total} ≠ atoms/cell ${atomsPerCell}`);
  const terms = [...groups.values()]
    .sort((a, b) => a.f - b.f)
    .map(({ f, count }) => {
      const label = fractionLabel(f);
      return label ? `${count} × ${label}` : `${count}`;
    });
  return `${terms.join(' + ')} = ${atomsPerCell}`;
}

// ---------------------------------------------------------------------------
// Public: build the full structure group.
//
// Atoms are always built at the small BALL_RADIUS. The ball-and-stick ↔ hard-sphere
// MORPH is done at runtime (main.js) by scaling each atom mesh up to its contact radius
// — group.userData.contactScale is that target scale (uniform per structure, since the
// contact radius rOverA·a and BALL_RADIUS are both proportional to a). This keeps the
// physics identical to before while letting the toggle animate.
// ---------------------------------------------------------------------------
export function buildStructure(structure) {
  const positions = atomPositions(structure);
  const walls = cellWalls(structure);
  const group = new THREE.Group();
  group.userData.contactScale = (structure.rOverA * A) / BALL_RADIUS;
  // For the fractional-atoms view (read by render/fractional.js + the HUD).
  group.userData.cellPlanes = walls;
  group.userData.shares = sharesBreakdown(positions, walls, structure.atomsPerCell);

  // Atoms ---------------------------------------------------------------
  const atoms = new THREE.Group();
  atoms.name = 'atoms';
  const sphereGeo = new THREE.SphereGeometry(BALL_RADIUS, SPHERE_SEGMENTS, SPHERE_SEGMENTS);
  for (const { v, role } of positions) {
    const mesh = new THREE.Mesh(sphereGeo, atomMat[role]);
    mesh.position.copy(v);
    // Stashed so the fractional view can clip/cap this atom by the walls it sits on.
    mesh.userData.role = role;
    mesh.userData.wallsOn = wallsAt(v, walls);
    atoms.add(mesh);
  }
  group.add(atoms);

  // Bonds (geometry always built; visibility controlled by UI + mode) ---
  const bonds = buildBonds(positions, structure);
  bonds.name = 'bonds';
  group.add(bonds);

  // Cell edges ----------------------------------------------------------
  const edges = buildEdges(structure);
  edges.name = 'edges';
  group.add(edges);

  return group;
}

// ---------------------------------------------------------------------------
// APF self-check — recompute packing factor from geometry and compare to the
// published constant. Logs a table to the console; throws nothing, just asserts.
// ---------------------------------------------------------------------------
export function runAPFSelfCheck(structures) {
  const rows = [];
  for (const s of Object.values(structures)) {
    const r = s.rOverA;                 // with a = 1
    const atomVol = s.atomsPerCell * (4 / 3) * Math.PI * r ** 3;
    const cellVol = s.lattice === 'cubic'
      ? 1
      : ((3 * Math.sqrt(3)) / 2) * s.cOverA;  // hexagon area (R=1) × c
    const computed = atomVol / cellVol;
    const ok = Math.abs(computed - s.apf) < 0.005;
    console.assert(ok, `APF mismatch for ${s.key}: computed ${computed.toFixed(3)} vs ${s.apf}`);
    rows.push({ structure: s.key, published: s.apf, computed: +computed.toFixed(4), ok });
  }
  console.table(rows);
  return rows;
}
