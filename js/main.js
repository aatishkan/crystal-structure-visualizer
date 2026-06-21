// main.js — app entry for the fullscreen-viewer design.
//
// The 3D viewer is the product. Everything else is a quiet overlay: a structure dropdown,
// a corner HUD readout, a control bar (hero hard-sphere toggle + edges/bonds/spin), and a
// collapsible "Explain this" drawer. The hard-sphere toggle is animated: atoms grow until
// they touch (the morph), so packing density is something you SEE, not read.

import { createScene } from './render/scene.js';
import { STRUCTURES, STRUCTURE_ORDER } from './data/structures.js';
import { buildStructure, runAPFSelfCheck } from './render/builder.js';
import { setFractional } from './render/fractional.js';
import { createStructureSelect } from './ui/structureSelect.js';
import { createHUD } from './ui/hud.js';
import { createViewerControls } from './ui/viewerControls.js';
import { createExplainPanel } from './ui/explainPanel.js';

// Sanity-check the physics once at startup (logs a table; asserts in the console).
runAPFSelfCheck(STRUCTURES);

const state = {
  structure: 'FCC',
  mode: 'ball-stick',   // 'ball-stick' | 'hard-sphere'
  edges: true,
  bonds: true,
  rotate: false,
  fractional: false,    // show only each atom's in-cell share; persists across switches
};

// ---- shared 3D viewer (existing engine, unchanged) ----
const view = createScene(document.getElementById('viewer'));

// ---- morph state: 0 = ball-and-stick, 1 = hard-sphere ----
let morphT = 0;
let morphRAF = null;
let currentGroup = null;

// ---- components ----
const picker = createStructureSelect(STRUCTURE_ORDER, STRUCTURES, selectStructure);
document.getElementById('picker-slot').append(picker.el);

const hud = createHUD();
document.getElementById('hud-slot').append(hud.el);

const controls = createViewerControls({ onChange });
const explain = createExplainPanel({ actions: { setMode } });

const controlSlot = document.getElementById('control-slot');
controlSlot.append(controls.el, explain.trigger);
document.body.append(explain.drawer);

// ---------------------------------------------------------------------------
// Morph: scale every atom from BALL_RADIUS up to its contact radius, fade bonds.
// ---------------------------------------------------------------------------
function applyMorph() {
  if (!currentGroup) return;
  const contactScale = currentGroup.userData.contactScale;
  const scale = 1 + (contactScale - 1) * morphT;

  for (const atom of currentGroup.getObjectByName('atoms').children) {
    atom.scale.setScalar(scale);
  }
  // Bonds fade out as the spheres grow (shared material → set once is enough).
  const bonds = currentGroup.getObjectByName('bonds');
  if (bonds.children.length) bonds.children[0].material.opacity = 1 - morphT;
}

const easeOutCubic = (t) => 1 - (1 - t) ** 3;

function animateMorphTo(target) {
  if (morphRAF) cancelAnimationFrame(morphRAF);
  const from = morphT;
  const start = performance.now();
  const duration = 450;
  function step(now) {
    const t = Math.min(1, (now - start) / duration);
    morphT = from + (target - from) * easeOutCubic(t);
    applyMorph();
    morphRAF = t < 1 ? requestAnimationFrame(step) : null;
  }
  morphRAF = requestAnimationFrame(step);
}

// ---------------------------------------------------------------------------
// Build / rebuild the 3D structure (on structure change — no morph animation).
// ---------------------------------------------------------------------------
function buildViewer() {
  view.contentGroup.clear();
  currentGroup = buildStructure(STRUCTURES[state.structure]);
  view.contentGroup.add(currentGroup);
  currentGroup.getObjectByName('edges').visible = state.edges;
  currentGroup.getObjectByName('bonds').visible = state.bonds;
  view.setAutoRotate(state.rotate);

  // Snap to the current mode (so switching structure while in hard-sphere stays hard).
  if (morphRAF) { cancelAnimationFrame(morphRAF); morphRAF = null; }
  morphT = state.mode === 'hard-sphere' ? 1 : 0;
  applyMorph();

  // Re-apply the fractional view to the freshly built group (toggle persists across switches).
  setFractional(currentGroup, state.fractional);
}

function refreshOverlays() {
  controls.sync(state);
  hud.update(STRUCTURES[state.structure], state.mode,
    state.fractional ? currentGroup.userData.shares : null);
  explain.render(STRUCTURES[state.structure], state);
}

// ---- structure dropdown ----
function selectStructure(key) {
  state.structure = key;
  picker.setValue(key);
  buildViewer();
  refreshOverlays();
}

// ---- control-bar changes (mode / edges / bonds / spin) ----
function onChange(patch) {
  const prevMode = state.mode;
  Object.assign(state, patch);

  if ('edges' in patch) currentGroup.getObjectByName('edges').visible = state.edges;
  if ('bonds' in patch) currentGroup.getObjectByName('bonds').visible = state.bonds;
  if ('rotate' in patch) view.setAutoRotate(state.rotate);
  if ('fractional' in patch) setFractional(currentGroup, state.fractional);
  if ('mode' in patch && patch.mode !== prevMode) {
    animateMorphTo(state.mode === 'hard-sphere' ? 1 : 0);
  }
  refreshOverlays();
}

function setMode(mode) {
  onChange({ mode });
}

selectStructure(state.structure);
