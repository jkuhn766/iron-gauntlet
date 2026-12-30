/* The suggestion rules. Weights are "what you add" (minus = help); bw is the body-weight part. No screen code here. */
const Rules = (() => {
  const E = 1e-9, mult = r => .75 + .025 * r, r2 = x => Math.round(x * 100) / 100;
  const score = (load, r) => load > 0 && r > 0 && r <= 20 ? load * mult(r) : null;
  const raw = (sc, load) => (sc / load - .75) / .025;
  const match = (sc, load) => Math.max(1, Math.ceil(raw(sc, load) - E));
  /* the weights this machine has: the listed ones, and even steps outside them */
  function weights(step, o = {}) {
    const { anchor = 0, neg = false, max = Infinity, known = [] } = o, k = [...new Set(known.map(r2))].sort((a, b) => a - b), out = new Set(k);
    const base = ((anchor % step) + step) % step;
    for (let i = neg ? -40 : 0; i < 400; i++) { const v = r2(base + i * step); if ((neg || v > 0) && v <= max && !(k.length && v >= k[0] && v <= k[k.length - 1])) out.add(v); }
    return [...out].sort((a, b) => a - b);
  }
  class Lift {
    constructor(lo, hi, w, bw = 0) { this.lo = lo; this.hi = hi; this.w = w; this.bw = bw; this.mid = Math.floor((lo + hi) / 2); }
    above(w) { const x = this.w.find(v => v > w + E); return x === undefined ? null : x; }
    under(w) { const a = this.w.filter(v => v < w - E); return a.length ? a[a.length - 1] : null; }
    below(limit) { const a = this.w.filter(v => v + this.bw <= limit + E); return a.length ? a[a.length - 1] : null; }
  }
  const S = (w, r, k) => ({ w, r, k }), cap = (L, t) => L.aimed ? Math.min(t, L.hi) : t;      // L.aimed: he picked this target himself, so nothing asks for more reps than it on a new weight
  function ruleF(L, w, r, target, sc, k = 'ease') {
    sc = sc || score(w + L.bw, r);
    const n = L.below(sc / mult(target) * 1.01);
    if (n === null || n >= w) return S(w, r + 1, 'one');
    const t = Math.max(target, match(sc * .99, n + L.bw));
    return t > L.hi + 3 ? S(w, r + 1, 'one') : S(n, cap(L, t), k);
  }
  function ruleC(L, w, r, sc) {
    sc = sc || score(w + L.bw, r); const n = L.above(w);
    if (n === null) return S(w, Math.min(r + 1, 20), 'top');
    const t = match(sc, n + L.bw);
    if (raw(sc, n + L.bw) <= 4 + E) return S(w, Math.min(r + 1, 20), r >= 20 ? 'toobig' : 'climbmax');
    if (t >= L.lo - (L.aimed && r >= L.hi + 2 ? 1 : 0)) return S(n, cap(L, t), 'up');      // his own target, passed by 2 or more: landing one rep under it is close enough
    return r >= L.hi + 3 ? S(n, t, 'expect') : S(w, r + 1, 'climb');
  }
  function ruleD(L, w, r, sc) {
    const load = w + L.bw; sc = sc || score(load, r);
    const n = L.below(Math.min(sc / mult(L.mid), load * 1.1));
    return n !== null && n > w ? S(n, cap(L, match(sc, n + L.bw)), r >= L.hi + 3 ? 'outgrown' : 'up') : null;
  }
  const middle = a => a.slice(-3).sort((x, y) => x - y)[1];
  function next(L, w, r, target = null, o = {}) {
    const { misses = 0, normals = [], badBefore = false, aim = false } = o;      // aim: the target was changed after this set
    if (r > 20) return S(w, r + 1, 'repsonly');
    const sc = o.sc || score(w + L.bw, r);
    if (normals.length >= 3 && r < L.lo) {
      const n = middle(normals);
      if (sc <= n * .925 + E && !badBefore) return ruleF(L, w, r, target || L.lo, (n + sc) / 2, 'halfway');
      if (badBefore) return ruleF(L, w, r, target || L.lo, sc);
    }
    if (r < L.lo) {
      if (aim) return ruleF(L, w, r, L.lo, sc, 'aim');
      if (!target || r >= target) return r < 5 ? ruleF(L, w, r, L.lo, sc) : S(w, r + 1, 'one');
      if (target - r === 1 && !misses) return S(w, target, 'oneshort');
      return ruleF(L, w, r, target, sc);
    }
    if (target && r < target) return S(w, target, normals.length >= 3 && sc <= middle(normals) * .925 + E ? 'offday' : 'same');
    if (r >= L.hi + 3 || (L.aimed && r > L.hi)) { const d = ruleD(L, w, r, sc); if (d) return d; }
    if (r >= L.hi) return ruleC(L, w, r, sc);
    const two = target && r >= target + 2;
    return S(w, Math.min(L.hi, r + (two ? 2 : 1)), two ? 'two' : 'one');
  }
  function second(L, w, r, target, drop = .95, last = null) {
    let sc = score(w + L.bw, r);
    if (sc === null) return S(w, r, 'second');
    if (L.aimed && r > L.hi) {                // over his own target today: the weight that brings the reps back, by this set's own score as in rule F
      const n = L.below(Math.min(sc / mult(L.mid), (w + L.bw) * 1.1)), at = (s, v) => Math.max(L.lo, Math.min(L.hi, Math.floor(raw(s, v + L.bw) + E)));
      const u = L.above(w), t = u === null || r < L.hi + 2 ? 0 : match(sc, u + L.bw);      // big steps: one rep under the target is close enough, as in rule C
      return n !== null && n > w ? S(n, at(sc, n), 'up') : t >= L.lo - 1 && t > 0 ? S(u, cap(L, t), 'up') : S(w, at(sc * drop, w), 'second');
    }
    if (target - r >= 2) { const f = ruleF(L, w, r, target, sc, 'lighter'); return f; }
    if (target - r === 1) return S(w, target, 'second');
    sc *= drop; let c = w;
    while (Math.floor(raw(sc, c + L.bw) + E) < L.lo) { const n = L.under(c); if (n === null || n + L.bw <= 0) break; c = n; }
    const t = Math.max(1, Math.min(L.hi, Math.floor(raw(sc, c + L.bw) + E)));
    return S(c, last && Math.abs(last.w - c) < .01 ? Math.min(last.r + 1, t + 1) : t, 'second');
  }
  /* rule H: a lighter weight, never more than 20% off unless there is nothing between */
  function lighter(L, w, r, cut) {
    const load = w + L.bw, n = L.below(load * cut);
    if (n !== null && n + L.bw >= load * .8 - E) return S(n, r);
    const m = L.w.find(v => v + L.bw >= load * .8 - E && v < w - E);
    return m === undefined ? S(w, Math.max(1, r - 3)) : S(m, r);
  }
  const light = s => !!(s.tg && (s.tg.back || s.tg.stall));
  const missed = s => s.tr && s.w === s.tw && s.r < s.tr;
  const stalled = (best, tries) => tries.length >= 4 && tries.slice(-4).every(t => t <= best + E) && tries[tries.length - 1] <= tries[tries.length - 2] + E;
  function past(ss) {                       // normal scores before the last session, and whether the one before it was bad
    const normals = []; let bad = false, before = false;
    ss.forEach((s, i) => {
      if (i === ss.length - 1) { before = bad; return; }
      if (light(s) || !s.sc) return;
      const b = normals.length >= 3 && s.sc <= middle(normals) * .925 + E;
      if (!b || bad) normals.push(s.sc);
      bad = b;
    });
    return { normals, badBefore: before };
  }
  function stallNow(L, ss) {
    let from = 0; ss.forEach((s, i) => { if (light(s) || (s.tg && s.tg.k === 'fresh')) from = i + 1; });
    const win = ss.slice(from).slice(-8), last4 = win.slice(-4), before = win.slice(0, -4);
    if (last4.length < 4 || !before.length || !last4.every(s => s.sc && s.tr && s.w === s.tw && !(s.tg && s.tg.jump))) return false;
    const b = before.filter(s => s.sc).map(s => s.sc);
    return b.length > 0 && stalled(Math.max(...b), last4.map(s => s.sc));
  }
  /* ss: this exercise's sessions, oldest first: {w, r, sc, tw, tr, tg}. c: {L, reps, hold, days, exDays, easy} */
  function decide(ss, c) {
    const last = ss[ss.length - 1], L = c.L;
    if (!last) return { k: 'first' };
    /* up to 28 days off nothing changes: strength holds for about 3 weeks, and a silent repeat looked like no suggestion at all */
    const { w, r, aim } = last, target = !aim && last.tr && w === last.tw ? last.tr : null, d = c.days;
    if (d > 182) return { k: 'fresh', old: { w, r } };
    let base = { w, r };                      // last time's effort. After a change of target: the same effort at the new target
    if (aim && !c.reps && r <= 20 && (r < L.lo || r > L.hi)) { const g = next(L, w, r, null, { aim, sc: last.sc || undefined }); base = r > L.hi ? (g.w > w ? g : { w, r: L.hi }) : g.w < w ? g : base; }
    if (c.reps) {
      if (L.aimed && !c.minutes && r >= L.hi) return c.easy || d > 28 ? S(w, Math.max(1, Math.round(L.hi * (c.easy || d > 56 ? .8 : .95))), c.easy ? 'easy' : d > 56 ? 'away26' : 'away8') : S(w, L.hi, 'harder');
      if (c.easy) return S(w, Math.max(1, Math.round(r * .8)), 'easy');
      if (d > 28) return S(w, Math.max(1, Math.round(r * (d > 56 ? .8 : .95))), d > 56 ? 'away26' : 'away8');
      if (c.minutes) return S(w, r, 'repeat');
      if (target && r < target) return S(w, target, 'same');
      return c.hold ? (r >= L.hi ? S(w, r, 'harder') : S(w, Math.min(L.hi, r + 5), 'one')) : S(w, r + 1, 'one');
    }
    if (c.easy) { const e = lighter(L, base.w, base.r, .8); return S(e.w, e.r, 'easy'); }
    if (d > 28) { const old = !aim && last.tg && last.tg.back || { w: base.w, r: base.r }, e = lighter(L, old.w, old.r, d > 56 ? .8 : .95); return { ...e, k: d > 56 ? 'away26' : 'away8', back: old }; }
    const t = !aim && last.tg || {}, on = !aim && last.tr && w === last.tw;
    if (t.back && on) {
      const old = t.back;
      if (r < last.tr) return { ...S(w, last.tr, 'backhold'), back: old };
      if (w >= old.w - E) { if (r < old.r) return S(old.w, old.r, 'backup'); }
      else { const up = L.above(w); if (up !== null && up < old.w - E) { let n = L.below(w + (old.w - w) / 2 + L.bw); if (n === null || n <= w) n = up; return { ...S(n, old.r, 'backup'), back: old }; } }
    }
    if (t.stall && on) {
      const old = t.stall;
      if (old.n === 1) { let n = L.below((old.w + L.bw) * .95); if (n === null || n < w) n = w; if (n < old.w - E) return { ...S(n, old.r, 'stallup'), stall: { ...old, n: 2 } }; }
      return S(old.w, old.r, 'stallback');
    }
    if (t.jump && on && r < L.lo) {
      if (last.tr - r >= 2) return S(t.jump.w, Math.min(20, t.jump.r + 1), 'jumpback');
      return { ...S(w, r >= last.tr ? r + 1 : last.tr, 'jumpon'), jump: t.jump };
    }
    const p = past(ss), bad = last.sc && r < L.lo && p.normals.length >= 3 && last.sc <= middle(p.normals) * .925 + E;
    if (!bad && stallNow(L, ss)) {
      const twice = ss.slice(-12).some(s => s.tg && s.tg.stall && s.tg.stall.n === 1), n = L.below((w + L.bw) * .9);
      return { ...(n === null || n >= w ? S(w, Math.max(1, r - 3)) : S(n, last.tr)), k: twice ? 'stall2' : 'stall', stall: { n: 1, w, r: last.tr } };
    }
    let misses = 0;
    for (let i = ss.length - 2; i >= 0 && missed(ss[i]) && ss[i].tw === last.tw && ss[i].tr === last.tr; i--) misses++;
    const g = next(L, w, r, target, { misses, normals: p.normals, badBefore: p.badBefore, aim, sc: last.sc || undefined });
    if (g.k === 'expect') g.jump = { w, r };
    return g;
  }
  const counted = (sets, bw = 0) => { const a = sets[0], b = sets[1]; return b && b.w > a.w && score(b.w + bw, b.r) > score(a.w + bw, a.r) ? b : a; };
  const odd = (sc, before) => { const p = before.slice(-3); return p.length > 0 && !!sc && Math.abs(sc / (p.reduce((a, b) => a + b, 0) / p.length) - 1) > .25; };
  return { E, mult, score, raw, match, weights, Lift, next, second, lighter, decide, counted, odd, stalled, stallNow, past, light, r2 };
})();

/* Trophies, worked out from the log alone. log: [{d: day number, ex: [{k, m, old, sets: [[load or null, reps, plain]]}]}], oldest first.
   old: logged before this lift counted, so it earns nothing but a new best must still beat it. plain: no added weight on a lift that earns only with it */
const Trophies = (() => {
  const LEVELS = { Prometheus: [1], Milestone: [10, 25, 50, 100, 250, 500], 'Steady March': [4, 8, 12, 26, 52], Laurel: [1, 10, 25, 50, 100], Panoply: [1, 10, 25, 50], "Milo's Calf": [10, 25, 50], Odyssey: [1], Janus: [1, 2, 3, 4, 5] };
  const MAIN = ['Chest', 'Back', 'Shoulders', 'Legs'], monday = d => d - ((d + 3) % 7 + 7) % 7;      // day 0 was a Thursday
  const ymd = d => { const x = new Date(d * 864e5); return [x.getUTCFullYear(), x.getUTCMonth(), x.getUTCDate()]; };
  function run(log) {
    const got = [], have = {}, past = {}, base = {}, top = {}, days = new Set(), weekN = {}, seen = {}, first3 = {};
    let n = 0, laurels = 0, armour = 0, march = 0, lastGood = null, lastDay = null, armourFrom = null, first = null, milo = 0;
    for (const l in LEVELS) have[l] = 0;
    const give = (d, name, v, x) => { while (have[name] < LEVELS[name].length && v >= LEVELS[name][have[name]]) got.push({ d, name, level: LEVELS[name][have[name]++], x }); };
    for (const { d, ex } of log) {
      const real = ex.filter(e => e.sets.length); if (!real.length) continue;
      if (first === null) first = d;
      const fresh = !days.has(d), back = lastDay !== null && d - lastDay > 14; days.add(d);
      if (fresh) {
        n++; give(d, 'Prometheus', n); give(d, 'Milestone', n); if (back) give(d, 'Odyssey', 1);
        const w = monday(d); weekN[w] = (weekN[w] || 0) + 1;
        if (weekN[w] === 2) { march = lastGood !== null && w - lastGood <= 14 ? march + 1 : 1; lastGood = w; give(d, 'Steady March', march); }
        const a = ymd(first), b = ymd(d); give(d, 'Janus', b[0] - a[0] - (b[1] < a[1] || (b[1] === a[1] && b[2] < a[2]) ? 1 : 0));
      }
      lastDay = d; let best = null;
      for (const e of real) {
        if (MAIN.includes(e.m)) seen[e.m] = d;
        const a = e.sets[0], b = e.sets[1], sc = s => s[0] * Rules.mult(s[1]), [w, r, plain] = b && a[0] && b[0] && b[0] > a[0] && sc(b) > sc(a) ? b : a;
        if (w === null || w <= 0 || r < 4 || r > 15) continue;
        const v = sc([w, r]); if (e.old) { top[e.k] = Math.max(top[e.k] || 0, v); continue; }
        const p = past[e.k] = past[e.k] || [], avg = p.length >= 3 ? (p[p.length - 1] + p[p.length - 2] + p[p.length - 3]) / 3 : 0;
        if (avg && Math.abs(v / avg - 1) > .25) continue;
        if (avg && !plain && v > top[e.k] + 1e-9) best = best || e.k;
        p.push(v); top[e.k] = Math.max(top[e.k] || 0, v);
        if (p.length === 3) base[e.k] = (p[0] + p[1] + p[2]) / 3;
        if (base[e.k] && !plain) { const g = Math.round((v / base[e.k] - 1) * 1e8) / 1e6; milo = Math.max(milo, g); give(d, "Milo's Calf", g, e.k); }
      }
      if (best && fresh) { laurels++; give(d, 'Laurel', laurels, best); }
      if (MAIN.every(m => m in seen && d - seen[m] < 14) && armourFrom !== monday(d)) { armour++; armourFrom = monday(d); give(d, 'Panoply', armour); }
    }
    return { got, have, n, laurels, armour, march, milo };
  }
  return { LEVELS, run, monday };
})();
