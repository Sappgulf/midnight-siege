// Progress lives on this device. The old game's save is read once and left alone.
import { ROADS } from './sim/roads.js';
import { CHARMS, PERKS, TOWERS } from './sim/data.js';
const KEY = 'midnight-siege.v1', OLD = 'emberline-watch';
const blank = () => ({ v: 1, stars: {}, hard: {}, marks: 0, perks: { purse: 0, wall: 0, whet: 0, rest: 0, reach: 0 }, keeps: [], keep: null, endless: {}, daily: {}, crew: null, seen: {}, last: 0, run: null, opt: { sound: 0.8, music: 0.6, quality: 'auto', shake: true, auto: false } });
const own = (o, k) => Object.prototype.hasOwnProperty.call(o, k);
const obj = (v) => (v && typeof v === 'object' && !Array.isArray(v) ? v : {});
const int = (v, max) => Math.max(0, Math.min(max, Math.floor(+v || 0)));
const level = (v, or) => (typeof v === 'number' && v >= 0 && v <= 1 ? v : or);
// Some of these values are written straight into the screens, so each is held to its kind and range.
export function clean(s) {
  const roads = (v, max) => Object.fromEntries(ROADS.filter((r) => own(obj(v), r.id)).map((r) => [r.id, int(v[r.id], max)]));
  s.stars = roads(s.stars, 3); s.hard = roads(s.hard, 1); s.endless = roads(s.endless, 9999);
  s.marks = int(s.marks, 9999); s.last = int(s.last, ROADS.length - 1);
  s.perks = Object.fromEntries(PERKS.map(([id, , , max]) => [id, int(obj(s.perks)[id], max)]));
  s.keeps = [...new Set((Array.isArray(s.keeps) ? s.keeps : []).filter((k) => typeof k === 'string' && own(CHARMS, k)))];
  if (!s.keeps.includes(s.keep)) s.keep = null;
  s.crew = Array.isArray(s.crew) ? s.crew.filter((k) => typeof k === 'string' && own(TOWERS, k)) : null;
  const d = obj(s.daily);
  s.daily = /^\d{4}-\d{2}-\d{2}$/.test(d.date) ? { date: d.date, score: int(d.score, 1e9), streak: int(d.streak, 1e5) } : {};
  s.seen = obj(s.seen); if ('foes' in s.seen) s.seen.foes = obj(s.seen.foes);
  const o = obj(s.opt), base = blank().opt;
  s.opt = { sound: level(o.sound, base.sound), music: level(o.music, base.music), quality: ['auto', 'high', 'low'].includes(o.quality) ? o.quality : base.quality, shake: o.shake !== false, auto: o.auto === true };
  s.run = s.run && typeof s.run === 'object' ? s.run : null;
  if ('oldEndless' in s) s.oldEndless = int(s.oldEndless, 9999);
  if ('fromOld' in s) s.fromOld = s.fromOld === true;
  return s;
}
export function load(store = globalThis.localStorage) {
  let s = blank(); try { const raw = store.getItem(KEY); if (raw) { const d = JSON.parse(raw); if (!d || typeof d !== 'object' || Array.isArray(d)) return s; s = { ...s, ...d, perks: { ...s.perks, ...d.perks }, opt: { ...s.opt, ...d.opt } }; } else migrate(s, store.getItem(OLD)); } catch { /* a broken save starts fresh */ } return clean(s);
}
export function migrate(s, raw) {
  if (!raw) return s; let o; try { o = JSON.parse(raw); } catch { return s; } if (!o || typeof o !== 'object') return s; const n = Math.max(0, Math.min(8, Math.floor(+o.unlocked || 0))); for (let i = 0; i < n; i++) s.stars[ROADS[i].id] = 1; s.marks = Math.max(0, Math.min(9999, Math.floor(+o.marks || 0))); for (const k in s.perks) s.perks[k] = Math.max(0, Math.min(3, Math.floor(+o.perks?.[k] || 0))); s.keeps = (Array.isArray(o.relics) ? o.relics : []).filter((r) => CHARMS[r]); s.keep = s.keeps[0] || null; if (o.bestEndless > 0) s.oldEndless = Math.floor(o.bestEndless); if (o.muted) s.opt.sound = s.opt.music = 0; else if (typeof o.volume === 'number') s.opt.sound = Math.max(0, Math.min(1, o.volume)); s.last = Math.min(7, n); s.fromOld = n > 0 || s.marks > 0 || s.keeps.length > 0; return s;
}
export function save(s, store = globalThis.localStorage) { try { store.setItem(KEY, JSON.stringify(s)); } catch { /* private window */ } }
export const held = (s) => ROADS.filter((r) => s.stars[r.id]).length;
export const isOpen = (s, i) => i === 0 || !!s.stars[ROADS[i - 1].id] || !!s.stars[ROADS[i].id];
export const total = (s) => Object.values(s.stars).reduce((a, b) => a + b, 0);
