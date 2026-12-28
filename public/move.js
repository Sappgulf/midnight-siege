// Midnight Siege moved from emberline-xi.vercel.app to midnight-siege.vercel.app.
// A browser keeps progress separately for each address, so it is carried across once:
//   old address opened      -> send the player on, with their progress in the link
//   new address, first time -> ask the old address whether there is progress to bring
//   new address in a frame  -> ask through a hidden frame, which reads the framed save
// The progress travels after the #, which is never sent to a server. It is only taken
// from the old address, or in answer to a question this browser asked, so a link made by
// someone else brings nothing. The game checks every value again when it loads. Nothing at the
// old address is deleted. Keep the old domain on the Vercel project while this file is here.
(function (w) {
  var OLD = 'https://emberline-xi.vercel.app', NEW = 'https://midnight-siege.vercel.app';
  var KEY = 'midnight-siege.v1', FIRST = 'emberline-watch', ASKED = 'midnight-siege.asked', SPARE = 'midnight-siege.before-move';
  var at = w.location, framed = w.top !== w.self;
  if (at.origin !== OLD && at.origin !== NEW) return; // local play and previews stay put

  function get(k) { try { return w.localStorage.getItem(k); } catch (e) { return null; } }
  function set(k, v) { try { w.localStorage.setItem(k, v); return w.localStorage.getItem(k) === v; } catch (e) { return false; } }
  function pack() { var a = get(KEY), b = get(FIRST); return a || b ? { a: a, b: b } : null; }

  // How far a save has come, most important first.
  function reach(raw) {
    var s; try { s = JSON.parse(raw); } catch (e) { return null; }
    if (!s || typeof s !== 'object') return null;
    var count = function (o) { return o && typeof o === 'object' ? Object.keys(o).length : 0; };
    var stars = 0; for (var k in s.stars) stars += Math.max(0, Math.min(3, +s.stars[k] || 0));
    return [stars, count(s.hard), +s.marks || 0, count(s.keeps), s.run ? 1 : 0, count(s.endless) + count(s.daily)];
  }
  function further(theirs, mine) {
    var a = reach(theirs), b = reach(mine) || [];
    if (!a) return false;
    for (var i = 0; i < a.length; i++) if (a[i] !== (b[i] || 0)) return a[i] > (b[i] || 0);
    return false;
  }
  // Takes the old address's save when it is further along. A replaced save is kept aside.
  function keep(p) {
    if (!p) return false;
    var mine = get(KEY), took = false;
    if (typeof p.b === 'string' && get(FIRST) === null) took = set(FIRST, p.b);
    if (typeof p.a === 'string' && further(p.a, mine)) {
      if (mine !== null && get(SPARE) === null) set(SPARE, mine);
      took = set(KEY, p.a) || took;
    }
    return took;
  }

  if (at.origin === OLD) {
    var bring = /[?&]bring\b(?:=([a-z0-9]+))?/.exec(at.search);
    if (framed) { if (bring) w.parent.postMessage({ midnightSiege: pack() }, NEW); return; } // otherwise it plays here
    var query = at.search.replace(/([?&])bring\b(=[^&]*)?&?/, '$1').replace(/[?&]$/, '');
    var ticket = bring && bring[1] ? '&k=' + bring[1] : '';
    at.replace(NEW + at.pathname.replace(/move\.html$/, '') + query + '#save=' + encodeURIComponent(JSON.stringify(pack())) + ticket);
    return;
  }

  var sent = /^#save=([^&]*)(?:&k=([a-z0-9]+))?$/.exec(at.hash);
  if (sent) {
    var answered = Boolean(sent[2]) && get(ASKED) === sent[2];
    if (answered || String(w.document.referrer).indexOf(OLD + '/') === 0) {
      try { keep(JSON.parse(decodeURIComponent(sent[1]))); } catch (e) { /* a cut-off link brings nothing */ }
      set(ASKED, '1');
    }
    w.history.replaceState(null, '', at.pathname + at.search);
    return;
  }
  if (get(ASKED) !== null || get(KEY) !== null || get(FIRST) !== null) return;
  if (w.navigator.onLine === false || /bot|crawl|spider|slurp|lighthouse/i.test(w.navigator.userAgent)) return;
  var ticket = Math.random().toString(36).slice(2, 12) + Date.now().toString(36);
  if (!set(ASKED, framed ? '1' : ticket)) return; // without storage there is nothing to keep, and asking would repeat

  if (!framed) { at.replace(OLD + '/move.html?bring=' + ticket); return; }
  var ask = w.document.createElement('iframe'), until = Date.now() + 8000;
  ask.hidden = true; ask.title = 'Bringing your progress across'; ask.src = OLD + '/move.html?bring';
  w.addEventListener('message', function heard(e) {
    if (e.origin !== OLD || e.source !== ask.contentWindow) return;
    w.removeEventListener('message', heard); ask.remove();
    if (Date.now() < until && keep(e.data && e.data.midnightSiege)) at.reload();
  });
  w.document.addEventListener('DOMContentLoaded', function () { w.document.body.appendChild(ask); });
})(window);
