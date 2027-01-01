// The dollhouse: shell, roof, hinged front, five furnished rooms and garden.
// Units: 1 ≈ one pet tall. Rooms are 4 wide, 2.7 high, open towards +z.
import * as THREE from 'three';
import { makePet } from './pets.js';
import { add, bake, ball, box, canvasTex, cyl, extrude, floorTex, floors, group, lathe, live, mat, ring, texMat, tube, wallTex } from './kit.js';

export const W = 4, H = 2.7, Z = 1.6, EAVE = H * 2, PEAK = EAVE + 3;
const C = { front: '#fbeaa5', trim: '#fefae9', roof: '#df6d41', teal: '#88bbb2', sun: '#ffde8f', tom: '#df6d41', plum: '#283e70', wood: '#c98149', dark: '#8a4a2b', leaf: '#969b4b', leaf2: '#b9ba66', brass: '#e9b03a' };
const TILT = Math.atan2(PEAK - EAVE, W);

export const bed = { taken: true, k: 1 }; // is someone under the quilt?

export const ROOMS = {
  kitchen: { x: -W / 2, y: 0, w: W, h: H, floor: floors.check('#fff6ea', '#df6d41', 92), slots: [[0.25, 0, 0.6, 0.45], [-0.75, 0, 0.95, 0.4], [1.35, 0, 0.8, -0.35]] },
  play: { x: W / 2, y: 0, w: W, h: H, floor: floors.wood('#f0b36b', '#e8a65b'), slots: [[-0.1, 0, 0.6, 0], [-1.3, 0, 0.95, 0.4], [1.2, 0, 1.0, -0.4]] },
  bath: { x: -W / 2, y: H, w: W, h: H, floor: floors.check('#ffffff', '#a9d0c9', 70), slots: [[0.15, 0.36, 0.15, 0], [-1.3, 0, 0.95, 0.4], [1.45, 0, 0.95, -0.4]] },
  salon: { x: W / 2, y: H, w: W, h: H, floor: floors.check('#fff', '#8da6cc', 92), slots: [[-0.1, 0.52, 0.45, 0], [-1.35, 0, 0.95, 0.4], [1.3, 0, 0.95, -0.4]] },
  attic: { x: 0, y: EAVE, w: W * 2, h: 3, floor: floors.wood('#b8763f', '#ad6c38'), slots: [[0.45, 0.76, 0.05, 0], [2.7, 0.36, 0.85, 0], [-0.1, 0.36, 1.12, 0]] },
};

export function makeHouse() {
  const root = new THREE.Group(), still = group(root), anim = [], lamps = [], glass = [];
  shell(still); roof(root);
  kitchen(still, anim, lamps); play(still, anim, lamps); bath(still, anim, lamps); salon(still, anim, lamps); attic(still, anim, lamps);
  cafe(still, anim, lamps, root);
  const doors = [-1, 1].map(s => front(root, s, glass));
  const chimney = group(root, -2.35, 0, -0.35);
  extrude(chimney, new THREE.Shape([[-0.36, 6.52], [0.36, 7.06], [0.36, 8.3], [-0.36, 8.3]].map(a => new THREE.Vector2(...a))), 0.72, C.tom, 0, 0, -0.36, 0.01); box(chimney, 0.9, 0.2, 0.9, C.trim, 0, 8.3, 0, 0.05);
  bird(chimney, anim);
  const puffs = [0, 1, 2, 3].map(() => live(ball(chimney, 0.2, '#ffffff', 0, 8.5, 0)));
  anim.push(t => puffs.forEach((p, i) => { const k = (t * 0.16 + i / 4) % 1; p.position.set(Math.sin(k * 5 + i) * 0.16 + k * 0.5, 8.4 + k * 1.7, 0); p.scale.setScalar(Math.sin(Math.min(1, k * 1.15) * Math.PI) * (0.6 + k)); }));
  const garden = group(root); yard(garden);
  bake(still); bake(garden); bake(chimney); doors.forEach(bake);

  const open = v => doors.forEach((d, i) => { d.rotation.y = (i ? 1 : -1) * v * 2.02; });
  open(0);
  return { root, doors, open, lamps, glass, update: (t, dt) => anim.forEach(f => f(t, dt)) };
}

function plane(p, w, h, tex, x, y, z, ry = 0, rx = 0) {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), texMat(tex));
  m.position.set(x, y, z); m.rotation.set(rx, ry, 0); m.receiveShadow = true; p.add(m);
  return m;
}

const siding = () => {
  const t = canvasTex(64, 64, (g) => {
    g.fillStyle = C.front; g.fillRect(0, 0, 64, 64);
    const l = g.createLinearGradient(0, 0, 0, 64); l.addColorStop(0, 'rgba(255,255,255,.22)'); l.addColorStop(0.8, 'rgba(255,255,255,0)'); l.addColorStop(0.87, 'rgba(190,120,40,.42)'); l.addColorStop(1, 'rgba(190,120,40,.16)');
    g.fillStyle = l; g.fillRect(0, 0, 64, 64);
  });
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(1, 3);
  return t;
};
let SIDE;

function shell(p) {
  SIDE = siding();
  const deep = Z * 2;
  box(p, W * 2 + 0.7, 0.3, deep + 0.7, C.trim, 0, -0.17, 0, 0.06);
  box(p, W * 2 + 0.2, EAVE, 0.12, C.front, 0, EAVE / 2, -Z - 0.07, 0.02);
  const gable = new THREE.Shape([[-W - 0.05, 0], [W + 0.05, 0], [0, PEAK - EAVE]].map(a => new THREE.Vector2(...a)));
  extrude(p, gable, 0.1, C.front, 0, EAVE, -Z - 0.12, 0);
  for (const s of [-1, 1]) {
    const side = box(p, 0.14, EAVE, deep, C.trim, s * (W + 0.03), EAVE / 2, 0, 0.02);
    const t = SIDE.clone(); t.repeat.set(1, 1);
    const g = new THREE.PlaneGeometry(deep, EAVE); g.attributes.uv.array.forEach((v, i, a) => { a[i] = i % 2 ? v * EAVE * 3 : v; });
    const m = new THREE.Mesh(g, texMat(SIDE.clone())); m.material.map.repeat.set(1, 1); m.material.map.needsUpdate = true;
    m.position.set(s * (W + 0.105), EAVE / 2, 0); m.rotation.y = s * Math.PI / 2; m.receiveShadow = true; p.add(m);
    for (const y of [1.45, 4.1]) { box(p, 0.08, 1.35, 1.0, C.trim, s * (W + 0.12), y, 0, 0.02); box(p, 0.1, 1.12, 0.78, '#cbdaf0', s * (W + 0.125), y, 0, 0.02); box(p, 0.12, 1.12, 0.06, C.trim, s * (W + 0.13), y, 0, 0.01); box(p, 0.12, 0.06, 0.78, C.trim, s * (W + 0.13), y, 0, 0.01); }
    side.receiveShadow = true;
  }
  box(p, 0.12, EAVE, deep, C.trim, 0, EAVE / 2, 0, 0.02);
  for (const y of [H, EAVE]) box(p, W * 2 + 0.16, 0.15, deep + 0.04, C.trim, 0, y - 0.01, 0.0, 0.03);

  for (const [k, r] of Object.entries(ROOMS)) {
    const fy = r.y + (r.y ? 0.075 : 0.01), top = r.y + r.h - 0.08;
    plane(p, r.w - 0.12, deep, floorTex(r.floor, r.w, deep), r.x, fy, 0, 0, -Math.PI / 2);
    if (k === 'attic') {
      const g = new THREE.ShapeGeometry(new THREE.Shape([[-W, 0], [W, 0], [0, PEAK - EAVE]].map(a => new THREE.Vector2(...a))));
      const uv = g.attributes.uv, ps = g.attributes.position;
      for (let i = 0; i < uv.count; i++) uv.setXY(i, ps.getX(i) / 8 + 0.5, ps.getY(i) / 3);
      const m = new THREE.Mesh(g, texMat(wallTex('attic', 8, 3))); m.position.set(0, EAVE, -Z + 0.01); m.receiveShadow = true; p.add(m);
      const L = Math.hypot(W, 3), tx = wallTex('attic', L, deep);
      for (const s of [-1, 1]) {
        const h = group(p, s * W / 2, EAVE + 1.5 - 0.02, 0); h.rotation.z = -s * TILT;
        const q = plane(h, L, deep, tx, 0, 0, 0, 0, Math.PI / 2); q.castShadow = false;
      }
      continue;
    }
    const tex = wallTex(k, r.w, r.h), st = wallTex(k, deep, r.h), h = top - fy;
    plane(p, r.w - 0.12, h, tex, r.x, fy + h / 2, -Z + 0.01);
    for (const s of [-1, 1]) plane(p, deep, h, st, r.x + s * (r.w / 2 - 0.063 - (r.x * s > 0 ? -0.02 : 0)), fy + h / 2, 0, -s * Math.PI / 2);
    plane(p, r.w - 0.12, deep, floorTex((g, w, hh) => { g.fillStyle = '#fff6ee'; g.fillRect(0, 0, w, hh); }, 1, 1), r.x, top, 0, 0, Math.PI / 2);
  }
}

function roof(root) {
  const L = Math.hypot(W, 3) + 0.55, deep = Z * 2 + 0.28, rows = 14, cols = 9;
  const tile = new THREE.CylinderGeometry(0.245, 0.245, 0.055, 22), cs = ['#df6d41', '#e58359', '#d4623a', '#ea9871'].map(c => new THREE.Color(c));
  for (const s of [-1, 1]) {
    const g = group(root, 0, PEAK + 0.02, 0); g.rotation.z = -s * TILT;
    box(g, L, 0.1, deep, C.plum, s * L / 2, 0.06, -0.12, 0.02);
    const m = new THREE.InstancedMesh(tile, mat('#ffffff', { roughness: 0.6 }), rows * (cols + 1)), o = new THREE.Object3D();
    let i = 0;
    for (let r = 0; r < rows; r++) for (let c = 0; c <= cols; c++) {
      const odd = r % 2; if (!odd && c === cols) continue;
      o.position.set(s * (0.2 + r * (L - 0.32) / (rows - 1)), 0.2 - r * 0.0015, -0.12 - deep / 2 + (c + (odd ? 0 : 0.5)) * deep / cols);
      o.rotation.set(0, 0, -s * 0.13); o.updateMatrix(); m.setMatrixAt(i, o.matrix); m.setColorAt(i++, cs[(r * 5 + c * 3) % 4]);
    }
    m.count = i; m.castShadow = m.receiveShadow = true; g.add(m);
  }
  const cap = cyl(root, 0.13, 0.13, deep + 0.06, C.sun, 0, PEAK + 0.22, -0.12, 18); cap.rotation.x = Math.PI / 2;
}

// ---- the hinged front, one half per side ----------------------------------
function front(root, s, glass) {
  const g = group(root, s * W, 0, Z + 0.02), X = u => -s * u; // u runs from hinge to centre line
  const sh = new THREE.Shape(), R = 0.62, cy = 6.75;
  sh.moveTo(0, 0); sh.lineTo(X(W), 0); sh.lineTo(X(W), cy - R);
  sh.absarc(X(W), cy, R, -Math.PI / 2, Math.PI / 2, s < 0);
  sh.lineTo(X(W), PEAK); sh.lineTo(0, EAVE);
  const wins = [[1.62, 1.5, 1.3, 1.25], [1.1, 4.1, 0.92, 1.3], [2.85, 4.1, 0.92, 1.3]];
  for (const [u, y, w, h] of wins) sh.holes.push(new THREE.Path([[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b]) => new THREE.Vector2(X(u) + a * w / 2, y + b * h / 2))));
  const wall = new THREE.Mesh(new THREE.ExtrudeGeometry(sh, { depth: 0.1, bevelEnabled: false }), [texMat(SIDE), mat(C.trim)]);
  wall.castShadow = wall.receiveShadow = true; g.add(wall);

  // wallpapered on the inside, seen once the front swings open
  const lining = canvasTex(128, 128, c => { c.fillStyle = '#f7d89a'; c.fillRect(0, 0, 128, 128); c.fillStyle = '#fefae9'; for (const [a, b] of [[32, 32], [96, 96]]) { c.beginPath(); c.arc(a, b, 11, 0, 7); c.fill(); } });
  lining.wrapS = lining.wrapT = THREE.RepeatWrapping; lining.repeat.set(1.6, 1.6);
  const inner = new THREE.Mesh(new THREE.ShapeGeometry(sh, 20), texMat(lining, { side: THREE.BackSide })); inner.position.z = -0.006; inner.receiveShadow = true; g.add(inner);

  const pane = (w, h, x, y, geo) => {
    const m = live(new THREE.Mesh(geo || new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({ color: '#cbdaf0', roughness: 0.15, transparent: true, opacity: 0.72, emissive: '#ffc864', emissiveIntensity: 0, side: 2 })));
    m.position.set(x, y, 0.05); g.add(m); glass.push(m.material);
  };
  wins.forEach(([u, y, w, h], i) => {
    const x = X(u), f = 0.1;
    for (const k of [-1, 1]) {
      box(g, f, h + 0.2, 0.19, C.trim, x + k * (w / 2 + f / 2 - 0.02), y, 0.05, 0.02);
      const shut = group(g, x + k * (w / 2 + 0.29), y, 0.13);
      { box(shut, 0.32, h + 0.12, 0.05, C.teal, 0, 0, 0, 0.02); for (let q = 0; q < 5; q++) box(shut, 0.22, 0.05, 0.03, '#9ecac2', 0, -h / 2 + 0.16 + q * (h - 0.3) / 4, 0.03, 0.01); }
    }
    box(g, w + 0.3, 0.13, 0.24, C.trim, x, y + h / 2 + 0.05, 0.06, 0.03);
    box(g, 0.05, h, 0.08, C.trim, x, y, 0.05, 0.01); box(g, w, 0.05, 0.08, C.trim, x, y + 0.08, 0.05, 0.01);
    pane(w, h, x, y);
    const by = y - h / 2 - 0.12;
    box(g, w + 0.22, 0.24, 0.3, i ? C.sun : C.teal, x, by, 0.24, 0.04);
    for (let q = 0; q < 6; q++) {
      const fx = x - w / 2 + 0.06 + q * (w - 0.12) / 5, fy = by + 0.2 + (q % 2) * 0.08;
      ball(g, 0.12, q % 2 ? C.leaf : C.leaf2, fx, by + 0.13, 0.26, 1, 0.9, 0.9);
      ball(g, 0.085, [C.tom, '#ffffff', C.sun][(q + i) % 3], fx, fy, 0.35); ball(g, 0.035, '#ffdf7a', fx, fy, 0.425);
    }
  });
  // half of the round attic window
  const half = new THREE.Shape(); half.absarc(0, 0, R, -Math.PI / 2, Math.PI / 2, s < 0); pane(0, 0, X(W), cy, new THREE.ShapeGeometry(half, 20));
  const rim = ring(g, R, 0.075, C.trim, X(W), cy, 0.09, Math.PI); rim.rotation.z = s < 0 ? Math.PI / 2 : -Math.PI / 2;
  box(g, R, 0.05, 0.07, C.trim, X(W - R / 2), cy, 0.06, 0.01);
  // floor bands, corner post, barge board
  for (const y of [H + 0.02, EAVE]) box(g, W - 0.02, 0.15, 0.1, C.trim, X(W / 2), y, 0.12, 0.02);
  box(g, 0.2, EAVE, 0.12, C.trim, X(0.08), EAVE / 2, 0.11, 0.02);
  const L = Math.hypot(W, 3), bb = group(g, X(W), PEAK, 0.12); bb.rotation.z = -s * TILT;
  box(bb, L, 0.24, 0.12, C.trim, s * (L / 2 - 0.02), -0.05, 0, 0.03);
  for (let q = 0; q < 10; q++) { const d = cyl(bb, 0.13, 0.13, 0.08, C.trim, s * (0.42 + q * 0.445), -0.19, 0, 18); d.rotation.x = Math.PI / 2; }
  // one leaf of the double door
  const dw = 0.78, dh = 1.25, d = new THREE.Shape();
  d.moveTo(X(W) + s * 0.012, 0); d.lineTo(X(W - dw), 0); d.lineTo(X(W - dw), dh); d.absarc(X(W), dh, dw, s < 0 ? Math.PI : 0, Math.PI / 2, s < 0); d.lineTo(X(W) + s * 0.012, dh + dw);
  extrude(g, d, 0.05, C.tom, 0, 0.05, 0.11, 0.015);
  const jamb = ring(g, dw + 0.07, 0.085, C.trim, X(W), dh + 0.05, 0.13, Math.PI / 2); jamb.rotation.z = s < 0 ? Math.PI / 2 : 0;
  box(g, 0.17, dh + 0.05, 0.17, C.trim, X(W - dw - 0.07), dh / 2, 0.13, 0.03);
  box(g, 0.44, 0.62, 0.04, '#e98d67', X(W - 0.38), 0.52, 0.18, 0.03);
  const q = new THREE.Shape(); q.moveTo(0, 0); q.lineTo(s * 0.46, 0); q.absarc(0, 0, 0.46, s < 0 ? Math.PI : 0, Math.PI / 2, s < 0); q.lineTo(0, 0);
  extrude(g, q, 0.02, '#ffdf7a', X(W - 0.1), dh + 0.02, 0.17, 0.01);
  ball(g, 0.065, mat(C.brass, { metalness: 0.5, roughness: 0.3 }), X(W - 0.13), 1.02, 0.25);
  // wall lantern
  const ln = group(g, X(W - 1.13), 1.95, 0.24); box(ln, 0.05, 0.05, 0.2, C.plum, 0, 0.16, -0.08, 0.01); cyl(ln, 0.03, 0.12, 0.08, C.plum, 0, 0.15, 0.02, 6); cyl(ln, 0.09, 0.07, 0.18, mat('#ffe9a8', { emissive: '#ffc24d', emissiveIntensity: 0.7 }), 0, 0.02, 0.02, 6);
  return g;
}

function bird(p, anim) {
  const b = live(group(p, 0.12, 8.4, 0.25));
  ball(b, 0.19, C.teal, 0, 0.17, 0, 1.1, 1, 1); ball(b, 0.13, '#fff4e4', 0.03, 0.13, 0.09, 1, 1, 0.8);
  const h = group(b, 0.04, 0.38, 0.03); ball(h, 0.14, C.teal, 0, 0, 0); for (const s of [-1, 1]) ball(h, 0.022, '#262a3d', s * 0.065, 0.03, 0.12);
  const k = cyl(h, 0, 0.04, 0.11, C.sun, 0, -0.01, 0.17, 10); k.rotation.x = Math.PI / 2;
  const w = ball(b, 0.12, '#5d9187', -0.17, 0.18, 0.02, 0.5, 0.9, 1.1);
  anim.push(t => { h.rotation.y = Math.sin(Math.floor(t * 0.9) * 2.4) * 0.9; b.position.y = 8.4 + Math.max(0, Math.sin(t * 3)) * 0.05; w.rotation.z = Math.max(0, Math.sin(t * 0.8) - 0.7) * Math.sin(t * 30) * 2; });
}

// ---- rooms ----------------------------------------------------------------
function lamp(p, lamps, name, c, y = H - 0.3, z = 0.1, r = 0.3, len = 0.14) {
  cyl(p, 0.015, 0.015, len, C.plum, 0, y + len / 2 + 0.1, z, 6); cyl(p, 0.07, r, 0.24, c, 0, y + 0.04, z);
  const bulb = live(ball(p, 0.09, new THREE.MeshStandardMaterial({ color: '#fff3c4', emissive: '#ffde8f', emissiveIntensity: 1 }), 0, y - 0.07, z));
  bulb.castShadow = false;
  const l = new THREE.PointLight('#ffcf8a', 0, 5.5, 1.6); l.position.set(0, y - 0.25, z + 0.5); live(l); p.add(l);
  lamps.push({ name, l, bulb });
}
function plant(p, x, y, z, k = 1, pot = C.tom) {
  const g = group(p, x, y, z); g.scale.setScalar(k);
  lathe(g, [[0, 0], [0.13, 0], [0.18, 0.26], [0.2, 0.26], [0.2, 0.31], [0, 0.31]], pot, 0, 0, 0);
  for (let i = 0; i < 7; i++) { const a = i * 0.9, l = ball(g, 0.12, i % 2 ? C.leaf : C.leaf2, Math.cos(a) * 0.16, 0.5 + (i % 3) * 0.12, Math.sin(a) * 0.13, 0.55, 1.7, 0.35); l.rotation.z = -Math.cos(a) * 0.7; l.rotation.y = a; }
}
function win(p, x, y, z, w = 0.9, h = 0.95, cur = C.tom) {
  box(p, w + 0.18, h + 0.18, 0.08, C.trim, x, y, z, 0.03); box(p, w, h, 0.06, '#d4e0f6', x, y, z + 0.03, 0.01);
  box(p, 0.05, h, 0.06, C.trim, x, y, z + 0.05, 0.01); box(p, w, 0.05, 0.06, C.trim, x, y, z + 0.05, 0.01);
  for (const s of [-1, 1]) for (let i = 0; i < 3; i++) cyl(p, 0.05, 0.075, h + 0.1, cur, x + s * (w / 2 + 0.06 - i * 0.09), y - 0.02, z + 0.11, 10);
  const r = cyl(p, 0.025, 0.025, w + 0.5, C.brass, x, y + h / 2 + 0.1, z + 0.12, 8); r.rotation.z = Math.PI / 2;
}
function frame(p, x, y, z, w, h, c, bg, draw) {
  box(p, w, h, 0.06, c, x, y, z, 0.02);
  const m = plane(p, w - 0.12, h - 0.12, canvasTex(160, Math.round(160 * h / w), (g, a, b) => { g.fillStyle = bg; g.fillRect(0, 0, a, b); draw(g, a, b); }), x, y, z + 0.035); m.receiveShadow = true;
}
const pawArt = c => (g, a, b) => { g.fillStyle = c; const e = (x, y, rx, ry) => { g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, 7); g.fill(); }; e(a / 2, b * 0.62, a * 0.19, b * 0.16); [[.27, .42], [.42, .28], [.58, .28], [.73, .42]].forEach(([x, y]) => e(a * x, b * y, a * 0.075, b * 0.1)); };
function rug(p, r, a, b, x, y, z, sx = 1, sz = 0.6) {
  for (const [k, c, h] of [[1, a, 0.015], [0.82, b, 0.022], [0.6, a, 0.029], [0.36, b, 0.036]]) { const m = cyl(p, r * k, r * k, 0.02, c, x, y + h, z, 40); m.scale.set(sx, 1, sz); m.castShadow = false; }
}

function kitchen(p, anim, lamps) {
  const g = group(p, -W / 2, 0.01, 0), mint = '#88bbb2';
  // fridge
  box(g, 0.82, 1.75, 0.7, mint, -1.45, 0.92, -1.18, 0.12); box(g, 0.84, 0.03, 0.72, '#69a096', -1.45, 1.22, -1.18, 0.01);
  for (const y of [1.42, 0.98]) cyl(g, 0.025, 0.025, 0.24, C.trim, -1.16, y, -0.8, 8);
  ball(g, 0.05, C.sun, -1.6, 1.5, -0.82, 1, 1, 0.4); ball(g, 0.05, C.tom, -1.45, 1.6, -0.82, 1, 1, 0.4);
  // counter, oven, sink
  box(g, 2.75, 0.72, 0.62, C.trim, 0.45, 0.38, -1.23, 0.03); box(g, 2.85, 0.09, 0.72, C.dark, 0.45, 0.78, -1.2, 0.03);
  for (const x of [-0.6, 1.48]) { box(g, 0.56, 0.52, 0.04, '#ffe4c4', x, 0.38, -0.91, 0.03); ball(g, 0.035, C.brass, x + 0.19, 0.42, -0.87); }
  box(g, 0.78, 0.6, 0.05, C.plum, 0.32, 0.38, -0.9, 0.04); box(g, 0.56, 0.3, 0.03, '#f2a679', 0.32, 0.32, -0.87, 0.04); cyl(g, 0.02, 0.02, 0.56, C.trim, 0.32, 0.56, -0.83, 8).rotation.z = Math.PI / 2;
  // soup pot
  lathe(g, [[0, 0], [0.2, 0], [0.23, 0.05], [0.23, 0.26], [0, 0.26]], C.tom, 0.32, 0.83, -1.2); box(g, 0.62, 0.04, 0.09, C.plum, 0.32, 1.02, -1.2, 0.02);
  const lid = live(group(g, 0.32, 1.1, -1.2)); lathe(lid, [[0.25, 0], [0.24, 0.03], [0.1, 0.09], [0, 0.1]], '#e98d67', 0, 0, 0); ball(lid, 0.04, C.sun, 0, 0.13, 0);
  const steam = [0, 1, 2].map(() => live(ball(g, 0.09, '#ffffff', 0.32, 1.2, -1.2)));
  anim.push(t => { lid.rotation.z = Math.sin(t * 17) * 0.04; lid.position.y = 1.095 + Math.abs(Math.sin(t * 9)) * 0.02; steam.forEach((s, i) => { const k = (t * 0.4 + i / 3) % 1; s.position.set(0.32 + Math.sin(k * 6 + i * 2) * 0.09, 1.25 + k * 0.75, -1.15); s.scale.setScalar(Math.sin(k * Math.PI) * 0.95); }); });
  // shelf of jars
  box(g, 1.45, 0.06, 0.28, C.dark, 1.1, 1.72, -1.42, 0.02);
  [['#df6d41', .3], ['#ffde8f', .24], ['#88bbb2', .34], ['#fbeaa5', .22], ['#cdd1a5', .3]].forEach(([c, h], i) => { cyl(g, 0.1, 0.1, h, c, 0.55 + i * 0.27, 1.75 + h / 2, -1.42); cyl(g, 0.085, 0.085, 0.05, C.trim, 0.55 + i * 0.27, 1.775 + h, -1.42); });
  // biscuit jar and loaf on the counter
  cyl(g, 0.15, 0.17, 0.34, '#ffd27a', 1.28, 1.0, -1.2); cyl(g, 0.12, 0.16, 0.08, C.tom, 1.28, 1.2, -1.2); ball(g, 0.15, '#d98b42', -0.55, 0.92, -1.15, 1.5, 0.8, 0.9);
  // clock
  const k = group(g, -0.42, 2.05, -1.52); cyl(k, 0.27, 0.27, 0.07, C.tom, 0, 0, 0).rotation.x = Math.PI / 2; cyl(k, 0.22, 0.22, 0.03, C.trim, 0, 0, 0.035).rotation.x = Math.PI / 2;
  const hands = [[0.15, 0.03, 0.8], [0.11, 0.04, 0.066]].map(([l, w, v]) => { const h = live(group(k, 0, 0, 0.065)); box(h, w, l, 0.02, C.plum, 0, l / 2, 0, 0.005); return [h, v]; });
  anim.push(t => hands.forEach(([h, v]) => { h.rotation.z = -t * v; }));
  // food bowls and mat
  box(g, 1.15, 0.025, 0.55, C.teal, 0.78, 0.02, 1.2, 0.01);
  [[0.62, C.tom, '#9a5a32'], [1.1, C.sun, '#cbdaf0']].forEach(([x, c, f]) => { lathe(g, [[0, 0], [0.2, 0], [0.17, 0.13], [0.14, 0.13], [0.13, 0.07], [0, 0.07]], c, x, 0.03, 1.2); cyl(g, 0.135, 0.135, 0.02, f, x, 0.12, 1.2); });
  for (let i = 0; i < 6; i++) ball(g, 0.035, '#c57a45', 0.62 + Math.cos(i) * 0.07, 0.14, 1.2 + Math.sin(i * 2) * 0.06);
  lamp(group(g, 0.1, 0, 0), lamps, 'kitchen', C.teal);
}

function play(p, anim, lamps) {
  const g = group(p, W / 2, 0.01, 0);
  rug(g, 1.15, C.tom, '#f7d89a', -0.05, 0, 0.55, 1.15, 0.72);
  // teepee
  const t = group(g, -1.25, 0, -0.85); const tent = add(t, new THREE.ConeGeometry(0.72, 1.55, 6, 1), '#fff4e4', 0, 0.78, 0); tent.rotation.y = 0.5;
  for (let i = 0; i < 3; i++) { const r = 0.62 - i * 0.2, b = add(t, new THREE.CylinderGeometry(r - 0.045, r + 0.0, 0.1, 6, 1, true), [C.tom, C.sun, C.teal][i], 0, 0.26 + i * 0.43, 0); b.rotation.y = 0.5; b.scale.setScalar(1.03); b.material = mat([C.tom, C.sun, C.teal][i], { side: 2 }); }
  const mouth = new THREE.Shape([[-0.24, 0], [0.24, 0], [0, 0.72]].map(a => new THREE.Vector2(...a))); const mo = extrude(t, mouth, 0.02, C.plum, 0.12, 0.02, 0.585, 0.01); mo.rotation.x = -0.4; mo.rotation.y = 0.2;
  for (const a of [-0.25, 0.1, 0.35]) cyl(t, 0.025, 0.025, 0.4, C.dark, a * 0.25, 1.62, 0, 6).rotation.z = -a;
  // cat tree
  const c = group(g, 1.35, 0, -0.85); cyl(c, 0.48, 0.5, 0.1, C.sun, 0, 0.06, 0);
  cyl(c, 0.09, 0.09, 1.75, '#e8c79a', 0, 0.95, 0); for (let i = 0; i < 13; i++) ring(c, 0.093, 0.016, '#c99b63', 0, 0.18 + i * 0.125, 0).rotation.x = Math.PI / 2;
  cyl(c, 0.38, 0.38, 0.09, C.tom, -0.12, 0.85, 0.05); cyl(c, 0.36, 0.36, 0.09, C.teal, 0.08, 1.8, 0.03);
  const toy = live(group(c, -0.4, 0.82, 0.12)); cyl(toy, 0.008, 0.008, 0.36, C.plum, 0, -0.18, 0, 5); ball(toy, 0.075, '#8da6cc', 0, -0.4, 0); anim.push(t2 => { toy.rotation.z = Math.sin(t2 * 2.6) * 0.4; });
  // toy blocks
  [[0, 0.16, C.tom], [0.35, 0.16, C.teal], [0.17, 0.48, C.sun]].forEach(([x, y, k], i) => { const b = box(g, 0.3, 0.3, 0.3, k, 0.1 + x, y, -1.05, 0.04); b.rotation.y = i * 0.3; });
  // bunting
  for (let i = 0; i < 9; i++) { const x = -1.7 + i * 0.425, y = 2.3 - Math.sin(i / 8 * Math.PI) * 0.26, f = new THREE.Shape([[-0.13, 0], [0.13, 0], [0, -0.28]].map(a => new THREE.Vector2(...a))); extrude(g, f, 0.02, [C.tom, C.sun, '#ffffff', '#8da6cc'][i % 4], x, y, -1.48, 0.005); }
  tube(g, [[-1.9, 2.32, -1.48], [-0.9, 2.12, -1.47], [0, 2.05, -1.47], [0.9, 2.12, -1.47], [1.9, 2.32, -1.48]], 0.014, C.plum);
  // the ball
  const b = live(group(g, 0.62, 0.19, 0.95)); ball(b, 0.2, C.tom, 0, 0, 0); const r1 = ring(b, 0.197, 0.028, C.trim, 0, 0, 0); r1.rotation.y = 0.5; ball(b, 0.06, C.sun, 0.02, 0.01, 0.16);
  anim.push(t2 => { const k = (t2 * 0.62) % 1; b.position.set(0.72 + Math.sin(t2 * 0.62 * Math.PI) * 0.12, 0.21 + Math.abs(Math.sin(k * Math.PI * 2)) * 0.5, 0.98); b.rotation.z = -t2 * 2; });
  lamp(group(g, 0.1, 0, 0), lamps, 'play', C.sun);
}

function bath(p, anim, lamps) {
  const g = group(p, -W / 2, H + 0.075, 0);
  // claw-foot tub
  const t = group(g, 0.15, 0.14, 0.15); t.scale.set(1.7, 1, 1);
  lathe(t, [[0, 0], [0.32, 0.01], [0.45, 0.14], [0.51, 0.55], [0.55, 0.57], [0.55, 0.62], [0.48, 0.62], [0.44, 0.4], [0, 0.4]], C.trim, 0, 0, 0);
  ring(t, 0.462, 0.028, C.teal, 0, 0.36, 0).rotation.x = Math.PI / 2;
  for (const [x, z] of [[-0.55, 0.28], [0.55, 0.28], [-0.55, -0.28], [0.55, -0.28]]) ball(g, 0.085, C.brass, 0.15 + x, 0.09, 0.15 + z);
  let s = 5; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < 26; i++) { const a = rnd() * 7, r = 0.3 + rnd() * 0.4; ball(g, 0.1 + rnd() * 0.08, i % 5 ? '#ffffff' : '#eef3fc', 0.15 + Math.cos(a) * r, 0.74 + rnd() * 0.05, 0.15 + Math.sin(a) * r * 0.55); }
  // duck
  const d = live(group(g, 0.72, 0.82, 0.4)); ball(d, 0.11, C.sun, 0, 0, 0, 1.2, 0.85, 1); ball(d, 0.075, C.sun, 0.07, 0.12, 0.02); ball(d, 0.03, C.tom, 0.15, 0.11, 0.03, 1.3, 0.6, 1); ball(d, 0.012, C.plum, 0.1, 0.15, 0.085);
  anim.push(t2 => { d.position.y = 0.83 + Math.sin(t2 * 2) * 0.02; d.rotation.z = Math.sin(t2 * 1.7) * 0.15; d.rotation.y = Math.sin(t2 * 0.6) * 0.5; });
  // shower pipe
  tube(g, [[0.98, 0.5, -0.35], [0.98, 1.6, -0.35], [0.95, 1.98, -0.3], [0.6, 2.06, -0.1], [0.42, 1.92, 0]], 0.028, C.brass); cyl(g, 0.05, 0.16, 0.12, C.brass, 0.4, 1.86, 0.0);
  const drops = [0, 1, 2, 3].map(() => live(ball(g, 0.026, '#cbdaf0', 0, 0, 0, 0.8, 1.5, 0.8)));
  anim.push(t2 => drops.forEach((o, i) => { const k = (t2 * 1.1 + i / 4) % 1; o.position.set(0.34 + (i % 3) * 0.06, 1.78 - k * k * 0.75, (i % 2) * 0.08); }));
  // bubbles
  const bm = new THREE.MeshStandardMaterial({ color: '#ffffff', transparent: true, opacity: 0.5, roughness: 0.05, metalness: 0.1 });
  const bs = Array.from({ length: 12 }, (_, i) => { const o = live(ball(g, 0.05 + (i % 4) * 0.02, bm, 0, 0, 0)); o.castShadow = false; return o; });
  anim.push(t2 => bs.forEach((o, i) => { const k = (t2 * (0.1 + (i % 3) * 0.03) + i * 0.137) % 1; o.position.set(0.15 + Math.sin(i * 2.4) * 0.75 + Math.sin(t2 + i) * 0.1, 0.85 + k * 1.6, 0.25 + Math.cos(i * 1.7) * 0.35); o.scale.setScalar(k > 0.94 ? (1 - k) * 16 : Math.min(1, k * 6)); }));
  // basin and mirror
  box(g, 0.72, 0.6, 0.5, C.teal, -1.42, 0.32, -1.25, 0.05); box(g, 0.8, 0.08, 0.58, C.trim, -1.42, 0.65, -1.22, 0.03); cyl(g, 0.23, 0.15, 0.14, C.trim, -1.42, 0.74, -1.2); tube(g, [[-1.42, 0.7, -1.42], [-1.42, 0.98, -1.42], [-1.42, 1.0, -1.28], [-1.42, 0.9, -1.24]], 0.022, C.brass);
  const mi = cyl(g, 0.37, 0.37, 0.05, C.sun, -1.42, 1.62, -1.53, 36); mi.rotation.x = Math.PI / 2; const mf = cyl(g, 0.3, 0.3, 0.05, mat('#e6eefa', { roughness: 0.08, metalness: 0.3 }), -1.42, 1.62, -1.515, 36); mf.rotation.x = Math.PI / 2;
  // towels, rubber mat, plant
  cyl(g, 0.02, 0.02, 0.95, C.brass, -0.35, 1.5, -1.45, 8).rotation.z = Math.PI / 2; box(g, 0.34, 0.62, 0.06, C.tom, -0.52, 1.23, -1.43, 0.03); box(g, 0.34, 0.5, 0.06, C.sun, -0.15, 1.28, -1.43, 0.03); box(g, 0.34, 0.06, 0.07, C.trim, -0.52, 1.02, -1.43, 0.01);
  win(g, 1.3, 1.62, -1.54, 0.7, 0.75, '#ffffff');
  const mt = cyl(g, 0.5, 0.5, 0.05, '#fbeaa5', 0.1, 0.03, 1.12, 36); mt.scale.z = 0.62; plant(g, 1.62, 0, -1.05, 1.1, C.sun);
  lamp(group(g, -0.6, 0, 0), lamps, 'bath', C.trim, H - 0.4);
}

function salon(p, anim, lamps) {
  const g = group(p, W / 2, H + 0.075, 0);
  // vanity mirror with bulbs
  const v = group(g, -0.1, 0, -1.3); box(v, 1.9, 0.08, 0.5, C.trim, 0, 0.72, 0, 0.03);
  for (const s of [-1, 1]) { box(v, 0.5, 0.68, 0.44, C.teal, s * 0.66, 0.35, 0, 0.04); for (const y of [0.22, 0.5]) { box(v, 0.4, 0.22, 0.03, '#9ecac2', s * 0.66, y, 0.23, 0.02); ball(v, 0.03, C.brass, s * 0.66, y, 0.26); } }
  box(v, 1.35, 1.15, 0.08, C.sun, 0, 1.38, -0.18, 0.1); box(v, 1.08, 0.88, 0.06, mat('#e6eefa', { roughness: 0.08, metalness: 0.3 }), 0, 1.38, -0.15, 0.06);
  const bulbs = []; for (let i = 0; i < 5; i++) for (const s of [-1, 1]) { const m = new THREE.MeshStandardMaterial({ color: '#fff8dc', emissive: '#ffde8f', emissiveIntensity: 0.8 }); live(ball(v, 0.052, m, s * 0.61, 0.96 + i * 0.21, -0.1)); bulbs.push(m); }
  anim.push(t => bulbs.forEach((m, i) => { m.emissiveIntensity = 0.55 + 0.75 * Math.max(0, Math.sin(t * 3 - Math.floor(i / 2) * 0.9)); }));
  [[-0.75, '#8da6cc', .26], [-0.58, C.tom, .2], [0.62, C.teal, .28], [0.78, '#fbeaa5', .18]].forEach(([x, c, h]) => { cyl(v, 0.06, 0.07, h, c, x, 0.76 + h / 2, 0.08); ball(v, 0.045, C.sun, x, 0.78 + h, 0.08); });
  // stool
  const st = group(g, -0.1, 0, 0.45); cyl(st, 0.3, 0.34, 0.06, C.brass, 0, 0.04, 0); cyl(st, 0.055, 0.055, 0.36, C.brass, 0, 0.24, 0); cyl(st, 0.42, 0.4, 0.13, C.tom, 0, 0.46, 0, 36); ring(st, 0.41, 0.022, C.sun, 0, 0.42, 0).rotation.x = Math.PI / 2;
  // hood dryer on a stand
  const hd = group(g, 1.3, 0, -0.35); cyl(hd, 0.28, 0.32, 0.07, C.plum, 0, 0.04, 0); cyl(hd, 0.035, 0.035, 1.55, C.brass, 0, 0.8, 0, 10);
  const arm = live(group(hd, 0, 1.55, 0)); tube(arm, [[0, 0, 0], [-0.12, 0.13, 0.05], [-0.36, 0.13, 0.15]], 0.032, C.brass); lathe(arm, [[0.3, -0.2], [0.29, 0], [0.2, 0.16], [0, 0.22], [0, 0.18], [0.17, 0.12], [0.26, -0.02], [0.27, -0.2]], '#f2c09c', -0.45, 0.02, 0.18); ball(arm, 0.06, C.sun, -0.45, 0.25, 0.18);
  anim.push(t => { arm.rotation.y = Math.sin(t * 0.8) * 0.28; });
  // scissors-and-comb shelf, ribbon rolls, art
  box(g, 0.8, 0.06, 0.26, C.dark, -1.45, 1.35, -1.43, 0.02); [C.tom, C.sun, '#8da6cc'].forEach((c, i) => { const r = cyl(g, 0.12, 0.12, 0.13, c, -1.7 + i * 0.26, 1.5, -1.42); r.rotation.x = Math.PI / 2; });
  frame(g, -1.45, 1.98, -1.53, 0.62, 0.62, C.trim, '#88bbb2', pawArt('#fff')); frame(g, 1.4, 1.85, -1.53, 0.72, 0.86, C.trim, '#ffde8f', pawArt('#8da6cc'));
  plant(g, -1.62, 0, -1.0, 1.15, '#8da6cc'); rug(g, 0.72, '#ffffff', '#cbdaf0', -0.1, 0, 0.5, 1.15, 0.8);
  lamp(group(g, 0.7, 0, 0), lamps, 'salon', '#f2c09c', H - 0.36, -0.75);
}

function attic(p, anim, lamps) {
  const g = group(p, 0, EAVE + 0.075, 0);
  // bed, pillow left, blanket over the sleeper
  const b = group(g, 0.15, 0, 0.0);
  box(b, 2.05, 0.2, 1.0, C.wood, 0, 0.24, 0, 0.05); for (const x of [-0.95, 0.95]) for (const z of [-0.42, 0.42]) { cyl(b, 0.05, 0.06, x < 0 ? 1.05 : 0.7, C.wood, x, x < 0 ? 0.52 : 0.35, z, 12); ball(b, 0.08, C.sun, x, x < 0 ? 1.1 : 0.74, z); }
  box(b, 0.08, 0.62, 0.86, C.wood, -0.95, 0.66, 0, 0.06); box(b, 1.86, 0.2, 0.92, C.trim, 0, 0.42, 0, 0.08); box(b, 0.52, 0.16, 0.76, '#fbe3d1', -0.62, 0.57, 0, 0.08);
  const q = live(group(b, 0.42, 0.44, 0)); const quilt = (c, x, w) => box(q, w, 0.72, 1.04, c, x, 0.36, 0, 0.2);
  quilt(C.tom, 0, 1.02); for (const [x, z, c] of [[-0.28, 0.2, C.sun], [0.02, -0.2, '#ffffff'], [0.3, 0.2, C.teal]]) { ball(q, 0.085, c, x, 0.715, z, 1, 0.3, 1); ball(q, 0.09, c, x, 0.36 + z * 0.5, 0.515, 1, 1, 0.25); }
  anim.push((t, dt) => { bed.k += ((bed.taken ? 1 : 0.42) - bed.k) * Math.min(1, dt * 8); q.scale.y = bed.k * (1 + Math.sin(t * 1.5) * 0.045); });
  // bedside lamp and books
  const s = group(g, -1.3, 0, -0.3); cyl(s, 0.28, 0.28, 0.06, C.teal, 0, 0.5, 0); cyl(s, 0.05, 0.05, 0.48, C.teal, 0, 0.25, 0); cyl(s, 0.18, 0.2, 0.04, C.teal, 0, 0.03, 0);
  lathe(s, [[0, 0], [0.1, 0], [0.12, 0.09], [0.04, 0.17], [0, 0.17]], '#f2c09c', 0, 0.53, 0); cyl(s, 0.09, 0.19, 0.24, mat('#ffe7a0', { emissive: '#ffb53d', emissiveIntensity: 0.9 }), 0, 0.82, 0);
  [[C.tom, 0], [C.sun, 0.09], ['#8da6cc', 0.18]].forEach(([c, y], i) => { box(g, 0.44, 0.085, 0.32, c, -1.95, 0.05 + y, 0.1, 0.02).rotation.y = i * 0.3; });
  // hanging moon and stars
  const m = live(group(g, 0.35, 2.55, 0.1)); cyl(m, 0.01, 0.01, 0.5, '#cbdaf0', 0, -0.25, 0, 5);
  const mo = new THREE.Shape(); mo.absarc(0, 0, 0.29, 0.75, Math.PI * 2 - 0.75, false); mo.absarc(0.16, 0, 0.21, Math.PI * 2 - 1.25, 1.25, true); const glow = mat('#fbeaa5', { emissive: '#ffb93d', emissiveIntensity: 0.45 }); extrude(m, mo, 0.07, glow, 0, -0.75, -0.03, 0.025);
  const stars = [-0.65, 0.68, -1.15, 1.2].map((x, i) => { const h = live(group(g, 0.35 + x, 2.55 - Math.abs(x) * 0.72, 0.1)), y = -0.3 - (i % 2) * 0.14; cyl(h, 0.008, 0.008, -y, '#cbdaf0', 0, y / 2, 0, 5); extrude(h, star2(0.13), 0.04, glow, 0, y - 0.1, -0.02, 0.015); return h; });
  anim.push(t => { m.rotation.y = Math.sin(t * 0.5) * 0.6; stars.forEach((h, i) => { h.rotation.y = t * 0.5 + i; h.rotation.z = Math.sin(t + i) * 0.05; }); });
  // cushions for extra sleepers
  for (const [x, z, c] of [[2.35, 0.85, C.sun], [-0.55, 1.1, C.teal]]) { ball(g, 0.6, c, x, 0.09, z, 1.05, 0.17, 0.6); ball(g, 0.24, C.trim, x - 0.42, 0.18, z, 1, 0.35, 0.9); }
  // trunk with a bear
  box(g, 0.75, 0.42, 0.5, C.teal, 2.0, 0.22, -1.0, 0.06); box(g, 0.79, 0.14, 0.54, '#5d9187', 2.0, 0.46, -1.0, 0.06); ball(g, 0.05, C.brass, 2.0, 0.38, -0.73);
  const t = group(g, 2.0, 0.53, -1.0); ball(t, 0.17, C.dark, 0, 0.15, 0); ball(t, 0.14, C.dark, 0, 0.4, 0); for (const k of [-1, 1]) { ball(t, 0.055, C.dark, k * 0.11, 0.52, 0); ball(t, 0.06, '#c98149', k * 0.13, 0.05, 0.14); ball(t, 0.017, C.plum, k * 0.05, 0.43, 0.125); } ball(t, 0.055, '#e8c79a', 0, 0.36, 0.115);
  // floating Zs
  const zt = canvasTex(64, 64, (c2) => { c2.fillStyle = '#fbeaa5'; c2.font = '900 58px sans-serif'; c2.textAlign = 'center'; c2.fillText('z', 32, 46); });
  const zs = [0, 1, 2].map(() => { const o = live(new THREE.Sprite(new THREE.SpriteMaterial({ map: zt, transparent: true }))); g.add(o); return o; });
  anim.push(t2 => zs.forEach((o, i) => { o.visible = bed.taken; const k = (t2 * 0.22 + i / 3) % 1; o.position.set(-0.5 - k * 0.45 + Math.sin(k * 8) * 0.07, 1.1 + k * 0.85, 0.5); o.scale.setScalar(0.16 + k * 0.22); o.material.opacity = Math.sin(k * Math.PI); }));
  const l = new THREE.PointLight('#f2c09c', 0, 6, 1.4); l.position.set(-0.9, 1.25, 0.75); live(l); g.add(l); lamps.push({ name: 'attic', l });
}
function star2(r) { const s = new THREE.Shape(); for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5 + Math.PI / 2, q = i % 2 ? r * 0.5 : r; s[i ? 'lineTo' : 'moveTo'](Math.cos(a) * q, Math.sin(a) * q); } return s; }

// ---- the pet café, a little open-fronted wing beside the house ------------
export const CAFE = { x: 8.75, w: 4.3, h: 2.75 };
function cafe(p, anim, lamps, root) {
  const g = group(p, CAFE.x, 0, 0), w = CAFE.w, h = CAFE.h, deep = Z * 2;
  box(g, w + 0.5, 0.3, deep + 0.6, C.trim, 0, -0.17, 0, 0.06);
  plane(g, w, deep, floorTex(floors.check('#fff6ea', '#88bbb2', 86), w, deep), 0, 0.01, 0, 0, -Math.PI / 2);
  const wall = (tw) => canvasTex(tw * 200 | 0, 550, (c, a, b) => { c.fillStyle = '#f2c09c'; c.fillRect(0, 0, a, b); c.fillStyle = '#f8d6bd'; for (let x = 0; x < a; x += 80) c.fillRect(x, 0, 40, b); c.fillStyle = '#fefae9'; c.fillRect(0, b * 0.62, a, b); c.fillStyle = '#88bbb2'; c.fillRect(0, b * 0.6, a, 16); const l = c.createLinearGradient(0, 0, 0, b * 0.4); l.addColorStop(0, 'rgba(40,50,90,.35)'); l.addColorStop(1, 'rgba(40,50,90,0)'); c.fillStyle = l; c.fillRect(0, 0, a, b); });
  box(g, w + 0.2, h, 0.12, C.teal, 0, h / 2, -Z - 0.07, 0.02); plane(g, w, h, wall(w), 0, h / 2, -Z + 0.01);
  for (const s of [-1, 1]) { box(g, 0.12, h, deep, C.teal, s * (w / 2 + 0.06), h / 2, 0, 0.02); plane(g, deep, h, wall(deep), s * (w / 2 - 0.005), h / 2, 0, -s * Math.PI / 2); }
  box(g, w + 0.6, 0.2, deep + 0.4, C.plum, 0, h + 0.09, 0, 0.05);
  // striped awning
  for (let i = 0; i < 10; i++) { const c = i % 2 ? C.trim : C.tom, x = -w / 2 + 0.215 + i * 0.43, a = box(g, 0.43, 0.05, 0.95, c, x, h - 0.12, Z + 0.4, 0.01); a.rotation.x = 0.5; const s = cyl(g, 0.215, 0.215, 0.05, c, x, h - 0.36, Z + 0.82, 20); s.rotation.x = Math.PI / 2; }
  // roof sign
  box(g, 2.5, 0.78, 0.12, C.trim, 0, h + 0.62, Z - 0.1, 0.16);
  plane(g, 2.3, 0.62, canvasTex(740, 200, c => { c.fillStyle = '#fefae9'; c.fillRect(0, 0, 740, 200); c.fillStyle = '#df6d41'; c.font = '136px Bagel, sans-serif'; c.textAlign = 'center'; c.fillText('Pet café', 370, 148); }), 0, h + 0.62, Z - 0.035);
  // counter with cake dome and coffee machine
  box(g, 1.75, 0.82, 0.55, C.teal, -1.12, 0.42, -0.85, 0.05); box(g, 1.9, 0.09, 0.7, C.wood, -1.12, 0.87, -0.83, 0.03); for (let i = 0; i < 4; i++) box(g, 0.32, 0.55, 0.03, '#9ecac2', -1.72 + i * 0.4, 0.42, -0.565, 0.03);
  box(g, 0.62, 0.5, 0.42, C.tom, -1.6, 1.17, -0.9, 0.09); box(g, 0.5, 0.07, 0.3, C.trim, -1.6, 0.95, -0.72, 0.02); cyl(g, 0.06, 0.05, 0.1, C.trim, -1.6, 1.02, -0.68); for (const s of [-1, 1]) ball(g, 0.035, C.sun, -1.6 + s * 0.15, 1.28, -0.68);
  cyl(g, 0.27, 0.2, 0.05, C.trim, -0.72, 0.99, -0.82); cyl(g, 0.19, 0.19, 0.15, '#fbe3d1', -0.72, 1.09, -0.82); cyl(g, 0.195, 0.19, 0.05, '#f2c09c', -0.72, 1.18, -0.82); for (let i = 0; i < 6; i++) ball(g, 0.035, C.tom, -0.72 + Math.cos(i * 1.05) * 0.13, 1.22, -0.82 + Math.sin(i * 1.05) * 0.13);
  // menu board and shelf of cups
  frame(g, -1.15, 1.98, -Z + 0.05, 1.35, 0.72, C.wood, '#283e70', (c, a, b) => { c.fillStyle = '#f7d89a'; for (let i = 0; i < 4; i++) { c.fillRect(14, 16 + i * 17, 60 + (i * 23) % 34, 6); c.fillRect(a - 34, 16 + i * 17, 20, 6); } });
  box(g, 1.5, 0.06, 0.26, C.wood, 1.05, 1.75, -Z + 0.17, 0.02); [C.tom, C.sun, C.teal, '#fbeaa5', '#8da6cc'].forEach((c, i) => { cyl(g, 0.09, 0.07, 0.15, c, 0.45 + i * 0.3, 1.855, -Z + 0.17); ring(g, 0.045, 0.014, c, 0.55 + i * 0.3, 1.855, -Z + 0.17); });
  // table, cups, cake
  cyl(g, 0.3, 0.34, 0.06, C.plum, 0.62, 0.04, 0.72); cyl(g, 0.05, 0.05, 0.6, C.plum, 0.62, 0.34, 0.72); cyl(g, 0.56, 0.56, 0.07, C.trim, 0.62, 0.66, 0.72, 40);
  cyl(g, 0.09, 0.07, 0.12, C.tom, 0.36, 0.76, 0.85); cyl(g, 0.15, 0.15, 0.02, C.sun, 0.78, 0.71, 0.88); cyl(g, 0.08, 0.06, 0.1, '#c57a45', 0.78, 0.77, 0.88); ball(g, 0.085, '#ffffff', 0.78, 0.85, 0.88, 1, 0.8, 1); ball(g, 0.03, C.tom, 0.78, 0.93, 0.88);
  cyl(g, 0.27, 0.25, 0.1, C.sun, 1.5, 0.42, 0.6); cyl(g, 0.05, 0.05, 0.4, C.plum, 1.5, 0.2, 0.6); cyl(g, 0.27, 0.25, 0.1, C.tom, -0.3, 0.3, 0.62); cyl(g, 0.05, 0.05, 0.3, C.plum, -0.3, 0.14, 0.62);
  // a visitor, waving
  const v = live(group(g, 1.5, 0.45, 0.6)); v.rotation.y = -0.35;
  lathe(v, [[0, 0], [0.27, 0], [0.29, 0.06], [0.24, 0.42], [0.15, 0.6], [0, 0.64]], '#8da6cc', 0, 0, 0); ball(v, 0.25, '#c98a5e', 0, 0.86, 0); ball(v, 0.275, '#3b2230', 0, 0.94, -0.05, 1.03, 0.92, 0.98); ball(v, 0.13, '#3b2230', 0, 1.24, -0.06); for (const s of [-1, 1]) { ball(v, 0.03, '#262a3d', s * 0.09, 0.86, 0.235); ball(v, 0.04, '#e8837a', s * 0.15, 0.79, 0.2, 1, 0.7, 0.4); } const smile = ring(v, 0.05, 0.011, '#262a3d', 0, 0.8, 0.238, Math.PI); smile.rotation.z = Math.PI;
  const arm = group(v, 0.2, 0.5, 0.04); ball(arm, 0.075, '#8da6cc', 0.05, 0.12, 0, 1, 2, 1); ball(arm, 0.07, '#c98a5e', 0.08, 0.29, 0); const arm2 = ball(v, 0.075, '#8da6cc', -0.22, 0.36, 0.1, 1, 2, 1); arm2.rotation.z = -0.4;
  anim.push(t => { arm.rotation.z = -0.35 + Math.sin(t * 5) * 0.3 * Math.max(0, Math.sin(t * 0.7)); v.rotation.z = Math.sin(t * 1.1) * 0.03; });
  // resident pets
  const res = [[{ id: 'mochi', kind: 'cat', fur: '#fff3e6', pale: '#ffffff', stripe: '#f0a35a', collar: '#88bbb2' }, -0.3, 0.35, 0.62, 0.4], [{ id: 'cocoa', kind: 'hound', fur: '#a9683f', pale: '#f3dcc0', ear: '#7a4526', collar: '#ffde8f' }, -1.4, 0.02, 0.75, 0.25]].map(([d, x, y, z, yaw]) => { const q = makePet(d); q.yaw = yaw; q.root.position.set(CAFE.x + x, y, z); root.add(q.root); return q; });
  anim.push((t, dt) => res.forEach(q => q.update(t, dt, false)));
  // plant and lamp
  plant(g, 1.8, 0, -1.05, 1.35, C.tom);
  const l = group(g, 0.7, 0, 0); lamp(l, lamps, 'cafe', C.sun, h - 0.45, 0.4, 0.3, 0.25);
}

function yard(p) {
  const y = -0.32;
  const lawn = cyl(p, 7.6, 7.6, 0.3, '#c3c883', 0, y - 0.15, 1.2, 72); lawn.castShadow = false; cyl(p, 3.9, 3.9, 0.28, '#c3c883', 8.75, y - 0.15, 1.1, 60).castShadow = false; cyl(p, 4.05, 3.9, 0.35, C.trim, 8.75, y - 0.43, 1.1, 60); cyl(p, 7.75, 7.6, 0.35, C.trim, 0, y - 0.42, 1.2, 72);
  for (const [x, z, k] of [[0, 2.55, 1.5], [0.12, 3.5, 1.6], [-0.08, 4.5, 1.75], [0.1, 5.55, 1.85]]) { const s = cyl(p, 0.42 * k, 0.42 * k, 0.08, '#ffe3c0', x, y + 0.03, z, 24); s.scale.z = 0.62; }
  box(p, 2.2, 0.16, 0.6, '#ffe3c0', 0, y + 0.08, 2.15, 0.04);
  const tree = (x, z, h, k, c, c2) => { cyl(p, 0.13, 0.17, h, C.dark, x, y + h / 2, z, 12); ball(p, k, c, x, y + h + k * 0.7, z, 1, 1.12, 1); ball(p, k * 0.55, c2, x - k * 0.45, y + h + k * 1.05, z + k * 0.55); };
  tree(-6.05, 0.2, 1.3, 1.0, '#8a9150', '#aaa648'); tree(5.6, -2.2, 1.9, 1.0, '#8a9150', '#aaa648'); tree(11.7, 0.9, 0.9, 0.7, '#aaa648', '#c0bf6d'); tree(-5.7, 2.5, 0.5, 0.55, '#aaa648', '#c0bf6d');
  // picket fence round the front edge
  for (let i = 0; i < 40; i++) {
    const a = 0.14 + i / 39 * (Math.PI - 0.28); if (Math.abs(a - Math.PI / 2) < 0.24 || a < 0.62) continue;
    const x = Math.cos(a) * 7.2, z = 1.2 + Math.sin(a) * 7.2, f = group(p, x, y, z); f.rotation.y = Math.PI / 2 - a;
    const s = new THREE.Shape([[-0.11, 0], [0.11, 0], [0.11, 0.62], [0, 0.78], [-0.11, 0.62]].map(v => new THREE.Vector2(...v))); extrude(f, s, 0.05, C.trim, 0, 0, 0, 0.01);
    for (const h of [0.2, 0.48]) box(f, 0.62, 0.07, 0.05, C.trim, 0, h, -0.04, 0.01);
  }
  for (let i = 0; i < 26; i++) { const a = 0.2 + i * 0.107, r = 6.5 - (i % 3) * 0.3; if (Math.abs(a - Math.PI / 2) < 0.3) continue; const x = Math.cos(a) * r, z = 1.2 + Math.sin(a) * r; cyl(p, 0.018, 0.018, 0.28, C.leaf, x, y + 0.14, z, 5); ball(p, 0.09, [C.tom, C.sun, '#ffffff', '#fbeaa5'][i % 4], x, y + 0.3, z); }
  // letterbox
  const l = group(p, 1.75, y, 5.5); box(l, 0.1, 0.8, 0.1, C.trim, 0, 0.4, 0, 0.02); box(l, 0.42, 0.34, 0.55, C.tom, 0, 0.92, 0, 0.14); box(l, 0.04, 0.24, 0.05, C.sun, 0.24, 1.08, 0, 0.01);
}
