// The move from the old address: nobody loses progress, and nobody is bounced twice.
import test from 'node:test'; import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs'; import vm from 'node:vm';

const OLD = 'https://emberline-xi.vercel.app', NEW = 'https://midnight-siege.vercel.app';
const code = readFileSync(new URL('../public/move.js', import.meta.url), 'utf8');
const KEY = 'midnight-siege.v1';
const saveWith = (stars, extra = {}) => JSON.stringify({ v: 1, stars, hard: {}, marks: 0, keeps: [], endless: {}, daily: {}, ...extra });

function visit(url, data = {}, { framed = false, ua = 'Mozilla/5.0', blocked = false, from = '' } = {}) {
  const u = new URL(url), went = [], posted = [], listeners = {};
  const window = {
    location: { origin: u.origin, pathname: u.pathname, search: u.search, hash: u.hash, replace: (to) => went.push(to), reload: () => went.push('reload') },
    localStorage: { getItem: (k) => { if (blocked) throw Error('blocked'); return k in data ? data[k] : null; }, setItem: (k, v) => { if (blocked) throw Error('blocked'); data[k] = String(v); } },
    navigator: { onLine: true, userAgent: ua },
    history: { replaceState: (_s, _t, to) => went.push('clean ' + to) },
    parent: { postMessage: (message, to) => posted.push({ message, to }) },
    addEventListener: (type, fn) => { listeners[type] = fn; }, removeEventListener: (type) => { delete listeners[type]; },
    document: { referrer: from, createElement: () => ({ contentWindow: {}, remove() {} }), addEventListener: (_t, fn) => fn(), body: { appendChild: (el) => { window.asked = el; } } },
  };
  window.self = window; window.top = framed ? {} : window;
  vm.runInNewContext(code, { window });
  return { window, data, went, posted, listeners };
}
// The browser names the page that sent it on.
const follow = (to, data, opts) => visit(to, data, { from: `${OLD}/`, ...opts });

test('an old link sends the player on with their progress, and it arrives', () => {
  const old = { [KEY]: saveWith({ 'low-road': 3 }, { marks: 3 }) }, there = {};
  const a = visit(`${OLD}/`, old);
  assert.ok(a.went[0].startsWith(`${NEW}/#save=`));
  const b = follow(a.went[0], there);
  assert.equal(there[KEY], old[KEY]); assert.deepEqual(b.went, ['clean /']); assert.equal(old[KEY], saveWith({ 'low-road': 3 }, { marks: 3 }));
});

test('a first visit to the new address asks the old one once, then comes back', () => {
  const there = {}, old = { [KEY]: saveWith({ 'low-road': 2 }) };
  const a = visit(`${NEW}/`, there);
  assert.ok(a.went[0].startsWith(`${OLD}/move.html?bring=`), a.went[0]);
  const b = follow(a.went[0], old);
  assert.ok(b.went[0].startsWith(`${NEW}/#save=`), b.went[0]);
  follow(b.went[0], there);
  assert.equal(there[KEY], old[KEY]);
  assert.deepEqual(visit(`${NEW}/`, there).went, []);
});

test('a new player is asked about once and never looped', () => {
  const there = {}; const a = visit(`${NEW}/`, there), b = follow(a.went[0], {}), c = follow(b.went[0], there);
  assert.deepEqual(c.went, ['clean /']); assert.equal(there[KEY], undefined); assert.deepEqual(visit(`${NEW}/`, there).went, []);
  assert.deepEqual(visit(b.went[0], {}, { blocked: true }).went, ['clean /']);
  assert.deepEqual(visit(`${NEW}/`, {}, { blocked: true }).went, []);
  assert.deepEqual(visit(`${NEW}/`, {}, { ua: 'Googlebot/2.1' }).went, []);
});

test('a link made by someone else brings nothing', () => {
  const forged = `${NEW}/#save=${encodeURIComponent(JSON.stringify({ a: saveWith({ 'low-road': 3 }, { marks: 9999 }), b: null }))}`;
  for (const [url, from] of [[forged, ''], [forged, 'https://elsewhere.example/'], [`${forged}&k=guess`, ''], [forged, `${OLD}.elsewhere.example/`]]) {
    const there = {}; const v = visit(url, there, { from });
    assert.deepEqual(v.went, ['clean /'], from); assert.deepEqual(there, {}, from);
  }
});

test('the answer to our own question is taken even when the browser hides where it came from', () => {
  const there = {}, old = { [KEY]: saveWith({ 'low-road': 2 }) };
  const b = follow(visit(`${NEW}/`, there).went[0], old);
  visit(b.went[0], there);
  assert.equal(there[KEY], old[KEY]);
});

test('a save that is further along is never replaced', () => {
  const ahead = saveWith({ 'low-road': 3, x: 3 }), there = { [KEY]: ahead };
  follow(visit(`${OLD}/`, { [KEY]: saveWith({ 'low-road': 1 }) }).went[0], there);
  assert.equal(there[KEY], ahead);
  const behind = saveWith({}), newer = { [KEY]: behind };
  follow(visit(`${OLD}/`, { [KEY]: ahead }).went[0], newer);
  assert.equal(newer[KEY], ahead); assert.equal(newer['midnight-siege.before-move'], behind);
});

test('the first Emberline save comes across too', () => {
  const there = {}, raw = JSON.stringify({ unlocked: 4, marks: 11 });
  follow(visit(`${OLD}/`, { 'emberline-watch': raw }).went[0], there);
  assert.equal(there['emberline-watch'], raw); assert.equal(there[KEY], undefined);
});

test('a framed game gets its progress through a hidden frame', () => {
  const there = {}, old = { [KEY]: saveWith({ 'low-road': 3 }) };
  const game = visit(`${NEW}/`, there, { framed: true });
  assert.deepEqual(game.went, []); assert.equal(game.window.asked.src, `${OLD}/move.html?bring`);
  const helper = visit(game.window.asked.src, old, { framed: true });
  assert.equal(helper.posted[0].to, NEW); assert.deepEqual(helper.went, []);
  game.listeners.message({ origin: 'https://elsewhere.example', source: game.window.asked.contentWindow, data: helper.posted[0].message });
  assert.equal(there[KEY], undefined);
  game.listeners.message({ origin: OLD, source: game.window.asked.contentWindow, data: helper.posted[0].message });
  assert.equal(there[KEY], old[KEY]); assert.deepEqual(game.went, ['reload']);
});

test('local play, previews and a page still framing the old address are left alone', () => {
  assert.deepEqual(visit('http://localhost:8080/').went, []);
  assert.deepEqual(visit(`${OLD}/`, {}, { framed: true }).went, []);
  assert.deepEqual(visit('https://midnight-siege-git-x.vercel.app/').went, []);
});
