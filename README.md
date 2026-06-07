# How Atoms Pack — Crystal Structure Viewer

An interactive 3D tool for materials-science education. The whole page is one large 3D
viewer showing the common metallic crystal structures — simple cubic (SC), body-centered
cubic (BCC), face-centered cubic (FCC), and hexagonal close-packed (HCP).

The headline feature is the **hard-sphere toggle**: the atoms grow until they touch, so
you *watch* packing density happen. The empty space left between the spheres is exactly
what the atomic packing factor (APF) measures — and the corner readout shows that same
number, so the visual and the figure read as one fact.

Built with [Three.js](https://threejs.org/) and plain ES modules — **no build step**.

## Quick start

From the project root:

```bash
python3 -m http.server 8000
```

Then open <http://localhost:8000> in a browser.

- Use `http://`, not `https://` — this is a plain local server.
- **Keep that server process running** the whole time you're viewing the site; if it
  stops, the page will fail with "can't connect to localhost:8000".
- An ES-module importmap must be served over HTTP, so opening `index.html` directly via
  `file://` will not load Three.js.

## Using it

- **Drag** to rotate, **scroll / pinch** to zoom.
- **Structure dropdown** (top-left) — switch between SC / BCC / FCC / HCP.
- **Corner readout** (top-right) — name, atoms per unit cell, coordination number, and
  packing factor for the current structure.
- **Hard sphere** (bottom) — the hero toggle: atoms animate from small balls up to their
  true contact radius until they touch. The readout then highlights the APF and the
  empty-space percentage.
- **Cell edges / Bonds / Spin** — on/off toggles for the unit-cell outline, the
  nearest-neighbour bonds, and auto-rotation.
- **Explain this** (bottom-right) — a collapsible panel (a bottom sheet on mobile) with
  plain-language explanations for the current structure. Jargon terms carry a small "i"
  info button that opens its glossary definition.

Works on desktop and mobile (touch drag-rotate and pinch-zoom).

## The physics (exact values)

| Structure | Atoms/cell | Coordination | APF   | Contact relation        | Examples       |
|-----------|-----------:|-------------:|------:|-------------------------|----------------|
| SC        | 1          | 6            | 0.524 | 2r = a (edge)           | α-Po           |
| BCC       | 2          | 8            | 0.680 | 4r = a√3 (body diag)    | Fe-α, Cr, W    |
| FCC       | 4          | 12           | 0.740 | 4r = a√2 (face diag)    | Al, Cu, Au, Ni |
| HCP       | 6          | 12           | 0.740 | 2r = a; ideal c/a=1.633 | Mg, Zn, Ti     |

The app recomputes APF from geometry at load time and asserts it matches these published
constants (see the console table), so the hard-sphere packing you see is the real number.

## Project layout

```
index.html              # fullscreen #viewer + overlay; importmap pins Three.js
css/styles.css          # dark "scientific instrument" theme; overlay + responsive layout
js/
  main.js               # app entry: one shared viewer; wires overlays + the morph tween
  data/
    structures.js       # pure data: physics constants + atom sites (data-driven)
    glossary.js         # single source of truth for term definitions
  render/
    scene.js            # Three.js renderer, camera, OrbitControls, lights
    builder.js          # builds atom / bond / cell-edge meshes; APF self-check
  ui/
    structureSelect.js  # the structure dropdown
    hud.js              # the corner readout
    viewerControls.js   # hard-sphere / edges / bonds / spin toggle buttons
    explainPanel.js     # the collapsible "Explain this" drawer
    infoButton.js       # accessible glossary info buttons + popover
  content/
    explainers.js       # per-structure explanations (generated from data)
```

Structures are **data-driven**: adding one (e.g. diamond cubic, NaCl) is a single entry
in `data/structures.js` — the dropdown, readout, and explanations all follow.

## Roadmap

- **Phase 1** (this) — the idealized-structure viewer.
- **Phase 2** — a thin FastAPI backend proxying the [Materials Project](https://materialsproject.org/)
  API to render *real* unit cells (lattice parameters, space group, atomic sites)
  alongside the teaching structures. The API key stays server-side only.
