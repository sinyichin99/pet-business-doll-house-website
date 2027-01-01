// Small modelling kit: painted-wood primitives, canvas textures, and a baker
// that merges static parts so the whole house draws in few calls.
import * as THREE from 'three';
import { RoundedBoxGeometry } from '../vendor/RoundedBoxGeometry.js';
import { mergeGeometries } from '../vendor/BufferGeometryUtils.js';

const mats = new Map();
export function mat(c, o = {}) {
  if (c.isMaterial) return c;
  const key = c + JSON.stringify(o);
  if (!mats.has(key)) mats.set(key, new THREE.MeshStandardMaterial({ color: c, roughness: 0.55, metalness: 0, ...o }));
  return mats.get(key);
}

export function add(parent, geo, c, x = 0, y = 0, z = 0) {
  const m = new THREE.Mesh(geo, mat(c));
  m.position.set(x, y, z);
  m.castShadow = m.receiveShadow = true;
  parent.add(m);
  return m;
}
export const box = (p, w, h, d, c, x, y, z, r = 0.05) =>
  add(p, new RoundedBoxGeometry(w, h, d, 3, Math.min(r, w / 2.01, h / 2.01, d / 2.01)), c, x, y, z);
export const cyl = (p, r1, r2, h, c, x, y, z, seg = 28) => add(p, new THREE.CylinderGeometry(r1, r2, h, seg), c, x, y, z);
export const ball = (p, r, c, x, y, z, sx = 1, sy = 1, sz = 1) => {
  const m = add(p, new THREE.SphereGeometry(r, 24, 18), c, x, y, z);
  m.scale.set(sx, sy, sz);
  return m;
};
export const ring = (p, r, t, c, x, y, z, arc = Math.PI * 2) => add(p, new THREE.TorusGeometry(r, t, 10, 36, arc), c, x, y, z);
export const lathe = (p, pts, c, x, y, z) =>
  add(p, new THREE.LatheGeometry(pts.map(([a, b]) => new THREE.Vector2(a, b)), 36), c, x, y, z);
export const tube = (p, pts, r, c) =>
  add(p, new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(a => new THREE.Vector3(...a))), 20, r, 8), c);
export function extrude(p, shape, depth, c, x, y, z, bevel = 0.015) {
  return add(p, new THREE.ExtrudeGeometry(shape, { depth, bevelEnabled: bevel > 0, bevelSize: bevel, bevelThickness: bevel, bevelSegments: 2, curveSegments: 20 }), c, x, y, z);
}
export function group(p, x = 0, y = 0, z = 0) {
  const g = new THREE.Group();
  g.position.set(x, y, z);
  p.add(g);
  return g;
}
export const live = o => { o.userData.live = true; return o; }; // keep out of the bake

// Merge every static, untextured mesh under root, one mesh per material.
export function bake(root) {
  root.updateMatrixWorld(true);
  const inv = root.matrixWorld.clone().invert(), bins = new Map(), gone = [];
  (function walk(o) {
    if (o.userData.live) return;
    if (o.isMesh && !o.isInstancedMesh && !o.material.map && !o.material.transparent) {
      const g = o.geometry.index ? o.geometry.toNonIndexed() : o.geometry.clone();
      for (const k of Object.keys(g.attributes)) if (k !== 'position' && k !== 'normal') g.deleteAttribute(k);
      g.applyMatrix4(inv.clone().multiply(o.matrixWorld));
      if (!bins.has(o.material)) bins.set(o.material, []);
      bins.get(o.material).push(g);
      gone.push(o);
    }
    o.children.forEach(walk);
  })(root);
  gone.forEach(o => { if (!o.children.length) o.removeFromParent(); else o.geometry = new THREE.BufferGeometry(); });
  for (const [m, list] of bins) {
    const mesh = new THREE.Mesh(mergeGeometries(list), m);
    mesh.castShadow = mesh.receiveShadow = true;
    root.add(mesh);
  }
}

// ---- canvas textures ------------------------------------------------------
export function canvasTex(w, h, draw, aniso = 8) {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = aniso;
  return t;
}

// Soft dark edges: the shade that gathers in the corners of a small room.
function corners(g, w, h, a = 0.3) {
  const e = Math.min(w, h) * 0.34;
  for (const [x0, y0, x1, y1] of [[0, 0, e, 0], [w, 0, w - e, 0], [0, 0, 0, e * 0.9], [0, h, 0, h - e * 0.7]]) {
    const l = g.createLinearGradient(x0, y0, x1, y1);
    l.addColorStop(0, `rgba(28,40,75,${a})`); l.addColorStop(1, 'rgba(28,40,75,0)');
    g.fillStyle = l; g.fillRect(0, 0, w, h);
  }
}
const PX = 230; // texture pixels per house unit
export const paper = {
  kitchen(g, w, h) {
    g.fillStyle = '#ffd9a0'; g.fillRect(0, 0, w, h);
    const s = 46;
    g.fillStyle = 'rgba(223,109,65,.42)';
    for (let x = 0; x < w; x += s * 2) g.fillRect(x, 0, s, h);
    for (let y = 0; y < h; y += s * 2) g.fillRect(0, y, w, s);
    wainscot(g, w, h, '#fff6ea', 0.36);
  },
  play(g, w, h) {
    g.fillStyle = '#cbdaf0'; g.fillRect(0, 0, w, h);
    g.fillStyle = '#f7d89a'; disc(g, w * 0.8, h * 0.26, h * 0.13);
    g.fillStyle = '#fff'; [[.14, .24, 1], [.52, .17, .8]].forEach(([x, y, k]) => { for (const [a, b, r] of [[0, 0, 40], [44, -14, 48], [92, 0, 38]]) disc(g, w * x + a * k, h * y + b * k, r * k); });
    g.fillStyle = '#b9ba66'; hill(g, w * 0.2, h, w * 0.5, h * 0.52); g.fillStyle = '#969b4b'; hill(g, w * 0.85, h, w * 0.55, h * 0.44);
    g.fillStyle = '#cdd1a5'; hill(g, w * 0.52, h * 1.05, w * 0.55, h * 0.36);
  },
  bath(g, w, h) {
    g.fillStyle = '#dcebe6'; g.fillRect(0, 0, w, h);
    g.strokeStyle = '#b3d5cf'; g.lineWidth = 7;
    for (let y = 0, r = 0; y < h * 0.6; y += 40, r++) for (let x = (r % 2) * 40 - 40; x < w + 40; x += 80) { g.beginPath(); g.arc(x, y, 34, 0, Math.PI); g.stroke(); }
    const s = 42, top = h * 0.5;
    for (let y = top, r = 0; y < h; y += s, r++) for (let x = 0, c = 0; x < w; x += s, c++) {
      g.fillStyle = (r + c) % 2 ? '#7db1a7' : '#88bbb2'; g.fillRect(x, y, s, s);
      g.strokeStyle = '#ebf4f0'; g.lineWidth = 3; g.strokeRect(x, y, s, s);
    }
    g.fillStyle = '#fff'; g.fillRect(0, top - 16, w, 20);
  },
  salon(g, w, h) {
    for (let x = 0, i = 0; x < w; x += 58, i++) { g.fillStyle = i % 2 ? '#cbdaf0' : '#d4e0f6'; g.fillRect(x, 0, 58, h); }
    g.fillStyle = '#8da6cc';
    for (let y = 40, r = 0; y < h * 0.7; y += 92, r++) for (let x = 29 + (r % 2) * 58; x < w; x += 116) { disc(g, x - 9, y, 7); disc(g, x + 9, y, 7); disc(g, x, y, 5); }
    wainscot(g, w, h, '#fffaf4', 0.34);
  },
  attic(g, w, h) {
    const l = g.createLinearGradient(0, 0, 0, h); l.addColorStop(0, '#283e70'); l.addColorStop(1, '#40588f');
    g.fillStyle = l; g.fillRect(0, 0, w, h);
    let s = 7; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
    for (let i = 0; i < w * h / 9000; i++) star(g, rnd() * w, rnd() * h, 5 + rnd() * 11, i % 3 ? '#fbeaa5' : '#cbdaf0');
  },
};
function wainscot(g, w, h, c, k) {
  const y = h * (1 - k);
  g.fillStyle = c; g.fillRect(0, y, w, h - y);
  g.fillStyle = 'rgba(120,60,70,.16)';
  for (let x = 0; x < w; x += 34) g.fillRect(x, y + 18, 3, h);
  g.fillStyle = '#fff'; g.fillRect(0, y - 8, w, 20);
  g.fillStyle = 'rgba(90,30,50,.22)'; g.fillRect(0, y + 12, w, 5);
}
const disc = (g, x, y, r) => { g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); };
const hill = (g, x, y, rx, ry) => { g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, 7); g.fill(); };
export function star(g, x, y, r, c) {
  g.fillStyle = c; g.beginPath();
  for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5 - Math.PI / 2, q = i % 2 ? r * 0.45 : r; g.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); }
  g.fill();
}
export const wallTex = (name, uw, uh) => canvasTex(uw * PX | 0, uh * PX | 0, (g, w, h) => { paper[name](g, w, h); corners(g, w, h); });

export const floors = {
  wood: (a, b) => (g, w, h) => {
    const s = 58; let k = 3;
    for (let y = 0, r = 0; y < h; y += s, r++) for (let x = -((r * 173) % 300); x < w; x += 300) {
      k = (k * 31 + 7) % 17; g.fillStyle = k % 2 ? a : b; g.fillRect(x, y, 300, s);
      g.fillStyle = 'rgba(80,30,10,.28)'; g.fillRect(x, y, 300, 3); g.fillRect(x, y, 3, s);
    }
  },
  check: (a, b, s = 80) => (g, w, h) => { for (let y = 0; y < h; y += s) for (let x = 0; x < w; x += s) { g.fillStyle = ((x + y) / s) % 2 ? a : b; g.fillRect(x, y, s, s); } },
};
export const floorTex = (fn, uw, ud) => canvasTex(uw * PX | 0, ud * PX | 0, (g, w, h) => {
  fn(g, w, h);
  const l = g.createLinearGradient(0, 0, 0, h * 0.5); l.addColorStop(0, 'rgba(28,40,75,.38)'); l.addColorStop(1, 'rgba(28,40,75,0)');
  g.fillStyle = l; g.fillRect(0, 0, w, h);
});
export const texMat = (map, o) => new THREE.MeshStandardMaterial({ map, roughness: 0.75, ...o });
