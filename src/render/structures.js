// Everything the Watch built: lantern posts, the gatehouse, ten towers.
import { Sculpt } from './sculpt.js';

const W = { wood: '#8a6242', woodD: '#3c281c', plank: '#a87c50', plankD: '#5a3f2a', stone: '#8d9196', stoneD: '#43484f', iron: '#565c68', ironD: '#22252d', brass: '#e0a83e', brassD: '#7a4d1c', rope: '#d8b97a', cloth: '#b5402e', clothD: '#5f1c1c', glow: '#ffc45e', ice: '#a9ecff', iceD: '#3a86c0' };

export function person(s, o = {}) {
  const { cloak = '#37506b', cloakD = '#16202f', hood = cloak, skin = '#e8b48c', trim = W.brass, eyes = true, beard = null, hat = null, scarf = null } = o;
  s.lathe([[0.001, 0.40], [0.055, 0.385], [0.085, 0.30], [0.10, 0.2], [0.135, 0.06], [0.15, 0], [0.001, 0.005]], { c: cloak, c2: cloakD, seg: 11, jit: 0.006 });
  s.torus(0.143, 0.012, { p: [0, 0.018, 0], r: [Math.PI / 2, 0, 0], c: trim, ts: 4, seg: 12 });
  s.ball(0.088, 0.092, 0.086, { p: [0, 0.455, 0.012], c: skin, c2: '#a86f50', seg: 11 });
  if (hat === 'wide') { s.cyl(0.18, 0.19, 0.014, { p: [0, 0.505, 0], c: hood, c2: cloakD, seg: 14 }); s.cone(0.1, 0.19, { p: [0.0, 0.6, -0.01], r: [-0.14, 0, 0.08], c: hood, c2: cloakD, seg: 10 }); s.torus(0.093, 0.013, { p: [0, 0.523, 0], r: [Math.PI / 2, 0, 0], c: trim, ts: 4, seg: 12 }); }
  else if (hat === 'helm') { s.lathe([[0.001, 0.12], [0.05, 0.105], [0.096, 0.03], [0.102, 0]], { p: [0, 0.47, 0], c: W.stone, c2: W.iron, seg: 11 }); s.torus(0.1, 0.012, { p: [0, 0.473, 0], r: [Math.PI / 2, 0, 0], c: trim, ts: 4, seg: 12 }); }
  else if (hat === 'cap') { s.blob(0.1, 0.06, 0.1, { p: [0, 0.525, -0.01], c: hood, c2: cloakD, lump: 0.1 }); }
  else { s.ball(0.107, 0.113, 0.104, { p: [0, 0.462, -0.022], c: hood, c2: cloakD, seg: 11 }); s.cone(0.05, 0.13, { p: [0, 0.52, -0.105], r: [-1.9, 0, 0], c: hood, seg: 7 }); s.torus(0.082, 0.02, { p: [0, 0.452, 0.045], r: [-0.12, 0, 0], c: hood, c2: cloakD, ts: 5, seg: 13 }); }
  if (eyes) for (const x of [-0.031, 0.031]) s.ball(0.0125, 0.018, 0.009, { p: [x, 0.458, 0.094], c: '#1a1416', seg: 6, vary: 0 });
  s.ball(0.017, 0.015, 0.018, { p: [0, 0.437, 0.1], c: '#e59a78', seg: 6 });
  if (beard) { s.blob(0.066, 0.075, 0.045, { p: [0, 0.39, 0.072], c: beard, c2: '#8a8078', lump: 0.18, freq: 3 }); }
  if (scarf) { s.torus(0.07, 0.03, { p: [0, 0.378, 0.005], r: [Math.PI / 2, 0, 0], c: scarf, c2: '#7a1f1c', ts: 6, seg: 12 }); s.box(0.06, 0.2, 0.02, { p: [0.05, 0.3, -0.1], r: [0.35, 0, 0.15], c: scarf, c2: '#7a1f1c', mode: 4, phase: 1, pivot: [0.05, 0.38, -0.07] }); }
}
export function arm(s, a, b, c = '#37506b', hand = '#e8b48c', r = 0.028) { s.tube([a, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 - 0.03, (a[2] + b[2]) / 2], b], (t) => r * (1.15 - t * 0.35), { c, rs: 6, seg: 5 }); s.ball(r * 0.95, r * 0.95, r * 0.95, { p: b, c: hand, seg: 7 }); }

export function lanternBody(s, x, y, z, k = 1, glow = 1.0, glass = W.glow) {
  s.at(x, y, z, 0, 0, 0, k);
  s.cyl(0.075, 0.085, 0.02, { p: [0, -0.1, 0], c: W.iron, c2: W.ironD, seg: 6 }); s.cyl(0.058, 0.066, 0.17, { p: [0, 0, 0], c: glass, glow, seg: 6, vary: 0 });
  for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3 + Math.PI / 6; s.cyl(0.007, 0.007, 0.18, { p: [Math.sin(a) * 0.07, 0, Math.cos(a) * 0.07], c: W.ironD, seg: 4 }); }
  s.cone(0.1, 0.08, { p: [0, 0.125, 0], c: W.iron, c2: W.ironD, seg: 6 }); s.torus(0.024, 0.006, { p: [0, 0.185, 0], c: W.brass, ts: 4, seg: 8 }); s.out();
}

// Two pieces, so the glass can go dark on its own.
export function lanternPost(part) {
  const s = new Sculpt(3);
  if (part === 'post') {
    s.tube([[0, -0.05, 0], [0.02, 0.5, 0], [-0.01, 1.02, 0], [0.09, 1.28, 0], [0.27, 1.33, 0], [0.34, 1.26, 0]], (t) => 0.055 - t * 0.028, { c: W.wood, c2: W.woodD, rs: 7, seg: 20 });
    s.tube([[0, 0.86, 0], [0.12, 1.0, 0], [0.17, 1.25, 0]], 0.018, { c: W.wood, rs: 5 });
    for (const y of [0.3, 0.62]) s.torus(0.055, 0.012, { p: [0.01, y, 0], r: [Math.PI / 2, 0, 0], c: W.rope, ts: 4, seg: 9 });
    s.blob(0.17, 0.09, 0.16, { p: [0, 0.02, 0], c: W.stone, c2: W.stoneD, lump: 0.35, facet: true }); s.blob(0.1, 0.07, 0.1, { p: [0.13, 0.01, 0.1], c: W.stone, c2: W.stoneD, lump: 0.35, facet: true }); s.blob(0.1, 0.06, 0.1, { p: [-0.12, 0.01, 0.09], c: '#6f8a48', c2: '#33472a', lump: 0.3 });
    return s.build();
  }
  if (part === 'cage') {
    for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3; s.cyl(0.008, 0.008, 0.23, { p: [0.34 + Math.sin(a) * 0.085, 1.05, Math.cos(a) * 0.085], c: W.ironD, seg: 4 }); }
    s.cyl(0.095, 0.105, 0.028, { p: [0.34, 0.925, 0], c: W.iron, c2: W.ironD, seg: 6 }); s.cone(0.128, 0.1, { p: [0.34, 1.215, 0], c: W.brass, c2: W.brassD, seg: 6 }); s.torus(0.03, 0.007, { p: [0.34, 1.275, 0], c: W.brass, ts: 4, seg: 8 });
    return s.build();
  }
  s.cyl(0.07, 0.08, 0.2, { p: [0.34, 1.05, 0], c: '#ffffff', glow: 1, seg: 8, vary: 0 }); return s.build();
}
export function signpost() {
  const s = new Sculpt(8); s.cyl(0.04, 0.055, 1.0, { p: [0, 0.48, 0], c: W.wood, c2: W.woodD, seg: 7 });
  s.box(0.62, 0.17, 0.05, { p: [0.12, 0.82, 0.04], r: [0, 0, 0.09], c: W.plank, c2: W.plankD, bevel: 0.02 }); s.box(0.5, 0.15, 0.05, { p: [-0.1, 0.6, 0.04], r: [0, 0, -0.13], c: W.plank, c2: W.plankD, bevel: 0.02 });
  for (const [x, y, l, r] of [[0.02, 0.83, 0.18, 0.1], [0.22, 0.84, 0.12, 0.1], [-0.12, 0.6, 0.2, -0.13]]) s.box(l, 0.022, 0.01, { p: [x, y, 0.071], r: [0, 0, r], c: '#3a281c', bevel: 0.003 });
  return s.build();
}
export function ruin(seed) {
  const s = new Sculpt(seed), R = s.rand;
  for (let i = 0; i < 4; i++) { const n = 1 + Math.floor((1 - Math.abs(i - 1.2) / 3) * 4 * (0.6 + R() * 0.5)); for (let j = 0; j < n; j++) s.box(0.3, 0.2, 0.26, { p: [(i - 1.5) * 0.29 + (j % 2) * 0.05, 0.09 + j * 0.195, (R() - 0.5) * 0.03], r: [0, (R() - 0.5) * 0.12, 0], c: '#8f918f', c2: '#50545a', bevel: 0.03, vary: 0.13 }); if (R() < 0.7) s.blob(0.16, 0.05, 0.13, { p: [(i - 1.5) * 0.29, n * 0.195, 0], c: '#6f8a48', c2: '#3a5029', lump: 0.3 }); }
  for (let i = 0; i < 3; i++) s.box(0.2, 0.14, 0.17, { p: [(R() - 0.5) * 0.9, 0.05, 0.26 + R() * 0.1], r: [R() * 0.4, R() * 3, R() * 0.4], c: '#85888a', c2: '#474b52', bevel: 0.03 });
  return s.build();
}
export function wickerRib() {
  const s = new Sculpt(5), P = []; for (let i = 0; i <= 10; i++) { const a = Math.PI * i / 10; P.push([Math.cos(a) * 0.58, Math.sin(a) * 1.05, 0]); }
  s.tube(P, 0.03, { c: '#d8a860', c2: '#8a5f34', seg: 22 }); s.tube(P.map(([x, y]) => [x * 1.07, y * 1.05, 0.05]), 0.018, { c: '#b9854a', seg: 22, rs: 5 });
  for (const i of [2, 5, 8]) { s.ball(0.045, 0.045, 0.045, { p: P[i], c: '#ffcf7a', glow: 0.45, seg: 7 }); }
  return s.build();
}

// The gatehouse. Its great lamp is your lives.
export function gatehouse(part) {
  const s = new Sculpt(12), R = s.rand;
  if (part === 'flame') { s.lathe([[0.001, 0.5], [0.05, 0.36], [0.12, 0.2], [0.15, 0.08], [0.1, 0.0], [0.001, -0.02]], { p: [0, 0, 0], c: '#ffffff', glow: 1, seg: 10, vary: 0 }); return s.build(); }
  // two stout stone drums and the arch between
  for (const sd of [-1, 1]) {
    s.lathe([[0.46, -0.1], [0.44, 0.12], [0.37, 0.2], [0.35, 1.35], [0.43, 1.45], [0.43, 1.6], [0.36, 1.6]], { p: [0, 0, sd * 0.86], c: W.stone, c2: W.stoneD, seg: 14, jit: 0.018 });
    for (let k = 0; k < 26; k++) { const a = R() * 6.28, y = 0.25 + R() * 1.05; s.box(0.17 + R() * 0.07, 0.1, 0.05, { p: [Math.cos(a) * 0.36, y, sd * 0.86 + Math.sin(a) * 0.36], r: [0, Math.PI / 2 - a, 0], c: R() < 0.4 ? '#a5a59c' : '#74797f', c2: '#565b62', bevel: 0.02, vary: 0.1 }); }
    s.cone(0.62, 0.85, { p: [0, 2.02, sd * 0.86], c: '#8c4a3a', c2: '#4a2526', seg: 12, hs: 3, jit: 0.03 });
    for (let k = 0; k < 3; k++) s.torus(0.55 - k * 0.17, 0.018, { p: [0, 1.68 + k * 0.235, sd * 0.86], r: [Math.PI / 2, 0, 0], c: '#6b3230', ts: 4, seg: 14 });
    s.cyl(0.014, 0.014, 0.42, { p: [0, 2.6, sd * 0.86], c: W.iron, seg: 5 }); s.box(0.3, 0.15, 0.014, { p: [-0.16, 2.7, sd * 0.86], c: W.cloth, c2: W.clothD, bevel: 0.004, mode: 4, phase: sd, pivot: [0, 2.7, sd * 0.86] });
    s.box(0.03, 0.26, 0.15, { p: [-0.362, 0.92, sd * 0.86], c: '#ffb648', glow: 0.75, bevel: 0.01 }); s.box(0.045, 0.03, 0.2, { p: [-0.372, 0.78, sd * 0.86], c: W.wood, bevel: 0.008 }); s.box(0.045, 0.3, 0.02, { p: [-0.378, 0.92, sd * 0.86], c: W.woodD, bevel: 0.004 });
    lanternBody(s, -0.52, 0.55, sd * 0.62, 1.05, 0.9);
  }
  const arch = []; for (let i = 0; i <= 8; i++) { const a = Math.PI * i / 8; arch.push(a); s.box(0.3, 0.2, 0.17, { p: [0, 0.88 + Math.sin(a) * 0.5, Math.cos(a) * 0.52], r: [Math.PI / 2 - a, 0, 0], c: '#a3a49e', c2: '#686d73', bevel: 0.03, vary: 0.1 }); }
  s.box(0.42, 0.3, 1.1, { p: [0, 1.52, 0], c: W.stone, c2: W.stoneD, bevel: 0.03 });
  s.box(0.52, 0.07, 1.2, { p: [0, 1.7, 0], c: W.plank, c2: W.plankD, bevel: 0.02 });
  for (let i = -2; i <= 2; i++) for (const x of [-0.24, 0.24]) s.box(0.08, 0.14, 0.13, { p: [x, 1.8, i * 0.24], c: W.stone, c2: W.stoneD, bevel: 0.02 });
  // the lamp house
  for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3; s.cyl(0.028, 0.034, 0.92, { p: [Math.cos(a) * 0.29, 2.2, Math.sin(a) * 0.29], c: W.iron, c2: W.ironD, seg: 6 }); }
  s.lathe([[0.001, 1.74], [0.36, 1.74], [0.4, 1.8], [0.33, 1.88], [0.2, 1.9], [0.001, 1.88]], { c: W.brass, c2: W.brassD, seg: 12 });
  s.cone(0.46, 0.42, { p: [0, 2.86, 0], c: W.brass, c2: W.brassD, seg: 6 }); s.ball(0.06, 0.08, 0.06, { p: [0, 3.1, 0], c: W.brass, seg: 8 });
  // the way through: dark, with the portcullis up
  for (let i = -2; i <= 2; i++) s.cyl(0.022, 0.022, 0.4, { p: [0.05, 1.2, i * 0.17], c: W.ironD, seg: 5 });
  s.box(0.3, 0.25, 0.36, { p: [-0.36, 0.12, -1.42], r: [0, 0.3, 0], c: W.plank, c2: W.plankD, bevel: 0.02 }); s.cyl(0.15, 0.15, 0.36, { p: [-0.5, 0.18, 1.42], c: W.wood, c2: W.woodD, seg: 10 }); for (const y of [0.08, 0.28]) s.torus(0.153, 0.012, { p: [-0.5, y, 1.42], r: [Math.PI / 2, 0, 0], c: W.iron, ts: 4, seg: 12 });
  return s.build();
}

/* ---------- towers ---------- */
export const TINT = { bow: '#5fae4a', mortar: '#e0702e', frost: '#5cc8f0', bramble: '#e0508a', spark: '#a06cf0', ward: '#e8dcc0', pike: '#4a7fe0', cinder: '#f0452a', cauldron: '#9a4fc0', muster: '#e8b13a' };
let KIND = 'bow';
const gold = (l) => (l >= 4 ? W.brass : l === 3 ? '#c9b48a' : W.iron);
function footing(s, l, wood = false) {
  if (wood) { for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2 + Math.PI / 4; s.tube([[Math.cos(a) * 0.36, -0.06, Math.sin(a) * 0.36], [Math.cos(a) * 0.27, 0.35, Math.sin(a) * 0.27]], 0.04, { c: W.wood, c2: W.woodD, rs: 6 }); } }
  else { s.lathe([[0.45, -0.08], [0.44, 0.06], [0.38, 0.1], [0.36, 0.17], [0.001, 0.18]], { c: W.stone, c2: W.stoneD, seg: 12, jit: 0.02 }); for (let i = 0; i < 8; i++) { const a = i * 0.785 + 0.2; s.blob(0.085, 0.06, 0.075, { p: [Math.cos(a) * 0.42, 0.01, Math.sin(a) * 0.42], c: i % 3 ? '#8c9094' : '#6f8a48', c2: W.stoneD, lump: 0.3, facet: true, detail: 1 }); } }
  s.torus(0.43, 0.034, { p: [0, 0.055, 0], r: [Math.PI / 2, 0, 0], c: TINT[KIND], c2: TINT[KIND], glow: 0.05, ts: 6, seg: 20, vary: 0 });
  if (l >= 2) s.torus(0.395, 0.024, { p: [0, 0.12, 0], r: [Math.PI / 2, 0, 0], c: gold(l), c2: W.ironD, ts: 5, seg: 18 });
  if (l >= 4) for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3; s.ball(0.035, 0.035, 0.035, { p: [Math.cos(a) * 0.42, 0.12, Math.sin(a) * 0.42], c: '#ffcf6a', glow: 0.35, seg: 7 }); }
}
const banner = (s, c, y = 0.8) => { s.cyl(0.012, 0.014, y + 0.25, { p: [-0.33, (y + 0.25) / 2, -0.28], c: W.wood, seg: 5 }); s.box(0.02, 0.26, 0.17, { p: [-0.33, y + 0.06, -0.19], c, c2: W.clothD, bevel: 0.004, mode: 4, phase: 2, pivot: [-0.33, y + 0.19, -0.28] }); };

const T = {
  bow(b, h, l, br) {
    const H = 0.78 + l * 0.09;
    for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2 + Math.PI / 4; b.tube([[Math.cos(a) * 0.4, -0.06, Math.sin(a) * 0.4], [Math.cos(a) * 0.26, H, Math.sin(a) * 0.26]], 0.036 + l * 0.003, { c: W.wood, c2: W.woodD, rs: 6 }); }
    for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2; b.box(0.55, 0.035, 0.035, { p: [Math.sin(a) * 0.26, H * 0.45, Math.cos(a) * 0.26], r: [0, a, i % 2 ? 0.3 : -0.3], c: W.wood, bevel: 0.008 }); }
    b.cyl(0.4, 0.36, 0.06, { p: [0, H, 0], c: W.plank, c2: W.plankD, seg: 10 }); const n = 9 + (l > 2 ? 3 : 0); for (let i = 0; i < n; i++) { const a = i / n * 6.283; b.box(0.13, 0.17 + (i % 2) * 0.03, 0.03, { p: [Math.sin(a) * 0.38, H + 0.1, Math.cos(a) * 0.38], r: [0, a, 0], c: i % 2 ? W.plank : '#94693f', c2: W.plankD, bevel: 0.01 }); }
    if (l >= 2) b.torus(0.4, 0.018, { p: [0, H + 0.12, 0], r: [Math.PI / 2, 0, 0], c: l > 2 ? W.brass : W.rope, ts: 5, seg: 18 }); for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2 + 0.4; b.box(0.2, 0.2, 0.02, { p: [Math.sin(a) * 0.41, H - 0.02, Math.cos(a) * 0.41], r: [-0.12, a, 0], c: TINT.bow, c2: '#2f6a2c', bevel: 0.006 }); } if (l >= 3) banner(b, br === 'b' ? '#3f6fb0' : TINT.bow, H + 0.25); b.box(0.1, H, 0.03, { p: [0, H / 2, -0.34], r: [0.12, 0, 0], c: W.wood, c2: W.woodD, bevel: 0.01 }); lanternBody(b, -0.36, H - 0.12, 0.12, 0.62, 0.8);
    h.at(0, H + 0.02, 0, 0, 0, 0, 1.08); person(h, { cloak: '#4f7a45', cloakD: '#1f3420', hood: l > 3 ? '#e0a83e' : '#5e8f50', trim: W.brass }); arm(h, [-0.09, 0.32, 0.03], [-0.03, 0.33, 0.2], '#4f7a45'); arm(h, [0.09, 0.32, 0.02], [0.05, 0.345, 0.09], '#4f7a45');
    const two = br === 'a'; for (const o of two ? [-0.035, 0.045] : [0]) { h.tube([[-0.03, 0.33 + o - 0.24, 0.14], [-0.03, 0.33 + o - 0.12, 0.23], [-0.03, 0.33 + o, 0.245], [-0.03, 0.33 + o + 0.12, 0.23], [-0.03, 0.33 + o + 0.24, 0.14]], (t) => 0.018 - Math.abs(t - 0.5) * 0.018, { c: br === 'b' ? '#7fc0ff' : '#c98a4a', rs: 5 }); h.tube([[-0.03, 0.09 + o, 0.14], [0.02, 0.33 + o, 0.09], [-0.03, 0.57 + o, 0.14]], 0.004, { c: '#fff2d8', rs: 3, seg: 6 }); }
    h.cyl(0.045, 0.04, 0.2, { p: [0.03, 0.32, -0.13], r: [0.2, 0, -0.35], c: '#7a4a2e', seg: 7 }); for (let i = 0; i < 3; i++) h.box(0.012, 0.07, 0.03, { p: [0.05 + i * 0.018, 0.45, -0.155], c: '#f0e4d0', bevel: 0.002 }); h.out();
    return { y: H + 0.4, z: 0.28 };
  },
  mortar(b, h, l, br) {
    footing(b, l); b.cyl(0.3, 0.34, 0.1, { p: [0, 0.2, 0], c: W.plank, c2: W.plankD, seg: 10 });
    for (let i = 0; i < 4; i++) b.ball(0.065, 0.065, 0.065, { p: [-0.3 + (i % 2) * 0.12, 0.23 + (i > 1 ? 0.09 : 0), -0.24 + (i === 2 ? 0.05 : 0)], c: br === 'b' ? '#b0402e' : '#3b3f49', c2: '#17181d', seg: 9 });
    h.at(0, 0.25, 0); for (const x of [-0.2, 0.2]) { h.box(0.06, 0.32, 0.34, { p: [x, 0.13, -0.02], c: W.wood, c2: W.woodD, bevel: 0.02, taper: 0.7 }); h.torus(0.06, 0.02, { p: [x * 1.18, 0.2, 0], r: [0, Math.PI / 2, 0], c: gold(l), ts: 5, seg: 10 }); }
    h.at(0, 0.2, 0, 0.62, 0, 0); const k = 1 + l * 0.05 + (br ? 0.12 : 0); h.lathe([[0.001, -0.17], [0.13 * k, -0.15], [0.16 * k, -0.04], [0.15 * k, 0.16], [0.19 * k, 0.28], [0.2 * k, 0.34], [0.15 * k, 0.35], [0.13 * k, 0.2], [0.001, 0.15]], { c: '#6d5a5c', c2: '#2c2226', seg: 14 }); h.torus(0.18 * k, 0.03, { p: [0, 0.15, 0], r: [Math.PI / 2, 0, 0], c: TINT.mortar, ts: 6, seg: 16 }); h.torus(0.165 * k, 0.022, { p: [0, 0.04, 0], r: [Math.PI / 2, 0, 0], c: gold(l), ts: 5, seg: 14 }); h.torus(0.195 * k, 0.024, { p: [0, 0.32, 0], r: [Math.PI / 2, 0, 0], c: l > 2 ? W.brass : W.stone, ts: 5, seg: 16 }); h.cyl(0.12 * k, 0.12 * k, 0.02, { p: [0, 0.2, 0], c: '#ff8a3a', glow: 0.35, seg: 10 }); h.out();
    h.at(0.02, 0, -0.33, 0, 0, 0, 0.92); person(h, { cloak: '#8c4a32', cloakD: '#3f1e1a', hat: 'cap', hood: '#d08a3e', beard: '#d8cfc4' }); arm(h, [0.1, 0.3, 0.03], [0.16, 0.25, 0.17], '#8c4a32'); arm(h, [-0.1, 0.3, 0.03], [-0.15, 0.36, 0.14], '#8c4a32'); h.out().out(); if (l >= 3) banner(b, '#d08a3e', 0.75);
    return { y: 0.72, z: 0.25 };
  },
  frost(b, h, l, br) {
    footing(b, l); const n = 5 + l; b.lathe([[0.3, 0.16], [0.24, 0.3], [0.27, 0.36], [0.2, 0.4], [0.001, 0.4]], { c: '#9fb4c4', c2: '#4a5a70', seg: 8 });
    for (let i = 0; i < n; i++) { const a = i * 2.4, d = 0.24 + (i % 2) * 0.08, hh = 0.2 + (i % 3) * 0.08 + l * 0.02; b.cone(0.05, hh, { p: [Math.cos(a) * d, 0.17 + hh / 2, Math.sin(a) * d], r: [Math.sin(a) * 0.4, 0, -Math.cos(a) * 0.4], c: '#e8fbff', c2: W.iceD, glow: 0.12, seg: 5 }); }
    h.at(0, 0.42, 0); const H = 0.55 + l * 0.1; const cry = (r, hh, o) => { h.cone(r, hh * 0.68, { p: [o[0], o[1] + hh * 0.34 + hh * 0.18, o[2]], c: '#f2feff', c2: '#7fd0f5', glow: 0.3, seg: 6 }); h.cone(r, hh * 0.34, { p: [o[0], o[1] + hh * 0.01, o[2]], r: [Math.PI, 0, 0], c: '#5fb4e6', c2: '#bdf0ff', glow: 0.22, seg: 6 }); };
    cry(0.13 + l * 0.012, H, [0, 0.16, 0]); if (l > 1) for (let i = 0; i < (l > 3 ? 4 : 2); i++) { const a = i * (l > 3 ? 1.57 : 3.14) + 0.6; h.at(0, 0, 0); h.defaults = { mode: 7, phase: 0, pivot: [0, 0, 0] }; cry(0.05, 0.24, [Math.cos(a) * 0.3, 0.32, Math.sin(a) * 0.3]); h.defaults = {}; h.out(); }
    h.torus(0.21, 0.018, { p: [0, 0.2, 0], r: [Math.PI / 2, 0, 0], c: gold(l), ts: 5, seg: 16 }); if (br === 'b') h.torus(0.3, 0.014, { p: [0, 0.5, 0], r: [1.2, 0, 0], c: W.brass, ts: 4, seg: 20, mode: 7 }); h.out();
    return { y: 0.42 + H * 0.75, z: 0, light: ['#7fd4ff', 1.6, 0.5] };
  },
  spark(b, h, l, br) {
    footing(b, l); b.cyl(0.2, 0.26, 0.2, { p: [0, 0.26, 0], c: W.wood, c2: W.woodD, seg: 9 }); const n = 4 + l; for (let i = 0; i < n; i++) b.torus(0.17 - i * 0.012, 0.024, { p: [0, 0.4 + i * 0.072, 0], r: [Math.PI / 2, 0, 0], c: '#e08a4a', c2: '#8a4424', ts: 6, seg: 16 }); b.cyl(0.07, 0.1, n * 0.075 + 0.1, { p: [0, 0.4 + n * 0.035, 0], c: '#e8e2d2', c2: '#a39a86', seg: 8 });
    const H = 0.42 + n * 0.072; h.at(0, H, 0); h.ball(0.15 + l * 0.01, 0.16 + l * 0.01, 0.15 + l * 0.01, { p: [0, 0.18, 0], c: '#d9b0ff', c2: '#8a6cff', glow: 0.42, seg: 14 }); h.cyl(0.08, 0.1, 0.05, { p: [0, 0.03, 0], c: W.brass, c2: W.brassD, seg: 10 }); h.cyl(0.06, 0.05, 0.05, { p: [0, 0.35, 0], c: W.brass, seg: 9 });
    for (let i = 0; i < 3; i++) { const a = i * 2.09; h.tube([[Math.cos(a) * 0.09, 0.03, Math.sin(a) * 0.09], [Math.cos(a) * 0.21, 0.18, Math.sin(a) * 0.21], [Math.cos(a) * 0.06, 0.36, Math.sin(a) * 0.06]], 0.012, { c: W.brass, rs: 4 }); } const tips = br === 'a' ? 4 : 2; for (let i = 0; i < tips; i++) { const a = i / tips * 6.28; h.tube([[0, 0.37, 0], [Math.cos(a) * 0.1, 0.47, Math.sin(a) * 0.1], [Math.cos(a) * 0.12, 0.56 + l * 0.01, Math.sin(a) * 0.12]], (t) => 0.018 - t * 0.012, { c: '#e08a4a', rs: 5 }); h.ball(0.024, 0.024, 0.024, { p: [Math.cos(a) * 0.12, 0.57 + l * 0.01, Math.sin(a) * 0.12], c: '#f0dcff', glow: 0.8, seg: 7 }); } h.out();
    b.at(0.3, 0.12, -0.18, 0, 0.6, 0, 0.8); person(b, { cloak: '#7a559c', cloakD: '#33224a', hat: 'wide', hood: '#8d66b4' }); b.out();
    return { y: H + 0.35, z: 0, light: ['#b48aff', 1.5, 0.45] };
  },
  bramble(b, h, l, br) {
    b.blob(0.42, 0.16, 0.42, { p: [0, 0, 0], c: '#6b4c34', c2: '#33241a', lump: 0.25 }); const n = 6 + l * 2; for (let i = 0; i < n; i++) { const a = i / n * 6.28, d = 0.44 + (i % 2) * 0.05, hh = 0.2 + (i % 3) * 0.1; b.tube([[Math.cos(a) * 0.16, 0.05, Math.sin(a) * 0.16], [Math.cos(a) * d * 0.9, 0.12 + hh, Math.sin(a) * d * 0.9], [Math.cos(a + 0.5) * d, hh * 0.6, Math.sin(a + 0.5) * d], [Math.cos(a + 0.7) * d * 1.05, 0.0, Math.sin(a + 0.7) * d * 1.05]], (t) => 0.036 - t * 0.014, { c: '#5e8a3e', c2: '#2a4522', rs: 5, seg: 11 }); for (let k = 0; k < 3; k++) { const t = 0.25 + k * 0.22; b.cone(0.017, 0.08, { p: [Math.cos(a + t * 0.6) * d * (0.55 + t * 0.55), 0.12 + hh * (1 - Math.abs(t - 0.45)), Math.sin(a + t * 0.6) * d * (0.55 + t * 0.55)], r: [Math.sin(a) * 1.0, 0, -Math.cos(a) * 1.0], c: '#f2d9b0', seg: 4 }); } }
    h.at(0, 0.1, 0); h.tube([[0, 0, -0.05], [0, 0.22, -0.14], [0, 0.42, -0.05], [0, 0.5, 0.05]], (t) => 0.07 - t * 0.02, { c: '#6f9c48', c2: '#2f4d25', rs: 7 }); const k = 1 + l * 0.07; const pc = br === 'b' ? '#d23a4a' : '#d85a86'; h.at(0, 0.52, 0.08, 0.15, 0, 0, k);
    h.lathe([[0.001, -0.02], [0.13, 0.0], [0.19, 0.08], [0.17, 0.15]], { r: [1.35, 0, 0], p: [0, -0.01, 0], c: pc, c2: '#6a2238', seg: 12 }); h.lathe([[0.001, -0.02], [0.12, 0.0], [0.17, 0.07], [0.15, 0.12]], { r: [1.95, 0, 0], p: [0, -0.06, 0.02], c: '#8fb04a', c2: '#3d5a24', seg: 12, mode: 6, pivot: [0, -0.05, -0.03] }); for (let i = 0; i < 7; i++) { const a = -1.2 + i * 0.4; h.cone(0.018, 0.07, { p: [Math.sin(a) * 0.14, 0.045 + Math.cos(a) * 0.02, 0.09 + Math.cos(a) * 0.05], r: [2.9, 0, 0], c: '#fff4dc', seg: 4 }); } for (const x of [-0.07, 0.07]) { h.ball(0.03, 0.035, 0.022, { p: [x, 0.13, 0.05], c: '#fff0a8', glow: 0.35, seg: 8 }); h.ball(0.013, 0.02, 0.012, { p: [x, 0.13, 0.07], c: '#1a1416', seg: 6 }); }
    for (let i = 0; i < 6; i++) { const a = i * 1.047; h.at(0, 0.02, -0.06, 0.2, 0, a); h.blade(0.13, 0.3, { bend: -0.2, c: '#7fae4e', c2: '#33552a' }); h.out(); } h.out().out();
    return { y: 0.62, z: 0.2 };
  },
  ward(b, h, l, br) {
    footing(b, l); for (let i = 0; i < 3; i++) { const a = i * 2.09 + 0.5; b.tube([[Math.cos(a) * 0.32, 0.14, Math.sin(a) * 0.32], [Math.cos(a) * 0.16, 0.75, Math.sin(a) * 0.16], [0, 1.1 + l * 0.04, 0]], 0.03, { c: W.iron, c2: W.ironD, rs: 6 }); } const Y = 0.62; b.cyl(0.006, 0.006, 0.42, { p: [0, 0.94, 0], c: W.brass, seg: 4 }); b.ball(0.05, 0.05, 0.05, { p: [0, 1.12 + l * 0.04, 0], c: W.brass, seg: 8 });
    h.at(0, Y, 0); h.defaults = { mode: 4, pivot: [0, 0.5, 0] }; h.lathe([[0.001, -0.17], [0.1, -0.15], [0.17, -0.04], [0.17, 0.03], [0.001, 0.03]], { c: W.brass, c2: W.brassD, seg: 12 }); h.lathe([[0.16, 0.05], [0.13, 0.13], [0.05, 0.19], [0.02, 0.24]], { c: W.brass, c2: '#a06c24', seg: 12 }); h.cyl(0.13, 0.13, 0.035, { p: [0, 0.035, 0], c: br === 'b' ? '#9affd8' : '#ff9a4a', glow: 0.75, seg: 10 }); for (let i = 0; i < 6; i++) { const a = i * 1.047; h.box(0.03, 0.08, 0.015, { p: [Math.sin(a) * 0.155, -0.05, Math.cos(a) * 0.155], r: [0, a, 0], c: '#ffb45a', glow: 0.6, bevel: 0.004 }); } h.defaults = {}; h.out();
    b.at(-0.25, 0.14, 0.24, 0, -0.4, 0, 0.82); person(b, { cloak: '#8f8b86', cloakD: '#3b3938', hood: '#a39d95', beard: '#efeae2' }); b.out();
    return { y: Y, z: 0, light: [br === 'b' ? '#7fffd0' : '#ff9a4a', 1.9, 0.55] };
  },
  pike(b, h, l, br) {
    footing(b, l); b.cyl(0.13, 0.19, 0.32, { p: [0, 0.3, 0], c: W.wood, c2: W.woodD, seg: 8 }); b.torus(0.15, 0.022, { p: [0, 0.42, 0], r: [Math.PI / 2, 0, 0], c: gold(l), ts: 5, seg: 12 });
    h.at(0, 0.52, 0); h.box(0.52, 0.34, 0.05, { p: [0, 0.02, 0.17], r: [-0.18, 0, 0], c: TINT.pike, c2: '#274a94', bevel: 0.02 }); h.ball(0.06, 0.06, 0.04, { p: [0, 0.0, 0.2], c: W.brass, seg: 9 }); h.box(0.1, 0.08, 0.72, { p: [0, 0, 0.04], c: W.plank, c2: W.plankD, bevel: 0.02 }); const w = 0.4 + l * 0.03; for (const sd of [-1, 1]) h.tube([[0, 0.03, 0.28], [sd * w * 0.6, 0.03, 0.25], [sd * w, 0.03, 0.06]], (t) => 0.036 - t * 0.02, { c: l > 2 ? W.brass : W.iron, c2: W.ironD, rs: 6 }); for (const sd of [-1, 1]) h.tube([[sd * w, 0.03, 0.06], [0, 0.04, -0.14]], 0.006, { c: '#f2e6cc', rs: 3, seg: 2 });
    const spear = (x) => { h.cyl(0.018, 0.018, 0.74, { p: [x, 0.075, 0.1], r: [Math.PI / 2, 0, 0], c: '#d8b07a', seg: 6 }); h.cone(0.045, 0.17, { p: [x, 0.075, 0.53], r: [Math.PI / 2, 0, 0], c: br === 'b' ? '#ffd27a' : '#dfe6ee', c2: W.iron, glow: br === 'b' ? 0.2 : 0, seg: 4 }); }; if (br === 'a') { spear(-0.05); spear(0.05); } else spear(0);
    h.at(0, -0.1, -0.36, 0, 0, 0, 0.98); person(h, { cloak: '#4a5f7d', cloakD: '#1d2738', hat: 'helm', trim: W.brass }); arm(h, [-0.1, 0.31, 0.03], [-0.05, 0.2, 0.19], '#4a5f7d'); arm(h, [0.1, 0.31, 0.03], [0.05, 0.2, 0.19], '#4a5f7d'); h.out().out(); if (l >= 3) banner(b, '#4a6fae', 0.7);
    return { y: 0.6, z: 0.5 };
  },
  cinder(b, h, l, br) {
    footing(b, l); b.cyl(0.09, 0.14, 0.4, { p: [0, 0.34, 0], c: W.iron, c2: W.ironD, seg: 8 }); const k = 1 + l * 0.05;
    h.at(0, 0.6, 0); h.lathe([[0.001, -0.12], [0.12 * k, -0.1], [0.24 * k, 0.04], [0.28 * k, 0.14], [0.25 * k, 0.14], [0.2 * k, 0.05], [0.001, 0.0]], { c: W.iron, c2: W.ironD, seg: 12 }); for (let i = 0; i < 8; i++) { const a = i * 0.785; h.cone(0.026, 0.14, { p: [Math.cos(a) * 0.275 * k, 0.2, Math.sin(a) * 0.275 * k], c: gold(l), c2: W.ironD, seg: 4 }); } for (let i = 0; i < 9; i++) { const a = i * 2.4, d = i ? 0.06 + (i % 3) * 0.055 : 0; h.blob(0.07, 0.06, 0.07, { p: [Math.cos(a) * d * k, 0.09 + (i % 2) * 0.03, Math.sin(a) * d * k], c: i % 3 ? '#ff7a2a' : '#ffc04a', c2: '#7a1f10', glow: 0.7, lump: 0.35, facet: true, detail: 1 }); } h.out();
    for (const sd of [-1, 1]) b.tube([[sd * 0.12, 0.2, 0], [sd * 0.3, 0.42, 0], [sd * 0.27, 0.66, 0]], 0.022, { c: W.iron, rs: 5 }); b.at(0.27, 0.12, -0.24, 0, 0.5, 0, 0.82); person(b, { cloak: '#b5502e', cloakD: '#4f1c18', hood: '#c96338' }); arm(b, [0.1, 0.3, 0.03], [0.14, 0.42, 0.12], '#b5502e'); b.tube([[0.14, 0.2, 0.12], [0.14, 0.72, 0.13]], 0.012, { c: W.wood, rs: 5 }); b.out(); if (br) banner(b, br === 'a' ? '#e07a2e' : '#4a3a3a', 0.8);
    return { y: 0.8, z: 0, light: ['#ff8a3a', 2.3, 0.85], fire: 0.2 * k };
  },
  cauldron(b, h, l, br) {
    footing(b, l); for (let i = 0; i < 5; i++) { const a = i * 1.257; b.tube([[Math.cos(a) * 0.3, 0.16, Math.sin(a) * 0.3], [0, 0.26, 0]], 0.03, { c: '#5a3a28', c2: '#ff7a2a', rs: 5, glow: 0.12 }); } for (const sd of [-1, 1]) { b.tube([[sd * 0.38, 0.1, 0], [sd * 0.36, 0.92, 0]], 0.03, { c: W.wood, c2: W.woodD, rs: 6 }); } b.tube([[-0.4, 0.92, 0], [0, 0.96, 0], [0.4, 0.92, 0]], 0.03, { c: W.wood, rs: 6 });
    h.at(0, 0.5, 0); const k = 1 + l * 0.05; h.lathe([[0.001, -0.2], [0.14 * k, -0.18], [0.25 * k, -0.04], [0.25 * k, 0.08], [0.2 * k, 0.15], [0.23 * k, 0.19], [0.18 * k, 0.19], [0.17 * k, 0.12], [0.001, 0.12]], { c: W.iron, c2: W.ironD, seg: 14 }); h.cyl(0.175 * k, 0.175 * k, 0.02, { p: [0, 0.135, 0], c: '#6a4a8a', c2: '#2a1a3a', glow: 0.1, seg: 12 }); h.torus(0.23 * k, 0.02, { p: [0, 0.03, 0], r: [Math.PI / 2, 0, 0], c: gold(l), ts: 5, seg: 16 }); for (let i = 0; i < 5; i++) { const a = i * 1.3; h.ball(0.03, 0.03, 0.03, { p: [Math.cos(a) * 0.1, 0.15, Math.sin(a) * 0.1], c: '#9a76c0', seg: 7, mode: 5, phase: i }); } h.tube([[0.05, 0.12, 0.02], [0.2, 0.36, -0.08], [0.26, 0.5, -0.14]], 0.014, { c: W.plank, rs: 5 }); h.out();
    b.at(0.3, 0.14, -0.3, 0, 0.7, 0, 0.86); person(b, { cloak: '#4c4064', cloakD: '#211a30', hat: 'wide', hood: '#3f3556', scarf: '#8fbf5a' }); b.out(); if (br) banner(b, br === 'a' ? '#7a55a8' : '#5a9a4a', 0.75);
    return { y: 0.75, z: 0.1, light: ['#ff8a4a', 1.2, 0.35] };
  },
  muster(b, h, l, br) {
    footing(b, l); b.cyl(0.29, 0.29, 0.2, { p: [0, 0.27, 0], c: '#c23a34', c2: '#7a1f24', seg: 14 }); for (const y of [0.18, 0.36]) b.torus(0.292, 0.018, { p: [0, y, 0], r: [Math.PI / 2, 0, 0], c: W.brass, ts: 5, seg: 18 }); b.cyl(0.27, 0.27, 0.02, { p: [0, 0.375, 0], c: '#efe0c0', seg: 14 }); for (const sd of [-1, 1]) b.tube([[sd * 0.14, 0.2, -0.08], [sd * 0.05, 0.62, 0.0]], 0.026, { c: W.wood, rs: 6 }); const k = 1 + l * 0.06;
    h.at(0, 0.62, 0, -0.22, 0, 0, k); h.tube([[0, -0.04, -0.34], [0, -0.05, -0.12], [0, 0.03, 0.14], [0, 0.14, 0.36]], (t) => 0.03 + t * t * 0.13, { c: '#ead9b8', c2: '#a37a4a', rs: 11, seg: 16 }); h.torus(0.165, 0.022, { p: [0, 0.15, 0.37], r: [-0.45, 0, 0], c: W.brass, ts: 6, seg: 16 }); for (const t of [[0, -0.045, -0.1, 0.05], [0, 0.03, 0.14, 0.085]]) h.torus(t[3], 0.016, { p: [t[0], t[1], t[2]], r: [-0.3, 0, 0], c: gold(l), ts: 5, seg: 12 }); h.out();
    b.at(0, 0.12, -0.33, 0, 0, 0, 0.95); person(b, { cloak: '#a8772e', cloakD: '#4f3214', hat: 'cap', hood: W.cloth }); b.out(); banner(b, br === 'b' ? '#e0a83e' : W.cloth, 0.95); if (l >= 3) { b.cyl(0.012, 0.014, 1.2, { p: [0.33, 0.6, -0.28], c: W.wood, seg: 5 }); b.box(0.02, 0.26, 0.17, { p: [0.33, 1.0, -0.19], c: W.cloth, c2: W.clothD, bevel: 0.004, mode: 4, phase: 4, pivot: [0.33, 1.15, -0.28] }); }
    return { y: 0.9, z: 0.4 };
  },
};
const cache = new Map();
export function towerModel(kind, level = 1, branch = null) {
  const key = kind + level + (branch || ''); if (cache.has(key)) return cache.get(key);
  KIND = kind; const b = new Sculpt(21), h = new Sculpt(22), info = T[kind](b, h, level, level >= 4 ? branch : null) || {};
  const out = { base: b.build(), head: h.build(), ...info }; cache.set(key, out); return out;
}

/* ---------- Sera Venn, captain of the Watch ---------- */
export function sera(part) {
  const s = new Sculpt(31), cloak = '#b23a34', cloakD = '#4f1720';
  if (part === 'arm') { // the lantern pole, swung from the shoulder
    arm(s, [0, 0, 0], [0.05, -0.06, 0.15], cloak); s.tube([[0.05, -0.36, 0.13], [0.05, 0.1, 0.17], [0.05, 0.42, 0.2], [0.05, 0.5, 0.3], [0.05, 0.47, 0.37]], 0.014, { c: '#7a5638', rs: 6 }); lanternBody(s, 0.05, 0.33, 0.37, 0.78, 1.0); return s.build();
  }
  for (const sd of [-1, 1]) { s.tube([[sd * 0.05, 0.16, 0], [sd * 0.055, 0.04, 0.0]], 0.032, { c: '#3a2a2a', rs: 6, mode: 1, phase: sd > 0 ? 0 : Math.PI, pivot: [sd * 0.05, 0.17, 0] }); s.box(0.06, 0.045, 0.1, { p: [sd * 0.055, 0.022, 0.02], c: '#5a3a26', bevel: 0.015, mode: 1, phase: sd > 0 ? 0 : Math.PI, pivot: [sd * 0.05, 0.17, 0] }); }
  s.lathe([[0.001, 0.41], [0.06, 0.39], [0.085, 0.3], [0.095, 0.2], [0.12, 0.13], [0.001, 0.13]], { c: '#d9c7a2', c2: '#7a5a3a', seg: 11 }); s.torus(0.098, 0.014, { p: [0, 0.22, 0], r: [Math.PI / 2, 0, 0], c: '#5a3a26', ts: 5, seg: 12 }); s.box(0.035, 0.035, 0.015, { p: [0, 0.22, 0.1], c: W.brass, bevel: 0.006 });
  // cloak, open at the front, moving behind
  s.lathe([[0.066, 0.4], [0.1, 0.32], [0.125, 0.2], [0.17, 0.07]], { c: cloak, c2: cloakD, seg: 13, p: [0, 0, -0.022], mode: 4, phase: 0.5, pivot: [0, 0.4, -0.02] });
  s.torus(0.07, 0.03, { p: [0, 0.4, 0], r: [Math.PI / 2, 0, 0], c: '#e8c98a', c2: '#a37a3e', ts: 6, seg: 12 });
  s.ball(0.09, 0.094, 0.088, { p: [0, 0.48, 0.01], c: '#c98a62', c2: '#8a563c', seg: 12 }); s.ball(0.104, 0.103, 0.1, { p: [0, 0.496, -0.018], c: '#2e2430', c2: '#171218', seg: 12 }); s.blob(0.055, 0.07, 0.05, { p: [0, 0.47, -0.13], c: '#2e2430', lump: 0.2, mode: 4, phase: 0.2, pivot: [0, 0.52, -0.09] }); s.torus(0.03, 0.01, { p: [0, 0.51, -0.105], c: cloak, ts: 4, seg: 8 });
  for (const x of [-0.033, 0.033]) s.ball(0.0125, 0.018, 0.009, { p: [x, 0.482, 0.092], c: '#1a1416', seg: 6 }); s.ball(0.015, 0.014, 0.016, { p: [0, 0.462, 0.097], c: '#d99a72', seg: 6 }); s.box(0.03, 0.007, 0.007, { p: [0.004, 0.438, 0.087], c: '#6a3328', bevel: 0.002 });
  arm(s, [-0.09, 0.35, 0.01], [-0.125, 0.22, 0.06], cloak, '#c98a62'); s.torus(0.045, 0.012, { p: [-0.02, 0.31, 0.09], r: [0.2, 0.3, 0.6], c: '#5a3a26', ts: 4, seg: 10 });
  return s.build();
}
