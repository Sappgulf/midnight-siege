// Trees, rocks, ferns, mushrooms: the wood itself.
import { Sculpt } from './sculpt.js';

// phones get the same wood from fewer, bigger leaves
export const LOD = { lite: false };
const sway = (from, amt) => (v) => Math.max(0, v.y - from) * amt;

export function fir(seed, pal = {}) {
  const { leaf = '#2f5a4c', dark = '#16342f', tip = '#5f8d6a', bark = '#4a3528' } = pal;
  const s = new Sculpt(seed), R = s.rand, h = 2.6 + R() * 1.1, n = 6;
  s.cyl(0.05, 0.13, h * 0.55, { p: [0, h * 0.27, 0], c: bark, c2: '#2b1e18', seg: 6 });
  for (let i = 0; i < n; i++) {
    const t = i / (n - 1), y = h * (0.2 + t * 0.68), r = (0.92 - t * 0.74) * (0.92 + R() * 0.16), hh = h * (0.3 - t * 0.1), seg = 11;
    // a skirt of boughs: a cone whose rim zigzags and droops
    s.at(0, y, 0, (R() - 0.5) * 0.08, R() * 6, (R() - 0.5) * 0.08);
    const pts = LOD.lite ? 14 : 22;
    for (let k = 0; k < 1; k++) {
      const g = skirt(r, hh, pts, R);
      s.add(g, { c: t > 0.8 ? tip : leaf, c2: dark, wind: sway(0.4, 0.42), vary: 0.12 });
    }
    s.out();
  }
  return s.build();
}
import * as THREE from 'three';
function skirt(r, h, n, R) {
  const P = [], N = [], I = [], rings = LOD.lite ? 2 : 3;
  for (let j = 0; j <= rings; j++) {
    const t = j / rings;
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2, spike = i % 2 ? 1 : 0.7;
      const rr = r * Math.pow(t, 0.85) * (j === rings ? spike * (0.92 + R() * 0.16) : j === rings - 1 ? 0.92 : 1);
      const y = h * (1 - t) - (j === rings ? (i % 2 ? 0.13 : 0.0) * r * 1.4 : 0) - t * t * 0.1 * r;
      P.push(Math.cos(a) * rr, y, Math.sin(a) * rr);
      const f = i % 2 ? 0.25 : -0.25, na = a + f * 0.7; N.push(Math.cos(na) * 0.8, 0.62, Math.sin(na) * 0.8);
      if (j < rings) { const k = j * n + i, k2 = j * n + ((i + 1) % n); I.push(k, k2, k + n, k2, k2 + n, k + n); }
    }
  }
  // underside so the lantern light catches it from below
  const b = P.length / 3; P.push(0, h * 0.18, 0); N.push(0, -1, 0);
  for (let i = 0; i < n; i++) { const q = rings * n + i; P.push(P[q * 3], P[q * 3 + 1], P[q * 3 + 2]); N.push(P[q * 3] * 0.4, -0.7, P[q * 3 + 2] * 0.4); }
  for (let i = 0; i < n; i++) I.push(b, b + 1 + i, b + 1 + ((i + 1) % n));
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setIndex(I);
  return g;
}

const mixHex = (a, b, t) => '#' + new THREE.Color(a).lerp(new THREE.Color(b), t).getHexString();
// a clump of foliage: a dark heart with leaves standing off it
function clump(s, x, y, z, r, leaf, dark, n = 24, size = 1) {
  if (LOD.lite) { n = Math.round(n * 0.45); size *= 1.42; }
  const R = s.rand, w = sway(0.5, 0.32);
  s.blob(r * 0.8, r * 0.68, r * 0.8, { p: [x, y, z], c: mixHex(leaf, dark, 0.45), c2: dark, wind: w, lump: 0.3, freq: 2.8, vary: 0.14, detail: 1 });
  for (let i = 0; i < n; i++) {
    const u = 1 - 2 * (i + 0.5) / n, a = i * 2.39996 + R() * 0.5, q = Math.sqrt(1 - u * u), nx = q * Math.cos(a), ny = u, nz = q * Math.sin(a);
    if (ny < -0.75) continue; const k = 0.5 + 0.5 * ny;
    s.add(leafQuad(nx, ny, nz, (0.17 + R() * 0.07) * size, R), { p: [x + nx * r * 0.74, y + ny * r * 0.64, z + nz * r * 0.74], c: leaf, c2: leaf, wind: w, vary: 0.2, s: [1, 1, 1] });
    if (k < 0.45) { const c = s.col, m = c.length; for (let j = m - 15; j < m; j++) c[j] *= 0.45 + k; }
  }
}
function leafQuad(nx, ny, nz, l, R) {
  // a leaf lying along the surface, tip lifted
  let tx = -nz * (R() - 0.5) * 2 + (R() - 0.5), ty = (R() - 0.5) - 0.5, tz = nx * (R() - 0.5) * 2 + (R() - 0.5); const d = tx * nx + ty * ny + tz * nz - 0.62; tx -= d * nx; ty -= d * ny; tz -= d * nz; const m = Math.hypot(tx, ty, tz) || 1; tx /= m; ty /= m; tz /= m;
  const bx = ny * tz - nz * ty, by = nz * tx - nx * tz, bz = nx * ty - ny * tx, w = l * 0.42, P = [0, 0, 0], q = (f, b, h) => P.push(tx * f + bx * b + nx * h, ty * f + by * b + ny * h, tz * f + bz * b + nz * h);
  q(l * 0.5, w, l * 0.22); q(l * 0.5, -w, l * 0.22); q(l * 1.05, 0, l * 0.1); q(l * 0.5, 0, l * 0.34);
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); const N = []; for (let i = 0; i < 5; i++) N.push(nx, ny + 0.25, nz); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setIndex([0, 1, 4, 0, 4, 2, 1, 3, 4, 2, 4, 3]); return g;
}
export function oak(seed, pal = {}) {
  const { leaf = '#6d7a3a', dark = '#29401f', bark = '#5b4230' } = pal;
  const s = new Sculpt(seed), R = s.rand, h = 1.25 + R() * 0.4;
  s.tube([[0, 0, 0], [0.06, h * 0.4, 0.03], [-0.04, h, 0]], (t) => 0.17 - t * 0.09, { c: bark, c2: '#2d2019', rs: 7 });
  for (let i = 0; i < 4; i++) { const a = i * 1.6 + R(), l = 0.55 + R() * 0.25; s.tube([[0, h * 0.62, 0], [Math.cos(a) * l * 0.5, h * 0.9, Math.sin(a) * l * 0.5], [Math.cos(a) * l, h * 1.15, Math.sin(a) * l]], (t) => 0.07 - t * 0.04, { c: bark, rs: 5 }); }
  for (let i = 0; i < 9; i++) { const a = i * 2.4, d = i ? 0.36 + R() * 0.24 : 0, rr = 0.3 + R() * 0.14; clump(s, Math.cos(a) * d, h * 1.18 + R() * 0.42 + (i ? 0 : 0.42), Math.sin(a) * d, rr, leaf, dark, 46); }
  return s.build();
}
export function birch(seed) {
  const s = new Sculpt(seed), R = s.rand, h = 2.4 + R() * 0.7, b = (R() - 0.5) * 0.4;
  s.tube([[0, 0, 0], [b * 0.5, h * 0.5, 0], [b, h, 0.05]], (t) => 0.085 - t * 0.055, { c: '#cfc8b8', c2: '#8d8678', rs: 7, seg: 10, wind: sway(0.5, 0.16) });
  for (let i = 0; i < 6; i++) { const y = h * (0.12 + i * 0.13); s.torus(0.075 - i * 0.004, 0.012, { p: [b * (y / h) * 0.95, y, 0], r: [Math.PI / 2, 0, 0], c: '#3a332d', ts: 4, seg: 8, wind: sway(0.5, 0.16) }); }
  for (let i = 0; i < 8; i++) { const a = i * 2.4, d = 0.12 + R() * 0.3, y = h * (0.62 + i * 0.06), rr = 0.17 + R() * 0.1; clump(s, b * 0.8 + Math.cos(a) * d, y, Math.sin(a) * d, rr, '#d0a544', '#6f5a22', 34, 0.72); }
  return s.build();
}
export function deadTree(seed) {
  const s = new Sculpt(seed), R = s.rand, h = 1.9 + R() * 0.9;
  const k = (o) => ({ c: '#5a4a44', c2: '#221a1a', rs: 6, wind: sway(1, 0.08), ...o });
  s.tube([[0, 0, 0], [0.1, h * 0.35, 0.05], [-0.08, h * 0.7, 0], [0.12, h, 0.05]], (t) => 0.16 - t * 0.13, k());
  for (let i = 0; i < 6; i++) { const a = R() * 6.28, y = h * (0.42 + i * 0.09), l = 0.75 - i * 0.07; s.tube([[0, y, 0], [Math.cos(a) * l * 0.5, y + 0.12, Math.sin(a) * l * 0.5], [Math.cos(a) * l * 0.8, y + 0.42, Math.sin(a) * l * 0.8], [Math.cos(a + 0.4) * l, y + 0.4, Math.sin(a + 0.4) * l]], (t) => 0.05 - t * 0.042, k()); }
  for (let i = 0; i < 5; i++) { const a = i * 1.25; s.tube([[0, 0.12, 0], [Math.cos(a) * 0.2, 0.03, Math.sin(a) * 0.2], [Math.cos(a) * 0.38, -0.04, Math.sin(a) * 0.38]], (t) => 0.075 - t * 0.05, k()); }
  return s.build();
}
export function rock(seed, pal = {}) {
  const s = new Sculpt(seed), R = s.rand; const { c = '#7d8487', c2 = '#3a4044', moss = '#5b7440' } = pal;
  const n = 1 + Math.floor(R() * 3);
  for (let i = 0; i < n; i++) { const rr = (0.34 - i * 0.08) * (0.85 + R() * 0.35), a = R() * 6.28, d = i * 0.27; s.blob(rr * 1.15, rr * 0.8, rr, { p: [Math.cos(a) * d, rr * 0.32, Math.sin(a) * d], r: [0, R() * 6, 0], c, c2, lump: 0.42, freq: 1.5, detail: LOD.lite ? 1 : 2, facet: true }); if (moss) s.blob(rr * 0.92, rr * 0.4, rr * 0.8, { p: [Math.cos(a) * d - 0.02, rr * 0.74, Math.sin(a) * d], c: moss, c2: '#33472a', lump: 0.35, freq: 2.5, detail: 1 }); }
  return s.build();
}
export function fern(seed, pal = {}) {
  const s = new Sculpt(seed), R = s.rand, { c = '#5b8a48', c2 = '#1f3d25' } = pal, n = LOD.lite ? 6 : 7, w = (v) => v.y * 0.5;
  for (let i = 0; i < n; i++) {
    const a = (i / n) * 6.28 + R() * 0.4, l = 0.42 + R() * 0.16, P = [], N = [], I = [], seg = LOD.lite ? 4 : 7;
    for (let k = 0; k <= seg; k++) { const t = k / seg, out = l * Math.sin(t * 1.35), up = l * (Math.sin(t * 2.5) * 0.62), wd = 0.1 * Math.sin(Math.min(1, t * 1.25) * 2.7 + 0.25) * (1 - t * 0.35); for (const sd of [-1, 0, 1]) { P.push(sd * wd * (k % 2 ? 1 : 0.5), up - Math.abs(sd) * 0.02, out - Math.abs(sd) * 0.03); N.push(sd * 0.3, 0.9, 0.35); } if (k < seg) { const q = k * 3; I.push(q, q + 1, q + 3, q + 1, q + 4, q + 3, q + 1, q + 2, q + 4, q + 2, q + 5, q + 4); } }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setIndex(I); s.add(g, { r: [0, a, 0], p: [0, 0.01, 0], c, c2, wind: w, vary: 0.18 });
  }
  return s.build();
}
export function shrooms(seed, pal = {}) {
  const { c = '#e8794a', glow = 0.0 } = pal, s = new Sculpt(seed), R = s.rand;
  for (let i = 0; i < 4; i++) { const a = i * 1.9 + R(), d = i ? 0.12 + R() * 0.08 : 0, h = 0.12 + R() * 0.12 + (i ? 0 : 0.08), r = 0.05 + h * 0.3; const x = Math.cos(a) * d, z = Math.sin(a) * d; s.cyl(0.018, 0.028, h, { p: [x, h / 2, z], c: '#e9dcc0', c2: '#9c8a70', seg: 6 }); s.lathe([[0, r * 0.75], [r * 0.6, r * 0.6], [r, r * 0.1], [r * 0.86, 0], [0, r * 0.08]], { p: [x, h - 0.01, z], c, c2: c, glow, seg: 9 }); }
  return s.build();
}
export function reeds(seed) {
  const s = new Sculpt(seed), R = s.rand;
  for (let i = 0; i < 11; i++) { const x = (R() - 0.5) * 0.5, z = (R() - 0.5) * 0.5, h = 0.5 + R() * 0.5; s.at(x, 0, z, 0, R() * 6, 0); s.blade(0.05, h, { r: [0.1 + R() * 0.2, 0, 0], bend: 0.25, c: '#8a9455', c2: '#33452c', wind: (v) => v.y * 0.55 }); if (i % 3 === 0) { s.cyl(0.009, 0.012, h * 1.1, { p: [0, h * 0.55, 0], c: '#7c6b45', seg: 4, wind: (v) => v.y * 0.5 }); s.ball(0.032, 0.1, 0.032, { p: [0, h * 1.12, 0], c: '#6d4128', seg: 6, wind: (v) => v.y * 0.5 }); } s.out(); }
  return s.build();
}
export function tuft(seed, n = 5) {
  const bn = LOD.lite ? 2 : 3; if (LOD.lite) n--;
  const s = new Sculpt(seed), R = s.rand;
  for (let i = 0; i < n; i++) { const a = R() * 6.28, h = 0.13 + R() * 0.13; s.at((R() - 0.5) * 0.12, 0, (R() - 0.5) * 0.12, 0, a, 0); s.blade(LOD.lite ? 0.055 : 0.045, h, { n: bn, r: [0.15 + R() * 0.4, 0, 0], bend: 0.5, c: '#ffffff', c2: '#6a6a6a', wind: (v) => v.y * 1.3, vary: 0.1 }); s.out(); }
  return s.build();
}
export function flower(seed, c) {
  const s = new Sculpt(seed), R = s.rand;
  for (let i = 0; i < 3; i++) { const x = (R() - 0.5) * 0.22, z = (R() - 0.5) * 0.22, h = 0.14 + R() * 0.1, w = (v) => v.y * 0.9; s.cyl(0.006, 0.008, h, { p: [x, h / 2, z], c: '#5d7a45', seg: 4, wind: w }); for (let k = 0; k < 5; k++) { const a = k * 1.257; s.ball(0.022, 0.009, 0.014, { p: [x + Math.cos(a) * 0.02, h, z + Math.sin(a) * 0.02], r: [0, -a, 0.3], c, seg: LOD.lite ? 4 : 5, wind: w }); } s.ball(0.012, 0.012, 0.012, { p: [x, h + 0.006, z], c: '#f0c64c', seg: 5, wind: w }); }
  return s.build();
}
export function stump(seed) {
  const s = new Sculpt(seed), R = s.rand;
  s.lathe([[0.36, 0], [0.27, 0.06], [0.23, 0.2], [0.22, 0.33], [0.2, 0.35]], { c: '#6b4c36', c2: '#2f2119', seg: 11, jit: 0.025 });
  s.cyl(0.205, 0.21, 0.02, { p: [0, 0.345, 0], c: '#c39a68', seg: 11 }); s.torus(0.13, 0.008, { p: [0, 0.357, 0], r: [Math.PI / 2, 0, 0], c: '#8a6440', ts: 3, seg: 12 }); s.torus(0.06, 0.007, { p: [0, 0.357, 0], r: [Math.PI / 2, 0, 0], c: '#8a6440', ts: 3, seg: 10 });
  for (let i = 0; i < 4; i++) { const a = i * 1.6 + R(); s.tube([[Math.cos(a) * 0.2, 0.1, Math.sin(a) * 0.2], [Math.cos(a) * 0.36, 0.05, Math.sin(a) * 0.36], [Math.cos(a) * 0.52, -0.03, Math.sin(a) * 0.52]], (t) => 0.06 - t * 0.04, { c: '#5a4030', rs: 5 }); }
  return s.build();
}
export function log(seed) {
  const s = new Sculpt(seed);
  s.cyl(0.16, 0.18, 1.1, { p: [0, 0.15, 0], r: [0, 0, Math.PI / 2], c: '#6b4c36', c2: '#3a281d', seg: 10, jit: 0.02 }); s.cyl(0.135, 0.135, 1.115, { p: [0, 0.15, 0], r: [0, 0, Math.PI / 2], c: '#b98f5e', seg: 10 });
  s.blob(0.36, 0.08, 0.13, { p: [-0.1, 0.3, 0], c: '#64803f', c2: '#3a5029', lump: 0.4, freq: 3 }); s.cyl(0.03, 0.05, 0.22, { p: [0.25, 0.36, 0.05], r: [0.3, 0, -0.5], c: '#6b4c36', seg: 6 });
  return s.build();
}
