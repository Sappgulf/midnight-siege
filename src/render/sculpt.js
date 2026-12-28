// A tiny modelling kit. Everything solid in the game is carved from these
// calls: no model files, no downloads.
import * as THREE from 'three';

export function rng(seed) {
  let s = (seed * 2654435761) >>> 0 || 1;
  const f = () => { s ^= s << 13; s >>>= 0; s ^= s >>> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; };
  f(); f(); f();
  return f;
}
export function hash3(x, y, z) {
  const s = Math.sin(x * 127.1 + y * 311.7 + z * 74.7) * 43758.5453;
  return s - Math.floor(s);
}
export function noise2(x, y) {
  const ix = Math.floor(x), iy = Math.floor(y), fx = x - ix, fy = y - iy;
  const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
  const a = hash3(ix, iy, 1), b = hash3(ix + 1, iy, 1), c = hash3(ix, iy + 1, 1), d = hash3(ix + 1, iy + 1, 1);
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
}
export const fbm = (x, y) => noise2(x, y) * 0.55 + noise2(x * 2.1 + 7, y * 2.1 + 3) * 0.3 + noise2(x * 4.3 + 1, y * 4.3 + 9) * 0.15;

const col = new THREE.Color(), col2 = new THREE.Color(), v3 = new THREE.Vector3(), n3 = new THREE.Vector3();
const M = new THREE.Matrix4(), E = new THREE.Euler(), Q = new THREE.Quaternion(), S = new THREE.Vector3(1, 1, 1), N3 = new THREE.Matrix3();

export class Sculpt {
  constructor(seed = 1) {
    this.pos = []; this.nor = []; this.col = []; this.fx = []; this.piv = []; this.idx = [];
    this.stack = [new THREE.Matrix4()]; this.rand = rng(seed); this.defaults = {};
  }
  get top() { return this.stack[this.stack.length - 1]; }
  at(x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, s = 1) {
    M.compose(v3.set(x, y, z), Q.setFromEuler(E.set(rx, ry, rz)), S.set(s, s, s));
    this.stack.push(this.top.clone().multiply(M)); return this;
  }
  out() { this.stack.pop(); return this; }
  group(x, y, z, rx, ry, rz, s, fn) { this.at(x, y, z, rx, ry, rz, s); fn(this); return this.out(); }
  add(geo, opt = {}) {
    const o = { ...this.defaults, ...opt };
    const { p = [0, 0, 0], r = [0, 0, 0], s = [1, 1, 1], c = '#888888', c2 = null, glow = 0, wind = 0, mode = 0, phase = 0, pivot = null, jit = 0, vary = 0.05, ao = 0 } = o;
    M.compose(v3.set(...p), Q.setFromEuler(E.set(...r)), new THREE.Vector3(...s));
    const m = this.top.clone().multiply(M); N3.getNormalMatrix(m);
    const P = geo.attributes.position, N = geo.attributes.normal, base = this.pos.length / 3;
    geo.computeBoundingBox(); const y0 = geo.boundingBox.min.y, yh = Math.max(1e-5, geo.boundingBox.max.y - y0);
    const k = 1 + (this.rand() - 0.5) * 2 * vary;
    const pv = pivot ? v3.set(...pivot).applyMatrix4(this.top) : v3.set(0, 0, 0);
    const px = pv.x, py = pv.y, pz = pv.z;
    col.set(c); col2.set(c2 || c);
    for (let i = 0; i < P.count; i++) {
      const lx = P.getX(i), ly = P.getY(i), lz = P.getZ(i);
      const t = (ly - y0) / yh;
      v3.set(lx, ly, lz);
      if (jit) { const h = hash3(lx * 3.1 + base, ly * 2.7, lz * 3.7) - 0.5; const g = hash3(lz * 2.9, lx * 4.1 + base, ly) - 0.5; v3.x += h * jit; v3.y += g * jit; v3.z += (hash3(ly, lz * 5.1, lx + base) - 0.5) * jit; }
      v3.applyMatrix4(m); this.pos.push(v3.x, v3.y, v3.z);
      n3.set(N.getX(i), N.getY(i), N.getZ(i)).applyMatrix3(N3).normalize(); this.nor.push(n3.x, n3.y, n3.z);
      const shade = k * (1 - ao * (1 - t));
      this.col.push((col2.r + (col.r - col2.r) * t) * shade, (col2.g + (col.g - col2.g) * t) * shade, (col2.b + (col.b - col2.b) * t) * shade);
      this.fx.push(glow, typeof wind === 'function' ? wind(v3) : wind, mode, phase); this.piv.push(px, py, pz);
    }
    if (geo.index) for (let i = 0; i < geo.index.count; i++) this.idx.push(base + geo.index.getX(i));
    else for (let i = 0; i < P.count; i++) this.idx.push(base + i);
    geo.dispose(); return this;
  }
  box(w, h, d, o = {}) {
    const b = Math.min(o.bevel ?? Math.min(w, h, d) * 0.18, Math.min(w, h, d) * 0.49);
    const g = new THREE.BoxGeometry(w, h, d, 3, 3, 3), P = g.attributes.position, N = g.attributes.normal;
    const hx = w / 2, hy = h / 2, hz = d / 2, tp = o.taper ?? 1;
    const snap = (v, half) => { const a = Math.abs(v) / half; return a > 0.9 ? Math.sign(v) * half : Math.sign(v) * (half - b); };
    for (let i = 0; i < P.count; i++) {
      let x = snap(P.getX(i), hx), y = snap(P.getY(i), hy), z = snap(P.getZ(i), hz);
      const ix = Math.max(-(hx - b), Math.min(hx - b, x)), iy = Math.max(-(hy - b), Math.min(hy - b, y)), iz = Math.max(-(hz - b), Math.min(hz - b, z));
      let dx = x - ix, dy = y - iy, dz = z - iz; const l = Math.hypot(dx, dy, dz);
      if (l > 1e-6) { dx /= l; dy /= l; dz /= l; N.setXYZ(i, dx, dy, dz); x = ix + dx * b; y = iy + dy * b; z = iz + dz * b; }
      const k = tp === 1 ? 1 : 1 + (tp - 1) * (y / h + 0.5);
      P.setXYZ(i, x * k, y, z * k);
    }
    return this.add(g, o);
  }
  ball(rx, ry = rx, rz = rx, o = {}) { const n = o.seg ?? 12; return this.add(new THREE.SphereGeometry(1, n, Math.max(5, Math.round(n * 0.7))).scale(rx, ry, rz), o); }
  blob(rx, ry, rz, o = {}) { // a lumpy ball
    const g = new THREE.IcosahedronGeometry(1, o.detail ?? 2), P = g.attributes.position, am = o.lump ?? 0.16, f = o.freq ?? 1.7, sd = o.seed ?? this.rand() * 90;
    const N = g.attributes.normal, nx = (x, y, z) => 1 + am * (noise2(x * f + sd, y * f + z * f * 0.7) - 0.5) * 2;
    for (let i = 0; i < P.count; i++) { const x = P.getX(i), y = P.getY(i), z = P.getZ(i), k = nx(x, y, z); P.setXYZ(i, x * k * rx, y * k * ry, z * k * rz); N.setXYZ(i, x / rx, y / ry, z / rz); }
    if (o.facet) { g.computeVertexNormals(); }
    return this.add(g, o);
  }
  cyl(rt, rb, h, o = {}) { return this.add(new THREE.CylinderGeometry(rt, rb, h, o.seg ?? 10, o.hs ?? 1, o.open ?? false), o); }
  cone(r, h, o = {}) { return this.add(new THREE.ConeGeometry(r, h, o.seg ?? 9, o.hs ?? 1, o.open ?? false), o); }
  torus(r, t, o = {}) { return this.add(new THREE.TorusGeometry(r, t, o.ts ?? 6, o.seg ?? 16, o.arc ?? Math.PI * 2), o); }
  lathe(pts, o = {}) { return this.add(new THREE.LatheGeometry(pts.map(([x, y]) => new THREE.Vector2(x, y)), o.seg ?? 12), o); }
  tube(pts, r, o = {}) {
    const curve = new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p))), seg = o.seg ?? Math.max(4, pts.length * 3), rs = o.rs ?? 6;
    const g = new THREE.TubeGeometry(curve, seg, 1, rs, false), P = g.attributes.position, N = g.attributes.normal, c = new THREE.Vector3();
    for (let i = 0; i <= seg; i++) { const t = i / seg, rr = typeof r === 'function' ? r(t) : r; curve.getPointAt(t, c); for (let j = 0; j <= rs; j++) { const k = i * (rs + 1) + j; P.setXYZ(k, c.x + N.getX(k) * rr, c.y + N.getY(k) * rr, c.z + N.getZ(k) * rr); } }
    return this.add(g, o);
  }
  // a thin leaf or blade: base at origin, pointing up, facing z
  blade(w, h, o = {}) {
    const b = o.bend ?? 0.2, g = new THREE.BufferGeometry(), P = [], N = [], I = [], n = o.n ?? 3;
    for (let i = 0; i <= n; i++) { const t = i / n, ww = w * (1 - t) * (0.6 + t * 1.2) * 0.5 + (i === n ? 0 : 0.0); const z = b * t * t * h; P.push(-ww, h * t, z, ww, h * t, z); N.push(-0.35, 0.5, 0.8, 0.35, 0.5, 0.8); if (i < n) { const k = i * 2; I.push(k, k + 1, k + 2, k + 1, k + 3, k + 2); } }
    g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setIndex(I);
    return this.add(g, o);
  }
  build() {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(this.pos, 3));
    g.setAttribute('normal', new THREE.Float32BufferAttribute(this.nor, 3));
    g.setAttribute('color', new THREE.Float32BufferAttribute(this.col, 3));
    g.setAttribute('aFx', new THREE.Float32BufferAttribute(this.fx, 4));
    g.setAttribute('aPivot', new THREE.Float32BufferAttribute(this.piv, 3));
    g.setIndex(this.pos.length / 3 > 65535 ? new THREE.Uint32BufferAttribute(this.idx, 1) : new THREE.Uint16BufferAttribute(this.idx, 1));
    g.computeBoundingSphere(); g.computeBoundingBox();
    return g;
  }
}
