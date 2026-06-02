# Crystal Structure Visualizer

An interactive 3D tool for materials-science education. It renders the common metallic
crystal structures — simple cubic (SC), body-centered cubic (BCC), face-centered cubic
(FCC), and hexagonal close-packed (HCP) — and lets you switch between a **ball-and-stick**
view (geometry & coordination) and a physically-accurate **hard-sphere** view, where
atoms are scaled to their contact radius so the visible empty space equals the atomic
packing factor (APF).

Built with [Three.js](https://threejs.org/) and plain ES modules — **no build step**.

## Quick start

From the project root:

```bash
python3 -m http.server 8000
```

Then open <http://localhost:8000>.

(Any static file server works; an ES-module importmap requires serving over HTTP, so
opening `index.html` via `file://` will not load Three.js.)

## Controls

- **Drag** to rotate, **scroll** to zoom.
- **Structure** — pick SC / BCC / FCC / HCP.
- **Display mode** — ball-and-stick ⟷ hard-sphere.
- **Toggles** — unit-cell edges, bonds, auto-rotate.

## The physics (exact values)

| Structure | Atoms/cell | Coordination | APF   | Contact relation     | Examples       |
|-----------|-----------:|-------------:|------:|----------------------|----------------|
| SC        | 1          | 6            | 0.524 | 2r = a (edge)        | α-Po           |
| BCC       | 2          | 8            | 0.680 | 4r = a√3 (body diag) | Fe-α, Cr, W    |
| FCC       | 4          | 12           | 0.740 | 4r = a√2 (face diag) | Al, Cu, Au, Ni |
| HCP       | 6          | 12           | 0.740 | 2r = a; ideal c/a=1.633 | Mg, Zn, Ti  |

The app recomputes APF from geometry at load time and asserts it matches these published
constants, so the hard-sphere packing you see is the real number.

## Project layout

```
index.html        # entry; importmap pins Three.js; mounts canvas + control panel
css/styles.css    # dark "scientific instrument" theme
js/structures.js  # pure data: physics constants + fractional atom sites
js/scene.js       # Three.js renderer, camera, OrbitControls, lights
js/builder.js     # builds atom / bond / cell-edge meshes from a structure
js/ui.js          # control panel + live readout
js/main.js        # app entry: wires UI ↔ scene ↔ data
```

## Roadmap

- **Phase 1** (this) — the idealized-structure visualizer.
- **Phase 2** — a thin FastAPI backend proxying the [Materials Project](https://materialsproject.org/)
  API to render *real* unit cells (lattice parameters, space group, atomic sites)
  alongside the teaching structures. The API key stays server-side only.
