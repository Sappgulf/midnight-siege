// The rules. No drawing in here: this runs the same in a page or in a test.
import { Lane } from './path.js';
import { ROADS, ROAD_W } from './roads.js';
import { TOWERS, TOWER_ORDER, FOES, BOSSES, kindOf, WAVES, ROAD_HP, ROAD_GOLD, ROAD_OIL, CHARM_ORDER, DMG_L, RATE_L, RANGE_L, COST_L } from './data.js';

export const TICK = 1 / 60;
const LAMP_R = 2.45, SERA_R = 1.75, P = {}, Q = {};
const rngOf = (seed) => { let s = (seed >>> 0) || 7; return () => { s = (s + 0x6D2B79F5) >>> 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };

export class Game {
  constructor(o = {}) {
    this.opt = o; this.roadIndex = o.road ?? 0; this.road = ROADS[this.roadIndex]; this.rand = rngOf((o.seed ?? 1) * 7919 + this.roadIndex); this.lanes = this.road.lanes.map((p, i) => new Lane(p, { id: i }));
    this.hard = !!o.hard; this.endless = !!o.endless; this.omen = o.omen || null; this.perks = { purse: 0, wall: 0, whet: 0, rest: 0, reach: 0, ...(o.perks || {}) };
    this.crew = o.crew || TOWER_ORDER.slice(0, 6); this.charms = new Set(); this.events = []; this.t = 0; this.id = 1;
    this.gold = ROAD_GOLD[this.roadIndex] + this.perks.purse * 20; this.maxFlame = (this.hard ? 10 : 20) + this.perks.wall; this.flame = this.maxFlame; this.wave = 0; this.phase = 'build'; this.towers = []; this.foes = []; this.shots = []; this.pools = []; this.queue = []; this.grid = new Map();
    this.waves = this.endless ? [] : WAVES[this.road.id]; this.total = this.endless ? Infinity : this.waves.length; this.score = 0; this.kills = 0; this.reacts = {}; this.reactN = 0; this.snuffed = 0; this.charmOffer = null; this.leaked = 0; this.early = 0; this.gifts = 0;
    this.oilMax = ROAD_OIL[this.roadIndex] - (this.omen === 'thin' ? 1 : 0); this.posts = this.road.posts.map(([x, z], i) => ({ i, x, z, lit: false, fade: 0, snuff: 0, want: false, dim: 1 })); for (const i of this.road.lit) if (this.oilUsed() < this.oilMax) this.posts[i].lit = true;
    const e = this.lanes[0].at(1e9, 0, {}); this.keep = { x: e.x, z: e.z }; const s = this.lanes[0].at(this.lanes[0].len * 0.55, 0.9, {}); this.sera = { x: s.x, z: s.z, tx: s.x, tz: s.z, a: 0, hp: 100, down: 0, cd: 0, job: null, work: 0, walk: 0, hold: [], swing: 0 };
    this.horn = { cd: 0, max: 26, on: 0 }; this.flare = { cd: 0, max: 34, on: 0 }; this.lightSrc = []; this.buildable = o.buildable || this.findTiles(); this.tiles = new Set(this.buildable.map(([c, r]) => c + ',' + r)); this.goldAcc = 0; this.blackout = 0;
    if (o.keepsake) this.takeCharm(o.keepsake, true);
  }
  emit(t, o = {}) { this.events.push({ t, ...o }); }
  // ---- the hour: 0 dusk, .5 midnight, 1 sunrise. The last wave is always midnight.
  hourAt(w = this.wave) { if (this.endless) return 0.42 + 0.16 * Math.sin(w * 0.7); return Math.min(0.5, 0.02 + (w / Math.max(1, this.total - 1)) * 0.48); }
  clock(w = this.wave) { if (this.endless) return 'Past midnight'; const m = Math.round((w / Math.max(1, this.total - 1)) * 300 / 10) * 10, h = 7 + Math.floor(m / 60); return m >= 300 ? 'Midnight' : `${h}:${String(m % 60).padStart(2, '0')} PM`; }
  get midnight() { return !this.endless && this.wave === this.total - 1; }
  get darkness() { return this.phase === 'won' ? 0 : this.hard ? 1 : this.endless ? 1 : this.wave >= 2 ? 1 : 0; }
  oilUsed() { return this.posts.reduce((n, p) => n + (p.lit || p.want ? 1 : 0), 0); }
  lampR() { return LAMP_R * (this.charms.has('wick') ? 1.25 : 1) * (this.omen === 'ash' ? 0.85 : 1); }
  findTiles() {
    const r = this.road, out = [], bad = new Set([...r.trees, ...r.rocks].map(([x, z]) => Math.floor(x + 8) + ',' + Math.floor(z + 5))), river = r.river ? new Lane(r.river) : null;
    for (let k = 0; k < 10; k++) for (let c = 0; c < 16; c++) { const x = c - 7.5, z = k - 4.5; if (bad.has(c + ',' + k)) continue; if (this.lanes.some((l) => l.nearest(x, z).d < ROAD_W + 0.32)) continue; if ([...(r.water || []), ...(r.lava || [])].some((w) => Math.hypot(w.x - x, w.z - z) < w.r + 0.3)) continue; if (river && river.nearest(x, z).d < r.riverW + 0.35) continue; if (r.posts.some(([a, b]) => Math.hypot(a - x, b - z) < 0.62)) continue; if ((r.ruins || []).some(([a, b]) => Math.hypot(a - x, b - z) < 0.75)) continue; const e = this.lanes[0].at(1e9, 0, Q); if (Math.hypot(e.x + 0.75 - x, (e.z - z) * 0.8) < 1.35) continue; out.push([c, k]); }
    return out;
  }
  canBuild(c, r) { return this.tiles.has(c + ',' + r) && !this.grid.has(c + ',' + r); }
  // ---- towers
  stats(t) {
    const d = TOWERS[t.kind], L = t.level; let dmg = d.dmg * DMG_L[L], rate = d.rate * RATE_L[L], range = d.range + RANGE_L[L] * (t.kind === 'bramble' ? 0.6 : 1);
    if (t.kind === 'bow' && t.branch === 'b') { range += 1; dmg *= 1.35; } if (t.kind === 'mortar' && t.branch === 'b') dmg *= 1.25; if (t.kind === 'pike' && t.branch === 'b') dmg *= 1.2;
    dmg *= 1 + this.perks.whet * 0.04; range *= 1 + this.perks.reach * 0.03; if (this.charms.has('whet')) dmg *= 1.12; if (this.charms.has('glass')) range *= 1.1; if (d.fire && this.charms.has('ember')) dmg *= 1.35; if (this.omen === 'hollow') dmg *= 1.15; if (this.omen === 'wind') rate *= 0.92;
    let bonus = 0, haste = 1; for (const o of this.towers) { if (o === t) continue; const q = Math.hypot(o.x - t.x, o.z - t.z); if (o.kind === 'muster' && t.kind !== 'muster' && q <= this.auraR(o)) { bonus = Math.max(bonus, TOWERS.muster.aura + 0.05 * (o.level - 1)); if (o.branch === 'a') haste = Math.max(haste, 1.25); if (o.surge > 0) haste = Math.max(haste, 2); } if (o.kind === 'ward' && o.branch === 'a' && q <= this.auraR(o)) haste = Math.max(haste, 1.2); }
    if (this.charms.has('cord') && this.towers.some((o) => o !== t && Math.abs(o.c - t.c) + Math.abs(o.r - t.r) === 1)) haste *= 1.12;
    return { dmg: dmg * (1 + bonus), rate: rate * haste, range };
  }
  auraR(t) { const d = TOWERS[t.kind]; return (d.range + RANGE_L[t.level]) * (1 + this.perks.reach * 0.03) * (this.charms.has('glass') ? 1.1 : 1); }
  refresh() { for (const t of this.towers) t.s = this.stats(t); }
  build(kind, c, r) {
    const d = TOWERS[kind]; if (!d || !this.crew.includes(kind) || !this.canBuild(c, r)) return null; if (this.gold < d.cost) { this.emit('poor'); return null; }
    this.gold -= d.cost; const t = { id: this.id++, kind, c, r, x: c - 7.5, z: r - 4.5, level: 1, branch: null, cd: 0.25, aim: 'first', a: 0, spent: d.cost, dmg: 0, kills: 0, pow: 0, n: 0, fresh: true, surge: 0, chew: 0, blind: 0, store: 0, born: this.t };
    const n = this.nearestRoad(t.x, t.z); t.a = Math.atan2(n.x - t.x, n.z - t.z); this.towers.push(t); this.grid.set(c + ',' + r, t); this.refresh(); this.emit('build', { tower: t }); return t;
  }
  upCost(t) { return t.level >= 4 ? Infinity : Math.round(TOWERS[t.kind].cost * (TOWERS[t.kind].up || 1) * COST_L[t.level] * (this.charms.has('adze') ? 0.85 : 1) / 5) * 5; }
  upgrade(t, branch = null) { const c = this.upCost(t); if (!this.towers.includes(t) || t.level >= 4 || (t.level === 3 && !branch)) return false; if (this.gold < c) { this.emit('poor'); return false; } this.gold -= c; t.spent += c; t.level++; if (t.level === 4) t.branch = branch; this.refresh(); this.emit('upgrade', { tower: t }); return true; }
  sellValue(t) { return Math.floor(t.spent * (this.phase === 'build' && this.t - t.born < 12 ? 1 : 0.7)); }
  sell(t) { const i = this.towers.indexOf(t); if (i < 0) return false; const gold = this.sellValue(t); this.gold += gold; this.towers.splice(i, 1); this.grid.delete(t.c + ',' + t.r); this.refresh(); this.emit('sell', { x: t.x, z: t.z, c: t.c, r: t.r, gold }); return true; }
  nearestRoad(x, z) { let b = null; for (const l of this.lanes) { const n = l.nearest(x, z, 2); if (!b || n.d < b.d) b = { ...n, lane: l }; } const p = b.lane.at(b.s, 0, {}); return { x: p.x, z: p.z, d: b.d, s: b.s, lane: b.lane, y: p.y }; }
  // ---- light
  lit(x, z) { if (!this.darkness || this.flare.on > 0) return true; for (const s of this.lightSrc) if ((s[0] - x) ** 2 + (s[1] - z) ** 2 < s[2]) return true; return false; }
  gatherLight() {
    const L = this.lightSrc; L.length = 0; const R = this.lampR(), glooms = this.foes.filter((f) => f.kind === 'gloam');
    for (const p of this.posts) { if (p.snuff > 0 && this.t - (p.nag ?? -9) > 0.4) p.snuff = Math.max(0, p.snuff - TICK * 0.8); let d = 1; for (const g of glooms) { const q = Math.hypot(g.x - p.x, g.z - p.z); if (q < 2.4) d = Math.min(d, 0.35); } p.dim += (d - p.dim) * 0.15; if (p.lit && this.blackout <= 0) L.push([p.x, p.z, (R * p.dim) ** 2]); }
    if (this.sera.down <= 0) L.push([this.sera.x, this.sera.z, SERA_R ** 2]); L.push([this.keep.x + 0.6, this.keep.z, 2.4 ** 2]);
    for (const t of this.towers) { const r = { cinder: 1.7, spark: 1.35, ward: 1.55, frost: 1.05 }[t.kind]; if (r) L.push([t.x, t.z, r * r]); } for (const p of this.pools) if (p.fire > 0) { const r = p.r + (p.bright ? 1.3 : 0.7); L.push([p.x, p.z, r * r]); }
  }
  tapPost(i) {
    const p = this.posts[i]; if (p.lit) { if (this.oilUsed() < Math.min(this.oilMax, this.posts.length) || this.posts.length <= this.oilMax) { this.sendSera(p.x + 0.32, p.z + 0.3); return 'guard'; } p.lit = false; p.snuff = 0; this.emit('douse', { post: i }); return 'doused'; }
    if (p.want) { p.want = false; if (this.sera.job === i) this.sera.job = null; return 'off'; }
    if (this.oilUsed() >= this.oilMax) { this.emit('nooil'); return 'oil'; } p.want = true; if (this.sera.job == null) this.nextJob(); this.emit('order', { x: p.x, z: p.z }); return 'going';
  }
  nextJob() { const s = this.sera; let b = null, bd = 1e9; for (const p of this.posts) if (p.want) { const d = Math.hypot(p.x - s.x, p.z - s.z); if (d < bd) { bd = d; b = p; } } s.job = b ? b.i : null; if (b) this.sendSera(b.x + 0.32, b.z + 0.3, true); }
  sendSera(x, z, forJob = false) { const s = this.sera; s.tx = Math.max(-7.8, Math.min(7.6, x)); s.tz = Math.max(-4.9, Math.min(4.9, z)); if (!forJob) { s.job = null; for (const p of this.posts) p.want = false; this.emit('order', { x: s.tx, z: s.tz }); } }
  // ---- waves
  plan(w = this.wave) { if (!this.endless) return this.waves[w] || null; return this.endlessPlan(w); }
  endlessPlan(w) {
    const r = rngOf(w * 131 + 17 + this.roadIndex * 7 + (this.opt.seed || 0)), pool = ['grub', 'runner', 'hound', 'shell', 'wisp']; if (w > 2) pool.push('moth', 'knave'); if (w > 4) pool.push('shaman', 'ashfang', 'mole'); if (w > 7) pool.push('gloam', 'mourner'); const out = [], n = 2 + Math.min(3, Math.floor(w / 3)), base = { grub: 11, runner: 10, hound: 8, shell: 4, wisp: 7, moth: 6, knave: 4, shaman: 2, ashfang: 3, mole: 4, gloam: 2, mourner: 1 };
    for (let i = 0; i < n; i++) { const k = pool[Math.floor(r() * pool.length)]; out.push([k, Math.round(base[k] * (1 + w * 0.05)), Math.max(0.2, (kindOf(k).hp > 80 ? 1.2 : 0.5) - w * 0.012), i * 2.5, Math.floor(r() * this.lanes.length)]); } if (w % 5 === 4) out.push([Object.keys(BOSSES)[Math.floor(w / 5) % 8], 1, 1, 2, 0]); return out;
  }
  incoming(w = this.wave) { const p = this.plan(w); if (!p) return []; const m = new Map(); for (const [k, n] of p) m.set(k, (m.get(k) || 0) + n); return [...m]; }
  canSend() { return (this.phase === 'build' || (this.phase === 'wave' && this.queue.length === 0 && this.wave + 1 < this.total && !this.foes.some((f) => f.d.boss))) && !this.charmOffer; }
  send() {
    if (!this.canSend()) return false; if (this.phase === 'wave') { const left = this.foes.length; const g = this.wavePay() + 10 + Math.min(30, left * 3); this.gold += g; this.score += g * 5; this.early++; this.wave++; this.emit('early', { gold: g }); }
    this.phase = 'wave'; const w = this.wave; for (const [k, n, gap, at, lane] of this.plan(w)) for (let i = 0; i < n; i++) this.queue.push(k === 'grub' ? { k, at: this.t + 0.4 + at + (i >> 1) * Math.max(1.05, gap * 2) + (i % 2) * 0.42, lane: lane ?? (i >> 1) % this.lanes.length, w, off: i % 2 ? 0.23 : -0.23 } : { k, at: this.t + 0.4 + at + i * gap, lane: lane ?? i % this.lanes.length, w }); this.queue.sort((a, b) => a.at - b.at); for (const t of this.towers) { t.fresh = true; } this.emit('wave', { wave: w, dark: this.darkness && w === 2 && !this.hard, midnight: this.midnight }); if (this.omen === 'x') this.omen = null; return true;
  }
  hpMul(w) { const b = ROAD_HP[this.roadIndex]; return (this.endless ? (1 + w * 0.13 + w * w * 0.012) * b : b * (1 + w * 0.13)) * (this.hard ? 1.25 : 1) * (this.omen === 'blood' ? 1.2 : 1); }
  spawn(kind, lane = 0, s = 0, w = this.wave, o = {}) {
    const d = kindOf(kind); const hp = Math.round(d.hp * (d.boss ? (this.endless ? 0.5 + w * 0.09 : 1) * (this.hard ? 1.25 : 1) * (this.omen === 'blood' ? 1.2 : 1) : this.hpMul(w)) * (o.hp || 1));
    const f = { id: this.id++, kind, d, hp, max: hp, s, lane: this.lanes[lane] || this.lanes[0], off: d.boss ? 0 : o.off ?? (this.rand() - 0.5) * 0.42, x: 0, y: 0, z: 0, a: 0, armor: d.armor || 0, sp: d.sp * (0.94 + this.rand() * 0.12), chill: 0, chillN: 0, root: 0, tar: 0, burn: 0, burnD: 0, poison: 0, stun: 0, haste: 0, react: 0, lit: true, dodge: d.dodge || 0, t: this.rand() * 6, clock: this.rand() * 6, flash: 0, held: false, elite: null, w, ...o.set };
    if (!d.boss && (this.roadIndex > 0 || this.endless) && !o.plain && this.rand() < 0.055) { f.elite = 'gilded'; f.hp = f.max = Math.round(hp * 1.9); } this.move(f, 0); this.foes.push(f); this.emit('spawn', { foe: f }); return f;
  }
  move(f, ds) { f.s = Math.max(0, f.s + ds); const p = f.lane.at(f.s, f.off, P); f.x = p.x; f.z = p.z; f.y = p.y; f.a = p.a; }
  // ---- hits
  hurt(f, n, src, o = {}) {
    if (f.gone || f.hp <= 0) return 0; if (f.fake) { if (o.type !== 'dot') { this.pop(f); } return 0; }
    if (o.type === 'fire' || o.type === 'burn') { if (f.kind === 'cinderhide') { f.hp = Math.min(f.max, f.hp + n * 0.5); return 0; } if (f.kind === 'crown') n *= 1.5; } if (o.type === 'frost' && f.kind === 'cinderhide') n *= 2; if (o.brk && f.d.boss) n *= 1.5;
    let a = o.pierce ? 0 : f.armor * (f.curl > 0 ? 3 : 1); let d = Math.max(n * 0.22, n - a); if (f.curl > 0) d *= 0.35; if (f.mark > 0) d *= 1.2; const real = Math.min(f.hp, d); f.hp -= d; f.flash = Math.min(1, f.flash + 0.35 + d / f.max); if (src) src.dmg += real;
    if (f.kind === 'ashfang' && !f.howled) { f.howled = true; for (const q of this.foes) if (Math.hypot(q.x - f.x, q.z - f.z) < 2.4) q.haste = 3; this.emit('howl', { foe: f }); }
    if (f.kind === 'granny') { const k = Math.floor((1 - Math.max(0, f.hp) / f.max) * 5); while ((f.laid || 0) < k && f.hp > 0) { f.laid = (f.laid || 0) + 1; for (let i = 0; i < 3; i++) this.spawn('grub', f.lane.id, Math.max(0, f.s - 0.3 - i * 0.35), f.w, { plain: 1, hp: 0.7 }); this.emit('brood', { foe: f }); } }
    if (f.hp <= 0) this.die(f, src); return real;
  }
  pop(f) { f.hp = 0; f.gone = true; this.emit('pop', { x: f.x, y: f.y + 0.6, z: f.z }); }
  die(f, src) {
    f.gone = true; let g = f.d.gold * (f.elite ? 3 : 1) * (this.omen === 'blood' ? 1.3 : 1) * (this.endless ? 0.8 : 1); if (this.charms.has('lucky') && this.rand() < 0.125) g *= 3; for (const t of this.towers) if (t.kind === 'muster' && t.branch === 'b' && Math.hypot(t.x - f.x, t.z - f.z) <= this.auraR(t)) { g *= 1.5; break; }
    g = Math.max(1, Math.round(g)); this.gold += g; this.kills++; this.score += Math.round(f.d.hp * 0.5) + (f.d.boss ? 1000 : 0); if (src) src.kills++; this.emit('die', { foe: f, gold: g });
    if (f.d.boss) { for (const q of this.foes) if (q.fake) this.pop(q); }
  }
  splash(x, z, r, fn, air = true) { for (const f of this.foes) if (f.hp > 0 && !f.gone && (air || !f.d.fly) && Math.hypot(f.x - x, f.z - z) < r + f.d.r * 0.6) fn(f, Math.hypot(f.x - x, f.z - z) / r); }
  react(kind, f, src, n) {
    if (f.react > 0 || f.gone && kind !== 'blaze') return false; f.react = 1.4; const m = (this.charms.has('bell') ? 1.5 : 1) * (this.omen === 'thin' ? 2 : 1); this.reacts[kind] = (this.reacts[kind] || 0) + 1; this.reactN++; this.score += 25; this.emit('react', { kind, x: f.x, y: f.y + 0.7, z: f.z });
    if (kind === 'shatter') { f.chill = 0; if (f.kind === 'ironback' && f.armor > 0) { f.armor = Math.max(0, f.armor - 4); this.emit('crack', { foe: f }); } this.hurt(f, n * 0.6 * m, src, { pierce: true }); this.splash(f.x, f.z, 0.95, (q) => { if (q !== f) this.hurt(q, n * 0.45 * m, src, { type: 'frost' }); }); }
    if (kind === 'arc') { f.stun = Math.max(f.stun, 0.55); }
    if (kind === 'kindle') { f.root = 0; this.hurt(f, 26 * m + n * 0.5, src, { type: 'fire' }); this.splash(f.x, f.z, 1.1, (q) => this.ignite(q, 9 * m, 3, src)); }
    if (kind === 'steam') { f.burn = 0; this.splash(f.x, f.z, 1.15, (q) => { if (!q.d.boss) q.stun = Math.max(q.stun, 0.95 * Math.min(2, m)); this.hurt(q, 10 * m, src, { type: 'frost' }); }); }
    return true;
  }
  ignite(f, dps, dur, src) { if (f.gone) return; const h = this.charms.has('ember') ? 1.35 : 1; if (f.chill > 0) { f.chill = 0; } f.burnD = Math.max(f.burn > 0 ? f.burnD : 0, dps * h); f.burn = Math.max(f.burn, dur); f.burnSrc = src; }
  chillIt(f, amt, dur, src, n) { if (f.wash > 0) return; if (f.burn > 0) { if (this.react('steam', f, src, n)) return; } if (this.charms.has('cold')) dur *= 1.5; f.chillA = Math.max(f.chill > 0 ? f.chillA || 0 : 0, amt * (f.d.boss ? 0.55 : 1)); f.chill = Math.max(f.chill, dur * (f.d.boss ? 0.6 : 1)); }
  fireAt(x, z, r, dps, dur, src, o = {}) {
    if (this.omen === 'ash') dur *= 2; let blazed = false; for (const p of this.pools) if (p.tar > 0 && !(p.fire > 0) && Math.hypot(p.x - x, p.z - z) < p.r + r * 0.7) { p.fire = 3.2; p.dps = (26 + dps) * (this.charms.has('bell') ? 1.5 : 1) * (this.omen === 'thin' ? 2 : 1); p.tar = Math.min(p.tar, 3.2); p.src = src; p.bright = true; blazed = true; this.reacts.blaze = (this.reacts.blaze || 0) + 1; this.reactN++; this.score += 25; this.emit('react', { kind: 'blaze', x: p.x, y: 0.5, z: p.z }); }
    if (!blazed) this.pools.push({ id: this.id++, x, z, r, fire: dur, dps, tar: 0, src, bright: !!o.bright, pop: o.pop || 0, life: dur, y: o.y || 0 });
  }
  // ---- one step
  step(dt = TICK) {
    if (this.phase === 'won' || this.phase === 'lost') return; this.t += dt; if (this.blackout > 0) this.blackout -= dt; for (const k of ['horn', 'flare']) { const a = this[k]; if (a.cd > 0) a.cd -= dt * (k === 'horn' && this.charms.has('oil') ? 2 : 1); if (a.on > 0) a.on -= dt; }
    if (this.phase === 'wave') while (this.queue.length && this.queue[0].at <= this.t) { const q = this.queue.shift(); this.spawn(q.k, q.lane, 0, q.w, q.off != null ? { off: q.off } : {}); }
    this.gatherLight(); this.stepSera(dt); for (const f of this.foes) this.stepFoe(f, dt); this.stepPools(dt); for (const t of this.towers) this.stepTower(t, dt); this.stepShots(dt);
    if (this.foes.some((f) => f.gone)) this.foes = this.foes.filter((f) => !f.gone);
    if (this.phase === 'wave' && !this.queue.length && !this.foes.length) this.endWave();
  }
  wavePay() { return 22 + this.wave * 6; }
  endWave() {
    const g = this.wavePay(); this.gold += g; this.score += 100; this.emit('clear', { wave: this.wave, gold: g }); this.wave++;
    if (this.wave >= this.total) { this.phase = 'won'; this.score += this.flame * 60; this.emit('won', {}); return; }
    this.phase = 'build'; if (Math.floor(this.wave / 2) > this.gifts && this.charms.size < 6) { this.gifts = Math.floor(this.wave / 2); const left = CHARM_ORDER.filter((c) => !this.charms.has(c)); const out = []; while (out.length < 3 && left.length) out.push(left.splice(Math.floor(this.rand() * left.length), 1)[0]); this.charmOffer = out; this.emit('offer', { list: out }); }
  }
  takeCharm(c, silent) { this.charmOffer = null; if (c === 'purse') this.gold += 90; if (c === 'timber') { this.flame += 4; this.maxFlame = Math.max(this.maxFlame, this.flame); } if (c === 'can') this.oilMax++; this.charms.add(c); this.refresh(); if (!silent) this.emit('charm', { id: c }); }
  stepSera(dt) {
    const s = this.sera; s.cd -= dt; s.swing = Math.max(0, s.swing - dt * 3); if (s.down > 0) { s.down -= dt; if (s.down <= 0) { s.hp = 100; this.emit('up', { x: s.x, z: s.z }); } s.hold.length = 0; return; }
    const sp = 2.35 * (this.charms.has('boots') ? 1.5 : 1) * (this.omen === 'hurry' ? 1.15 : 1), dx = s.tx - s.x, dz = s.tz - s.z, d = Math.hypot(dx, dz); s.moving = d > 0.04;
    if (s.moving) { const m = Math.min(d, sp * dt); s.x += dx / d * m; s.z += dz / d * m; s.a = Math.atan2(dx, dz); s.walk += m * 7; s.work = 0; }
    else if (s.job != null) { const p = this.posts[s.job]; if (!p || !p.want) this.nextJob(); else { s.work += dt; s.a = Math.atan2(p.x - s.x, p.z - s.z); if (s.work > 0.45) { p.want = false; p.lit = true; p.snuff = 0; s.work = 0; this.emit('light', { post: p.i }); this.nextJob(); } } }
    let foe = null, bd = 0.95; s.hold = s.hold.filter((f) => !f.gone && Math.hypot(f.x - s.x, f.z - s.z) < 0.85); const cap = 2 + (this.charms.has('bread') ? 1 : 0);
    for (const f of this.foes) { if (f.gone || f.buried) continue; const q = Math.hypot(f.x - s.x, f.z - s.z); if (q < bd) { bd = q; foe = f; } if (!f.d.fly && !f.d.boss && !s.moving && q < 0.6 && s.hold.length < cap && !s.hold.includes(f)) s.hold.push(f); } for (const f of this.foes) f.held = s.hold.includes(f);
    for (const f of s.hold) s.hp -= dt * (4 + f.d.hp * 0.035); for (const f of this.foes) if (f.d.boss && !f.fake && Math.hypot(f.x - s.x, f.z - s.z) < 0.8) s.hp -= dt * 30;
    if (foe && s.cd <= 0) { s.cd = 0.62; s.swing = 1; if (!s.moving) s.a = Math.atan2(foe.x - s.x, foe.z - s.z); const n = (11 + this.wave * 1.6 + this.roadIndex * 2.4) * (1 + this.perks.rest * 0.2) * (this.charms.has('bread') ? 2 : 1); this.hurt(foe, n, null, { type: 'fire' }); this.emit('swing', { x: foe.x, z: foe.z }); }
    if (!s.hold.length) s.hp = Math.min(100, s.hp + dt * 14); if (s.hp <= 0) { s.down = 11 - this.perks.rest * 2; s.hp = 0; for (const p of this.posts) p.want = false; s.job = null; s.tx = s.x; s.tz = s.z; this.emit('down', { x: s.x, z: s.z }); }
  }
  stepFoe(f, dt) {
    if (f.gone) return; const d = f.d; f.clock += dt; f.flash = Math.max(0, f.flash - dt * 5); if (f.react > 0) f.react -= dt; for (const k of ['chill', 'root', 'tar', 'stun', 'haste', 'poison', 'mark', 'wash', 'curl']) if (f[k] > 0) f[k] -= dt;
    f.lit = !!d.glow || this.lit(f.x, f.z); if (f.burn > 0) { f.burn -= dt; f.lit = true; this.hurt(f, f.burnD * dt, f.burnSrc, { type: 'burn', pierce: true }); if (f.gone) return; } if (f.poison > 0) { this.hurt(f, (f.max * (d.boss ? 0.004 : 0.03) + 5) * dt, f.poisonSrc, { type: 'dot', pierce: true }); if (f.gone) return; }
    if (f.fake && f.lit && this.darkness) { f.seen = (f.seen || 0) + dt; if (f.seen > 0.5) { this.pop(f); return; } }
    if (f.kind === 'mole') { const b = !f.lit && !(f.burn > 0) && !(f.root > 0) && !(f.chill > 0) && f.s > 0.4; if (b !== !!f.buried) { f.buried = b; this.emit(b ? 'dig' : 'surface', { x: f.x, z: f.z, y: f.y }); } }
    let sp = f.sp * (this.omen === 'wind' ? 0.9 : 1) * (this.omen === 'hurry' ? 1.15 : 1); if (d.dark && !f.lit) sp *= d.dark; if (f.haste > 0) sp *= 1.45; if (f.chill > 0) sp *= 1 - (f.chillA || 0.35); if (f.tar > 0) sp *= d.boss ? 0.7 : 0.48; if (f.smoke > 0) { sp *= 0.67; f.smoke -= dt; } if (this.horn.on > 0) sp *= d.boss ? 0.8 : 0.4; if (f.stun > 0 || f.root > 0 && !d.boss && !d.fly || f.held) sp = 0; else if (f.root > 0) sp *= 0.5; if (f.curl > 0) sp *= 2.4;
    if (this.think(f, dt, sp)) return; this.move(f, sp * dt); f.sp1 = sp;
    if (f.s >= f.lane.len - 0.05) { f.gone = true; if (f.fake) return; const n = d.boss ? 10 : d.hp >= 90 ? 2 : 1; this.flame = Math.max(0, this.flame - n); this.leaked += n; this.emit('leak', { foe: f, n }); if (this.flame <= 0) { this.phase = 'lost'; this.emit('lost', {}); } }
  }
  safePost(p) { for (const t of this.towers) if (t.kind === 'ward' && Math.hypot(t.x - p.x, t.z - p.z) <= this.auraR(t)) return true; return false; }
  snuffTime(k) { return k * (this.charms.has('net') ? 2 : 1); }
  snuff(p, f) { p.lit = false; p.snuff = 0; this.snuffed++; this.emit('snuff', { post: p.i, foe: f }); }
  think(f, dt, sp) {
    const k = f.kind;
    if (k === 'moth' || k === 'palemoth') {
      if (f.goal == null && !(f.stun > 0) && this.darkness | (k === 'palemoth')) { let b = null, bd = k === 'moth' ? 2.6 : 7; for (const p of this.posts) if (p.lit && !(f.done?.has(p.i))) { const q = Math.hypot(p.x - f.x, p.z - f.z); if (q < bd && (k === 'palemoth' || !this.safePost(p))) { bd = q; b = p; } } if (b) { f.goal = b.i; f.fx = f.x; f.fz = f.z; f.beat = 0; } }
      if (f.goal != null) { const p = this.posts[f.goal]; const orb = f.clock * 3.2, tx = p.x + Math.cos(orb) * 0.42, tz = p.z + Math.sin(orb) * 0.42, dx = tx - f.x, dz = tz - f.z, q = Math.hypot(dx, dz), m = Math.min(q, Math.max(sp, 0.001) * 1.25 * dt); f.x += dx / (q || 1) * m; f.z += dz / (q || 1) * m; f.a = Math.atan2(dx, dz); f.y += (0.35 - f.y) * dt * 3;
        if (!p.lit) { this.backToRoad(f); return true; } if (q < 0.5 && sp > 0) { f.beat += dt; p.snuff = Math.min(1, f.beat / this.snuffTime(k === 'moth' ? 2.6 : 1.7)); p.nag = this.t; if (p.snuff >= 1) { this.snuff(p, f); (f.done ||= new Set()).add(p.i); if (k === 'palemoth') { for (const t of this.towers) if (Math.hypot(t.x - f.x, t.z - f.z) < 1.9) t.blind = 3; this.emit('dust', { x: f.x, z: f.z }); f.done.size > 3 && f.done.clear(); } this.backToRoad(f); } } return true; }
      if (f.join) { const p = f.lane.at(f.s, f.off, P), dx = p.x - f.x, dz = p.z - f.z, q = Math.hypot(dx, dz), m = sp * 1.25 * dt; if (q <= m + 0.02) f.join = false; else { f.x += dx / q * m; f.z += dz / q * m; f.a = Math.atan2(dx, dz); return true; } } }
    if (k === 'knave' && !(f.stun > 0)) for (const p of this.posts) if (p.lit && Math.hypot(p.x - f.x, p.z - f.z) < 1.25 && !this.safePost(p) && this.darkness) { p.snuff += dt / this.snuffTime(1.25); p.nag = this.t; f.a = Math.atan2(p.x - f.x, p.z - f.z); if (p.snuff >= 1) this.snuff(p, f); return !(f.root > 0) || true; }
    if (k === 'shaman' && f.clock > 2.1 && !(f.stun > 0)) { f.clock = 0; const n = 15 * this.hpMul(f.w) * (this.charms.has('salt') ? 0.5 : 1); let any = false; for (const q of this.foes) if (q !== f && !q.gone && !q.fake && q.hp < q.max && Math.hypot(q.x - f.x, q.z - f.z) < 1.8) { q.hp = Math.min(q.max, q.hp + n * (q.d.boss ? 2 : 1)); any = true; this.emit('heal', { foe: q }); } if (any) this.emit('song', { foe: f }); }
    if (k === 'mourner' && f.clock > (this.charms.has('salt') ? 4.4 : 2.2) && !(f.stun > 0)) { f.clock = 0; for (const q of this.foes) if (Math.hypot(q.x - f.x, q.z - f.z) < 2) { q.chill = q.root = q.tar = q.burn = q.poison = 0; q.wash = 0.8; } this.emit('bell', { foe: f }); }
    if (k === 'ironback' && f.clock > 7) { f.clock = 0; f.curl = 2.2; this.emit('curl', { foe: f }); }
    if (k === 'mirefather' && f.clock > 7.5) { f.clock = 0; const n = f.hp < f.max * 0.5 ? 4 : 2; for (let i = 0; i < n; i++) this.spawn('hound', i % this.lanes.length, Math.max(0, f.s - 0.5 + i * 0.3), f.w, { plain: 1, hp: 0.8 }); this.emit('summon', { foe: f }); }
    if (k === 'cinderhide') { if (f.clock > 5.5) { f.clock = 0; let b = null, bd = 2.6; for (const t of this.towers) { const q = Math.hypot(t.x - f.x, t.z - f.z); if (q < bd && !(t.blind > 0)) { bd = q; b = t; } } if (b) { b.blind = 4; this.emit('spit', { foe: f, tower: b }); } } }
    if (k === 'mirrorskin' && !f.fake && f.clock > 9 && f.hp < f.max * 0.95) { f.clock = 0; const n = this.foes.filter((q) => q.fake).length; for (let i = n; i < 2; i++) { const q = this.spawn('mirrorskin', f.lane.id, Math.max(0, f.s + (i ? -0.9 : 0.9)), f.w, { plain: 1 }); q.fake = true; q.hp = q.max = f.hp; } this.emit('mirror', { foe: f }); }
    if (k === 'hollowjaw' && f.clock > 4.2) { for (const q of this.foes) if (q !== f && !q.d.boss && !q.d.fly && !q.gone && Math.hypot(q.x - f.x, q.z - f.z) < 1.2) { f.clock = 0; q.gone = true; f.hp = Math.min(f.max, f.hp + q.hp * 1.6 + f.max * 0.03); f.haste = 1; this.emit('gulp', { foe: f, x: q.x, z: q.z }); break; } }
    if (k === 'crown') { const st = f.stage || 0; if ((st === 0 && f.s > 2.5) || (st === 1 && f.hp < f.max * 0.5)) { f.stage = st + 1; for (const p of this.posts) { p.lit = false; p.want = false; p.snuff = 0; } this.snuffed++; this.emit('blackout', { foe: f }); for (const q of this.foes) q.haste = 3; } }
    return false;
  }
  backToRoad(f) { f.goal = null; f.join = true; f.beat = 0; const n = f.lane.nearest(f.x, f.z); f.s = Math.max(f.s, Math.min(n.s, f.s + 2.5)); }
  stepPools(dt) {
    for (const p of this.pools) { if (p.tar > 0) p.tar -= dt; if (p.fire > 0) p.fire -= dt; if (p.grow > 0) p.grow -= dt; for (const f of this.foes) { if (f.gone || f.d.fly || Math.abs(f.y - (p.y || 0)) > 0.6 || Math.hypot(f.x - p.x, f.z - p.z) > p.r + 0.1) continue; if (p.fire > 0) { if (f.root > 0) this.react('kindle', f, p.src, p.dps); if (!f.gone) { this.hurt(f, p.dps * dt, p.src, { type: 'burn', pierce: true }); if (!f.gone && !(f.wash > 0)) this.ignite(f, p.dps * 0.35, 1.2, p.src); } } else if (p.tar > 0 && !(f.wash > 0)) { f.tar = 0.35; if (p.poison) { f.poison = 1.2; f.poisonSrc = p.src; } } if (p.tar > 0 && f.burn > 0 && !(p.fire > 0)) this.fireAt(p.x, p.z, 0.3, f.burnD, 1, f.burnSrc); }
      if (p.pop && p.fire <= 0) { this.splash(p.x, p.z, p.r + 0.35, (f) => this.hurt(f, p.pop, p.src, { type: 'fire' })); this.emit('boom', { x: p.x, y: 0.2, z: p.z, r: p.r + 0.35 }); p.pop = 0; } }
    if (this.pools.length) this.pools = this.pools.filter((p) => p.fire > 0 || p.tar > 0);
  }
  sees(t, f, range) { if (f.gone || f.hp <= 0 || f.buried) return false; const q = Math.hypot(f.x - t.x, f.z - t.z) - f.d.r * 0.5; if (q > range) return false; if (f.lit || (t.kind === 'bow' && t.branch === 'b')) return true; return q <= range * (this.omen === 'hollow' ? 0.42 : 0.55); }
  pick(t, range, n = 1, filt = null) {
    const d = TOWERS[t.kind], c = []; for (const f of this.foes) { if (f.d.fly && !d.air) continue; if (!this.sees(t, f, range)) continue; if (filt && !filt(f)) continue; c.push(f); } if (!c.length) return c;
    const left = (f) => f.lane.len - f.s, key = { first: left, last: (f) => -left(f), near: (f) => Math.hypot(f.x - t.x, f.z - t.z), strong: (f) => -f.hp }[t.aim]; const foc = this.focus; c.sort((a, b) => (b.id === foc) - (a.id === foc) || key(a) - key(b)); return n === 1 ? c.slice(0, 1) : c.slice(0, n);
  }
  stepTower(t, dt) {
    if (t.blind > 0) { t.blind -= dt; return; } if (t.surge > 0) { t.surge -= dt; if (t.surge <= 0) this.refresh(); } if (t.pow > 0) t.pow -= dt; if (t.chew > 0) t.chew -= dt; const d = TOWERS[t.kind], s = t.s; if (t.kind === 'muster') return; if (t.kind === 'spark' && t.branch === 'b') t.store = Math.min(3, t.store + dt * 0.55); t.cd -= dt * s.rate; if (t.cd > 0) return;
    const many = t.kind === 'bow' && t.branch === 'a' ? 2 : t.kind === 'pike' && t.branch === 'a' ? 2 : t.kind === 'bramble' && t.branch === 'a' ? 3 : 1; const list = this.pick(t, s.range, many); if (!list.length) { t.cd = 0; return; } t.cd = 1; let dmg = s.dmg; if (t.fresh) { t.fresh = false; if (this.charms.has('flint')) dmg *= 3; } const f0 = list[0]; t.a = Math.atan2(f0.x - t.x, f0.z - t.z); t.kick = this.t;
    if (d.pulse) { this.emit('pulse', { tower: t, r: s.range }); this.splash(t.x, t.z, s.range, (f) => { this.hurt(f, dmg, t, { type: 'fire', pierce: true }); if (t.branch === 'b') f.smoke = 1.2; }); return; }
    if (d.beam) { if (t.branch === 'b') { dmg *= 1 + t.store; t.store = 0; } this.zap(t, f0, dmg, d.chain + t.level - 1 + (t.branch === 'a' ? 3 : 0)); return; }
    if (t.kind === 'bramble') { for (const f of list) this.bite(t, f, dmg); this.emit('bite', { tower: t }); return; }
    if (t.kind === 'frost' && t.branch === 'b') { this.emit('frostpulse', { tower: t, r: s.range }); this.splash(t.x, t.z, s.range, (f) => { this.hurt(f, dmg, t, { type: 'frost' }); if (!f.gone) this.chillIt(f, 0.4, 2.2, t, dmg); }); return; }
    const targets = many > 1 && list.length === 1 ? [f0, f0] : list; targets.forEach((f, i) => this.shoot(t, f, dmg, i)); this.emit('shot', { tower: t, kind: t.kind });
  }
  shoot(t, f, dmg, i = 0, o = {}) {
    const sp = { bow: 11, mortar: 0, frost: 8, pike: 12, cinder: 0, cauldron: 0 }[t.kind], lob = !sp, dist = Math.hypot(f.x - t.x, f.z - t.z), dur = lob ? 0.55 + dist * 0.13 : 0; let tx = f.x, tz = f.z; if (lob) { const p = f.lane.at(f.s + (f.goal != null || f.join || f.held ? 0 : (f.sp1 || 0) * dur), f.off, Q); if (!(f.goal != null || f.join)) { tx = p.x; tz = p.z; } }
    this.shots.push({ id: this.id++, kind: t.kind, tower: t, f, x: t.x, y: 0, z: t.z, sx: t.x, sz: t.z, tx, tz, ty: f.y, t: -i * 0.09, dur, sp, dmg, lob, a: t.a, hits: null, ...o });
  }
  stepShots(dt) {
    for (const s of this.shots) { s.t += dt; if (s.t < 0) continue; if (s.lob) { const k = Math.min(1, s.t / s.dur); s.x = s.sx + (s.tx - s.sx) * k; s.z = s.sz + (s.tz - s.sz) * k; s.k = k; if (k >= 1) { s.dead = true; this.land(s); } continue; }
      if (s.line) { const m = s.sp * dt; s.x += Math.sin(s.a) * m; s.z += Math.cos(s.a) * m; s.left -= m; for (const f of this.foes) if (!f.gone && !f.d.fly && !f.buried && !s.hits.has(f.id) && Math.hypot(f.x - s.x, f.z - s.z) < 0.32 + f.d.r * 0.5) { s.hits.add(f.id); this.strike(s, f); if (--s.pierce < 0) { s.dead = true; break; } } if (s.left <= 0) s.dead = true; continue; }
      const f = s.f; if (!f.gone) { s.tx = f.x; s.tz = f.z; s.ty = f.y; } const dx = s.tx - s.x, dz = s.tz - s.z, q = Math.hypot(dx, dz), m = s.sp * dt; s.a = Math.atan2(dx, dz); s.k = Math.min(1, Math.hypot(s.x - s.sx, s.z - s.sz) / (Math.hypot(s.tx - s.sx, s.tz - s.sz) || 1)); if (q <= m + 0.12) { s.dead = true; if (!f.gone) this.strike(s, f); } else { s.x += dx / q * m; s.z += dz / q * m; } }
    if (this.shots.some((s) => s.dead)) this.shots = this.shots.filter((s) => !s.dead);
  }
  strike(s, f) {
    const t = s.tower; if (f.dodge && !f.lit) { f.dodge = 0; this.emit('dodge', { foe: f }); return; }
    if (s.kind === 'bow') { this.hurt(f, s.dmg, t); this.emit('hit', { kind: 'bow', x: f.x, y: f.y, z: f.z }); }
    if (s.kind === 'frost') { this.hurt(f, s.dmg, t, { type: 'frost' }); if (f.gone) return; f.chillN++; this.chillIt(f, 0.32 + t.level * 0.04, 2.2, t, s.dmg); if (t.branch === 'a' && f.chillN % 3 === 0 && !f.d.boss) { f.stun = Math.max(f.stun, 1.2); this.emit('freeze', { foe: f }); } this.emit('hit', { kind: 'frost', x: f.x, y: f.y, z: f.z }); }
    if (s.kind === 'pike') { const o = { pierce: t.branch === 'b', brk: t.branch === 'b' }; this.hurt(f, s.dmg, t, o); if (f.chill > 0) this.react('shatter', f, t, s.dmg); this.emit('hit', { kind: 'pike', x: f.x, y: f.y, z: f.z }); if (!s.line) this.shots.push({ ...s, id: this.id++, dead: false, line: true, x: f.x, z: f.z, sx: s.sx, sz: s.sz, left: 1.7, pierce: TOWERS.pike.pierce - 1, hits: new Set([f.id]), dmg: s.dmg * 0.6, k: 1 }); }
  }
  land(s) {
    const t = s.tower, d = TOWERS[s.kind], x = s.tx, z = s.tz;
    if (s.kind === 'mortar') { const r = (s.r || d.splash) * (t.branch === 'b' ? 1.3 : 1); this.emit('boom', { x, y: s.ty, z, r, big: s.big }); this.splash(x, z, r, (f, k) => { if (f.buried) { f.buried = false; } const n = s.dmg * (1 - k * 0.35); this.hurt(f, n, t, { pierce: t.branch === 'b' }); if (t.branch === 'b' && !f.gone && !f.d.boss) f.stun = Math.max(f.stun, 0.45); if (f.chill > 0) this.react('shatter', f, t, n); }, false); if (t.branch === 'a' && !s.hop) { const n = this.pick(t, t.s.range + 1.2, 6).find((f) => Math.hypot(f.x - x, f.z - z) > 0.5) || this.foes.find((f) => !f.gone && !f.d.fly && Math.hypot(f.x - x, f.z - z) < 2.4); if (n) this.shots.push({ ...s, id: this.id++, dead: false, sx: x, sz: z, tx: n.x, tz: n.z, t: 0, dur: 0.45, hop: true, dmg: s.dmg * 0.7 }); } }
    if (s.kind === 'cinder') { this.emit('coal', { x, y: s.ty, z }); this.splash(x, z, d.splash, (f) => { if (f.root > 0) this.react('kindle', f, t, s.dmg); this.hurt(f, s.dmg, t, { type: 'fire' }); this.ignite(f, s.dmg * 0.55, 2.4, t); }); this.fireAt(x, z, 0.62, s.dmg * 0.75, (t.branch === 'a' ? 6.4 : 3.2), t, { bright: t.branch === 'a', pop: t.branch === 'b' ? s.dmg * 2.6 : 0, y: s.ty }); }
    if (s.kind === 'cauldron') { const r = d.splash * (t.branch === 'a' ? 1.35 : 1) * (0.92 + t.level * 0.06); this.emit('splat', { x, y: s.ty, z, r }); this.splash(x, z, r, (f) => this.hurt(f, s.dmg, t), false); this.pools.push({ id: this.id++, x, z, r, tar: (t.branch === 'a' ? 7 : 4.6), fire: 0, src: t, poison: t.branch === 'b', grow: 0.3, y: s.ty, dps: 0 }); for (const p of this.pools) if (p.fire > 0 && p.tar <= 0 && Math.hypot(p.x - x, p.z - z) < r) { this.fireAt(x, z, 0.4, p.dps, 1, p.src); break; } }
  }
  zap(t, f, dmg, chain) { const pts = [[t.x, 1.4, t.z]], seen = new Set(); let cur = f, n = dmg; if (f.chill > 0 && this.react('arc', f, t, dmg)) chain += 2; for (let i = 0; i <= chain && cur; i++) { seen.add(cur.id); pts.push([cur.x, cur.y + (cur.d.fly ? 0.8 : 0.35), cur.z]); const was = cur; if (cur.chill > 0 && i) this.react('arc', cur, t, n); this.hurt(cur, n, t, { pierce: true, type: 'spark' }); n *= 0.72; let b = null, bd = 1.75; for (const q of this.foes) { if (q.gone || seen.has(q.id) || q.buried) continue; const e = Math.hypot(q.x - was.x, q.z - was.z); if (e < bd) { bd = e; b = q; } } cur = b; } this.emit('zap', { pts, tower: t }); }
  bite(t, f, dmg) { t.n++; if (t.branch === 'b' && t.chew <= 0 && !f.d.boss && !f.elite && f.d.hp <= 100) { t.chew = 7; f.gone = true; f.hp = 0; this.gold += f.d.gold; this.kills++; t.kills++; t.dmg += f.max; this.emit('swallow', { tower: t, foe: f, gold: f.d.gold }); return; } this.hurt(f, dmg, t); if (f.gone) return; if (t.n % 5 === 0) { if (!(f.wash > 0)) f.root = Math.max(f.root, t.branch === 'a' ? 1.5 : 0.9); this.emit('root', { foe: f }); if (f.burn > 0) this.react('kindle', f, t, dmg); } }
  // ---- powers
  useHorn() { if (this.horn.cd > 0 || this.phase !== 'wave') return false; this.horn.cd = this.horn.max; this.horn.on = 3.6; for (const f of this.foes) { this.hurt(f, 14 * this.hpMul(this.wave) * (f.d.boss ? 2 : 1), null, { pierce: true, type: 'horn' }); } this.emit('horn'); return true; }
  useFlare() { if (this.flare.cd > 0 || this.phase !== 'wave') return false; this.flare.cd = this.flare.max; this.flare.on = 7; for (const f of this.foes) f.mark = 7; this.emit('flare'); return true; }
  powerReady(t) { return t.level >= 4 && t.pow <= 0 && this.phase === 'wave' && !(t.blind > 0); }
  usePower(t) {
    if (!this.powerReady(t)) return false; const s = t.s, R = s.range, near = (r, air) => this.foes.some((f) => !f.gone && f.hp > 0 && !f.buried && (air || !f.d.fly) && Math.hypot(f.x - t.x, f.z - t.z) < r + f.d.r * 0.6); if (!({ bow: () => this.pick(t, R * 1.4).length, mortar: () => this.pick(t, R * 1.4).length, frost: () => near(R * 1.2, 1), bramble: () => near(R * 1.5), spark: () => this.pick(t, R * 1.3).length, ward: () => near(R * 1.3, 1), pike: () => this.pick(t, R * 1.6).length }[t.kind]?.() ?? 1)) { this.emit('idle', { tower: t }); return false; } t.pow = 22; this.emit('power', { tower: t });
    if (t.kind === 'bow') { const l = this.pick(t, R * 1.4, 8); if (!l.length) { t.pow = 0; return false; } for (let i = 0; i < 8; i++) this.shoot(t, l[i % l.length], s.dmg * 1.5, i); }
    if (t.kind === 'mortar') { const l = this.pick(t, R * 1.4, 1); if (!l.length) { t.pow = 0; return false; } this.shoot(t, l[0], s.dmg * 3.2, 0, { r: 1.7, big: true }); }
    if (t.kind === 'frost') { this.emit('frostpulse', { tower: t, r: R * 1.2 }); this.splash(t.x, t.z, R * 1.2, (f) => { this.hurt(f, s.dmg * 2, t, { type: 'frost' }); this.chillIt(f, 0.5, 4, t, s.dmg); if (!f.d.boss) f.stun = Math.max(f.stun, 1.6); }); }
    if (t.kind === 'bramble') this.splash(t.x, t.z, R * 1.5, (f) => { f.root = 2.4; this.hurt(f, s.dmg * 3, t); this.emit('root', { foe: f }); }, false);
    if (t.kind === 'spark') { const l = this.pick(t, R * 1.3, 30); if (!l.length) { t.pow = 0; return false; } for (const f of l) this.zap(t, f, s.dmg * 1.3, 0); }
    if (t.kind === 'ward') { this.emit('pulse', { tower: t, r: R * 1.3, big: true }); this.splash(t.x, t.z, R * 1.3, (f) => { this.hurt(f, s.dmg * 6, t, { type: 'fire', pierce: true }); if (!f.d.boss && f.goal == null && !f.join) this.move(f, -1.1); }); }
    if (t.kind === 'pike') { const l = this.pick(t, R * 1.6, 1); if (!l.length) { t.pow = 0; return false; } const a = Math.atan2(l[0].x - t.x, l[0].z - t.z); t.a = a; this.shots.push({ id: this.id++, kind: 'pike', tower: t, f: l[0], x: t.x, y: 0, z: t.z, sx: t.x, sz: t.z, tx: 0, tz: 0, ty: 0, t: 0, sp: 13, dmg: s.dmg * 2.6, line: true, left: 9, pierce: 99, hits: new Set(), a, k: 0.5, big: true }); }
    if (t.kind === 'cinder' || t.kind === 'cauldron') { const l = this.nearestRoad(t.x, t.z); for (let i = -3; i <= 3; i++) { const p = l.lane.at(l.s + i * 0.62, 0, {}); if (t.kind === 'cinder') this.fireAt(p.x, p.z, 0.6, s.dmg * 1.3, 5, t, { bright: true, y: p.y }); else this.pools.push({ id: this.id++, x: p.x, z: p.z, r: 0.75, tar: 7, fire: 0, src: t, poison: t.branch === 'b', grow: 0.3, y: p.y, dps: 0 }); } this.emit(t.kind === 'cinder' ? 'coal' : 'splat', { x: l.x, y: l.y, z: l.z, r: 1.6 }); }
    if (t.kind === 'muster') { t.surge = 6; this.refresh(); } return true;
  }
  // ---- a road can be put down between waves and picked up later
  snap() {
    const o = this.opt; return { v: 1, opt: { road: this.roadIndex, seed: o.seed, hard: this.hard, endless: this.endless, omen: o.omen, crew: this.crew, perks: this.perks, daily: o.daily, keepsake: o.keepsake }, wave: this.wave, gold: this.gold, flame: this.flame, maxFlame: this.maxFlame, oilMax: this.oilMax, charms: [...this.charms], offer: this.charmOffer, gifts: this.gifts, posts: this.posts.map((p) => (p.lit || p.want ? 1 : 0)), score: this.score, kills: this.kills, reacts: this.reacts, reactN: this.reactN, snuffed: this.snuffed, leaked: this.leaked, early: this.early, horn: Math.max(0, this.horn.cd), flare: Math.max(0, this.flare.cd), sera: [this.sera.x, this.sera.z], towers: this.towers.map((t) => [t.kind, t.c, t.r, t.level, t.branch, t.aim, t.spent, Math.round(t.dmg), t.kills]) };
  }
  static from(s) {
    try {
      const fin = Number.isFinite; if (s?.v !== 1 || !ROADS[s.opt.road] || !fin(s.gold) || !(s.flame > 0) || !fin(s.maxFlame) || !Array.isArray(s.opt.crew) || !s.opt.crew.length || !s.opt.crew.every((k) => TOWERS[k])) return null; const g = new Game({ ...s.opt, keepsake: null }); if (!(s.wave >= 0 && s.wave < g.total)) return null; g.opt = { ...g.opt, keepsake: s.opt.keepsake };
      g.rand = rngOf((s.opt.seed ?? 1) * 7919 + g.roadIndex + (s.wave + 1) * 104729); for (const k of ['wave', 'gold', 'flame', 'maxFlame', 'oilMax', 'gifts', 'score', 'kills', 'reactN', 'snuffed', 'leaked', 'early']) if (fin(s[k])) g[k] = s[k]; g.reacts = { ...s.reacts }; g.charms = new Set((s.charms || []).filter((c) => CHARM_ORDER.includes(c))); const offer = (s.offer || []).filter((c) => CHARM_ORDER.includes(c)); g.charmOffer = offer.length ? offer : null; g.horn.cd = +s.horn || 0; g.flare.cd = +s.flare || 0;
      g.posts.forEach((p, i) => { p.lit = !!s.posts?.[i]; }); if (fin(s.sera?.[0]) && fin(s.sera?.[1])) { g.sera.x = g.sera.tx = s.sera[0]; g.sera.z = g.sera.tz = s.sera[1]; }
      for (const [kind, c, r, level, branch, aim, spent, dmg, kills] of s.towers || []) { if (!TOWERS[kind] || !g.canBuild(c, r) || !(level >= 1 && level <= 4) || level === 4 && branch !== 'a' && branch !== 'b') continue; const x = c - 7.5, z = r - 4.5, n = g.nearestRoad(x, z), t = { id: g.id++, kind, c, r, x, z, level, branch: level === 4 ? branch : null, cd: 0.25, aim: ['first', 'last', 'near', 'strong'].includes(aim) ? aim : 'first', a: Math.atan2(n.x - x, n.z - z), spent: +spent || 0, dmg: +dmg || 0, kills: +kills || 0, pow: 0, n: 0, fresh: true, surge: 0, chew: 0, blind: 0, store: 0, born: -99 }; g.towers.push(t); g.grid.set(c + ',' + r, t); } g.refresh(); return g;
    } catch { return null; }
  }
  stars() { return this.phase !== 'won' ? 0 : 1 + (this.leaked <= 5 ? 1 : 0) + (this.leaked === 0 ? 1 : 0); }
}
