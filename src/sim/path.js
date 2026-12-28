// Smooth roads from a few hand-placed points.
const cat = (a, b, c, d, t) => { const t2 = t * t, t3 = t2 * t; return 0.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t2 + (3 * b - a - 3 * c + d) * t3); };

export class Lane {
  constructor(pts, opt = {}) {
    this.pts = pts; const P = [], per = 24;
    for (let i = 0; i < pts.length - 1; i++) {
      const a = pts[Math.max(0, i - 1)], b = pts[i], c = pts[i + 1], d = pts[Math.min(pts.length - 1, i + 2)];
      for (let k = 0; k < per; k++) { const t = k / per; P.push([cat(a[0], b[0], c[0], d[0], t), cat(a[1], b[1], c[1], d[1], t), cat(a[2] || 0, b[2] || 0, c[2] || 0, d[2] || 0, t)]); }
    }
    const e = pts[pts.length - 1]; P.push([e[0], e[1], e[2] || 0]);
    // even steps along the road
    let L = 0; const cum = [0];
    for (let i = 1; i < P.length; i++) { L += Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]); cum.push(L); }
    this.len = L; this.step = 0.1; const n = Math.ceil(L / this.step); this.step = L / n; this.n = n;
    this.x = new Float32Array(n + 1); this.z = new Float32Array(n + 1); this.y = new Float32Array(n + 1); this.a = new Float32Array(n + 1);
    let j = 0;
    for (let i = 0; i <= n; i++) { const s = i * this.step; while (j < P.length - 2 && cum[j + 1] < s) j++; const t = Math.min(1, Math.max(0, (s - cum[j]) / Math.max(1e-6, cum[j + 1] - cum[j]))); this.x[i] = P[j][0] + (P[j + 1][0] - P[j][0]) * t; this.z[i] = P[j][1] + (P[j + 1][1] - P[j][1]) * t; this.y[i] = Math.max(0, P[j][2] + (P[j + 1][2] - P[j][2]) * t); }
    for (let i = 0; i <= n; i++) { const p = Math.max(0, i - 1), q = Math.min(n, i + 1); this.a[i] = Math.atan2(this.x[q] - this.x[p], this.z[q] - this.z[p]); }
    this.id = opt.id || 0;
  }
  at(s, off = 0, out = {}) {
    const f = Math.min(this.n - 0.0001, Math.max(0, s / this.step)), i = Math.floor(f), t = f - i;
    let a = this.a[i], b = this.a[i + 1]; while (b - a > Math.PI) b -= 2 * Math.PI; while (b - a < -Math.PI) b += 2 * Math.PI;
    out.a = a + (b - a) * t; const sx = Math.cos(out.a), sz = -Math.sin(out.a);
    out.x = this.x[i] + (this.x[i + 1] - this.x[i]) * t + sx * off; out.z = this.z[i] + (this.z[i + 1] - this.z[i]) * t + sz * off;
    out.y = this.y[i] + (this.y[i + 1] - this.y[i]) * t; return out;
  }
  nearest(x, z, skip = 1) { let best = 1e9, bi = 0; for (let i = 0; i <= this.n; i += skip) { const d = (this.x[i] - x) ** 2 + (this.z[i] - z) ** 2; if (d < best) { best = d; bi = i; } } return { d: Math.sqrt(best), s: bi * this.step, y: this.y[bi] }; }
}
export function segDist(px, pz, ax, az, bx, bz) { const vx = bx - ax, vz = bz - az, t = Math.max(0, Math.min(1, ((px - ax) * vx + (pz - az) * vz) / (vx * vx + vz * vz || 1))); return Math.hypot(px - ax - vx * t, pz - az - vz * t); }
