// main.js — app entry. Owns the single source of truth (state), wires the UI to the
// scene, and rebuilds the structure whenever state changes.

import { createScene } from './render/scene.js';
import { STRUCTURES } from './data/structures.js';
import { buildStructure, runAPFSelfCheck } from './render/builder.js';
import { createUI } from './ui.js';

// Sanity-check the physics once at startup (logs a table; asserts in the console).
runAPFSelfCheck(STRUCTURES);

const state = {
  structure: 'BCC',     // start on BCC: clearest "corner vs defining" teaching cue
  mode: 'ball-stick',   // 'ball-stick' | 'hard-sphere'
  edges: true,
  bonds: true,
  rotate: false,
};

const viewport = document.getElementById('viewport');
const view = createScene(viewport);
const ui = createUI({ onChange });

// Rebuild the 3D structure and refresh the panel to match `state`.
function rebuild() {
  const structure = STRUCTURES[state.structure];

  // Clear the previous structure group.
  view.contentGroup.clear();

  // Build and add the new one.
  const group = buildStructure(structure, state.mode);
  group.getObjectByName('edges').visible = state.edges;
  // Bonds only make sense in ball-and-stick mode.
  group.getObjectByName('bonds').visible = state.bonds && state.mode === 'ball-stick';
  view.contentGroup.add(group);

  view.setAutoRotate(state.rotate);
  ui.syncControls(state);
  ui.updateReadout(structure);
}

// Single change handler: merge the patch, then rebuild.
function onChange(patch) {
  Object.assign(state, patch);
  rebuild();
}

rebuild();
