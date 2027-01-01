// Camera, light, scroll story and pet dragging.
import * as THREE from 'three';
import { RoomEnvironment } from '../vendor/RoomEnvironment.js';
import { makeHouse, ROOMS, CAFE, bed, W, H, Z, EAVE, PEAK } from './house.js';
import { makePet, CAST } from './pets.js';
import { ball, cyl, group } from './kit.js';

const FOV = 26, SUN = '#cbdaf0';
const room = (id, bg, night = 0, side = 1, yaw = 0.16) => {
  const r = ROOMS[id], a = id === 'attic';
  return { t: [r.x, r.y + (a ? 1.3 : H / 2 + 0.02), Z], yaw: side * yaw, pitch: 0.07, box: a ? [5.4, 3.1] : [4.35, 3], open: 1, night, bg, reg: side > 0 ? [0.36, 0.06, 1, 0.98] : [0, 0.06, 0.64, 0.98], m: [0, 0.08, 1, 0.47] };
};
// One camera position per section of the story, in page order.
const SHOTS = {
  top: { t: [0, 4.05, 0.6], yaw: 0.5, pitch: 0.1, box: [12.6, 10.6], open: 0, night: 0, bg: SUN, reg: [0.4, 0.05, 1, 1], m: [0, 0.42, 1, 0.93] },
  open: { t: [0, 4, 1], yaw: 0.2, pitch: 0.09, box: [13.4, 9.8], open: 1, night: 0, bg: '#f8d9c2', reg: [0.34, 0.08, 1, 1], m: [0, 0.1, 1, 0.7] },
  kitchen: room('kitchen', '#f2c09c'),
  play: room('play', '#d4e0f6', 0, -1),
  cafe: { ...room('kitchen', '#f2c09c', 0, 1, 0.1), t: [CAFE.x, 1.75, Z], box: [5.1, 4.1] },
  bath: room('bath', '#cfe3de', 0, -1),
  salon: room('salon', '#f8d9c2', 0.12),
  attic: room('attic', '#283e70', 1, -1, 0.08),
  house: { t: [0, 4, 1], yaw: 0, pitch: 0.05, box: [14, 9.9], open: 1, night: 0, bg: '#cbdaf0', reg: [0.3, 0.05, 1, 0.97], m: [0, 0.27, 1, 0.74] },
};
const NIGHT_BG = new THREE.Color('#1f3160');
const lerp = (a, b, k) => a + (b - a) * k, ease = k => k * k * (3 - 2 * k);

export function startStage({ canvas, backdrop, story, tag, onMove, onShot, onNight }) {
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const tall = matchMedia('(max-width: 820px), (max-aspect-ratio: 1/1)');
  const gl = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
  gl.setPixelRatio(Math.min(devicePixelRatio, innerWidth < 820 ? 1.75 : 2));
  gl.shadowMap.enabled = true; gl.shadowMap.type = THREE.PCFShadowMap;
  gl.toneMapping = THREE.NeutralToneMapping; gl.toneMappingExposure = 1.16;

  const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(FOV, 1, 1, 120);
  const pm = new THREE.PMREMGenerator(gl); scene.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture;
  const hemi = new THREE.HemisphereLight('#ffffff', '#ffd2b0', 0.9), sun = new THREE.DirectionalLight('#fff0d8', 2.5);
  sun.position.set(-7, 13, 15); sun.target.position.set(0, 3, 0); sun.castShadow = true;
  sun.shadow.mapSize.setScalar(innerWidth < 820 ? 1024 : 2048); sun.shadow.radius = 3; sun.shadow.bias = -0.0006; sun.shadow.normalBias = 0.03;
  Object.assign(sun.shadow.camera, { left: -10, right: 14, top: 10, bottom: -9, near: 2, far: 42 });
  scene.add(hemi, sun, sun.target);

  const house = makeHouse(); scene.add(house.root);

  // Clouds on strings, like a toy theatre
  const strings = [];
  const clouds = [[-7.4, 8.2, -3.5, 1], [6.9, 9.0, -4.5, 1.2], [8.4, 5.8, -5, 0.75], [-9.6, 5.4, -5, 0.8], [1.6, 11.2, -6, 0.9]].map(([x, y, z, k]) => {
    const g = group(scene, x, y + 14, z), c = group(g, 0, -14, 0); c.scale.setScalar(k);
    for (const [a, b, r] of [[-0.95, 0, 0.55], [-0.3, 0.3, 0.75], [0.5, 0.18, 0.66], [1.1, -0.05, 0.45], [0.1, -0.12, 0.6]]) ball(c, r, '#ffffff', a, b, 0, 1, 1, 0.45).castShadow = false;
    for (const s of [-0.6, 0.6]) { const l = cyl(c, 0.012, 0.012, 20, '#283e70', s, 10.4, 0, 4); l.castShadow = false; strings.push(l); }
    return g;
  });

  // Glow that marks the room under a carried pet
  const glows = Object.fromEntries(Object.entries(ROOMS).map(([k, r]) => {
    const s = k === 'attic' ? [[-W, EAVE], [W, EAVE], [0, PEAK]] : [[r.x - 1.95, r.y + 0.05], [r.x + 1.95, r.y + 0.05], [r.x + 1.95, r.y + H - 0.1], [r.x - 1.95, r.y + H - 0.1]];
    const m = new THREE.Mesh(new THREE.ShapeGeometry(new THREE.Shape(s.map(a => new THREE.Vector2(...a)))), new THREE.MeshBasicMaterial({ color: '#ffe45c', transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending }));
    m.position.z = Z - 0.02; m.visible = false; scene.add(m); return [k, m];
  }));

  // ---- pets --------------------------------------------------------------
  const pets = CAST.map(d => { const p = makePet(d); house.root.add(p.root); return p; });
  const spot = (id, i) => { const r = ROOMS[id], [x, y, z] = r.slots[i]; return new THREE.Vector3(r.x + x, r.y + (r.y ? 0.075 : 0.02) + y, z); };
  function settle(p, id, instant) {
    const busy = pets.filter(q => q !== p && q.room === id).map(q => q.slot);
    let i = [0, 1, 2].find(n => !busy.includes(n));
    if (i === undefined) { id = Object.keys(ROOMS).find(k => pets.filter(q => q !== p && q.room === k).length < 3); return settle(p, id, instant); }
    p.room = id; p.slot = i; p.to = spot(id, i); p.yaw = ROOMS[id].slots[i][3];
    p.root.scale.setScalar(1.12);
    if (instant) { p.root.position.copy(p.to); p.setMode(id); p.fly = 0; }
    else { p.from = p.root.position.clone(); p.fly = 1; p.setMode('idle'); }
    bed.taken = pets.some(q => q.room === 'attic' && q.slot === 0);
    onMove?.(p.def.id, id);
  }
  const home = instant => { pets.forEach(p => { p.room = null; }); pets.forEach(p => settle(p, p.def.room, instant)); };
  home(true);

  // ---- where are we in the story? ----------------------------------------
  const steps = Object.keys(SHOTS).map(id => ({ el: document.getElementById(id), id, s: SHOTS[id] }));
  let vw = 1, vh = 1, P = 0, goal = 0, near = '', nightForced = null, nightNow = 0, holdNight = 0;
  function measure() {
    vw = canvas.clientWidth; vh = canvas.clientHeight; gl.setSize(vw, vh, false); cam.aspect = vw / vh;
    strings.forEach(l => { l.visible = !tall.matches; }); // they would cross the words on a phone
    const y0 = scrollY;
    for (const s of steps) { const r = s.el.getBoundingClientRect(); s.a = r.top + y0; s.b = Math.max(s.a, s.a + r.height - innerHeight); }
    for (const s of steps) {
      const g = tall.matches ? s.s.m : s.s.reg, rw = g[2] - g[0], rh = g[3] - g[1], k = 2 * Math.tan(FOV * Math.PI / 360);
      s.d = Math.max(s.s.box[1] / rh, s.s.box[0] / (rw * cam.aspect)) / k;
      s.ox = (g[0] + g[2]) / 2 - 0.5; s.oy = (g[1] + g[3]) / 2 - 0.5; s.c = new THREE.Color(s.s.bg);
    }
    read();
  }
  function read() {
    const y = scrollY; goal = steps.length - 1;
    for (let i = 0; i < steps.length; i++) {
      if (y <= steps[i].b) { goal = i === 0 || y >= steps[i].a ? i : i - 1 + ease((y - steps[i - 1].b) / (steps[i].a - steps[i - 1].b)); break; }
    }
    const n = steps[Math.round(goal)].id; if (n !== near) { near = n; onShot?.(n); if (n !== 'house') { nightForced = null; onNight?.(false); } }
  }
  addEventListener('scroll', read, { passive: true });
  new ResizeObserver(measure).observe(canvas); new ResizeObserver(measure).observe(story);
  measure(); P = goal;

  // ---- pointer -----------------------------------------------------------
  const ray = new THREE.Raycaster(), ptr = new THREE.Vector2(), sway = new THREE.Vector2(), hand = new THREE.Vector3(), front = new THREE.Plane(new THREE.Vector3(0, 0, -1), Z + 0.75);
  let held = null, over = null, moved = 0, openNow = 0;
  const aim = e => { ptr.set(e.clientX / vw * 2 - 1, 1 - e.clientY / vh * 2); ray.setFromCamera(ptr, cam); };
  const free = e => story.contains(e.target) && !e.target.closest('a,button,input,label,.sign');
  const pick = e => { if (openNow < 0.7 || !free(e)) return null; aim(e); return ray.intersectObjects(pets.map(p => p.hit), false)[0]?.object.userData.pet || null; };
  const roomAt = v => { if (v.y > EAVE) return Math.abs(v.x) < W + 0.6 ? 'attic' : null; if (Math.abs(v.x) > W + 0.5 || v.y < -1) return null; return v.y < H ? (v.x < 0 ? 'kitchen' : 'play') : (v.x < 0 ? 'bath' : 'salon'); };

  addEventListener('pointerdown', e => {
    if (e.button) return;
    const p = pick(e); if (!p) return;
    held = p; moved = 0; p.setMode('held'); p.fly = 0; p.back = p.room; tag.hidden = true;
    if (p.room === 'attic' && p.slot === 0) bed.taken = false;
    ray.ray.intersectPlane(front, hand); p.prev = hand.clone();
    document.documentElement.classList.add('grabbing');
    if (e.pointerType === 'mouse') e.preventDefault();
  });
  addEventListener('touchstart', e => { const t = e.touches[0]; if (e.touches.length === 1 && pick({ clientX: t.clientX, clientY: t.clientY, target: e.target })) e.preventDefault(); }, { passive: false });
  addEventListener('pointermove', e => {
    if (e.pointerType === 'mouse') sway.set(e.clientX / vw - 0.5, e.clientY / vh - 0.5);
    if (held) { aim(e); ray.ray.intersectPlane(front, hand); moved += Math.abs(e.movementX || 1) + Math.abs(e.movementY || 1); return; }
    if (e.pointerType !== 'mouse') return;
    over = pick(e); document.documentElement.classList.toggle('over-pet', !!over);
    tag.hidden = !over; if (over) { tag.firstElementChild.textContent = over.def.name; tag.lastElementChild.textContent = over.def.about; }
  });
  const drop = () => {
    if (!held) return; const p = held; held = null; document.documentElement.classList.remove('grabbing');
    const at = moved > 6 ? roomAt(hand.clone().setY(hand.y)) : p.back;
    settle(p, at || p.back); if (moved <= 6 && !calm) p.hop = 1;
  };
  addEventListener('pointerup', drop); addEventListener('pointercancel', drop); addEventListener('blur', drop);

  // ---- frame -------------------------------------------------------------
  const bg = new THREE.Color(), tgt = new THREE.Vector3(), clock = new THREE.Timer();
  const mix = f => { const i = Math.min(steps.length - 1, Math.floor(P)), j = Math.min(steps.length - 1, i + 1); return f(steps[i], steps[j], P - i); };
  let drift = new THREE.Vector2(), entry = calm ? 1 : 0;
  function frame(now) {
    clock.update(now); const dt = Math.min(0.05, clock.getDelta()), t = clock.getElapsed();
    P = calm ? goal : Math.abs(goal - P) < 0.0005 ? goal : lerp(P, goal, 1 - Math.exp(-6 * dt));
    drift.lerp(sway, 1 - Math.exp(-4 * dt)); entry = Math.min(1, entry + dt / 1.5);

    const yaw = mix((a, b, k) => lerp(a.s.yaw, b.s.yaw, k)) + (calm ? 0 : drift.x * 0.16), pitch = mix((a, b, k) => lerp(a.s.pitch, b.s.pitch, k)) + (calm ? 0 : drift.y * 0.09);
    const d = mix((a, b, k) => Math.exp(lerp(Math.log(a.d), Math.log(b.d), k)));
    mix((a, b, k) => tgt.set(...a.s.t).lerp(new THREE.Vector3(...b.s.t), k));
    cam.position.set(tgt.x + Math.sin(yaw) * Math.cos(pitch) * d, tgt.y + Math.sin(pitch) * d, tgt.z + Math.cos(yaw) * Math.cos(pitch) * d);
    cam.lookAt(tgt);
    cam.setViewOffset(vw, vh, -mix((a, b, k) => lerp(a.ox, b.ox, k)) * vw, -mix((a, b, k) => lerp(a.oy, b.oy, k)) * vh, vw, vh);

    openNow = mix((a, b, k) => lerp(a.s.open, b.s.open, k)); house.open(ease(openNow));
    const nw = nightForced ?? mix((a, b, k) => lerp(a.s.night, b.s.night, ease(k)));
    nightNow = calm ? nw : lerp(nightNow, nw, 1 - Math.exp(-5 * dt)); const n = nightNow;
    mix((a, b, k) => bg.copy(a.c).lerp(b.c, k)); if (nightForced) bg.lerp(NIGHT_BG, n);
    backdrop.style.backgroundColor = '#' + bg.getHexString();
    sun.intensity = lerp(2.5, 0.22, n); sun.position.x = lerp(-7, -1.5, openNow); sun.color.set('#fff0d8').lerp(new THREE.Color('#9d9bff'), n);
    hemi.intensity = lerp(0.9, 0.34, n); hemi.color.set('#ffffff').lerp(new THREE.Color('#8d83e8'), n); scene.environmentIntensity = lerp(0.42, 0.13, n);
    for (const l of house.lamps) { l.l.intensity = n * (l.name === 'attic' ? 9 : 7); if (l.bulb) l.bulb.material.emissiveIntensity = 0.5 + n * 1.6; }
    for (const g of house.glass) { g.emissiveIntensity = n * 0.9; }

    // the house lands on the lawn when the page opens
    const e = entry, b = e < 1 ? 1 - Math.pow(2, -9 * e) * Math.cos(e * 11) : 1; house.root.scale.set(2 - b > 1.2 ? 1.2 : 2 - b, b, 2 - b > 1.2 ? 1.2 : 2 - b);

    if (!calm) { house.update(t, dt); clouds.forEach((c, i) => { c.rotation.z = Math.sin(t * 0.45 + i * 1.7) * 0.035; }); } else if (!frame.once) { house.update(2.3, 1); frame.once = 1; }
    const hot = held && moved > 6 ? roomAt(hand) : null;
    for (const [k, m] of Object.entries(glows)) { m.material.opacity = lerp(m.material.opacity, hot === k ? 0.34 : 0, 0.2); m.visible = m.material.opacity > 0.01; }
    for (const p of pets) {
      if (p === held) {
        const vx = (hand.x - p.prev.x) / Math.max(dt, 0.008); p.look.x = lerp(p.look.x, THREE.MathUtils.clamp(vx * 0.09, -1, 1), 0.15); p.prev.copy(hand);
        p.root.position.lerp(tgt.set(hand.x, hand.y - 1.05, hand.z), 1 - Math.exp(-20 * dt));
      } else if (p.fly > 0) {
        p.fly = calm ? 0 : Math.max(0, p.fly - dt * 1.9); const k = 1 - p.fly, q = ease(k);
        p.root.position.lerpVectors(p.from, p.to, q); p.root.position.y += Math.sin(k * Math.PI) * 0.5;
        if (p.fly === 0) { p.root.position.copy(p.to); p.setMode(p.room); }
      }
      p.update(t, dt, calm);
    }
    if (over && !tag.hidden) { const v = over.root.position.clone(); v.y += over.mode === 'attic' ? 0.7 : 1.75; v.project(cam); tag.style.transform = `translate(${(v.x + 1) / 2 * vw}px, ${(1 - v.y) / 2 * vh}px) translate(-50%, -100%)`; }
    gl.render(scene, cam);
  }
  new IntersectionObserver(([e]) => { gl.setAnimationLoop(e.isIntersecting ? frame : null); }).observe(story);
  frame(performance.now());

  return {
    send(id) { const p = pets.find(q => q.def.id === id), k = ['kitchen', 'play', 'salon', 'attic', 'bath'], n = k[(k.indexOf(p.room) + 1) % k.length]; settle(p, n); return p.room; },
    tidy: () => home(false),
    night(v) { nightForced = v ? 1 : 0; },
    jump() { P = goal; entry = 1; frame(performance.now()); },
  };
}
