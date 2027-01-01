// Peg-doll pets. Each is a small rig: body, head, ears, arms, tail, plus the
// props it wears for whichever room it has been put in.
import * as THREE from 'three';
import { add, ball, box, cyl, group, lathe, mat, ring, tube } from './kit.js';

const INK = '#262a3d';

export const CAST = [
  { id: 'toast', name: 'Toast', kind: 'corgi', about: 'Corgi, two breakfasts', fur: '#f08a3c', pale: '#fff4e4', collar: '#88bbb2', room: 'kitchen' },
  { id: 'domino', name: 'Domino', kind: 'cat', about: 'Tuxedo cat, never misses', fur: '#38303f', pale: '#ffffff', collar: '#df6d41', room: 'play' },
  { id: 'button', name: 'Button', kind: 'hound', about: 'Beagle, loves the tub', fur: '#f3dcc0', pale: '#fff8ee', ear: '#8a4a2b', collar: '#ffde8f', room: 'bath' },
  { id: 'pudding', name: 'Pudding', kind: 'poodle', about: 'Poodle, mostly fluff', fur: '#f6cfae', pale: '#fff3e6', collar: '#8da6cc', room: 'salon' },
  { id: 'miso', name: 'Miso', kind: 'cat', about: 'Grey tabby, asleep by eight', fur: '#9aa3b8', pale: '#eef1f7', stripe: '#626b84', collar: '#f2c09c', room: 'attic' },
];

const cone = (r, h) => {
  const s = new THREE.Shape();
  s.moveTo(-r, 0); s.quadraticCurveTo(-r * 0.75, h * 0.7, 0, h); s.quadraticCurveTo(r * 0.75, h * 0.7, r, 0); s.quadraticCurveTo(0, -r * 0.35, -r, 0);
  return new THREE.ExtrudeGeometry(s, { depth: 0.05, bevelEnabled: true, bevelSize: 0.025, bevelThickness: 0.025, bevelSegments: 3 });
};

export function makePet(def) {
  const root = new THREE.Group(), rig = group(root);
  const { fur, pale, kind } = def, earC = def.ear || fur;

  const body = group(rig);
  lathe(body, [[0, 0], [0.3, 0], [0.35, 0.05], [0.355, 0.16], [0.32, 0.34], [0.25, 0.52], [0.2, 0.62], [0, 0.66]], fur, 0, 0.03, 0);
  ball(body, 0.25, pale, 0, 0.27, 0.15, 0.92, 1.12, 0.86);
  for (const s of [-1, 1]) ball(body, 0.12, pale, s * 0.17, 0.07, 0.29, 1, 0.68, 1.25);
  ring(body, 0.215, 0.045, def.collar, 0, 0.6, 0.01).rotation.x = Math.PI / 2;
  cyl(body, 0.065, 0.065, 0.03, mat('#ffcb3d', { metalness: 0.4, roughness: 0.35 }), 0, 0.51, 0.255).rotation.x = Math.PI / 2 - 0.25;

  const arms = [-1, 1].map(s => {
    const a = group(body, s * 0.25, 0.47, 0.1);
    ball(a, 0.095, fur, s * 0.045, -0.13, 0.03, 0.9, 1.65, 0.95);
    a.userData.s = s;
    return a;
  });

  const tail = group(body, 0.12, 0.14, -0.28);
  if (kind === 'cat') tube(tail, [[0, 0, 0], [0.24, 0.04, -0.06], [0.4, 0.24, -0.04], [0.34, 0.5, 0], [0.44, 0.66, 0.02]], 0.055, fur);
  else if (kind === 'hound') tube(tail, [[0, 0, 0], [0.2, 0.1, 0], [0.32, 0.34, 0], [0.3, 0.5, 0]], 0.05, earC);
  else ball(tail, 0.13, kind === 'poodle' ? fur : pale, 0.12, 0.05, 0);

  const head = group(rig, 0, 0.92, 0.03);
  ball(head, 0.365, fur, 0, 0, 0, 1.12, 0.96, 0.98);
  ball(head, 0.165, pale, 0, -0.1, 0.265, 1.28, 0.86, 0.86);
  if (kind === 'corgi') ball(head, 0.17, pale, 0, 0.1, 0.225, 0.42, 1.3, 0.85);
  if (kind === 'hound') { ball(head, 0.2, earC, -0.17, 0.08, 0.17, 1, 1.15, 0.86); ball(head, 0.17, pale, 0.02, 0.12, 0.215, 0.4, 1.3, 0.86); }
  if (def.stripe) for (const x of [-0.1, 0, 0.1]) box(head, 0.045, 0.16, 0.05, def.stripe, x, 0.27, 0.2, 0.02).rotation.x = -0.75;
  ball(head, 0.05, kind === 'cat' ? '#f5819b' : INK, 0, -0.035, 0.405, 1.25, 0.85, 0.8);
  for (const s of [-1, 1]) {
    ring(head, 0.045, 0.011, INK, s * 0.045, -0.105, 0.405, Math.PI).rotation.z = Math.PI;
    ball(head, 0.06, '#ff9fae', s * 0.26, -0.085, 0.235, 1, 0.7, 0.5);
  }
  if (kind === 'cat') for (const s of [-1, 1]) for (const k of [0, 1]) {
    const w = cyl(head, 0.007, 0.007, 0.24, def.stripe || '#cfc7d8', s * 0.32, -0.09 - k * 0.05, 0.27, 6);
    w.rotation.z = Math.PI / 2 + s * (0.12 - k * 0.24);
  }
  if (kind === 'poodle') for (const [x, y, z, r] of [[0, 0.36, 0, 0.19], [-0.15, 0.3, 0.05, 0.14], [0.15, 0.3, 0.05, 0.14], [0, 0.3, 0.14, 0.13]]) ball(head, r, '#efb98f', x, y, z);
  const eyes = [-1, 1].map(s => {
    const e = group(head, s * 0.155, 0.045, 0.305);
    if (kind === 'cat' && def.id === 'domino') ball(e, 0.066, '#f7d64a', 0, 0, -0.008, 1, 1.05, 0.7);
    ball(e, 0.052, INK, 0, 0, 0.012, 0.9, 1.15, 0.8);
    ball(e, 0.017, mat('#ffffff', { emissive: '#ffffff', emissiveIntensity: 0.6 }), 0.016, 0.024, 0.048);
    return e;
  });

  const ears = [-1, 1].map(s => {
    const e = group(head, s * 0.24, 0.24, 0);
    if (kind === 'hound') {
      e.position.set(s * 0.33, 0.2, 0.03);
      ball(e, 0.15, earC, s * 0.07, -0.2, 0, 0.62, 1.75, 0.95);
    } else if (kind === 'poodle') {
      e.position.set(s * 0.36, 0.14, 0.02);
      for (const [x, y, r] of [[0.03, -0.02, 0.12], [0.08, -0.15, 0.145], [0.06, -0.3, 0.15]]) ball(e, r, '#efb98f', s * x, y, 0);
    } else {
      const r = kind === 'corgi' ? 0.15 : 0.145, h = kind === 'corgi' ? 0.34 : 0.27;
      add(e, cone(r, h), fur, 0, 0, -0.03);
      add(e, cone(r * 0.58, h * 0.66), kind === 'corgi' ? pale : '#f7a3b3', 0, 0.02, 0.012);
      e.rotation.z = -s * 0.36;
    }
    e.userData.r = e.rotation.z;
    return e;
  });

  // Room props, shown only while they apply
  const props = {};
  const foam = props.bath = group(head, 0, 0.32, 0);
  for (const [x, y, z, r] of [[0, 0.1, 0, 0.2], [-0.17, 0.02, 0.05, 0.14], [0.17, 0.03, 0.03, 0.15], [0.03, 0.02, 0.17, 0.15], [0.02, 0.27, 0, 0.11]]) ball(foam, r, '#ffffff', x, y, z);
  const bow = props.salon = group(head, 0.0, kind === 'poodle' ? 0.4 : 0.36, kind === 'poodle' ? 0.24 : 0.12);
  for (const s of [-1, 1]) { const b = ball(bow, 0.12, '#df6d41', s * 0.13, 0.02, 0, 1.15, 0.85, 0.55); b.rotation.z = s * 0.35; }
  ball(bow, 0.06, '#ffde8f', 0, 0, 0.04);
  const nap = props.attic = group(head, 0, 0.045, 0.02);
  for (const s of [-1, 1]) ball(nap, 0.115, '#f2c09c', s * 0.155, 0, 0.29, 1.12, 0.75, 0.5);
  const strap = ring(nap, 0.385, 0.022, '#f2c09c', 0, 0, -0.01); strap.rotation.x = Math.PI / 2; strap.scale.set(1.06, 0.98, 1);
  const chef = props.kitchen = group(body, 0, 0.53, 0.2);
  const bib = ball(chef, 0.17, '#ffffff', 0, -0.13, 0.05, 1.05, 1.1, 0.42); bib.rotation.x = -0.2;
  ball(chef, 0.045, '#df6d41', 0, -0.13, 0.125, 1, 1, 0.4);
  props.play = null;
  for (const p of Object.values(props)) if (p) p.visible = false;

  const hit = new THREE.Mesh(new THREE.SphereGeometry(0.66, 8, 6), new THREE.MeshBasicMaterial({ visible: false }));
  hit.position.y = 0.66; root.add(hit);

  const pet = {
    def, root, rig, body, head, ears, eyes, arms, tail, props, hit,
    mode: 'idle', seed: Math.random() * 10, yaw: 0, hop: 0, look: new THREE.Vector2(),
    setMode(m) {
      this.mode = m;
      for (const [k, p] of Object.entries(props)) if (p) p.visible = k === m;
      tail.visible = m !== 'attic'; // tucked under the quilt
    },
    update(t, dt, calm) { animate(this, t + this.seed, dt, calm); },
  };
  hit.userData.pet = pet;
  return pet;
}

const damp = (a, b, k, dt) => a + (b - a) * (1 - Math.exp(-k * dt));

function animate(p, t, dt, calm) {
  if (calm) t = p.seed;
  const { rig, head, body, ears, eyes, arms, tail, mode } = p, held = mode === 'held';
  let hy = 0, hrx = 0, hrz = Math.sin(t * 1.1) * 0.05, rx = 0, rz = 0, ry = p.yaw, y = 0, arm = 0.12, earK = 0, sq = 1 + Math.sin(t * 2.4) * 0.012, lid = 1, wag = Math.sin(t * 5) * 0.16;

  const blink = (t * 0.33) % 1; if (blink > 0.965) lid = 0.1;
  if (mode === 'kitchen') { const c = (t * 0.5) % 1, d = c < 0.62 ? 1 : 0; hrx = d * (0.36 + Math.sin(t * 12) * 0.08); rx = d * 0.16; wag = Math.sin(t * 14) * 0.4; arm = 0.35; }
  if (mode === 'bath') { y = Math.sin(t * 1.8) * 0.03; hrz = Math.sin(t * 1.8) * 0.12; arm = 1.5 + Math.sin(t * 5) * 0.5; }
  if (mode === 'salon') { ry += Math.sin(t * 0.7) * 0.5; hrx = -0.12; earK = Math.sin(t * 16) * 0.05; lid = Math.sin(t * 0.7) > 0.3 ? 0.14 : lid; }
  if (mode === 'play') { const c = (t * 1.25) % 1, j = Math.max(0, Math.sin(c * Math.PI)); y = j * 0.34; sq = 1 + (j - 0.35) * 0.13; arm = 0.4 + j * 1.9; earK = j * 0.22; wag = Math.sin(t * 16) * 0.5; hrx = -0.1 * j; }
  if (mode === 'attic') { rz = 1.42; sq = 1 + Math.sin(t * 1.5) * 0.028; hrz = 0.05; lid = 0.06; wag = 0; earK = Math.max(0, Math.sin(t * 0.9) - 0.94) * 4; }
  if (held) { rz = THREE.MathUtils.clamp(-p.look.x * 0.9, -0.7, 0.7) + Math.sin(t * 9) * 0.05; arm = 2.1 + Math.sin(t * 18) * 0.35; earK = 0.25; wag = Math.sin(t * 20) * 0.6; }
  if (p.hop > 0) { p.hop = Math.max(0, p.hop - dt * 1.7); const j = Math.sin((1 - p.hop) * Math.PI); y += j * 0.45; ry += (1 - p.hop) * Math.PI * 2 * (p.hop > 0 ? 1 : 0); arm = 2.2; }

  const k = 14;
  rig.position.y = p.hop > 0 || mode === 'play' ? y : damp(rig.position.y, y, k, dt);
  rig.rotation.set(damp(rig.rotation.x, rx, 9, dt), p.hop > 0 ? ry : damp(rig.rotation.y % (Math.PI * 2), ry, 9, dt), damp(rig.rotation.z, rz, 8, dt));
  body.scale.set(1 / Math.sqrt(sq), sq, 1 / Math.sqrt(sq));
  head.position.y = 0.92 * sq + hy;
  head.rotation.set(damp(head.rotation.x, hrx, 12, dt), 0, damp(head.rotation.z, hrz, 10, dt));
  ears.forEach((e, i) => { e.rotation.z = e.userData.r + (i ? 1 : -1) * earK; });
  eyes.forEach(e => { e.scale.y = damp(e.scale.y, lid, 30, dt); });
  arms.forEach((a, i) => { a.rotation.z = damp(a.rotation.z, a.userData.s * arm, 12, dt); a.rotation.x = Math.sin(t * 3 + i) * 0.08; });
  tail.rotation.y = wag;
}
