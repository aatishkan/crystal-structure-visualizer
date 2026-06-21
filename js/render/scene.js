// scene.js — Three.js plumbing: renderer, camera, lights, OrbitControls, render loop.
//
// Exposes createScene(container) which returns the pieces main.js needs, plus a
// `contentGroup` to hang the current structure on. Orbit (drag) and zoom (scroll)
// come from OrbitControls; we enable damping and call controls.update() every frame.

import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';

export function createScene(container) {
  const scene = new THREE.Scene();

  // ---- camera ----
  const camera = new THREE.PerspectiveCamera(
    45,
    container.clientWidth / container.clientHeight,
    0.01,
    100,
  );
  camera.position.set(2.4, 1.8, 2.8);

  // ---- renderer ----
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  // Enables per-material clippingPlanes for the fractional-atoms view. Inert (no visual
  // change) while every material's clippingPlanes is null, so the default view is unaffected.
  renderer.localClippingEnabled = true;
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  // updateStyle = false: don't write inline px width/height onto the canvas. CSS sizes it
  // to 100% of the container, so the container can shrink freely (responsive layouts).
  renderer.setSize(container.clientWidth, container.clientHeight, false);
  container.appendChild(renderer.domElement);

  // ---- lights ----
  // Hemisphere for soft fill, two directionals for shape/specular on the spheres.
  scene.add(new THREE.HemisphereLight(0x9fb4d0, 0x10141c, 0.7));
  const key = new THREE.DirectionalLight(0xffffff, 1.6);
  key.position.set(4, 6, 5);
  scene.add(key);
  const rim = new THREE.DirectionalLight(0x88aaff, 0.6);
  rim.position.set(-5, -2, -4);
  scene.add(rim);

  // ---- controls (drag-rotate + scroll-zoom) ----
  const controls = new OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true;
  controls.dampingFactor = 0.08;
  controls.rotateSpeed = 0.9;
  controls.zoomSpeed = 0.9;
  controls.minDistance = 1.2;
  controls.maxDistance = 12;
  controls.target.set(0, 0, 0);
  controls.autoRotateSpeed = 1.6;

  // The current structure lives on this group; main.js clears & repopulates it.
  const contentGroup = new THREE.Group();
  scene.add(contentGroup);

  // ---- resize ----
  function onResize() {
    const w = container.clientWidth;
    const h = container.clientHeight;
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h, false);  // keep CSS in charge of the canvas's display size
  }
  window.addEventListener('resize', onResize);

  // ---- render loop ----
  function animate() {
    requestAnimationFrame(animate);
    controls.update();
    renderer.render(scene, camera);
  }
  animate();

  return {
    scene,
    camera,
    renderer,
    controls,
    contentGroup,
    setAutoRotate(on) { controls.autoRotate = on; },
  };
}
