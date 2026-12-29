/* Where the log lives. Two places on this phone: localStorage (written at once on every tap) and a second copy in IndexedDB
   in case the first is lost. Keys never change between versions; "v" says which shape the data has, and upgrade() moves old shapes forward. */
const Store = (() => {
  const K = { state: 'irongauntlet.state', log: 'irongauntlet.log', now: 'irongauntlet.now' }, V = 1;
  let timer = null, dbp = null;
  const db = () => dbp || (dbp = new Promise((ok, no) => { const q = indexedDB.open('irongauntlet', 1); q.onupgradeneeded = () => q.result.createObjectStore('copy'); q.onsuccess = () => ok(q.result); q.onerror = () => no(q.error); }));
  const tx = (mode, f) => db().then(d => new Promise((ok, no) => { const t = d.transaction('copy', mode), r = f(t.objectStore('copy')); t.oncomplete = () => ok(r && r.result); t.onerror = () => no(t.error); }));
  const read = k => { const t = localStorage.getItem(k); if (t === null) return undefined; try { return JSON.parse(t); } catch (e) { try { localStorage.setItem(k + '.unreadable', t); } catch (x) { } return undefined; } };
  function upgrade(d) { d.state.v = Math.max(V, d.state.v || 1); return d; }      // later versions: if (d.state.v < 2) { ...change the shape...; d.state.v = 2 }
  async function load() {
    let state, log, now, o = null;
    try { state = read(K.state); log = read(K.log); now = read(K.now); } catch (e) { }
    if (!state || !Array.isArray(log)) {      // something is missing: fill it from the second copy
      try { const c = await Promise.race([tx('readonly', s => s.get('all')), new Promise(r => setTimeout(r, 3000))]); if (c) o = JSON.parse(c); } catch (e) { }
      if (!state && !Array.isArray(log) && !o) return null;
      o = o || {}; state = state || o.state || {}; log = Array.isArray(log) ? log : Array.isArray(o.log) ? o.log : []; now = now === undefined ? o.now : now;
    }
    const d = { state, log, now: now || null };
    return upgrade(d);
  }
  const mirror = d => { clearTimeout(timer); timer = setTimeout(() => flush(d), 400); };
  const flush = d => { clearTimeout(timer); return tx('readwrite', s => s.put(JSON.stringify(d), 'all')).catch(() => { }); };
  /* what: which parts changed. Returns false if the phone refused. */
  function save(d, what = ['state', 'log', 'now']) {
    let ok = true;
    for (const k of what) try { if (d[k] === null || d[k] === undefined) localStorage.removeItem(K[k]); else localStorage.setItem(K[k], JSON.stringify(d[k])); } catch (e) { ok = false; }
    mirror(d); return ok;
  }
  async function wipe() { clearTimeout(timer); for (const k of Object.keys(localStorage)) if (k.startsWith('irongauntlet.')) localStorage.removeItem(k); try { await tx('readwrite', s => s.clear()); } catch (e) { } }
  return { load, save, flush, wipe, V, K };
})();
