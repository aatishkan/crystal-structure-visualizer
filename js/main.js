// main.js — app entry. One shared 3D viewer; tabs swap the active structure, and each
// tab's teaching content + density indicator update to match. Single source of truth = state.

import { createScene } from './render/scene.js';
import { STRUCTURES, STRUCTURE_ORDER } from './data/structures.js';
import { buildStructure, runAPFSelfCheck } from './render/builder.js';
import { createTabs } from './ui/tabs.js';
import { createViewerControls } from './ui/viewerControls.js';
import { createDensityBar } from './ui/densityBar.js';
import { createStructurePanel } from './ui/structurePanel.js';

// Sanity-check the physics once at startup (logs a table; asserts in the console).
runAPFSelfCheck(STRUCTURES);

const state = {
  structure: 'FCC',     // FCC is the structure we author & review first
  mode: 'ball-stick',   // 'ball-stick' | 'hard-sphere'
  edges: true,
  bonds: true,
  rotate: false,
};

// ---- shared 3D viewer (reuses the existing engine, unchanged) ----
const view = createScene(document.getElementById('viewer'));

// ---- components ----
const contentCol = document.getElementById('content-col');
const panel = createStructurePanel({ actions: { setMode } });
contentCol.append(panel.el);

const controls = createViewerControls({ onChange });
document.getElementById('viewer-controls').append(controls.el);

const density = createDensityBar(STRUCTURES, STRUCTURE_ORDER);
document.getElementById('density').append(density.el);

const tabs = createTabs(STRUCTURE_ORDER, STRUCTURES, selectStructure);
document.getElementById('tabs').append(tabs.el);

// Rebuild the 3D scene from state (same pattern as the original main.js).
function refreshViewer() {
  const structure = STRUCTURES[state.structure];
  view.contentGroup.clear();
  const group = buildStructure(structure, state.mode);
  group.getObjectByName('edges').visible = state.edges;
  group.getObjectByName('bonds').visible = state.bonds && state.mode === 'ball-stick';
  view.contentGroup.add(group);
  view.setAutoRotate(state.rotate);
  controls.sync(state);
}

function refreshPanel() {
  panel.render(STRUCTURES[state.structure], state);
}

// Switch tabs: update the active structure everywhere.
function selectStructure(key) {
  state.structure = key;
  tabs.setActive(key);
  density.setActive(key);
  contentCol.setAttribute('aria-labelledby', `tab-${key}`);
  refreshPanel();
  refreshViewer();
}

// Viewer-control changes (mode / edges / bonds / rotate). The packing-factor explainer
// reacts to mode, so re-render the panel too.
function onChange(patch) {
  Object.assign(state, patch);
  refreshViewer();
  refreshPanel();
}

function setMode(mode) {
  onChange({ mode });
}

selectStructure(state.structure);
