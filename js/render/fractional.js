// fractional.js — the "fractional atoms" view: clip each atom to the portion inside the
// unit cell, with solid (capped) cut faces so it reads as a textbook wedge.
//
// Driven entirely by the per-atom data builder.js stashed on each mesh:
//   atom.userData.wallsOn  — the cell walls this atom's centre sits on (THREE.Plane[])
//   group.userData.cellPlanes — all cell walls (for clipping the bonds)
//
// An atom is clipped only by the walls its centre lies on, so a cube corner (3 walls) →
// ⅛ wedge, a face (1 wall) → ½, an HCP corner (2 sides + 1 cap) → ⅙, and interior atoms
// (0 walls) stay whole. Because every clip wall passes through the atom centre, each cut
// is a great-circle disk — so a flat CircleGeometry cap, sectored by the atom's OTHER
// walls via clippingPlanes, fills the cut exactly (orthogonal or 120° corners alike).
//
// Caps are children of the atom mesh, so the hard-sphere morph (which scales the atom)
// scales the caps with it. Turning the view OFF restores the original shared materials and
// hides the caps, leaving the scene byte-for-byte identical to the non-fractional view.

import * as THREE from 'three';

const Z_AXIS = new THREE.Vector3(0, 0, 1);

export function setFractional(group, on) {
  const atoms = group.getObjectByName('atoms');
  const bonds = group.getObjectByName('bonds');
  for (const atom of atoms.children) setAtom(atom, on);
  setBondClipping(bonds, on ? group.userData.cellPlanes : null);
}

function setAtom(atom, on) {
  const walls = atom.userData.wallsOn || [];
  if (walls.length === 0) return; // interior atom — always whole, never clipped or capped

  if (on) {
    atom.material = clipMaterial(atom, walls);
    for (const cap of buildCaps(atom, walls)) cap.visible = true;
  } else {
    if (atom.userData.baseMat) atom.material = atom.userData.baseMat;
    for (const cap of atom.userData.caps || []) cap.visible = false;
  }
}

// A clone of the atom's shared material, clipped to the walls it sits on (cached).
function clipMaterial(atom, walls) {
  if (!atom.userData.baseMat) atom.userData.baseMat = atom.material;
  if (!atom.userData.clipMat) {
    const mat = atom.userData.baseMat.clone();
    mat.clippingPlanes = walls;
    atom.userData.clipMat = mat;
  }
  return atom.userData.clipMat;
}

// One flat cap per wall, lying in that wall's plane, sectored by the sibling walls (cached).
function buildCaps(atom, walls) {
  if (atom.userData.caps) return atom.userData.caps;
  const radius = atom.geometry.parameters.radius; // matches the sphere; scales with the morph
  const base = atom.userData.baseMat || atom.material;

  atom.userData.caps = walls.map((wall) => {
    const mat = base.clone();
    mat.side = THREE.DoubleSide;
    mat.clippingPlanes = walls.filter((w) => w !== wall); // clip the disk down to its sector
    const cap = new THREE.Mesh(new THREE.CircleGeometry(radius, 48), mat);
    cap.quaternion.setFromUnitVectors(Z_AXIS, wall.normal.clone()); // lie in the wall plane
    cap.visible = false;
    atom.add(cap);
    return cap;
  });
  return atom.userData.caps;
}

// Clip the bonds to the cell too, so only their in-cell portion shows (null = no clipping).
function setBondClipping(bonds, planes) {
  for (const bond of bonds.children) {
    bond.material.clippingPlanes = planes && planes.length ? planes : null;
  }
}
