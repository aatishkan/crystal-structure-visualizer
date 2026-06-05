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
  const group = new THREE.Group();
  group.userData.contactScale = (structure.rOverA * A) / BALL_RADIUS;

  // Atoms ---------------------------------------------------------------
  const atoms = new THREE.Group();
  atoms.name = 'atoms';
  const sphereGeo = new THREE.SphereGeometry(BALL_RADIUS, SPHERE_SEGMENTS, SPHERE_SEGMENTS);
  for (const { v, role } of positions) {
    const mesh = new THREE.Mesh(sphereGeo, atomMat[role]);
    mesh.position.copy(v);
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
