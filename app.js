'use strict';
/* Iron Gauntlet. Screens and taps. The rules are in rules.js, plan making in plan.js, saving in store.js, exercises, plans and help in data.js, the feedback address in config.js. */
const APP = '1.15.0', FEEDBACK = CONFIG.feedback, TESTING = true, DAY = 864e5, $ = s => document.querySelector(s);
const ua = navigator.userAgent, IOS = /iPhone|iPad|iPod/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1), ANDROID = /Android/.test(ua);
const INSTALLED = matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7), copyOf = o => JSON.parse(JSON.stringify(o)), num = v => { const n = parseFloat(String(v ?? '').replace(',', '.')); return Number.isFinite(n) ? n : null; };
const r2 = Rules.r2, clamp = (v, a, b) => Math.min(b, Math.max(a, v)), plural = (n, w) => `${n} ${n === 1 ? w : w === 'trophy' ? 'trophies' : w + 's'}`;

/* ---------- patch notes: shown under You, What's new, and kept in step with app-tests/patch-notes.md ---------- */
const NEWS = [
  ["1.15.0", "31 December 2026", ["Make my plan has a new last step, Muscle focus. Pick up to 3 muscles to focus on. They get more sets and come early in the workout. Set others to Light, for a few sets, or to Skip, to leave them out. Your workouts do not get longer.", "Want it even? Tap Balanced, and plans work as they did before.", "Your plan shows what you chose at the top, and your choices are remembered for next time.", "Make my plan now always asks how many days a week first.", "Fixed: an extra set could appear after your first set. It happened on a light day when you lifted as much as last time. The number of sets now only changes when you change it.", "The plan you are on stays exactly as it is. Make a new one to use Muscle focus."]],
  ["1.14.0", "30 December 2026", ["Make my plan knows about 130 more exercises, so plans have more variety. They are still ordinary gym moves, picked to fit your experience and what you can use.", "No two near-identical moves on the same day, such as two flat presses, unless your equipment leaves nothing else.", "A new plan now looks back at your last three made plans, not just one, so you see fewer repeats.", "Plans spread the work better over the week. They aim for about 10 to 16 hard sets a week for each main muscle, or 6 to 10 if you are new. With 2 days or short workouts there is not room for that, so they get as close as your time allows. Workouts do not get longer than you chose.", "New to lifting? Tap Quick start, pick 2, 3 or 4 days, and you get a simple beginner plan with short workouts. You see it before you use it.", "How to do it now has proper steps for every exercise we pick for you. 22 of them had only one line.", "The plan you are on stays exactly as it is. Make a new one to get the changes."]],
  ["1.13.0", "30 December 2026", ["Make my plan now gives you a fresh plan each time, even with the same answers."]],
  ["1.12.0", "30 December 2026", ["Plans are built better. No muscle gets a full session while the day before still has it tired, and chest, back, shoulders and legs now get a more even share.", "Push / pull with 3 days is now Push, Legs, Pull. Plans you already have stay exactly as they are. Make a new one to get the changes.", "Light days. If a muscle worked hard yesterday or earlier today, its exercises go lighter, with 2 sets, and your targets wait. So training your whole body every day now goes hard, light, hard by itself. Want to go hard anyway? Tap it under the numbers. You can switch light days off under You, Settings.", "Machine taken? Tap Swap, skip, how to, then Swap exercise. Do it later moves on and brings you back to it. The first swaps on the list now use something else.", "You can start or stop an easy week in the middle of a workout, under Swap, skip, how to.", "Fixed: a new exercise you first did in an easy week was forgotten afterwards."]],
  ["1.11.1", "29 December 2026", ["Reporting a bug or idea now opens an email that is already addressed."]],
  ["1.11.0", "29 December 2026", ["The whole workout is now one screen. Every exercise is a round picture along the top. Tap one, or swipe sideways, to go to it.", "Your sets sit side by side, with last time underneath. Tap any set to change it, even one you finished.", "Big minus and plus buttons change the weight and reps. Each tap goes to the next weight that exercise really has. You can still tap the number and type.", "The numbers now start on our suggestion, with a short reason underneath. Lift, then tap Done.", "Rest is a bar at the bottom of the same screen. After the last set you go straight to the next exercise.", "The phone's Back button now goes back one step at a time. It no longer throws you out of the app.", "Plans show one day at a time, with pictures. Swipe to see the next day. Use a plan now, or save it for later.", "A gladiator shows which muscles each day works. Bright is the main work, dim is what helps.", "Adding an exercise shows the full list, with filters for equipment and muscle.", "The questions after a workout have a Not now button, and one new question."]],
  ["1.10.0", "29 December 2026", ["Every exercise in a plan now has one number of sets, usually 3. Shorter workouts use 2 on some, longer ones 4. Plans you already have are updated too.", "Done takes you straight to the next set, with the rest clock on the same screen. Every set is listed, done and to come, and you move on when they are all done.", "You now get a suggestion after up to four weeks away. Before, it just repeated your last numbers.", "Change the number of sets as you go. Tap the set count under the exercise name. It is for this workout only, and sets you logged always stay.", "Your target reps now show under the exercise name. Tap to pick a range or a single number. We remember it for that exercise, and suggestions follow it at once.", "Finish a workout with a new trophy and you get a proper reveal. Tap anywhere to move on."]],
  ["1.9.0", "29 December 2026", ["During an exercise, every set you logged is listed above the circles. Tap its weight or reps to change it.", "Hit Done by mistake? Tap Undo beside your latest set, and its numbers go back into the circles.", "Whole workout now takes you to any exercise and back. You keep your place, your rest timer and any numbers you typed."]],
  ["1.8.0", "29 December 2026", ["Plans now offers Made for you and Build my own up front. Ready-made plans are under See all plans."]], ["1.7.0", "29 December 2026", ["Every pull-up and chin-up, whatever the grip, now works like the regular Pull-Up, including suggesting when to add weight.", "Added weight on bench dips and push-ups now counts towards the Champion (new best) and Titan (one exercise, up from where you started) trophies. Your body weight counts as part of the lift.", "For these exercises, trophies count from workouts you log from now on. Trophies you already have stay.", "Trophies have plain names now, such as Workhorse for workouts done and Champion for a new best. The old name sits underneath, and nothing you earned has changed."]],
  ["1.6.0", "29 December 2026", ["Pull-ups, chin-ups, dips and push-ups now start at 0 added. Tap the 0 to add weight.", "Added weight? Pick how: Dumbbell, Weight belt, Plate, Weighted vest or Other. We remember it for each exercise, and past workouts show it.", "Bench dips, neutral grip and wide grip pull-ups can take added weight too."]],
  ["1.5.0", "29 December 2026", ["What can you use? now has a No equipment, just me choice. One tap gives you a plan built on bodyweight moves."]], ["1.4.0", "29 December 2026", ["Make my plan now asks what kind of plan you like: Full body, Upper / lower, Push / pull, or Body part split. Any kind works with 2 to 5 days.", "Every exercise now has a picture, including your own and the ones you brought in.", "Where we have no drawing of the exact exercise, lists show the closest one we have, or the muscle it works.", "How to do it only shows a drawing of the same movement. Otherwise you see the muscle and the equipment, so nobody copies the wrong form."]],
  ["1.3.0", "29 December 2026", ["Exercise pictures. Every exercise list now has a small drawing on the left, so you can spot the one you want.", "Tap the drawing beside the circles in a workout for how to do it, with the start and finish side by side.", "The drawings are kept on your phone and work without a signal. They arrive in the background the first time.", "About 6 in 10 exercises have a drawing. The rest show a plain dumbbell."]],
  ["1.2.0", "29 December 2026", ["Make my plan: two taps, and you get a plan that fits your days, your time and what you can use. Find it under Plans, Choose another plan.", "If you brought in your history, it starts from exercises you already do. Change or swap anything you like.", "Workout times are now worked out from real workouts, with warm-ups, rest and moving between exercises. A plan brought in from another app no longer shows how long your last visit took.", "The app asks before a new plan replaces the one you have."]],
  ["1.1.0", "29 December 2026", ["Today shows your whole week. Finished workouts are ticked, and the next one stands out.", "Tap a workout to see its exercises, then tap Start workout.", "During a workout, swipe sideways or tap Whole workout to see every exercise and go to any of them.", "If our suggestion is the same as last time, you see one circle and no message.", "Bringing in your history no longer asks about rep ranges. They follow what you already do, and you can change them in your plan.", "Fixed: some exercises from another app were filed under the wrong muscle."]],
  ["1.0.0", "29 December 2026", ["First test version."]]
];

/* ---------- data ---------- */
/* every unassisted pull-up and chin-up works like the regular one (k 'b'), also those that were reps only before 1.7.0; "was" remembers that */
const pullB = x => x.k === 'r' && ['Bodyweight', 'Rings'].includes(x.eq) && /\b(pull|chin).?ups?\b/i.test(x.n) && !/assist|raise|band/i.test(x.n) ? { ...x, k: 'b', was: 'r' } : x;
const LIST = DB.x.map(x => pullB({ id: x[0], n: x[1], eq: DB.eq[x[2]], mu: DB.mu[x[3]], sub: x[4], lo: x[5], hi: x[6], k: x[7], f: x[8], how: x[9] })), BYID = new Map(LIST.map(x => [x.id, x]));
const DEF = () => ({ v: 1, tidy: 1, setup: { place: 'Gym', equip: null, days: 3, exp: null, len: null, kind: null, focus: null, done: false }, set: { unit: 'lb', big: 180, medium: 120, small: 90, timer: true, sound: true, over: true, awake: true, warm: true, drop: 20, barbell: 5, dumbbell: 5, machine: 10 }, plan: null, pos: 0, draft: null, easy: 0, bw: [], gyms: [{ id: 'g1', n: 'Main gym' }], gym: 'g1', mach: {}, cur: {}, by: {}, custom: [], ranges: {}, aim: {}, saved: [], hideSafety: false, seenAdd: false });
let S = DEF(), W = [], A = null, stack = [{ s: 'first', p: {} }], T = null, switching = null, installEvt = null, imp = null, fin = null;
const data = () => ({ state: S, log: W, now: A });
let full = false;
function save(...what) { const ok = Store.save(data(), what.length ? what : undefined); if (!ok && !full) { full = true; note('This phone is out of room. Save a copy of your log now.'); } if (ok) full = false; }
const X = id => BYID.get(id) || pullB(S.custom.find(c => c.id === id) || { id, n: 'Exercise', eq: 'Misc', mu: '', sub: '', lo: 8, hi: 12, k: 'w', f: 0, how: '' });
const GROUP = { Quads: 'Legs', Hamstrings: 'Legs', Glutes: 'Legs' }, group = m => GROUP[m] || m;
const PERGYM = ['Machine', 'Cable', 'Smith machine'], perGym = x => PERGYM.includes(x.eq);
const mkey = (id, g, m) => (perGym(X(id)) ? g : '*') + '|' + id + '|' + (m || 0), keyParts = k => { const [g, x, m] = k.split('|'); return { g, x, m: +m }; };
const curM = id => S.cur[(perGym(X(id)) ? S.gym : '*') + '|' + id] || 0;
const unitOf = k => (S.mach[k] && S.mach[k].u) || S.set.unit;
const conv = (w, a, b) => w === null || a === b ? w : a === 'lb' ? Math.round(w * 4.5359237) / 10 : Math.round(w * 22.046226) / 10;
const kilos = (w, u) => u === 'kg' ? w : w / 2.2046226;
const real = e => e.sets.filter(s => !s.d && s.r > 0), alive = () => W.filter(w => !w.del && w.ex.some(e => real(e).length));
const size = x => ['Biceps', 'Triceps', 'Forearms', 'Calves', 'Abs', 'Neck', 'Stretching'].includes(x.mu) ? 'small' : x.hi <= 12 && x.k !== 'r' ? 'big' : 'medium';
const restOf = e => e.rest || S.set[size(X(e.x))];
const range = (id, pe) => { const x = X(id), r = S.ranges[id]; return r ? { lo: r[0], hi: r[1] } : pe && pe.lo ? { lo: pe.lo, hi: pe.hi } : { lo: x.lo, hi: x.hi }; };
const bwNow = u => { const b = S.bw.length ? S.bw.reduce((a, c) => c.t >= a.t ? c : a) : null; return b ? conv(b.w, b.u, u) : null; };
/* body-weight lifts that can take added weight. The reps-only ones (k 'r') keep their reps-only suggestions; the weight is just carried along */
const canAdd = x => x.k === 'b' || (x.k === 'r' && ['Bodyweight', 'Rings'].includes(x.eq) && (/\bdips?\b/i.test(x.n) ? !/assist|raise|band/i.test(x.n) : /push.?ups?\b/i.test(x.n) && !/wall|knee|clap|plyo|jump|ball|dome|incline|handstand|pike|plus|negative|assist|band/i.test(x.n)));
const noLoad = x => ['r', 's', 'm'].includes(x.k) && !canAdd(x);
const BY = [['dumbbell', 'Dumbbell'], ['belt', 'Weight belt'], ['plate', 'Plate'], ['vest', 'Weighted vest'], ['other', 'Other']], okBy = v => BY.some(b => b[0] === v), byTxt = s => s.w > 0 && okBy(s.by) ? ', ' + BY.find(b => b[0] === s.by)[1].toLowerCase() : '';
const bySel = (attr, v, w) => `<div class="by" ${w > 0 ? '' : 'hidden'}><select ${attr} aria-label="How are you adding it?"><option value="">How are you adding it?</option>${BY.map(b => `<option value="${b[0]}"${b[0] === v ? ' selected' : ''}>${b[1]}</option>`).join('')}</select></div>`;
/* lifts that count for strength trophies only since 1.7.0: an entry logged since then carries cnt */
const late = x => x.was === 'r' || (x.k === 'r' && canAdd(x)), bodyIn = x => usesBw(x) || canAdd(x);
const usesBw = x => x.k === 'b' || x.k === 'a' || !!(x.f & 4);
const dayNo = t => { const d = new Date(t); return Math.round(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / DAY); }, today = () => dayNo(Date.now());

/* ---------- words ---------- */
const nf = w => String(r2(Math.abs(w))), commas = w => Number(r2(w)).toLocaleString('en-US');
const mins = s => { const m = Math.floor(s / 60), x = Math.floor(s % 60); return `${m}:${String(x).padStart(2, '0')}`; };
function wtxt(x, w, u) { if (w === null || w === undefined || noLoad(x)) return ''; if (x.k === 'a' || (x.k === 'b' && w < 0)) return w < 0 ? `${nf(w)} ${u} help` : 'no help'; if (canAdd(x)) return w ? `+${nf(w)} ${u}` : ''; return `${nf(w)} ${u}`; }
const rtxt = (x, r) => x.k === 's' ? plural(r, 'second') : x.k === 'm' ? plural(r, 'minute') : plural(r, 'rep');
const st = (x, w, r, u) => [wtxt(x, w, u), rtxt(x, r)].filter(Boolean).join(', ');
const MONTHS = 'January February March April May June July August September October November December'.split(' ');
const dateTxt = t => { const d = new Date(t); if (dayNo(t) === today()) return 'Today'; return `${d.getDate()} ${MONTHS[d.getMonth()]}${d.getFullYear() !== new Date().getFullYear() ? ' ' + d.getFullYear() : ''}`; };
const loHi = r => r.lo === r.hi ? String(r.lo) : `${r.lo} to ${r.hi}`, plural2 = (t, w) => `${t} ${w}${t === '1' ? '' : 's'}`;
const rangeTxt = (x, r) => x.k === 's' ? `hold ${loHi(r)} seconds` : x.k === 'm' ? 'minutes' : plural2(loHi(r), 'rep');
const setsTxt = e => e.max > e.min ? `${e.min} or ${e.max} sets` : plural(e.min, 'set');
const lineTxt = e => { const x = X(e.x); return `${setsTxt(e)} · ${rangeTxt(x, range(e.x, e))}${x.f & 1 ? ' each side' : ''}`; };

/* ---------- drawings ---------- */
const LOGO = h => `<svg width="${Math.round(h * .748)}" height="${h}" viewBox="93 35 326 436" aria-hidden="true"><g transform="translate(-30.7 -69.9) scale(1.12)"><path d="M138 190L166 206L194 190V240Q194 252 182 252H150Q138 252 138 240Z" fill="url(#gst2)"/><path d="M138 168Q138 148 160 138Q166 133 172 138Q194 148 194 168V180L166 197L138 180Z" fill="url(#gst)"/><circle cx="166" cy="172" r="6" fill="#59656D"/><path d="M199 190L228 206L257 190V240Q257 252 245 252H211Q199 252 199 240Z" fill="url(#gst2)"/><path d="M199 138Q199 118 222 108Q228 103 234 108Q257 118 257 138V180L228 197L199 180Z" fill="url(#gst)"/><circle cx="228" cy="142" r="6" fill="#59656D"/><path d="M262 190L291 206L320 190V240Q320 252 308 252H274Q262 252 262 240Z" fill="url(#gst2)"/><path d="M262 134Q262 114 285 104Q291 99 297 104Q320 114 320 134V180L291 197L262 180Z" fill="url(#gst)"/><circle cx="291" cy="138" r="6" fill="#59656D"/><path d="M325 190L351 206L377 190V240Q377 252 365 252H337Q325 252 325 240Z" fill="url(#gst2)"/><path d="M325 158Q325 138 345 128Q351 123 357 128Q377 138 377 158V180L351 197L325 180Z" fill="url(#gst)"/><circle cx="351" cy="162" r="6" fill="#59656D"/><path d="M386 212Q404 238 396 272Q388 308 354 322L300 326L292 264Q346 254 386 212Z" fill="url(#gst2)"/><path d="M306 262Q240 258 186 264Q152 268 154 292Q156 317 190 318L310 324Q326 292 306 262Z" fill="url(#gst)"/><path d="M160 322Q174 330 196 330L350 334Q346 350 338 360H178Q164 344 160 322Z" fill="url(#gst2)"/><path d="M172 371H340L358 402L256 424L154 402Z" fill="url(#ghot)"/><path d="M149 413L256 436L363 413L390 452Q330 470 256 480Q182 470 122 452Z" fill="url(#gst)"/></g></svg>`;
const TICK = (on, s, cls = '') => on ? `<svg class="${cls}" width="${s}" height="${s}" viewBox="0 0 26 26" aria-hidden="true"><circle cx="13" cy="13" r="12" fill="#EEF2F4"/><path d="M8 13.5L11.5 17L18 9.5" fill="none" stroke="#14171A" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>` : `<svg class="${cls}" width="${s}" height="${s}" viewBox="0 0 26 26" aria-hidden="true"><circle cx="13" cy="13" r="11" fill="none" stroke="#7C8991" stroke-width="1.5"/></svg>`;
function ring(n, done, cls = '') {
  n = Math.max(1, n); const R = 105, gap = n > 1 ? Math.min(6, 90 / n) : 0, pt = a => { const t = (a - 90) * Math.PI / 180; return `${(118 + R * Math.cos(t)).toFixed(1)} ${(118 + R * Math.sin(t)).toFixed(1)}`; }; let s = '';
  for (let i = 0; i < n; i++) { const a = i * 360 / n + gap / 2, b = (i + 1) * 360 / n - gap / 2, col = i < done ? '#A9B5BC' : '#3D474E'; s += n === 1 ? `<circle cx="118" cy="118" r="${R}" fill="none" stroke="${col}" stroke-width="20"/>` : `<path d="M${pt(a)}A${R} ${R} 0 ${b - a > 180 ? 1 : 0} 1 ${pt(b)}" fill="none" stroke="${col}" stroke-width="20"/>`; }
  return `<svg class="${cls}" width="236" height="236" viewBox="0 0 236 236" aria-hidden="true">${s}</svg>`;
}
const MARK = { Laurel: '<path d="M50 38L60 50H54V61H46V50H40Z" fill="#14171A"/>', Milestone: '<path d="M42 62V44Q42 37 50 37Q58 37 58 44V62Z" fill="#14171A"/>', 'Steady March': '<path d="M40 42L50 50L60 42M40 52L50 60L60 52" fill="none" stroke="#14171A" stroke-width="5"/>', Panoply: '<path d="M39 39H61V50Q61 59 50 64Q39 59 39 50Z" fill="#14171A"/>', Prometheus: '<path d="M50 36Q61 46 59 55Q57 63 50 63Q43 63 41 55Q41 50 46 47Q50 43 50 36Z" fill="#14171A"/>', "Milo's Calf": '<path d="M38 41Q40 49 45 48H55Q60 49 62 41Q65 52 57 54L54 63H46L43 54Q35 52 38 41Z" fill="#14171A"/>', Odyssey: '<path d="M49 36V56H38ZM52 41L61 56H52ZM37 59H63Q60 65 50 65Q40 65 37 59Z" fill="#14171A"/>', Janus: '<path d="M48 37V63Q37 62 38 50Q38 39 48 37ZM52 37V63Q63 62 62 50Q62 39 52 37Z" fill="#14171A"/>' };
const LEAF = Array.from({ length: 11 }, (_, i) => `<path d="M0 -41L6 -33L0 -25L-6 -33Z" transform="translate(50 50) rotate(${30 * (i + 1)})" fill="#A9B5BC"/>`).join('');
const medal = (n, s) => `<svg width="${s}" height="${s}" viewBox="0 0 100 100" aria-hidden="true">${LEAF}<circle cx="50" cy="50" r="21" fill="#EEF2F4"/>${MARK[n] || ''}</svg>`;
const ICON = { Today: 'M4 11L12 4L20 11V19Q20 20 19 20H5Q4 20 4 19Z', Plans: 'M5 5H19M5 12H19M5 19H13', Progress: 'M4 18L10 11L14 14L20 6', You: 'M12 11A3.5 3.5 0 1 0 12 4A3.5 3.5 0 1 0 12 11ZM5 20Q5 14.5 12 14.5Q19 14.5 19 20' };
const tabs = on => `<nav aria-label="Main menu">${Object.keys(ICON).map(t => `<button data-a="tab" data-v="${t}" class="${t === on ? 'on' : ''}"${t === on ? ' aria-current="page"' : ''}><svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${ICON[t]}"/></svg>${t}</button>`).join('')}</nav>`;
function chart(pts, a, b, label) {
  if (pts.length < 2) return '';
  if (pts.length > 40) { const k = (pts.length - 1) / 39, all = pts; pts = Array.from({ length: 40 }, (_, i) => all[Math.round(i * k)]); }
  const lo = Math.min(...pts), hi = Math.max(...pts), y = v => hi === lo ? 90 : 134 - (v - lo) / (hi - lo) * 84, P = pts.map((v, i) => [14 + i * 268 / (pts.length - 1), y(v)]);
  let d = `M${P[0].map(v => v.toFixed(1)).join(' ')}`; for (let i = 1; i < P.length; i++) { const m = (P[i - 1][0] + P[i][0]) / 2; d += `C${m.toFixed(1)} ${P[i - 1][1].toFixed(1)} ${m.toFixed(1)} ${P[i][1].toFixed(1)} ${P[i][0].toFixed(1)} ${P[i][1].toFixed(1)}`; }
  const l = P[P.length - 1], f = P[0];
  return `<div class="chart"><svg viewBox="0 0 304 186" role="img" aria-label="${esc(label)}"><path d="${d}" fill="none" stroke="#DCE2E5" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/><circle cx="${f[0]}" cy="${f[1]}" r="7" fill="#DCE2E5"/><circle cx="${l[0]}" cy="${l[1]}" r="9" fill="#EEF2F4"/><text x="6" y="${f[1] - 18}" class="pt">${esc(a)}</text><text x="298" y="${l[1] - 18}" text-anchor="end" class="pt">${esc(b)}</text><text x="6" y="180" class="ax">First day</text><text x="298" y="180" text-anchor="end" class="ax">Now</text></svg></div>`;
}

/* ---------- moving between screens ---------- */
const topS = () => stack[stack.length - 1], live = () => !!A && !A.left;
function go(s, p = {}) { if (ed) keepOpen(); stack.push({ s, p }); render(true); }
function swap(s, p = {}) { stack[stack.length - 1] = { s, p }; render(true); }
function root(...a) { ed = null; stack = a.map(x => typeof x === 'string' ? { s: x, p: {} } : x); render(true); }
const home = () => root('today'), onEx = () => live() && stack.some(q => q.s === 'ex') && !!curE();
/* One step back, for the Back links and for the phone's own Back. False: already at the start */
function step() {
  const s = topS().s;
  if (ed && s === 'ex') { ed = null; render(); }
  else if (s === 'finished') { if (fin.flash) { fin.flash = false; render(true); } else home(); }
  else if (s === 'imported') ACT.carry();
  else if (s === 'ex') { if (A.bk !== undefined && A.w.ex[A.bk]) openEx(A.bk, true); else leave(); }
  else if (stack.length > 1) { stack.pop(); render(true); }
  else if (S.setup.done && s !== 'today') home();
  else return false;
  return true;
}
function back() { keepAhead = true; step(); keepAhead = false; }
/* how many steps back there are from here. The phone's history is kept exactly this long, so its Back button takes one step at a time */
function depth() {
  const s = topS().s; if (s === 'finished') return fin.flash ? 2 : 1; if (s === 'imported') return 1;
  return stack.length - 1 + (stack[0].s !== 'today' && S.setup.done ? 1 : 0) + (s === 'ex' ? (ed ? 1 : 0) + (A.bk !== undefined ? 1 : 0) : 0);
}
/* H: where we are in the phone's history (0 is the floor: Back from there closes the app). pend: a move we asked for that has not landed yet. trail: what each step showed, for the Forward button.
   Never add a step while answering the Back button: phones then treat the app as a trap and the next Back throws the person out. It is added at their next tap instead. */
let H = 0, pend = null, trail = [], answering = false, keepAhead = false, booted = false;
function sync() {
  if (!booted || pend !== null) return; const d = depth() + 1;
  if (d > H) { if (answering) return; while (H < d) history.pushState({ k: ++H }, ''); trail.length = H; }
  else if (d < H) { if (!keepAhead && !answering) trail.length = d + 1; const by = d - H; pend = H = d; history.go(by); }
  trail[H] = { stack: stack.map(q => ({ ...q })), i: A ? A.i : -1, live: live(), w: A && A.w.id, bk: A ? A.bk : undefined };
}
function revive(t) {                                             // Forward: show that step again, if it still makes sense
  if (!t || (t.live && !(A && A.w.id === t.w && A.w.ex[t.i])) || t.stack.some(q => ['finished', 'imported', 'replace', 'ask', 'mail'].includes(q.s))) return false;
  const was = stack; if (t.live && A.left) { A.left = false; keepAwake(); } if (t.live) A.i = t.i;
  try { ed = null; stack = t.stack.map(q => ({ ...q })); if (t.live) { A.bk = t.bk; if (!curE().cur) prep(curE()); save('now'); } render(true); return true; } catch (e) { stack = was; render(true); return false; }
}
addEventListener('popstate', ev => {
  const k = ev.state && Number.isInteger(ev.state.k) ? ev.state.k : 0;
  if (pend !== null) { const p = pend; pend = null; if (k === p) return sync(); H = p; }
  if (k === H) return; const from = H; answering = true;
  try {
    if (k > H) { H = k; if (!revive(trail[k])) { pend = H = from; history.go(from - k); } }
    else { H = k; for (let n = from - k; n > 0; n--) if (!step()) { note('Press back again to close Iron Gauntlet.'); break; } }
  } finally { answering = false; }
});
function note(t) { const n = $('#note'); n.innerHTML = `<p>${esc(t)}</p>`; clearTimeout(note.t); note.t = setTimeout(() => n.innerHTML = '', 4500); }
const SHEETS = ['more', 'setcount', 'aim', 'why', 'warm', 'how', 'finishq'], SCROLL = ['.body', '.strip', '.dtabs', '.pop'];
function render(moved) {
  const t = topS(), el = $('#app'), at = moved ? [] : SCROLL.map(q => $(q)).map(q => q && [q.scrollLeft, q.scrollTop]), sheet = SHEETS.includes(t.s) && onEx(); clearInterval(T); T = null;
  const html = SCREEN[t.s](t.p); el.innerHTML = sheet ? `<div inert>${SCREEN.ex()}</div><div class="veil" data-a="shut"></div><div class="pop" role="dialog" aria-modal="true">${html}</div>` : html;
  document.body.className = live() || el.querySelector('.dim') ? 'dark' : ''; document.documentElement.dataset.screen = t.s;
  const c = $('.strip .on'), g = $('.dtabs .on'); for (const q of [c, g]) if (q) { const b = q.parentElement; b.scrollLeft = q.offsetLeft - (b.clientWidth - q.offsetWidth) / 2; }
  SCROLL.forEach((q, i) => { const e = at[i] && $(q); if (e && q !== '.dtabs') [e.scrollLeft, e.scrollTop] = at[i]; });
  if (moved) { scrollTo(0, 0); const h = el.querySelector(sheet ? '.pop h2' : 'h2'); if (h) { h.tabIndex = -1; h.focus({ preventScroll: true }); } }
  if (live() && resting()) { tick(); if (resting()) T = setInterval(tick, 250); } watchMore(); sync();
}
const small = (title, body, o = {}) => `<div class="scr sm${live() ? ' dim' : ''}">${o.noback ? '' : `<button class="lnk back" data-a="${o.back || 'back'}">${o.backWord || 'Back'}</button>`}<h2>${esc(title)}</h2>${body}</div>`;
const btn = (a, label, cls = 'hot', v = '') => `<button class="btn ${cls}" data-a="${a}" data-v="${esc(v)}">${label}</button>`, lnk = (a, label, v = '', cls = '') => `<button class="lnk ${cls}" data-a="${a}" data-v="${esc(v)}">${esc(label)}</button>`;
const row = (a, label, o = {}) => `<button class="row ${o.go === false ? '' : 'go'} ${o.cls || ''}" data-a="${a}" data-v="${esc(o.v ?? '')}"${o.pressed === undefined ? '' : ` aria-pressed="${!!o.pressed}"`}>${o.x ? thumb(o.x) : ''}<span>${esc(label)}${o.sub ? `<small>${esc(o.sub)}</small>` : ''}</span>${o.em ? `<em>${esc(o.em)}</em>` : ''}${o.pressed === undefined ? '' : `<i class="tk ${o.pressed ? 'on' : ''}"></i>`}</button>`;
const quiet = (...l) => `<div class="quiet">${l.filter(Boolean).join('')}</div>`, para = t => `<p>${esc(t)}</p>`, GROW = '<div class="grow"></div>';
const sel = (a, v, opts, label) => `<select data-c="${a}" aria-label="${esc(label)}">${opts.map(([k, t]) => `<option value="${esc(k)}"${String(k) === String(v) ? ' selected' : ''}>${esc(t)}</option>`).join('')}</select>`;

/* ---------- history and suggestions ---------- */
function sessions(key, before = Infinity) {                   // every past session on this machine that may teach us something, oldest first
  const { g, x, m } = keyParts(key), ex = X(x), u = unitOf(key), out = [];
  for (const w of W) {
    if (w.del || w.sick || w.use === false || w.t0 >= before || (g !== '*' && w.g !== g)) continue;
    for (const e of w.ex) if (e.x === x && (e.m || 0) === m && e.odd !== 'ask' && !e.easy) { const s = sess(e, ex, u, w); if (s) out.push(s); }
  }
  return out.sort((a, b) => a.t - b.t);
}
const beforeAim = (id, t) => !!(S.aim && S.aim[id] > t);          // logged before he changed the target: what it aimed for then no longer counts
const isReps = (x, u) => ['r', 's', 'm'].includes(x.k) || ((x.k === 'b' || x.k === 'a') && bwNow(u) === null);
function sess(e, x, u, w) {
  const bw = usesBw(x) ? (e.bw != null ? conv(e.bw, e.u, u) : bwNow(u) || 0) : 0, repsOnly = isReps(x, u);
  let s = real(e).map(q => ({ w: q.w == null ? (x.was ? 0 : null) : conv(q.w, e.u, u), r: q.r, t: q.t, tw: q.tw == null ? null : conv(q.tw, e.u, u), tr: q.tr }));
  if (repsOnly) s = s.map(q => ({ ...q, w: q.w || 0, tw: q.tr ? q.w || 0 : null })); else s = s.filter(q => q.w !== null && (x.k !== 'w' || q.w > 0));
  if (!s.length) return null;
  const c = repsOnly ? s[0] : Rules.counted(s, bw), aim = beforeAim(e.x, c.t || w.t0), sc = repsOnly ? null : Rules.score(c.w + bw, c.r), a = s[0], b = s[1], sa = !repsOnly && Rules.score(a.w + bw, a.r), sb = b && !repsOnly && Rules.score(b.w + bw, b.r);
  return { t: w.t0, wid: w.id, w: c.w, r: c.r, sc, tw: aim ? null : c.tw, tr: aim ? undefined : c.tr, aim, bw, tg: e.u === u ? e.tg : e.tg && { k: e.tg.k }, second: b ? { w: b.w, r: b.r } : null, drop: sa && sb ? sb / sa : null };
}
function stepOf(x, u) { const s = S.set, f = u === s.unit ? 1 : u === 'kg' ? .5 : 2, v = x.k === 'a' ? s.machine : x.k === 'b' ? s.dumbbell : (perGym(x) && !(x.f & 8) && x.eq !== 'Smith machine') ? s.machine : ['Dumbbells', 'Kettlebells', 'Misc'].includes(x.eq) ? s.dumbbell : s.barbell; return v * f; }
function liftFor(key, rg, ss) {
  const x = X(keyParts(key).x), u = unitOf(key), mc = S.mach[key], last = ss[ss.length - 1], known = ((mc && mc.list) || []).map(v => x.k === 'a' ? -Math.abs(v) : v);
  const w = Rules.weights(stepOf(x, u), { anchor: perGym(x) && last ? last.w : 0, neg: x.k === 'a' || x.k === 'b', max: x.k === 'a' ? 0 : Infinity, known });
  const L = new Rules.Lift(rg.lo, rg.hi, w, usesBw(x) ? bwNow(u) || 0 : 0); L.aimed = !!S.aim[x.id]; return L;
}
function sinceMuscle(mu, before) { let t = 0; for (const w of W) if (!w.del && w.t0 < before && w.t0 > t && w.ex.some(e => X(e.x).mu === mu && real(e).length)) t = w.t0; return t; }
function suggest(key, rg, now = Date.now(), easy = S.easy > now) {                  // the suggestion for the first set
  const x = X(keyParts(key).x), u = unitOf(key), ss = sessions(key, now), L = liftFor(key, rg, ss), last = ss[ss.length - 1], reps = isReps(x, u);
  if (!last) return { t: { k: 'first' }, last: null, ss, L };
  const lm = Math.max(sinceMuscle(x.mu, now), last.t), use = ss.map(s => ({ ...s }));
  if (!reps && (u === 'kg' || last.w % 1) && !L.w.some(v => Math.abs(v - last.w) < .01)) {        // after switching units an old weight may not exist: use the nearest one
    const near = L.w.reduce((a, b) => Math.abs(b - last.w) < Math.abs(a - last.w) ? b : a); if (Math.abs(near - last.w) < stepOf(x, u) / 2) for (const s of use) { if (s.tw === last.w) s.tw = near; if (s.w === last.w) s.w = near; }
  }
  const t = Rules.decide(use, { L, reps, hold: x.k === 's', minutes: x.k === 'm', days: dayNo(now) - dayNo(lm), exDays: dayNo(now) - dayNo(last.t), easy });
  return { t, last, ss, L };
}
const dropFactor = ss => { const d = ss.filter(s => s.drop).map(s => s.drop); return d.length >= 3 ? clamp(d.reduce((a, b) => a + b, 0) / d.length, .85, 1) : .95; };
/* Light days: a muscle that worked hard yesterday or earlier today is not worked hard again (2 lighter sets, and the targets wait, as in an easy week). Hard sets are read from the log,
   so it follows what was really done, not the plan. Light and easy sets tire nobody, so training everything every day goes hard, light, hard by itself. */
const lightOn = () => S.set.light !== false;
function tiredToday(w) {
  const d = dayNo(w.t0), l = W.filter(q => !q.del && q.id !== w.id && q.t0 < w.t0 && q.t0 > w.t0 - 3 * DAY && d - dayNo(q.t0) < 2), of = a => a.flatMap(q => q.ex.filter(e => !e.easy && !e.light && !['Stretching', 'Cardio and conditioning', ''].includes(X(e.x).mu)).map(e => [Maker.work(X(e.x)), real(e).length]));
  return { all: Maker.tired(of(l)), now: Maker.tired(of(l.filter(q => dayNo(q.t0) === d))) };
}
/* sets how an exercise with no sets yet will be done. easy: lighter, and left out of what we learn from. light: 1 for a light day, 2 for a first try in an easy week (kept, so it is remembered) */
function mark(e) {
  const x = X(e.x), wk = S.easy > Date.now(), m = Maker.work(x)[0], t = !wk && lightOn() && !A.hard && x.k !== 'm' && x.mu !== 'Stretching' ? tiredToday(A.w) : null, on = !!t && t.all.has(m), known = sessions(mkey(e.x, A.w.g, e.m), A.w.t0).length > 0;
  e.hold = undefined; e.easy = ((wk || on) && known) || undefined; e.light = on ? 1 : wk && !known ? 2 : undefined; e.tired = on ? [m, t.now.has(m) ? 'earlier today' : 'yesterday'] : undefined;
}
const tiredTxt = e => `Your ${{ Rear: 'rear shoulders', Traps: 'upper back' }[e.tired[0]] || e.tired[0].toLowerCase()} worked hard ${e.tired[1]}`;
function prep(e) {                                              // fills in both circles for the next set
  const x = X(e.x), done = real(e), key = mkey(e.x, A.w.g, e.m); e.u = done.length ? e.u : unitOf(key);
  if (!done.length) mark(e); const rg = range(e.x, e), q = suggest(key, rg, A.w.t0, !!e.easy); if (!done.length || e.bw == null) e.bw = bodyIn(x) ? bwNow(e.u) : null;
  if (!done.length) {
    e.tg = q.t;
    e.cur = q.t.k === 'first' || q.t.k === 'fresh' ? { sel: 'new', first: true, w: null, r: x.k === 's' || x.k === 'm' ? rg.lo : q.L.mid } : { sel: 'nu', old: { w: q.last.w, r: q.last.r }, nu: { w: q.t.w, r: q.t.r }, w: q.t.w, r: q.t.r };
    return preset(e);
  }
  const p = done[done.length - 1], w = p.w, one = done.length === 1, was = beforeAim(e.x, p.t || A.w.t0), aimed = !!S.aim[e.x] && x.k !== 'm'; let n;      // was: the target changed after this set
  if (isReps(x, e.u) || w === null) { const l = q.last && q.last.second; n = { w, r: !was && p.tr && p.r < p.tr ? p.tr : l && l.r + 1 <= p.r ? l.r + 1 : p.r }; if (aimed) n.r = Math.min(n.r, rg.hi); }
  else if (e.easy || (e.tg && /^away/.test(e.tg.k))) n = { w, r: aimed ? Math.min(p.r, rg.hi) : p.r };
  else {
    const L = q.L, tr = was || (aimed && p.tw !== p.w) ? clamp(p.r, rg.lo, rg.hi) : p.tr && p.tw === p.w ? p.tr : p.r; if (!L.w.includes(w)) L.w = [...L.w, w].sort((a, b) => a - b);
    if (x.k === 'b' && w >= 0) L.w = L.w.filter(v => v >= 0);      // the numbers are filled in for him now, so a plain pull-up never turns into help part-way through: fewer reps instead
    if (!was && e.tg && e.tg.jump && p.tw === p.w && one) { const sc = Rules.score(w + L.bw, p.r); n = tr - p.r >= 2 ? { w: e.tg.jump.w, r: Math.min(20, e.tg.jump.r + 1) } : { w, r: sc ? Math.max(1, Math.floor(Rules.raw(sc * .95, w + L.bw) + 1e-9)) : p.r }; }
    else n = Rules.second(L, w, p.r, tr, one ? dropFactor(q.ss) : .95, one && q.last ? q.last.second : null);
  }
  e.cur = { sel: 'nu', old: { w, r: p.r, again: true }, nu: { w: n.w, r: n.r, k: n.k || 'second' }, w: n.w, r: n.r }; preset(e);
}
function preset(e) { const v = e.pre && e.pre[real(e).length + 1]; if (v) Object.assign(e.cur, { w: v.w, r: v.r, help: v.w < 0 }); }      // numbers he picked earlier for this set
/* The numbers for the set in hand and the ones after it, as they will be if each is done as shown */
function ahead(e) {
  const all = e.sets, cur = e.cur, n = need(e), out = [{ w: cur.w, r: cur.r }]; let c = cur;
  for (let j = real(e).length + 1; j < n; j++) {
    const p = out[out.length - 1], own = e.pre && e.pre[j + 1]; if (!(p.r > 0) || (p.w === null && X(e.x).k === 'w')) { out.push(own || { ...p }); continue; }
    e.sets = [...e.sets, { w: p.w, r: p.r, t: Date.now(), ...(c.first ? {} : { tw: c.nu.w, tr: c.nu.r }) }]; prep(e); c = e.cur; out.push({ w: c.w, r: c.r });
  }
  e.sets = all; e.cur = cur; return out;
}
function lastTime(e) {                                           // every set of the last workout with this exercise
  const s = sessions(mkey(e.x, A.w.g, e.m), A.w.t0).pop(), w = s && W.find(q => q.id === s.wid), z = w && w.ex.find(q => q.x === e.x && (q.m || 0) === (e.m || 0) && real(q).length);
  return z ? real(z).map(q => ({ w: q.w == null ? null : conv(q.w, z.u, e.u), r: q.r })) : [];
}
const MSG = {
  aim: (x, l, n) => ['Your new target', `You did ${l}. For your new target, try ${n.t}.`], one: (x, l, n) => ['One more', `You did ${l}. Try ${rtxt(x, n.r)}.`], two: (x, l, n) => ['You had plenty left', `Go for two more reps today: ${n.t}.`], up: (x, l, n) => ['Time to go up', `You did ${l}. Try ${n.t}.`],
  climb: (x, l, n, L) => ['Big step ahead', `${L.aimed ? 'Get a few more reps' : `Get to ${L.hi + 3} reps`} here first, then move up. Today, try ${n.t}.`], climbmax: (x, l, n) => ['Big step ahead', `The next weight is a big jump, so build up here first. Today, try ${n.t}.`], toobig: () => ["That's a very big step", 'Try a smaller plate, another machine, or slower reps.'], top: (x, l, n) => ['One more', `This is the heaviest weight we know here. Try ${n.t}.`],
  expect: (x, l, n) => ['Heavier now', `Try ${n.t}. Expect about ${rtxt(x, n.r)}. That's normal.`], jumpon: (x, l, n) => ['Heavier now', `Build back up a rep at a time. Try ${n.t}.`], jumpback: (x, l, n) => ['Ease back a step', `Go back to ${n.t}, then try the jump again.`],
  same: (x, l, n) => ['Same again', `${n.t}. You're close.`], oneshort: (x, l, n) => ['Same again', `${n.t}. One rep either way is normal.`], ease: (x, l, n) => ['Ease back a step', `You did ${l}. Try ${n.t}.`], outgrown: (x, l, n) => ["You've outgrown this", `Try ${n.t}.`],
  halfway: (x, l, n) => ["We'll meet you halfway", `Try ${n.t}.`], offday: (x, l, n) => ['Same again', `Everyone has off days. ${n.t}.`], lighter: (x, l, n) => ['Want it a little lighter?', `Try ${n.t}.`], second: (x, l, n) => ['If you want another', `${n.t}.`],
  away3: () => ['Welcome back', 'Repeat your last weight today.'], away8: (x, l, n) => ['Welcome back', `A little lighter today. Stop at ${rtxt(x, n.r)}.`], away26: (x, l, n) => ['Welcome back', `Quite a bit lighter today. Stop at ${rtxt(x, n.r)}.`], backup: (x, l, n) => ['Building back up', `Try ${n.t}.`], backhold: (x, l, n) => ['Same again', `${n.t}. Then we build back up.`],
  repeat: (x, l, n) => ['Same as last time', `${n.t}.`], stall: (x, l, n) => ['Stuck for now', `How are sleep, food and rest? Try a step back, then build again: ${n.t}.`], stallup: (x, l, n) => ['Building back up', `Try ${n.t}.`], stallback: (x, l, n) => ['Back to your old weight', `Try ${n.t}.`], stall2: (x, l, n) => ['Time for a change', `Swap this exercise, or change the reps you aim for. Or step back once more: ${n.t}.`],
  harder: () => ['Ready for a harder one?', 'Swap this exercise for a harder version, or stay with this.'], easy: (x, l, n) => ['Easy week', `One light set: ${n.t}. Your targets will wait.`], repsonly: (x, l, n) => ['Reps only', `Over 20 reps we don't guess a weight. Try ${n.t}, or pick a heavier weight.`]
};
const same = c => !c.first && !!c.nu && r2(c.old.w || 0) === r2(c.nu.w || 0) && c.old.r === c.nu.r;   // nothing new to suggest
/* the reason under the numbers, in one line. The longer one is under Swap, skip, how to */
const did = (x, v, u) => rtxt(x, v.r) + (wtxt(x, v.w, u) ? ` at ${wtxt(x, v.w, u).replace(/^\+/, '+')}` : '');
const SHORT = {
  aim: d => `For your new target. Last time: ${d}.`, two: () => 'You had plenty left, so two more reps.', climb: () => 'The next weight is a big jump, so add reps first.', climbmax: () => 'The next weight is a big jump, so add reps first.', toobig: () => 'The next weight is a very big jump. Try slower reps.',
  top: () => 'This is the heaviest weight we know here.', expect: () => "A big step up. Fewer reps is normal today.", jumpon: () => 'Building back up, a rep at a time.', jumpback: () => 'Back a step, then we try the jump again.', same: d => `You were close last time: ${d}.`, oneshort: () => 'Same again. One rep short is normal.',
  ease: d => `A little lighter: last time was ${d}.`, halfway: () => 'A little lighter after a hard day.', offday: () => 'Same again. Everyone has off days.', lighter: () => 'A little lighter, to reach your reps.', away3: () => 'Welcome back. Same as last time.', away8: () => 'Welcome back. A little lighter today.', away26: () => 'Welcome back. Quite a bit lighter today.',
  backup: () => 'Building back up after your break.', backhold: () => 'Same again, then we build back up.', repeat: () => 'Same as last time.', stall: () => 'Stuck for now, so a step back to build again.', stallup: () => 'Building back up.', stallback: () => 'Back to your old weight.', stall2: () => 'Stuck again. Try a swap, or other reps.',
  easy: () => 'Easy week: one light set.', repsonly: () => 'Over 20 reps we only suggest reps.'
};
function reason(e) {
  const x = X(e.x), c = e.cur, n = c.nu, u = e.u, some = real(e).length, hard = lnk('gohard', 'Go hard anyway'); if (c.first && e.light === 1 && !some) return `${esc(tiredTxt(e))}, so pick a light weight for about ${c.r} ${unitWord(x)}. ${hard}`; if (c.first) return e.tg && e.tg.k === 'fresh' ? `A long break, so start light. Before: ${did(x, e.tg.old, u)}.` : firstLine(x, c);
  if (r2(c.w || 0) !== r2(n.w || 0) || c.r !== n.r) return `<button class="lnk sug" data-a="usesug">We suggest ${esc(st(x, n.w, n.r, u))}. <b>Use it</b></button>`;
  if (e.light === 1 && !some) return `${esc(tiredTxt(e))}, so this one is light. ${hard}`;
  const k = some ? n.k : e.tg.k, d = did(x, c.old, u), more = (n.w || 0) - (c.old.w || 0), reps = n.r - c.old.r;
  if (k === 'harder') return canAdd(x) ? 'Target reached. Ready to add some weight?' : 'Target reached. Ready for a harder one? Try a swap.';
  if (SHORT[k]) return esc(SHORT[k](d));
  if (more > 0) return esc(`${x.k === 'a' || n.w < 0 ? 'Less help' : 'Heavier'} today: you did ${d}.`);
  if (some) return more < 0 ? 'A little lighter, to stay in your reps.' : reps < 0 ? 'A rep or two fewer is normal by now.' : reps > 0 ? `${reps === 1 ? 'One more' : reps + ' more'} than your last set.` : 'Same again.';
  return more < 0 ? esc(`A little lighter: last time was ${d}.`) : reps > 0 ? `${reps === 1 ? `One more ${x.k === 's' ? 'second' : 'rep'}` : `${reps} more ${x.k === 's' ? 'seconds' : 'reps'}`} than last time.` : 'Same as last time.';
}
function why(e) {
  const x = X(e.x), c = e.cur; if (e.light === 1 && !real(e).length) return ['A light day', `${tiredTxt(e)}. Muscles grow while they rest, so keep this one easy.${c.first ? '' : ` Try ${st(x, c.nu.w, c.nu.r, e.u)}. Your target waits for a fresher day.`}`];
  if (c.first) return e.tg && e.tg.k === 'fresh' ? ['Fresh start', `Begin light. Your old numbers are still here: ${st(x, e.tg.old.w, e.tg.old.r, e.u)}.`] : ['Find your start', firstLine(x, c)];
  return (MSG[real(e).length ? c.nu.k : e.tg.k] || MSG.one)(x, st(x, c.old.w, c.old.r, e.u), { ...c.nu, t: st(x, c.nu.w, c.nu.r, e.u) }, { ...range(e.x, e), aimed: !!S.aim[e.x] });
}
const firstLine = (x, c) => x.k === 'w' ? `Pick a weight you think you can lift for about ${c.r} reps.` : x.k === 'a' ? `Pick enough help to manage about ${c.r} reps.` : x.k === 'm' ? 'Go at an easy pace, then set your minutes.' : 'Stop when good form gets hard, then set your number.';

/* ---------- the workout ---------- */
const newEntry = (id, pe = {}) => ({ x: id, m: curM(id), min: clamp(pe.max || 3, 2, 10), max: clamp(pe.max || 3, 2, 10), lo: pe.lo, hi: pe.hi, rest: pe.rest, ss: pe.ss || undefined, u: null, sets: [] });
/* sets wanted. n: he picked the number for this workout. hold: the number shown when a light day turned into a normal one. A superset is done in turns, so its exercises share it */
const need = e => e.n || e.hold || (e.light === 1 ? Math.min(2, e.max) : e.easy || e.light ? 1 : e.tg && /^away(8|26)/.test(e.tg.k) ? 2 : e.max), more = e => !e.sk && real(e).length < need(e);      // an easy week is one set; a light day is two; the first day after a long break is two
const ROMAN = n => 'I II III IV V VI VII VIII IX X XI XII XIII XIV XV'.split(' ')[n - 1] || String(n);
const linked = i => { const l = A.w.ex; let a = i, b = i; while (a > 0 && l[a - 1].ss) a--; while (l[b].ss && l[b + 1]) b++; return l.slice(a, b + 1).filter(e => !e.sk || e === l[i]); };
const fewest = () => Math.max(1, ...linked(A.i).map(e => real(e).length));
function setCount(v) {
  const n = clamp(v, fewest(), 10), was = more(curE()); for (const q of linked(A.i)) q.n = q.min = q.max = n;
  const l = was ? curE() : linked(A.i).filter(more).sort((a, b) => real(a).length - real(b).length)[0]; if (l) openEx(A.w.ex.indexOf(l), true, A.bk); else { save('now'); root('today', 'ex'); }
}
function setAim(id, lo, hi, was) { if (was.lo === lo && was.hi === hi) return false; S.ranges[id] = [lo, hi]; S.aim[id] = Date.now(); return true; }
const curE = () => A.w.ex[A.i], todo = e => !e.sk && !real(e).length;
/* A.bk: the exercise he came from with a tap or a swipe, so Back returns to it. A.un: where the latest set was logged, so Undo finds it after the screen moved on.
   A.rest.live: the rest clock runs; it belongs to the workout, not to one exercise. */
const resting = () => !!A && !!A.rest && !!A.rest.live;
function jump(i) { if (i === A.i || !A.w.ex[i]) return render(); const f = A.i; keepOpen(); delete A.un; openEx(i, true, f); }
function nextIndex() { const n = A.w.ex.length; for (let k = 1; k < n; k++) { const j = (A.i + k) % n; if (more(A.w.ex[j])) return j; } return -1; }      // the next one with sets still to do
function startWork(d, i) {
  const now = Date.now(); A = { w: { id: uid(), t0: now, name: d ? d.name : '', g: S.gym, ex: d ? d.ex.map(e => newEntry(e.x, e)) : [] }, i: 0, free: !d, asked: 0, off: [], left: false };
  if (d) { A.w.day = i; A.w.pid = S.plan.id; } A.w.ex.forEach(mark); save('now'); keepAwake();
}
function openEx(i, keep, bk) { A.i = i; A.view = 'ex'; A.left = false; if (bk === undefined || bk === i) delete A.bk; else A.bk = bk; const e = curE(); if (!keep || !e.cur) prep(e); save('now'); root('today', 'ex'); }
function leave() { A.left = true; if (!A.w.ex.some(e => e.sets.length)) A = null; save('now'); freeAwake(); home(); }
function resume() { A.left = false; keepAwake(); openEx(A.i, true); }
function done(sure) {
  if (!sure && Date.now() - (A.last || 0) < 700) return;      // a double tap is not two sets
  const e = curE(), x = X(e.x), c = e.cur, unit = x.k === 's' ? 'seconds' : x.k === 'm' ? 'minutes' : 'reps';
  if (!sure) {
    let q = null; if ((x.k === 'w' || x.k === 'a') && (c.w === null || (x.k === 'w' && c.w === 0))) q = 'No weight yet. Log it without one?'; else if (!c.r) q = `0 ${unit}? Just checking.`; else if (c.w !== null && Math.abs(c.w) >= (e.u === 'kg' ? 450 : 1000)) q = `${commas(Math.abs(c.w))} ${e.u}? Just checking.`; else if (c.r > (x.k === 's' ? 900 : x.k === 'm' ? 600 : 100)) q = `${commas(c.r)} ${unit}? Just checking.`;
    if (q) { e.ask = q; save('now'); return render(); }
  }
  e.ask = undefined;
  if (!c.r) return ACT.skip();
  const s = { w: noLoad(x) || (canAdd(x) && !c.w) ? 0 : x.k === 'w' ? c.w || null : c.w, r: c.r, t: Date.now() };
  if (canAdd(x) && s.w > 0 && okBy(S.by[e.x])) s.by = S.by[e.x];
  if (!c.first) { s.tw = c.nu.w; s.tr = c.nu.r; }
  if (late(x) && !e.sets.length) e.cnt = 1;
  const first = !real(e).length; e.sets.push(s); A.last = s.t; A.n = (A.n || 0) + 1; e.sk = undefined; A.un = A.i; A.ask = undefined; if (A.rest) A.rest.live = false;
  if (first && e.light === 1 && e.easy && c.old && s.w !== null && (s.w > (c.old.w || 0) || (s.w === (c.old.w || 0) && s.r >= c.old.r))) { e.hold = need(e); e.easy = e.light = e.tired = undefined; }      // he went as hard as last time after all: it counts like any other day. The number of sets stays: only he changes that
  if (first && isOdd(A.w, e)) e.odd = 'ask';
  const mate = e.ss && A.w.ex[A.i + 1];
  if (mate && more(mate) && real(mate).length < real(e).length) { prep(e); return openEx(A.i + 1, true); }
  startRest(TESTING && A.n >= [2, 8][A.asked]);
}
function isOdd(w, e) {                                           // the first set is far from what this machine usually gets
  const s = real(e)[0], x = X(e.x); if (!s || s.w === null || e.easy || !e.tg || e.tg.back || e.tg.stall || e.tg.jump || /^away/.test(e.tg.k) || isReps(x, e.u)) return false;
  return Rules.odd(Rules.score(s.w + (e.bw || 0), s.r), sessions(mkey(e.x, w.g, e.m), w.t0).filter(q => q.sc).map(q => q.sc));
}
/* after a logged set was changed: work the next set out again, but keep what was typed or picked for it */
function reprep(e) {
  const c = e.cur, ref = c && !c.first && c.nu, typed = ref && (c.w !== ref.w || c.r !== ref.r || c.help || c.showW); prep(e); if (!ref || e.cur.first) return;
  if (typed) Object.assign(e.cur, { w: c.w, r: c.r, help: c.help, showW: c.showW });
}
function retarget(e) {                                           // the targets of the later sets, as they would have been with the changed set in place
  const all = e.sets, cur = e.cur; all.forEach((s, j) => { if (s.d || s.tw === undefined || !all.slice(0, j).some(q => !q.d)) return; e.sets = all.slice(0, j); prep(e); s.tw = e.cur.nu.w; s.tr = e.cur.nu.r; }); e.sets = all; e.cur = cur;
}
function touched(w, e, i) {
  const now = !!A && w === A.w; if (!real(e).length) e.odd = undefined; else if (e.tg && e.odd !== 'ok') { const o = isOdd(w, e); if (!o) e.odd = undefined; else if (now) e.odd = 'ask'; }
  if (!now) return; e.ask = undefined; retarget(e); if (e.cur || i === A.i) reprep(e); save('now');
}
/* the rest clock starts, and the screen is already on what comes next: the next set, the other half of a superset, or the next exercise with sets to do */
function startRest(ask) {
  const e = curE(); A.rest = { s: Date.now(), len: restOf(e), live: true }; readySound(); prep(e); const l = linked(A.i).filter(more).sort((a, b) => real(a).length - real(b).length)[0], j = l ? A.w.ex.indexOf(l) : nextIndex();
  if (ask) { A.asked++; A.ask = 1; } if (j < 0 && !A.free) A.rest.live = false; openEx(j < 0 ? A.i : j, true);
}
function next() { const j = nextIndex(); if (j >= 0) return openEx(j, true); if (A.free) return go('all', { for: 'add' }); finish(); }
function finish() {
  freeAwake(); const w = A.w, off = A.off, free = A.free; w.ex = w.ex.filter(e => e.sets.length);
  if (!w.ex.length) { A = null; save('now'); home(); return note('Nothing was logged, so nothing was saved.'); }
  const before = trophies().got.length; w.t1 = Date.now(); for (const e of w.ex) for (const k of ['cur', 'ask', 'min', 'max', 'n', 'hold', 'rest', 'sk', 'lo', 'hi', 'ss', 'pre', 'tired']) delete e[k]; if (free || !w.name) w.name = nameOf(w);
  W.push(w); A = null; if (w.day !== undefined && S.plan && S.plan.id === w.pid) S.pos = (w.day + 1) % S.plan.days.length; S.firstAt = S.firstAt || w.t0; save();
  const got = trophies().got.slice(before), n = w.ex.reduce((a, e) => a + e.sets.length, 0), len = (w.t1 - w.t0) / 1000;
  fin = { id: w.id, got: ORDER.flatMap(k => got.filter(g => g.name === k).slice(-1)), odd: len < 45 * n || len > 3 * 3600, off }; fin.flash = fin.got.length > 0; fin.at = Date.now(); root('finished');
}
function nameOf(w) { const c = {}; w.ex.forEach(e => { const m = group(X(e.x).mu); if (m) c[m] = (c[m] || 0) + 1; }); const t = Object.keys(c).sort((a, b) => c[b] - c[a]).slice(0, 2); return t.length ? t[0] + (t[1] ? ' and ' + t[1].toLowerCase() : '') : 'Workout'; }

/* ---------- rest clock, sound, screen ---------- */
let audio = null, lock = null, beeps = 0;
function readySound() { if (!S.set.sound) return; try { audio = audio || new (window.AudioContext || window.webkitAudioContext)(); if (audio.state !== 'running') audio.resume(); } catch (e) { } }
function beep() {
  if (!S.set.sound) return; document.documentElement.dataset.beeps = ++beeps; try { if (navigator.vibrate) navigator.vibrate(400); } catch (e) { }
  try { if (audio && audio.state === 'running') { const o = audio.createOscillator(), g = audio.createGain(), t = audio.currentTime; o.frequency.value = 660; g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(.35, t + .02); g.gain.exponentialRampToValueAtTime(.0001, t + .5); o.connect(g).connect(audio.destination); o.start(t); o.stop(t + .55); } } catch (e) { }
}
function tick() {
  if (!resting()) return; const b = $('#clock'), left = A.rest.len - (Date.now() - A.rest.s) / 1000, over = left <= 0;
  if (left < -900) { A.rest.live = false; save('now'); return b && render(); }      // forgotten long ago
  const shown = over ? (S.set.over ? '+' + mins(-left) : '0:00') : mins(Math.ceil(left)); if (b && b.textContent !== shown) b.textContent = shown;
  const h = $('#resth'), t = over ? 'Ready' : 'Rest'; if (h && h.textContent !== t) h.textContent = t; const r = $('#drain'); if (r) r.style.transform = `scaleX(${clamp(left / A.rest.len, 0, 1).toFixed(4)})`;
  if (over && !A.rest.rung) { A.rest.rung = true; if (S.set.timer && left > -4) beep(); save('now'); }
}
async function keepAwake() { if (!S.set.awake || !live() || !('wakeLock' in navigator) || document.visibilityState !== 'visible' || (lock && !lock.released)) return; try { lock = await navigator.wakeLock.request('screen'); if (!live()) freeAwake(); } catch (e) { } }
function freeAwake() { if (lock) { lock.release().catch(() => { }); lock = null; } }

/* ---------- trophies and progress ---------- */
const ORDER = ['Prometheus', 'Janus', 'Odyssey', "Milo's Calf", 'Steady March', 'Milestone', 'Panoply', 'Laurel'];
function trophies() {
  const mine = bwNow('kg'), ws = alive().sort((a, b) => a.t0 - b.t0), then = {};      // then: body weight when a late lift first counted, so its older sets keep one fixed value
  for (const w of ws) for (const e of w.ex) if (e.cnt && e.bw != null && !(e.x in then)) then[e.x] = kilos(e.bw, e.u);
  return Trophies.run(ws.map(w => ({ d: dayNo(w.t0), ex: w.ex.map(e => { const x = X(e.x); return { k: mkey(e.x, w.g, e.m), m: group(x.mu), old: late(x) && !e.cnt, sets: real(e).map(s => { if (late(x)) { const b = e.cnt && e.bw != null ? kilos(e.bw, e.u) : e.cnt ? mine : then[e.x] || mine; return [b ? kilos(s.w || 0, e.u) + b : null, s.r, x.k === 'r' && !(s.w > 0)]; } let l = ['w', 'b', 'a'].includes(x.k) && s.w !== null ? kilos(s.w, e.u) : null; if (l !== null && usesBw(x)) { const b = e.bw != null ? kilos(e.bw, e.u) : mine; l = b ? l + b : x.f & 4 ? l : null; } return [l || null, s.r]; }) }; }) })));
}
/* the names people see; the log and the rules keep the old ones, shown small underneath */
const TRONAME = { Prometheus: 'First Step', Milestone: 'Workhorse', 'Steady March': 'Iron Streak', Laurel: 'Champion', Panoply: 'Full Armor', "Milo's Calf": 'Titan', Odyssey: 'Comeback', Janus: 'Veteran' };
const troLine = g => { const n = g.x ? X(keyParts(g.x).x).n : ''; return { Prometheus: 'Your first workout. This is your spark.', Janus: `${plural(g.level, 'year')} since your first workout.`, Odyssey: 'The long way home still counts.', "Milo's Calf": `Up ${g.level}% on ${n}.`, 'Steady March': `${g.level} good weeks.`, Milestone: `${g.level} workouts done.`, Panoply: g.level === 1 ? 'Your whole body, within two weeks.' : `Your whole body, ${g.level} times.`, Laurel: `Your best yet on ${n}.` }[g.name]; };
const troShort = g => ({ Prometheus: 'First workout', Janus: plural(g.level, 'year'), Odyssey: 'Welcome back', "Milo's Calf": `Up ${g.level}%`, 'Steady March': `${g.level} weeks`, Milestone: `${g.level} workouts done`, Panoply: g.level === 1 ? 'Whole body' : `Whole body, ${g.level} times`, Laurel: plural(g.level, 'new best') }[g.name]);
const monday = () => Trophies.monday(today()), goal = () => S.plan ? (S.plan.own ? S.setup.days : Math.min(S.setup.days, S.plan.days.length)) : 0;
const weekDays = () => { const s = new Set(), a = monday(), b = today(); return alive().filter(w => { const d = dayNo(w.t0); if (d < a || d > b || s.has(d)) return false; s.add(d); return true; }); };
function allKeys() { const m = new Map(); for (const w of alive()) for (const e of w.ex) if (real(e).length) { const k = mkey(e.x, w.g, e.m); m.set(k, Math.max(m.get(k) || 0, w.t0)); } return [...m].sort((a, b) => b[1] - a[1]).map(a => a[0]); }
function keyName(k) { const { g, x, m } = keyParts(k), gym = S.gyms.find(q => q.id === g); return X(x).n + (m ? ` (${m + 1})` : '') + (g !== '*' && S.gyms.length > 1 && gym ? ` · ${gym.n}` : ''); }
function headline() {
  let best = null, busy = null;
  for (const k of allKeys()) {
    const ss = sessions(k).filter(s => s.sc), l = ss[ss.length - 1]; if (ss.length < 2) continue;
    if (!busy || ss.length > busy.ss.length) busy = { k, ss }; if (Date.now() - l.t > 35 * DAY) continue;
    const f = ss.find(s => s.r === l.r && s !== l); if (!f || l.w <= f.w) continue; const gain = (l.w - f.w) / Math.max(1, Math.abs(f.w + f.bw)); if (!best || gain > best.gain) best = { k, ss: ss.slice(ss.indexOf(f)), f, l, gain };
  }
  if (best) return { t: "You're getting stronger", k: best.k, by: best.l.w - best.f.w, ss: best.ss, a: best.f, b: best.l };
  if (!busy) return null; const down = busy.ss[busy.ss.length - 1].sc / busy.ss[0].sc < .975;
  return { t: down ? 'Down a little' : 'Holding steady', s: down ? 'That happens.' : 'That counts too.', k: busy.k, ss: busy.ss };
}
/* the week on Today: which workouts of the plan are done since Monday, and which one is next */
const DAYS = 'Sunday Monday Tuesday Wednesday Thursday Friday Saturday'.split(' '), onDay = t => dayNo(t) === today() ? 'today' : DAYS[new Date(t).getDay()];
const dayIn = w => w.pid === S.plan.id && w.day !== undefined ? w.day : w.src && !w.pid ? S.plan.days.findIndex(d => d.name === w.name) : -1;
function weekDone() { const a = monday(), b = today(), m = new Map(); for (const w of alive()) { const d = dayNo(w.t0), i = d >= a && d <= b ? dayIn(w) : -1; if (i >= 0) m.set(i, Math.max(m.get(i) || 0, w.t0)); } return m; }
function weekOrder() { const n = S.plan.days.length, m = weekDone(), o = S.plan.days.map((d, i) => (S.pos + i) % n); return [...o.filter(i => !m.has(i)), ...o.filter(i => m.has(i))]; }
const nextUp = () => { const i = weekOrder()[0]; return weekDone().has(i) && (goal() <= S.plan.days.length || weekDays().length >= goal()) ? -1 : i; };
/* How long a workout takes, checked against real workouts: 5 minutes to start and warm up, 40 seconds a set, three quarters of the rest time between sets (people rarely wait it all), 1:45 to move on. Optional sets count, since most people do them. */
const BASE = 300, secsOf = e => { const n = e.max; return n * 40 + (n - 1) * (e.ss ? 0 : restOf(e)) * .75 + 105; };
const minutesOf = d => Math.max(5, Math.round(d.ex.reduce((a, e) => a + secsOf(e), BASE) / 300) * 5);
function downNow() { const from = Date.now() - 14 * DAY; let n = 0, bad = 0; for (const k of allKeys()) { const ss = sessions(k).filter(s => s.sc), l = ss[ss.length - 1]; if (ss.length < 4 || l.t < from) continue; n++; if (Rules.stallNow(null, ss) || l.sc < Math.max(...ss.slice(-4, -1).map(s => s.sc)) * .975) bad++; } return n >= 4 && bad * 2 >= n; }

/* ---------- pictures: drawings sit on a few sheets in pics/, listed in pics.js. The stand-ins are listed there too, made from app-tests/looks.txt ---------- */
const PIC = new Map(); { let n = 0; PICS.match(/.{9}/g).forEach((c, i) => { PIC.set(c.slice(0, 8), { i, n, two: c[8] === '2' }); n += +c[8]; }); }
const SAMEMOVE = { 'Bodyweight|hing hip': 'x3e7d873', 'Cable|curl hammer rope': 'xa30b1a2', 'Bodyweight|close grip neutral pull up': 'x94c8469', 'Bodyweight|grip neutral pull up wide': 'x94c8469', 'Bodyweight|close grip overhand pull up': 'x098245a', 'Bodyweight|grip overhand pull up wide': 'x0228233', 'Cable|grip lat overhand pulldown wide': 'x4c20359', 'Cable|close grip lat neutral pulldown': 'x5a8de83', 'Cable|close grip lat overhand pulldown': 'x30fda27', 'Barbell|grip row t wide': 'xe91571c', 'Machine|butterfly': 'x00de548', 'Machine|butterfly grip wide': 'x00de548', 'Machine|butterfly reverse': 'xb6c6790', 'Machine|butterfly grip reverse wide': 'xb6c6790', 'Machine|crunch': 'x91e005b', 'Dumbbells|bench pullover': 'xc195efd', 'Bodyweight|dip': 'xd28318a', 'Machine|chest grip row supported wide': 'xa307e06', 'Machine|chest grip neutral row supported wide': 'xa307e06', 'Smith machine|calf raise standing': 'x410535e', 'Barbell|calf raise standing': 'xbbcca13', 'Dumbbells|bench incline press': 'xaafdcbc', 'Dumbbells|60 bench incline press': 'xaafdcbc', 'Dumbbells|arm one row': 'xccb2ea9', 'Barbell|extension overhead tricep': 'xa0265ec', 'Trap bar|deadlift': 'x1194d3f', 'Cable|face pull rope': 'xcb9910e', 'Bodyweight|inverted row': 'x6cd03a3', 'Bodyweight|chair hyperextension roman': 'x8b81298', 'Bodyweight|hyperextension': 'x8b81298', 'Suspension straps|pistol squat': 'x58f3d2b', 'Cable|close grip row': 'x5c6688e', 'Cable|grip row wide': 'xe3da153', 'Cable|grip neutral row wide': 'xe3da153', 'Bodyweight|leg raise': 'x9ee124f', 'Barbell|press shoulder standing': 'xd46fb6a', 'Dumbbells|forward lunge': 'x83223e7', 'Machine|chest grip press wide': 'xeaa894d', 'Barbell|pendlay row': 'x7973638', 'EZ bar|crusher skull': 'xd117a78', 'Dumbbells|curl twist': 'xb28baf9', 'Dumbbells|incline row': 'x692dbb4', 'Machine|leg press sumo': 'x0a789c0', 'Dumbbells|arnold press': 'x03dd97d', 'Dumbbells|bent lateral over raise': 'xa68ac5e', 'Cable|crunch kneeling': 'x1cf5c5f', 'Barbell|bench decline grip press wide': 'xf2fbcf6' };
const picOf = id => { const a = artOf(X(id)); return a.same ? a.p : undefined; };      // a drawing of this very movement, or nothing
/* Every exercise gets a picture: its own drawing; the same movement's; one that looks alike (small pictures only); or the muscle or equipment */
const LOOK = new Map(LOOKS.match(/.{17}/g).map(c => [c.slice(0, 8), { p: PIC.get(c.slice(8, 16)), same: c[16] === '=' }]));
const MUSCLE = [[/tibialis|shin|ankle/, 'tibialis-anterior'], [/soleus/, 'soleus'], [/calf|calves/, 'gastrocnemius'], [/inner thigh|adduct/, 'adductors'], [/side glute|abduct/, 'gluteus-medius'], [/hip flexor/, 'hip-flexors'], [/glute|\bhips?\b/, 'gluteus-maximus'], [/hamstring/, 'hamstrings'], [/quad|thigh|\blegs?\b/, 'quadriceps'], [/side abs|oblique/, 'obliques'], [/deep abs/, 'transverse-abdominis'], [/\babs?\b|\bcore\b/, 'rectus-abdominis'], [/rotator cuff/, 'infraspinatus-teres-minor'], [/rear delt/, 'posterior-deltoid'], [/side delt/, 'lateral-deltoid'], [/delt|shoulder/, 'anterior-deltoid'], [/serratus/, 'serratus-anterior'], [/chest|\bpecs?\b/, 'pectoralis-major'], [/lower back|spine/, 'erector-spinae'], [/mid back|upper back|rhomboid/, 'rhomboids'], [/trap|neck/, 'trapezius'], [/\blats?\b|back/, 'latissimus-dorsi'], [/tricep/, 'triceps-brachii'], [/brachioradialis/, 'brachioradialis'], [/forearm extensor/, 'forearm-extensors'], [/forearm|grip|wrist/, 'forearm-flexors'], [/bicep/, 'biceps-brachii'], [/brachialis/, 'brachialis']];
const TOOL = { Barbell: 'barbell', Dumbbells: 'dumbbell', 'EZ bar': 'ez-bar', 'Trap bar': 'trap-bar', Plates: 'plates', Cable: 'cable', Kettlebells: 'kettlebell', 'Smith machine': 'smith-machine', Bicycle: 'bicycle', Rings: 'rings', 'Resistance bands': 'resistance-band', 'Suspension straps': 'suspension-trainer' };
const GEAR = [[/leg curl/, 'leg-curl'], [/leg extension/, 'leg-extension'], [/hack squat/, 'hack-squat'], [/leg press/, 'leg-press'], [/abduct/, 'hip-abduction-machine'], [/adduct/, 'hip-adduction-machine'], [/hip thrust/, 'hip-thrust-machine'], [/seated calf/, 'seated-calf-raise-machine'], [/calf/, 'standing-calf-raise-machine'], [/pull.?down/, 'lat-pulldown-machine'], [/reverse fl|rear delt/, 'reverse-fly-machine'], [/butterfly|pec deck|\bfl(y|ies|ys)\b/, 'pec-deck'], [/chest press|bench press/, 'chest-press-machine'], [/shoulder press|overhead press|military/, 'shoulder-press-machine'], [/lateral raise/, 'plate-loaded-lateral-raise-machine'], [/shrug/, 'shrug-machine'], [/preacher/, 'preacher-curl-machine'], [/tricep/, 'tricep-extension-machine'], [/\bcurl/, 'bicep-curl-machine'], [/crunch/, 'ab-crunch-machine'], [/back extension/, 'back-extension-machine'], [/assist.*(pull|chin|dip)/, 'assisted-pullup-machine'], [/\bdips?\b/, 'dip-machine'], [/ski/, 'ski-erg'], [/stair|climb/, 'stair-climber'], [/elliptical/, 'elliptical'], [/bike|cycl|spin/, 'stationary-bike'], [/tread|\brun|walk|jog/, 'treadmill'], [/rowing|rower/, 'rower'], [/\brows?\b/, 'seated-row-machine']];
const OTHER = [[/battle|rope/, 'battle-rope'], [/sled|prowler/, 'sled'], [/sandbag/, 'sandbag'], [/slam/, 'slam-ball'], [/wall ball/, 'wall-ball'], [/medicine|med ball/, 'medicine-ball'], [/\bball\b/, 'stability-ball'], [/ab wheel|roll.?out/, 'ab-wheel'], [/wrist roller/, 'wrist-roller'], [/\bbox\b/, 'plyo-box']];
const FINER = [[/shrug/, 'trapezius'], [/deadlift/, 'erector-spinae'], [/reverse fl|rear delt|bent.?over lateral|face pull|reverse butterfl/, 'posterior-deltoid'], [/lateral|side raise|upright/, 'lateral-deltoid'], [/twist|side|oblique|wood.?chop/, 'obliques'], [/seated calf/, 'soleus'], [/reverse curl/, 'brachioradialis'], [/abduct/, 'gluteus-medius']];
const FINE = { trapezius: 'Back', 'erector-spinae': 'Back', 'posterior-deltoid': 'Shoulders', 'lateral-deltoid': 'Shoulders', obliques: 'Abs', soleus: 'Calves', brachioradialis: 'Forearms', 'gluteus-medius': 'Glutes' };
const first = (l, s) => (l.find(q => q[0].test(s)) || [])[1], gearOf = x => TOOL[x.eq] || (x.eq === 'Machine' ? first(GEAR, x.n.toLowerCase()) : x.eq === 'Misc' ? first(OTHER, x.n.toLowerCase()) : undefined);
const muscleOf = x => { const n = x.n.toLowerCase(), z = BYID.has(x.id) ? 0 : first(FINER.filter(q => FINE[q[1]] === x.mu), n); return z || (x.mu === 'Stretching' || x.mu === 'Cardio and conditioning' ? first(MUSCLE, (x.sub || '').toLowerCase()) || first(MUSCLE, n) : first(MUSCLE, (x.sub || '').toLowerCase()) || first(MUSCLE, (x.mu || '').toLowerCase()) || first(MUSCLE, n) || first(MUSCLE, guess(x.n).toLowerCase())); };
const plainOf = x => PLAINPIC[x.id] || muscleOf(x) || gearOf(x) || (x.mu === 'Cardio and conditioning' ? first(GEAR.slice(-7), x.n.toLowerCase()) || (x.eq === 'Machine' ? 'treadmill' : 'jump-rope') : x.mu === 'Stretching' ? 'hip-flexors' : x.eq === 'Machine' ? 'cable' : 'flat-bench');
/* Your own exercise with no twin in the list: the closest one with the same equipment, muscle and kind of movement, or none */
const MOVES = new Set('curl press row fly raise squat lunge pulldown pushdown extension deadlift crunch plank shrug thrust kickback dip pull push chin up step twist carry swing clean snatch jerk pullover abduction adduction stretch bridge front lateral reverse upright leg calf wrist run walk jump hold hang rollout sit stand good overhead'.split(' '));
const moveKey = s => { let w = tokens(s).replace(/\brear\b/g, 'reverse').replace(/\bside raise\b|\braise side\b/g, 'lateral raise').replace('crusher', '').replace('skull', 'extension').split(' ').filter(Boolean); if (w.includes('grip') && !w.includes('fly')) w = w.filter(q => q !== 'reverse'); if (w.includes('press')) w = w.filter(q => q !== 'overhead'); return { w, k: [...new Set(w.filter(q => MOVES.has(q)))].sort().join(' ') }; };
let NEARLIST = null;
function nearest(x) {
  if (!NEARLIST) NEARLIST = LIST.filter(y => PIC.has(y.id) || LOOK.has(y.id)).map(y => ({ y, ...moveKey(y.n) }));
  const m = moveKey(x.n), eq = /smith/i.test(x.n) && x.eq !== 'Bodyweight' ? 'Smith machine' : x.eq; let best = null, top = -99; if (!m.k || eq === 'Misc' || (eq === 'Cable' && /skull/i.test(x.n))) return null;      // Misc is anything from a sled to a towel
  for (const c of NEARLIST) if (c.y.eq === eq && c.y.mu === x.mu && c.k === m.k) { const hit = c.w.filter(q => m.w.includes(q)).length, s = hit * 3 - c.w.length - (PIC.has(c.y.id) ? 0 : .5); if (s > top) { top = s; best = c.y; } }
  return best && { p: PIC.get(best.id) || LOOK.get(best.id).p, same: false };
}
const ART = new Map();
function artOf(x) {
  if (PIC.has(x.id)) return { p: PIC.get(x.id), same: true }; if (LOOK.has(x.id)) return LOOK.get(x.id); if (BYID.has(x.id)) return {};
  const key = [x.eq, x.mu, x.n].join('|'); if (ART.has(key)) return ART.get(key);
  const k = x.eq + '|' + tokens(x.n), t = !/smith/i.test(x.n) || x.eq === 'Smith machine' || SAMEMOVE[k] ? SAMEMOVE[k] || (matches().get(k) || {}).id : 0, a = PIC.has(t) ? { p: PIC.get(t), same: true } : LOOK.get(t) || nearest(x) || {}; ART.set(key, a); return a;
}
const cell = (name, i, cols, lines) => { const per = cols * lines, j = i % per; return `<i style="background-image:url(pics/${name}${Math.floor(i / per) + 1}.webp);background-size:${cols * 100}% ${lines * 100}%;background-position:${r2(j % cols / (cols - 1) * 100)}% ${r2(Math.floor(j / cols) / (lines - 1) * 100)}%"></i>`; };
const plain = key => cell('extra', EXTRA.indexOf(key), 10, 10);
const thumb = (id, more = '', strict = false) => { const x = X(id), a = artOf(x); return `<i class="th" aria-hidden="true">${a.p && (a.same || !strict) ? cell('small', a.p.i, 19, 19) : plain(plainOf(x))}${more}</i>`; };      // strict: never a mere look-alike
const bigPic = x => {
  const p = picOf(x.id), box = (l, say) => `<div class="pics" role="img" aria-label="${esc(say)}">${l.map(c => `<i class="th">${c}</i>`).join('')}</div>`;
  if (p) return box([p.n, ...(p.two ? [p.n + 1] : [])].map(i => cell('big', i, 14, 13)), `Drawing of ${x.n}${p.two ? ', start and finish' : ''}`);
  const a = plainOf(x), m = !!muscleOf(x) && EXTRA.indexOf(a) < EXTRA.indexOf('ab-crunch-machine'), g = gearOf(x), two = g && g !== a, say = m ? two ? 'the muscle it works and what you use' : 'the muscle it works' : 'what you use'; return box([a, ...(two ? [g] : [])].map(plain), `Picture of ${say}`) + (m || g ? para(`We have no drawing of this exact exercise. This shows ${say}.`) : '');
};

/* ---------- choosing exercises ---------- */
const KIT = [['Barbell and rack', ['Barbell', 'EZ bar', 'Trap bar', 'Plates']], ['Dumbbells and bench', ['Dumbbells']], ['Cables', ['Cable']], ['Machines', ['Machine', 'Smith machine', 'Bicycle']], ['Pull-up bar', ['*bar', 'Rings']], ['Kettlebells', ['Kettlebells']], ['Bands and straps', ['Resistance bands', 'Suspension straps']]];
const kit = () => S.setup.equip || (S.setup.place === 'Home' ? ['Dumbbells and bench'] : KIT.slice(0, 5).map(k => k[0]));
function canUse(x, have = kit()) { const ok = e => KIT.some(k => have.includes(k[0]) && k[1].includes(e)); if (x.eq === 'Bodyweight') return !/pull-?up|chin-?up|hang|muscle-?up|toes.to.bar|lever|flag/i.test(x.n) || ok('*bar'); return x.eq === 'Misc' || ok(x.eq); }
const INPLAN = new Set(PLANS.flatMap(p => p.days.flatMap(d => d.ex.map(e => e.x))));
function usedCount() { const c = {}; for (const w of alive()) for (const e of w.ex) c[e.x] = (c[e.x] || 0) + 1; return c; }
function similar(id, n = 8) {
  const x = X(id), subs = new Set(x.sub.split(', ')), c = usedCount(), here = new Set(A ? A.w.ex.map(e => e.x) : []), have = kit();
  return [...LIST, ...S.custom].filter(y => y.id !== id && y.mu === x.mu && !here.has(y.id) && canUse(y, have)).map(y => { const s = y.sub.split(', '), hit = s.filter(q => subs.has(q)).length; return { y, a: hit / Math.max(subs.size, s.length), b: (y.k === x.k || (x.k === 'b' && y.k === 'a') ? 2 : 0) + (y.hi === x.hi ? 1 : 0) + (INPLAN.has(y.id) ? 2 : 0) + (c[y.id] ? 1 : 0) - y.n.length / 40 }; }).sort((p, q) => q.a - p.a || q.b - p.b).slice(0, n).map(q => q.y);
}
/* the same machine, cable or rack would be busy too: up to five that use something else come first, the same kind of movement before the rest, at most two with the same equipment */
const STATION = ['Machine', 'Cable', 'Smith machine', 'Barbell'];
function swaps(id) {
  const x = X(id), l = similar(id, 40); if (!STATION.includes(x.eq)) return l.slice(0, 8);
  const busy = y => y.eq === x.eq && (['Smith machine', 'Cable'].includes(x.eq) || (x.eq === 'Machine' ? gearOf(y) === gearOf(x) : Maker.slotOf(y) === Maker.slotOf(x))), kin = y => Maker.slotOf(y) && Maker.slotOf(y) === Maker.slotOf(x) ? 0 : 1, top = l.filter((y, i) => i < 24 && !busy(y)).sort((a, b) => kin(a) - kin(b)).filter((y, i, a) => a.slice(0, i).filter(z => z.eq === y.eq).length < 2).slice(0, 5); return [...top, ...l.filter(y => !top.includes(y))].slice(0, 8);
}
const norm = s => s.toLowerCase().normalize('NFKD').replace(/[^a-z0-9 ]+/g, ' ').replace(/ +/g, ' ').trim();
const HAY = new Map(), hay = x => { let h = HAY.get(x.id); if (!h) HAY.set(x.id, h = [norm(x.n), norm(`${x.n} ${x.eq} ${x.mu}`)]); return h; };
function search(q) {
  const f = norm(q), t = f.split(' ').filter(Boolean).map(w => w.length > 3 ? w.replace(/s$/, '') : w), c = usedCount(), have = kit();
  return [...S.custom, ...LIST].filter(x => t.every(w => hay(x)[1].includes(w))).map(x => [x, (f && hay(x)[0] === f ? 1000 : f && hay(x)[0].startsWith(f) ? 20 : 0) + Math.min(c[x.id] || 0, 30) * 3 + (INPLAN.has(x.id) ? 10 : 0) + (canUse(x, have) ? 5 : 0) - x.n.length / 30]).sort((p, q) => q[1] - p[1] || p[0].n.localeCompare(q[0].n)).map(p => p[0]);
}
/* the whole list, 60 at a time as it scrolls. p: q (words), eq and mu (the two filters) */
const found = p => search(p.q || '').filter(x => (!p.eq || x.eq === p.eq) && (!p.mu || x.mu === p.mu)), xrow = x => row('pickx', x.n, { x: x.id, v: x.id, sub: `${x.eq} · ${x.mu}` });
let LISTED = [], eye = null;
function listHtml(p) { const l = LISTED = found(p); p.n = p.n || 60; return l.length ? `<p class="cnt">${plural(l.length, 'exercise').replace(/^\d+/, commas)}</p>${l.slice(0, p.n).map(xrow).join('')}${l.length > p.n ? row('morex', 'Show more', { go: false }) : ''}` : `<h3 class="sub">We don't have that one.</h3>${para(p.eq || p.mu ? 'Try without a filter, or add your own.' : 'Add it in a few seconds.')}`; }
function moreX() { const b = $('[data-a=morex]'), p = P(); if (!b) return; const at = p.n; p.n += 60; b.insertAdjacentHTML('beforebegin', LISTED.slice(at, p.n).map(xrow).join('')); if (p.n >= LISTED.length) b.remove(); }
function watchMore() { if (eye) eye.disconnect(); const b = $('[data-a=morex]'); if (b && window.IntersectionObserver) { eye = new IntersectionObserver(l => { if (l.some(e => e.isIntersecting)) { moreX(); watchMore(); } }, { rootMargin: '900px' }); eye.observe(b); } }
const filters = p => { const all = [...S.custom, ...LIST], has = k => [...new Set(all.map(x => x[k]))].filter(Boolean), at = m => (MUOPT.indexOf(m) + 99) % 99, mus = has('mu').sort((a, b) => at(a) - at(b)); return `<div class="filt">${[['eq', 'Any equipment', has('eq').sort()], ['mu', 'Any muscle', mus]].map(([k, any, l]) => `<select data-l="${k}" class="${p[k] ? 'on' : ''}" aria-label="${k === 'eq' ? 'Equipment' : 'Muscle'}"><option value="">${any}</option>${l.map(v => `<option${v === p[k] ? ' selected' : ''}>${esc(v)}</option>`).join('')}</select>`).join('')}</div>`; };

/* ---------- screens ---------- */
/* ed: the set tile that is open for a change, a logged one (j) or one still to come (n). Its numbers are kept on Save, on opening another tile or on leaving the exercise; Back and Cancel drop them */
let ed = null;
const inHand = () => ed && ed.e === curE() ? ed.c : curE().cur;      // what the dials show
const unitWord = x => x.k === 's' ? 'seconds' : x.k === 'm' ? 'minutes' : 'reps', isHelp = (x, c) => x.k === 'a' || !!c.help || c.w < 0;
/* the weights the minus and plus buttons go through: the ones this exercise really has */
function stepsFor(e, help) {
  const x = X(e.x), key = mkey(e.x, A.w.g, e.m), l = e.u === unitOf(key) ? liftFor(key, range(e.x, e), sessions(key, A.w.t0)).w : Rules.weights(stepOf(x, e.u), { neg: true });
  return [...new Set([...(x.k === 'w' ? [] : [0]), ...l.filter(v => help ? v < 0 : v > 0).map(v => r2(Math.abs(v)))])].sort((a, b) => a - b);
}
function bump(f, up) {
  const e = curE(), x = X(e.x), c = inHand();
  if (f === 'r') { const q = x.k === 's' ? 5 : 1; c.r = clamp(up ? Math.floor((c.r || 0) / q) * q + q : Math.ceil((c.r || 0) / q) * q - q, q, 995); }
  else {
    const help = isHelp(x, c), l = stepsFor(e, help), w = c.w === null ? null : Math.abs(c.w), bar = x.eq === 'Barbell' ? (e.u === 'kg' ? 20 : 45) : 0;
    const v = w === null ? (up ? l.find(q => q >= bar) : undefined) : up ? l.find(q => q > w + 1e-9) : l.filter(q => q < w - 1e-9).pop(); if (v === undefined) return;
    c.w = help ? -v || 0 : v; if (x.k === 'b' && help) c.help = true;
  }
  e.ask = undefined; save('now'); fresh();
}
function fresh() {                                               // the numbers changed: only what depends on them is drawn again
  const e = curE(), x = X(e.x), c = inHand(), put = (id, v) => { const f = $(id); if (!f) return; if (document.activeElement !== f || num(f.value) !== num(v)) f.value = v; wide(f); };
  put('#fw', c.w === null ? '' : nf(c.w)); put('#fr', c.r ? nf(c.r) : ''); $('.trio').outerHTML = tiles(e, x); $('#why').innerHTML = under(e, x); $('#ask').innerHTML = ''; showBy(c.w);
}
const wide = f => { f.style.width = f.value ? Math.max(1.4, f.value.length + .3) + 'ch' : '5ch'; };
/* open tile: keep its numbers. False: they make no sense, and he was told */
function keepOpen(say) {
  if (!ed) return true; const { e, j, n, c } = ed, x = X(e.x), r = Math.round(c.r || 0), no = t => { if (say) { note(t); return false; } ed = null; return true; };
  if (!(r > 0) || r > 999) return no('Add the reps first.'); if (c.w !== null && Math.abs(c.w) >= 2000) return no('That weight does not look right.');
  const w = noLoad(x) ? (j === undefined ? 0 : e.sets[j].w) : x.k === 'w' ? (c.w > 0 ? c.w : null) : c.w || 0; ed = null;
  if (j === undefined) { if (w !== c.was.w || r !== c.was.r) (e.pre = e.pre || {})[n] = { w, r }; save('now'); return true; }
  const s = e.sets[j], by = w > 0 && canAdd(x) && okBy(c.by) ? c.by : undefined; if (w !== s.w || r !== s.r || by !== s.by) { s.w = w; s.r = r; if (by) s.by = by; else delete s.by; touched(A.w, e, A.w.ex.indexOf(e)); } return true;
}
/* one tile for every set: weight and reps in the fewest words */
const tileTxt = (x, w, r) => { if (noLoad(x) || w === null || (canAdd(x) && !w)) return `<b>${r || 0} ${x.k === 's' ? 'sec' : x.k === 'm' ? 'min' : 'reps'}</b>`; return `<b>${x.k !== 'a' && w > 0 && canAdd(x) ? '+' : ''}${nf(w)}${x.k === 'b' && w < 0 ? ' help' : ''}</b> <b>× ${r || 0}</b>`; };
function tiles(e, x) {
  const was = lastTime(e), next = real(e).length + 1, open = ed && ed.e === e ? ed : null, plan = e.sk || more(e) ? ahead(e) : [], out = []; let n = 0;
  const tile = (cls, v, name, w, r, old, say) => `<button class="t ${cls}" data-a="tile" data-v="${v}" aria-label="${name}, ${say}: ${esc(st(x, w, r, e.u))}.${old ? ` Last time ${esc(st(x, old.w, old.r, e.u))}.` : ''} Tap to change"${/\bon\b/.test(cls) ? ' aria-current="true"' : ''}><em>${name === 'Drop' ? name : ROMAN(+name.slice(4))}</em><span>${tileTxt(x, w, r)}</span>${old ? `<small><i>was</i> <i>${tileTxt(x, old.w, old.r).replace(/<\/?b>/g, '')}</i></small>` : ''}</button>`;
  e.sets.forEach((q, j) => { if (!q.d) n++; const on = open && open.j === j, c = on ? open.c : q; out.push(tile(`done${on ? ' on' : ''}`, 's' + j, q.d ? 'Drop' : `Set ${n}`, c.w, c.r, q.d ? null : was[n - 1], 'done')); });
  plan.forEach((q, i) => { const k = next + i, on = open ? open.n === k : i === 0, c = open && open.n === k ? open.c : q; out.push(tile(on ? 'on' : i === 0 ? 'nx' : '', 'n' + k, `Set ${k}`, c.w, c.r, was[k - 1], i ? 'to come' : 'now')); });
  const l = out.length, cols = l < 5 ? l : l === 5 || l === 6 || l === 9 ? 3 : 4; return `<div class="trio c${cols}${l > 4 ? ' many' : ''}" role="group" aria-label="Your sets">${out.join('')}</div>`;
}
function under(e, x) { if (ed && ed.e === e) return ed.j === undefined ? `Your numbers for set ${ROMAN(ed.n)}, for when you get there.` : e.sets[ed.j].d ? 'Changing your drop set.' : `Changing set ${ROMAN(e.sets.slice(0, ed.j + 1).filter(q => !q.d).length)}. It was ${esc(st(x, e.sets[ed.j].w, e.sets[ed.j].r, e.u))}.`; return reason(e); }
function dials(e, x) {
  const c = inHand(), help = isHelp(x, c), word = help ? `${e.u} help` : canAdd(x) ? `${e.u} added` : x.f & 2 ? `${e.u} each` : e.u, u = unitWord(x);
  const dial = (f, val, label, unit, less, plus) => `<div class="dl"><button data-a="bump" data-v="${f}|" aria-label="${less}">&minus;</button><div><input id="f${f}" data-f="${f}" inputmode="${f === 'w' ? 'decimal' : 'numeric'}" enterkeyhint="done" autocomplete="off" maxlength="6" aria-label="${label}" placeholder="${f === 'w' ? 'Weight' : 'Number'}" value="${val === null ? '' : nf(val)}" style="width:${val === null ? '5' : Math.max(1.4, nf(val).length + .3)}ch">${unit}</div><button data-a="bump" data-v="${f}|1" aria-label="${plus}">+</button></div>`;
  return (noLoad(x) ? '' : dial('w', c.w === null && canAdd(x) ? 0 : c.w, `Weight in ${e.u}`, x.k === 'b' ? `<button class="lnk in dd" data-a="helpt" aria-label="${word}. Tap to switch between added weight and help">${word}</button>` : `<small>${word}</small>`, help ? 'Less help' : 'Less weight', help ? 'More help' : 'More weight') + (canAdd(x) ? bySel('data-by="now"', ed && ed.e === e ? c.by : S.by[e.x], c.w) : '')) + dial('r', c.r || null, u, `<small>${u}${x.f & 1 ? ' each side' : ''}</small>`, `Fewer ${u}`, `More ${u}`);
}
/* the round pictures along the top */
const strip = () => `<div class="strip" role="group" aria-label="Exercises in this workout">${A.w.ex.map((e, i) => { const n = real(e).length, did = !e.sk && n > 0 && !more(e), on = i === A.i; return `<button class="cir${on ? ' on' : ''}${did ? ' did' : ''}${e.sk ? ' sk' : ''}${e.ss && A.w.ex[i + 1] ? ' ss' : ''}" data-a="jump" data-v="${i}"${on ? ' aria-current="step"' : ''} aria-label="${esc(X(e.x).n)}, ${e.sk ? 'skipped' : did ? 'done' : n ? `${n} of ${need(e)} sets done` : 'to come'}">${thumb(e.x, did ? '<u>&#10003;</u>' : e.sk ? '<u>&ndash;</u>' : '')}</button>`; }).join('')}<button class="cir plus" data-a="addmore" aria-label="Add an exercise">+</button></div>`;
function links() { const l = A.w.ex.filter(e => !e.sk), all = l.reduce((a, e) => a + Math.max(need(e), real(e).length), 0), ok = l.reduce((a, e) => a + real(e).length, 0); return `<div class="links${all > 18 ? ' lots' : ''}" role="img" aria-label="${ok} of ${plural(all, 'set')} done">${Array.from({ length: all }, (_, i) => `<i${i < ok ? ' class="f"' : ''}></i>`).join('')}</div>`; }
const lastIn = i => i !== undefined && A.w.ex[i] && A.w.ex[i].sets.length > 0, undoAt = () => lastIn(A.un) ? A.un : lastIn(A.i) ? A.i : -1;      // where Undo and Drop set look for the latest set
const dropAt = () => { const i = undoAt(); return i >= 0 && X(A.w.ex[i].x).k === 'w' ? i : -1; };
const askLine = (q, ...b) => `<div class="ask"><span>${esc(q)}</span><i>${b.join('')}</i></div>`;
function quietLine(e, x) {
  const key = mkey(e.x, A.w.g, e.m), none = !real(e).length;
  if ((x.k === 'b' || x.k === 'a' || (canAdd(x) && inHand().w > 0)) && bwNow(e.u) === null) return askLine('What do you weigh?', lnk('askbw', 'Tap to add'));
  if (e.odd === 'ask') return askLine('Different machine or gym?', lnk('oddyes', 'Yes', 'now'), lnk('oddno', 'No', 'now'));
  const pend = none && lastOdd(e.x, A.w.g, e.m); if (pend) return askLine('Last time looked very different. Different machine or gym?', lnk('oddyes', 'Yes', pend.id), lnk('oddno', 'No', pend.id));
  if (none && e.tg && ['up', 'climb', 'climbmax', 'expect', 'top', 'toobig'].includes(e.tg.k) && perGym(x)) { const l = (S.mach[key] && S.mach[key].list) || [], w = Math.abs(e.cur.old.w); if (!l.some(v => x.k === 'a' ? v < w : v > w)) return askLine('What is the next weight up?', lnk('asknext', 'Tap to add')); }
  if (A.ask) return askLine('Anything in your way?', lnk('restok', 'All good'), lnk('restoff', "Something's off"));
  return '';
}
function lastOdd(id, g, m) { const f = q => q.x === id && (q.m || 0) === (m || 0), w = W.filter(q => !q.del && q.ex.some(f) && (!perGym(X(id)) || q.g === g)).sort((a, b) => b.t0 - a.t0)[0]; return w && w.ex.some(q => f(q) && q.odd === 'ask') ? w : null; }
const EQOPT = ['Machine', 'Cable', 'Barbell', 'Dumbbells', 'Kettlebells', 'Smith machine', 'EZ bar', 'Bodyweight', 'Resistance bands', 'Misc'], MUOPT = ['Chest', 'Back', 'Shoulders', 'Quads', 'Hamstrings', 'Glutes', 'Calves', 'Biceps', 'Triceps', 'Forearms', 'Abs', 'Lower back', 'Inner thighs', 'Neck', 'Cardio and conditioning', 'Stretching'], WHAT = [['w', 'Weight and reps'], ['r', 'Reps only'], ['s', 'Seconds'], ['m', 'Minutes'], ['b', 'Body weight, plus or minus']];
const planCard = (p, on, extra) => `<button class="feat ${on ? 'on' : ''}" data-a="cardplan" data-v="${p.id}" aria-pressed="${!!on}"><span><h3>${p.title}</h3><em>${esc(p.line)}${p.at === 'gym' && p.id !== 'first-stone' ? " Best if you've lifted before." : ''}${extra ? ' ' + esc(extra) : ''}</em><small>${p.name} plan</small></span>${TICK(on, 38)}</button>`;
function fitting(days) {
  const pl = S.setup.place, out = PLANS.filter(p => p.at === 'gym' ? pl !== 'Home' && p.days.length === days : pl !== 'Gym').map(p => ({ p }));
  if (pl !== 'Home' && days > 2 && !alive().length) out.push({ p: PLANS[0], x: 'Start with 2 days.' });
  if (days !== 3) for (const o of out) if (o.p.at === 'home') o.x = 'This one has 3 workouts. Do them in order, whenever you train.';
  return out;
}
const KINDS = [['full', 'Full body', 'Everything, every workout. Two days in a row? The second goes lighter.'], ['upper', 'Upper / lower', 'Upper body one day, legs the next. Good for 4 days.'], ['push', 'Push / pull', '3 days: push, legs, pull. Other days: push, then pull, with legs in both.'], ['split', 'Body part split', 'One or two areas a day, such as chest or legs.']];
const EXP = [['new', 'New', 'Less than 6 months'], ['while', 'A while', '6 months to 2 years'], ['years', 'Years', 'More than 2 years']], LEN = [[45, '45 minutes'], [60, '1 hour'], [75, '1 hour 15']];
function lately() { const l = alive(), end = l.reduce((a, w) => Math.max(a, w.t0), 0) - 365 * DAY, c = {}; for (const w of l) if (w.t0 >= end) for (const e of w.ex) if (real(e).length) c[e.x] = (c[e.x] || 0) + 1; for (const k in c) if (c[k] < 3) delete c[k]; return c; }      // done 3 or more times in the last year of training
/* Muscle focus in Make my plan: F focus, L light, S skip; a muscle left out of the list is neutral. Null: never chosen */
const MUSCLES = ['Chest', 'Back', 'Shoulders', 'Biceps', 'Triceps', 'Quads', 'Hamstrings', 'Glutes', 'Calves', 'Abs'], FOCUS = { F: 'Focus', L: 'Light', S: 'Skip' }, MOSTF = 3, MOSTS = 4, howMany = (f, k) => Object.values(f).filter(q => q === k).length;
const okFocus = f => { const o = {}; for (const m of MUSCLES) { const k = f && Object.hasOwn(f, m) ? f[m] : ''; if (['F', 'L', 'S'].includes(k) && !(k === 'F' && howMany(o, k) >= MOSTF) && !(k === 'S' && howMany(o, k) >= MOSTS)) o[m] = k; } return o; };
const focusLine = f => Object.keys(FOCUS).map(k => { const l = MUSCLES.filter(m => f && f[m] === k); return l.length ? `${FOCUS[k]}: ${l.join(', ')}` : ''; }).filter(Boolean).join(' / ');
const focusScreen = p => { const was = S.setup.focus; return small('Muscle focus', `<div class="bal">${btn('mkbalanced', `Balanced (All neutral)${was && !Object.keys(was).length ? '<span>Last time</span>' : ''}`, 'steel')}</div>` + para('Or tap a muscle to change it. Focus does more sets, early in the workout. Light does a few. Skip leaves it out. Your workouts do not get longer.') + MUSCLES.map(m => { const k = p.focus[m]; return row('mkfocus', m, { v: m, go: false, cls: k ? 'f' + k : '', em: FOCUS[k] || 'Neutral', sub: k && was && was[m] === k ? 'Last time' : '' }); }).join('') + GROW + `<div class="stick">${howMany(p.focus, 'F') >= MOSTF ? '<p class="calm">That is 3 to focus on, the most that fits. The rest still get their share.</p>' : ''}${btn('mkgo', 'Make my plan')}</div>`); };
const chance = a => () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t ^= t + Math.imul(t ^ t >>> 7, 61 | t); return ((t ^ t >>> 14) >>> 0) / 4294967296; };      // the same seed gives the same plan, so the plan shown is the plan used
const makeDays = (days, exp, len, kind, seed, avoid, focus) => { const have = kit(); return Maker.make({ days, exp, len, kind, focus, have, rnd: seed === undefined ? null : chance(seed), avoid, list: [...LIST, ...S.custom], can: x => canUse(x, have), fam: lately(), secs: secsOf, base: BASE }); };
/* the gladiator: which muscles a day works, from each exercise's own muscle words. Main: its first muscle and any other of the same muscle group. The rest help. */
const REGION = [[/shin|ankle/, 'shin'], [/calf|calves/, 'calf'], [/inner thigh/, 'inner'], [/hip flexor/, 'hipf'], [/glute|hip/, 'glute'], [/hamstring/, 'ham'], [/quad/, 'quad'], [/side abs/, 'obl'], [/\babs\b/, 'abs'], [/rotator cuff|rear delt/, 'rear'], [/side delt/, 'side'], [/front delt/, 'front'], [/shoulder/, 'front side rear'], [/chest/, 'chest'], [/lower back/, 'low'], [/mid back|upper back/, 'mid'], [/trap|neck/, 'traps'], [/lats/, 'lats'], [/back/, 'lats mid'], [/tricep/, 'tri'], [/brachioradialis|forearm|grip/, 'fore'], [/bicep|brachialis/, 'bi']];
const REGNAME = { traps: ['Traps', 'Back'], front: ['Shoulders', 'Shoulders'], side: ['Shoulders', 'Shoulders'], rear: ['Shoulders', 'Shoulders'], chest: ['Chest', 'Chest'], lats: ['Back', 'Back'], mid: ['Back', 'Back'], low: ['Lower back', 'Lower back'], abs: ['Abs', 'Abs'], obl: ['Side abs', 'Abs'], bi: ['Biceps', 'Biceps'], tri: ['Triceps', 'Triceps'], fore: ['Forearms', 'Forearms'], glute: ['Glutes', 'Glutes'], ham: ['Hamstrings', 'Hamstrings'], quad: ['Quads', 'Quads'], inner: ['Inner thighs', 'Inner thighs'], calf: ['Calves', 'Calves'], shin: ['Shins', 'Calves'], hipf: ['Front of hips', ''] };
function worked(ids) {
  const main = new Set(), help = new Set();
  for (const id of ids) { const x = X(id); (x.sub || x.mu || '').toLowerCase().split(', ').forEach((s, i) => { for (const r of (first(REGION, s) || '').split(' ')) if (r) (i === 0 || REGNAME[r][1] === x.mu ? main : help).add(r); }); }
  for (const r of main) help.delete(r); return { main: [...main], help: [...help] };
}
/* one half of the body, front and back; the other half is its mirror */
const HALF = 'M50 24H54.5L55 29C58 32 66 32 70 34C76 36 78 42 78 49C81 56 82 65 82 73C86 81 87 90 86 98L88 105C88 111 83 111 82 106L81 98C77 90 75 82 75 74C72 68 70 60 69 53C68 64 63 74 62 84C64 92 67 98 68 106C70 122 67 138 64 148C67 156 67 166 63 176L60 190L65 196H53L54 188C51 176 51 162 53 150C51 136 51 120 50 108Z';
const FOREARM = 'M75.7 76C78 74.5 81 74.5 82 76.5C85 83 86 90 85 96L81.5 96.5C78 89 76 82 75.7 76Z';
const PARTS = [{ traps: 'M55.5 29.5C59 32.5 63 32.5 67 34.3L57 36.5C56 34 55.5 32 55.5 29.5Z', chest: 'M50.8 39.5C57 36 64 37 67.5 42C69 49 63 54 57 54C53 54 51 52 50.8 50Z', front: 'M66.5 36C71 35 74 37 74.7 41C74.5 46 72.5 50 70 51.5C69.5 46 68.5 40 66.5 36Z', side: 'M75.8 39.5C77.6 42 78 47 77.4 52C76 53.8 73.5 54 71.8 53C75 49 76.3 45 75.8 39.5Z', bi: 'M71.3 56C74 55 77 55 78.5 56C80 62 80.2 68 79.5 72.5C76.5 73 75.5 71 74.5 69C73 65 71.3 61 71.3 56Z', fore: FOREARM, abs: 'M50.8 57H57.2C57.6 60 57.3 63 57 65.3H50.8ZM50.8 66.7H57V74.5H50.8ZM50.8 76H57C57.6 82 57 87 55.5 91H50.8Z', obl: 'M58.8 56.5C62 55.5 65 54 67.3 52C67 62 62 74 60.7 84C61 88 61.4 90 61 91H58.4C59 80 58.3 68 58.8 56.5Z', hipf: 'M58 98.5H65.3C66 101 66.4 102.5 66.6 104.5C63 103 59 103.5 56.6 105.5Z', quad: 'M57.2 107C61 104.5 65 105 67.1 108C68.5 122 66 136 62.5 145C60 147 57.5 146 56.3 143C54.5 132 54.5 118 57.2 107Z', inner: 'M51.4 113L55.2 108.5C53.3 117 52.9 127 54.2 138C52.6 131 51.8 122 51.4 113Z', shin: 'M56 152C60 150 63 152 64 158C64.5 168 61 178 59 186H56.5C55 174 54.5 162 56 152Z' },
  { traps: 'M50.8 27H54C56 31.5 62 33.5 67 35C60 39 55 47 50.8 62Z', rear: 'M68.5 36C74 35.5 77 40 77.7 46C78 50 77 52.5 75 53.5C72 49 69.5 43 68.5 36Z', mid: 'M58 46.5C61.5 43 65 41.5 68.5 43.5C70 47 70.5 50 70 52.5C64 52.5 58 55 54 60C54.5 55 55.8 50.5 58 46.5Z', lats: 'M54 62.5C58 57 63 55.5 67.7 54.5C67.5 65 63.5 74 61.2 82C57 80 53.3 74 51.8 67.5Z', low: 'M50.8 70C52.5 77 56 82 60.7 84.5L61 91H50.8Z', tri: 'M71.8 55.5C75 56.3 78 54.5 78.9 52.5C81 60 81.2 67 80.2 72.5C77 73 75.7 71 74.7 68C73.5 64 72 60 71.8 55.5Z', fore: FOREARM, glute: 'M50.8 99C57 97.5 64 98 66.3 102C69 110 65 118 59 118C54 118 51 114 50.8 108Z', ham: 'M53 121C58 121 64 120 67.3 116.5C67.8 128 65 138 62.5 146C60 144 57 144 54.5 147C53 138 52 130 53 121Z', calf: 'M54.5 151C57 149 61 149 63 151C66 158 65.5 167 62 174C60 171 57 171 55 175C52 167 52.5 158 54.5 151Z' }];
const HELM = ['<path class="crest" d="M33 14C35-3 65-3 67 14C59 6 41 6 33 14Z"/><path class="helm" d="M40 21C38 5 62 5 60 21L58 29L52 25V17H48V25L42 29Z"/><path class="slit" d="M42 15.5C45 13.5 48 14 49 16.500V26H51V16.5C52 14 55 13.5 58 15.5L57 18.5H43Z"/>', '<path class="crest" d="M33 14C35-3 65-3 67 14C59 6 41 6 33 14Z"/><path class="helm" d="M40 20C38 5 62 5 60 20L62 28C55 25 45 25 38 28Z"/>'];
function gladiator(ids) {
  const { main, help } = worked(ids), on = r => main.includes(r) ? 'main' : help.includes(r) ? 'help' : '', names = l => [...new Set(l.map(r => REGNAME[r][0]))], a = names(main), b = names(help).filter(n => !a.includes(n)); if (!a.length) return '';
  const side = k => { const h = `<path class="body" d="${HALF}"/>` + Object.entries(PARTS[k]).map(([r, d]) => `<path data-m="${r}" class="${on(r)}" d="${d}"/>`).join(''); return `<svg viewBox="10 0 80 198" aria-hidden="true">${h}<g transform="matrix(-1 0 0 1 100 0)">${h}</g>${HELM[k]}<path class="helm" d="M38 92.500H62L62.800 97H37.200Z"/>${k ? '' : '<path class="cloth" d="M44.500 97H55.500L52 112H48Z"/>'}</svg>`; };
  return `<div class="glad" role="img" aria-label="Works ${esc(a.join(', '))}.${b.length ? ` Also ${esc(b.join(', '))}.` : ''}">${side(0)}${side(1)}<p><b>${esc(a.join(', '))}</b>${b.length ? `<small>Also: ${esc(b.join(', '))}</small>` : ''}</p></div>`;
}
/* a plan, one day at a time. p.d: the day on show; tabs and sideways swipes change it */
function dayView(days, p) {
  const i = p.d = clamp(p.d || 0, 0, days.length - 1), d = days[i];
  return `<div class="pv" data-days="${days.length}"><div class="dtabs"${days.length > 1 ? '' : ' hidden'} role="tablist" aria-label="Days">${days.map((q, k) => `<button role="tab" data-a="pday" data-v="${k}" class="${k === i ? 'on' : ''}" aria-selected="${k === i}">${esc(q.short || q.name)}</button>`).join('')}</div><h3 class="sub">${esc(d.name)}</h3>${para(`${plural(d.ex.length, 'exercise')}, about ${minutesOf(d)} minutes`)}${gladiator(d.ex.map(e => e.x))}${d.ex.map((e, j) => `<div class="${brk(d.ex, j)}">${row('how', X(e.x).n, { x: e.x, v: e.x, sub: lineTxt(e) })}</div>`).join('')}</div>`;
}
const QUICK = '<button class="feat" data-a="quick"><span><h3>Quick start</h3><em>New to lifting? Just pick your days.</em></span></button>';
const planBtns = (use, later, v = '') => `<div class="stick">${btn(use, 'Use this plan', 'hot', v)}${later ? quiet(lnk(later, 'Save it for later', v)) : ''}</div>`;
/* plans kept for later. The same plan never goes in twice; one that shares its number with another (not: the plan taking over) gets its own */
const planTxt = q => JSON.stringify([q.name, q.title || '', q.days.map(d => [d.name, d.ex])]);
function keepPlan(plan, not) { if (S.saved.some(q => planTxt(q) === planTxt(plan))) return; const q = copyOf(plan); q.fix = 1; if (q.id === not || S.saved.some(z => z.id === q.id)) q.id = q.id.slice(0, 40) + '-' + uid(); S.saved.push(q); }
const later = plan => { keepPlan(plan); save('state'); root(S.plan ? 'yourplan' : 'choose', 'saved'); note('Saved. It waits here until you want it.'); }, savedRow = () => S.saved.length ? row('go', 'Saved plans', { v: 'saved', sub: `${plural(S.saved.length, 'plan')} waiting` }) : '';
function adopt(plan, days, sure) { if (S.plan && !sure) return go('replace', { plan, days }); if (S.draft && S.draft.id === plan.id) S.draft = null; plan = copyOf(plan); plan.fix = 1; S.saved = S.saved.filter(q => q.id !== plan.id); if (S.plan && planTxt(S.plan) !== planTxt(plan)) keepPlan(S.plan, plan.id); S.plan = plan; S.pos = 0; S.easy = 0; if (days) S.setup.days = days; save('state'); home(); }      // never replaces a plan without asking
const restOpts = [30, 45, 60, 75, 90, 105, 120, 150, 180, 210, 240, 300, 360].map(s => [s, mins(s)]);
const sw = (a, label, on, sub) => `<button class="row ${on ? 'on' : ''}" role="switch" aria-checked="${!!on}" data-a="toggle" data-v="${a}"><span>${label}${sub ? `<small>${sub}</small>` : ''}</span><i class="sw"><i></i></i></button>`;
const setrow = (label, control, sub) => `<div class="row"><span>${label}${sub ? `<small>${sub}</small>` : ''}</span>${control}</div>`;
const exFor = p => p.wid === 'now' ? A.w : W.find(w => w.id === p.wid);
const setButtons = (w, i, wid) => w.ex[i].sets.map((s, j) => `<button class="setb" data-a="editset" data-v="${wid}|${i}|${j}">${esc(st(X(w.ex[i].x), s.w, s.r, w.ex[i].u))}${byTxt(s)}${s.d ? ' (drop)' : ''}</button>`).join('');
const target = p => p.own ? S.draft : S.plan, brk = (l, j) => l[j].ss || (j && l[j - 1].ss) ? 'brk' : '';
const isoDay = t => { const d = new Date(t); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
const shortName = w => { const p = S.plan && w.pid === S.plan.id && w.day !== undefined && S.plan.days[w.day]; return p && p.short ? p.short : (w.name || nameOf(w)).split(/[ ,]/)[0]; };
const mineHtml = q => { const t = norm(q), l = allKeys().filter(k => norm(keyName(k)).includes(t)); return l.length ? l.slice(0, 80).map(k => { const x = X(keyParts(k).x), s = sessions(k), z = s[s.length - 1]; return row('anex', keyName(k), { x: x.id, v: k, em: z ? st(x, z.w, z.r, unitOf(k)) : '' }); }).join('') : para(q ? "We don't have that one." : 'Log one workout and it will show up.'); };
function rangeRow(id, r, x, label) { if (x.k === 'm') return ''; const o = x.k === 's' ? [5, 10, 15, 20, 30, 45, 60, 90, 120, 180] : Array.from({ length: 20 }, (_, i) => i + 1), add = v => (o.includes(v) ? o : [...o, v].sort((a, b) => a - b)).map(q => [q, q]); return setrow(x.k === 's' ? 'Seconds' : label, `<span class="nw">${sel('rlo:' + id, r.lo, add(r.lo), 'From')} to ${sel('rhi:' + id, r.hi, add(r.hi), 'To')}</span>`); }
function md(t) {
  const inl = s => esc(s).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>').replace(/\*(.+?)\*/g, '<i>$1</i>'); let out = '', list = '';
  const close = () => { if (list) { out += `</${list}>`; list = ''; } };
  for (const l of t.split('\n')) { const u = l.match(/^- (.+)/), o = l.match(/^\d+\. (.+)/), k = u ? 'ul' : o ? 'ol' : ''; if (k) { if (list !== k) { close(); out += `<${k}>`; list = k; } out += `<li>${inl((u || o)[1])}</li>`; } else { close(); if (l.trim()) out += `<p>${inl(l)}</p>`; } } close(); return out;
}

const SCREEN = {
  add: () => `<div class="scr sm"><div class="mid">${LOGO(120)}</div><h2>Keep Iron Gauntlet on your home screen</h2>${para('It opens like an app and works without a signal.')}${ANDROID ? '' : setrow('iPhone', '', 'Tap Share, then Add to Home Screen. No Share? Tap the three dots first. Leave Open as Web App on. Opened from a message? Open this page in Safari first.')}${IOS ? '' : setrow('Android', '', 'Tap Install. Not there? Open the browser menu, then Add to Home screen.')}${para('Open it from your home screen from now on. Your log lives there.')}${GROW}${installEvt ? btn('install', 'Install') : ''}${IOS ? '' : quiet(lnk('stay', 'Carry on in the browser'))}</div>`,
  first: () => `<div class="scr first"><div class="mid">${LOGO(218)}<h2>Iron Gauntlet</h2><p>Stronger, one plate at a time.</p></div>${btn('start', 'Start training')}${btn('go', 'Bring in my history', 'ghost', 'import')}<small>No account needed.${S.hideSafety ? '' : ' Train at your own risk.'}</small>${S.hideSafety ? '' : quiet(lnk('hide', 'Hide this'))}</div>`,
  setup: p => {
    const q = p.q || 0, n = p.solo ? '' : `Question ${q + 1} of 4. `, s = S.setup; let t, b;
    if (q === 0) { t = 'Where do you train?'; b = para(n) + ['Gym', 'Home', 'Both'].map(v => row('place', v, { v, go: false, pressed: s.place === v })).join(''); }
    if (q === 1) { t = 'What can you use?'; b = para(n + 'Tick what you have. You can change this later.') + KIT.map(k => row('kit', k[0], { v: k[0], go: false, pressed: kit().includes(k[0]) })).join('') + row('nokit', 'No equipment, just me', { go: false, pressed: !kit().length }); }
    if (q === 2) { t = 'How many days suit you?'; b = para(n + 'Pick what you will really do.') + `<div class="days">${[2, 3, 4, 5].map(d => `<button data-a="days" data-v="${d}" class="${s.days === d ? 'on' : ''}" aria-pressed="${s.days === d}" aria-label="${d} days">${d}</button>`).join('')}</div>`; }
    if (q === 3) { t = 'Pounds or kilograms?'; b = para(n) + [['lb', 'Pounds (lb)'], ['kg', 'Kilograms (kg)']].map(v => row('unit', v[1], { v: v[0], go: false, pressed: S.set.unit === v[0] })).join(''); }
    return small(t, b + GROW + btn('setupnext', 'Next'));
  },
  ready: () => small("You're ready", para("Start light; we'll find your level together.") + QUICK + GROW + btn('make', 'Make my plan') + quiet(lnk('tab', 'Pick a ready-made plan', 'Plans'), lnk('lift', 'Just start lifting')), { noback: true }),
  import: p => small('Bring in my history', para('Choose the file you saved from this app or another one. Bringing in the same file twice adds nothing twice.') + (p.fail ? `<h3 class="sub">We couldn't read that file.</h3>${para(p.fail)}${quiet(lnk('sendfile', 'Send it to us'))}` : '') + GROW + btn('file', 'Choose a file')),
  imported: () => {
    const i = imp; return small(i.n ? `${plural(i.n, 'workout')} ${i.n === 1 ? 'is' : 'are'} in` : i.copy ? 'Your copy is in' : 'Nothing new in that file', (i.n ? '' : para('Every workout in it was already here.')) + (i.n && i.tro ? para(`Your history earned ${plural(i.tro, 'trophy')}.`) : '') + (i.plan ? row('usePlan', i.copy ? 'Use the plan and settings from this copy' : 'Carry on with your last plan', { go: false, sub: i.copy ? (i.plan.name ? `${i.plan.name} plan` : '') : `${plural(i.plan.days.length, 'workout')} a week`, pressed: i.usePlan }) : '') + (i.ranges ? para('Your rep ranges follow what you already do. You can change any of them in your plan.') : '') + GROW + btn('carry', 'Carry on'), { noback: true });
  },
  today: () => {
    const scr = (top, bottom) => `<div class="scr tabs">${top}${GROW}${bottom}${tabs('Today')}</div>`, card = (cls, a, v, name, sub, on, tag) => `<button class="wk ${cls}" data-a="${a}" data-v="${v}">${TICK(on, 30)}<span><b>${esc(name)}</b><small>${esc(sub)}</small></span>${tag ? `<em>${tag}</em>` : ''}</button>`;
    const open = A && card('next', 'keep', '', A.w.name || 'Your workout', `${A.w.ex.filter(e => real(e).length).length} of ${plural(A.w.ex.length, 'exercise')} done`, false, 'Open');
    if (!S.plan) return A ? scr(`<h2 class="top">Today</h2><p class="lead">Your workout is still open.</p><div class="week">${open}</div>`, btn('keep', 'Keep going')) : scr('<div class="mid c"><h2>No plan yet</h2><p class="lead">Pick one, or just start lifting.</p></div>', btn('tab', 'Pick a plan', 'hot', 'Plans') + quiet(lnk('lift', 'Just start lifting')));
    const m = weekDone(), n = S.plan.days.length, nx = A ? -1 : nextUp(), mine = A && A.w.pid === S.plan.id ? A.w.day : -1, wd = weekDays(), g = goal(), now = wd.some(w => dayNo(w.t0) === today());
    const line = A ? 'Your workout is still open.' : nx < 0 ? 'All done this week. Rest counts.' : m.size >= n ? `${wd.length} of ${g} workouts done.` : wd.length >= g ? `${plural(wd.length, 'workout')} done, as planned. Rest counts.` : `${m.size} of ${n} done.${now ? ' Rest today if you like.' : ''}`;
    return scr(`<h2 class="top">This week</h2><p class="lead">${line}${S.easy > Date.now() ? ' Easy week.' : ''}</p><div class="week">${A && mine < 0 ? open : ''}${S.plan.days.map((d, i) => i === mine ? open : card(i === nx ? 'next' : m.has(i) ? 'did' : '', 'otherday', i, d.name, m.has(i) ? `Done ${onDay(m.get(i))}` : `${plural(d.ex.length, 'exercise')}, about ${minutesOf(d)} minutes`, m.has(i), i === nx ? 'Next' : '')).join('')}</div>`, A ? btn('keep', 'Keep going') : quiet(lnk('lift', 'Just start lifting')));
  },
  todays: p => { const i = p.i ?? weekOrder()[0], d = S.plan.days[i], t = weekDone().get(i); return small(d.name, para(`${plural(d.ex.length, 'exercise')}, about ${minutesOf(d)} minutes${t ? `. Done ${onDay(t)}` : ''}.`) + d.ex.map((e, j) => `<div class="${brk(d.ex, j)}">${row('how', X(e.x).n, { x: e.x, v: e.x, sub: lineTxt(e) })}</div>`).join('') + GROW + `<div class="stick">${para(A ? 'Another workout is still open. Finish that one first.' : t ? 'Ready to do it again?' : 'Ready?')}${A ? btn('keep', 'Keep going') : btn('work', 'Start workout', 'hot', i)}</div>`); },
  ex: () => {
    const e = curE(), x = X(e.x), rg = range(e.x, e), open = ed && ed.e === e, doing = open || more(e), mate = e.ss && A.w.ex[A.i + 1], nx = nextIndex(), un = undoAt(), n = need(e), bar = resting() && S.set.timer;
    const main = open ? btn('edsave', ed.j === undefined ? `Save set ${ROMAN(ed.n)}` : 'Save change') : doing ? btn('done', `Done, set ${ROMAN(real(e).length + 1)}`) : nx >= 0 ? btn('next', `<i>Next: ${esc(X(A.w.ex[nx].x).n)}</i>`) : A.free ? btn('next', 'Next exercise') : btn('finish', 'Finish workout');
    return `<div class="wo"><header><button class="lnk" data-a="back" aria-label="Back">&lsaquo; Back</button><div class="brand"><img src="icons/icon.svg" alt="" width="22" height="22">IRON GAUNTLET</div><button class="lnk" data-a="finishq">Finish</button></header>${strip()}${links()}<div class="key" aria-hidden="true"></div>
<div class="body"><h2>${esc(x.n)}</h2><div class="meta"><button data-a="go" data-v="setcount" aria-label="${plural(n, 'set')}. Tap to change how many"><b>${plural(n, 'set')}</b></button>${x.k === 'm' ? '' : `<button data-a="aim" aria-label="Target ${rangeTxt(x, rg)}. Tap to change"><b>${x.k === 's' ? `${loHi(rg)} sec` : plural2(loHi(rg), 'rep')}</b></button>`}<button data-a="go" data-v="more" aria-label="Swap, skip, how to">Swap, skip, how to <span aria-hidden="true">&#8943;</span></button></div>${mate && !mate.sk ? `<p class="mate">Then straight to ${esc(X(mate.x).n)}</p>` : ''}
${tiles(e, x)}${doing ? `${dials(e, x)}<p class="rs" id="why">${under(e, x)}</p>` : `<p class="rs" id="why">${e.sk ? 'Skipped. It never counts against you.' : real(e).length > 1 ? `All ${real(e).length} sets are done.` : 'This one is done.'}${e.sk ? '' : ' Tap a set to change it.'}</p>`}${open ? '' : quietLine(e, x)}<div class="quiet">${open ? lnk('edcancel', 'Cancel') : (e.sk ? lnk('unskip', 'Do it after all') : lnk('addset', '+ Add a set')) + (un < 0 ? '' : lnk('undo', un !== A.i ? 'Undo last set' : e.sets[e.sets.length - 1].d ? 'Undo drop set' : `Undo set ${ROMAN(real(e).length)}`))}</div></div>
<div class="foot"><div id="ask">${e.ask && !open ? askLine(e.ask, lnk('askyes', 'Yes'), lnk('askfix', 'Fix it')) : ''}</div>${bar ? `<div class="bar"><span id="resth">Rest</span><b id="clock"></b><span><button class="lnk" data-a="plus30" aria-label="Add 30 seconds">+30s</button><button class="lnk" data-a="skiprest" aria-label="Skip rest">Skip</button></span><i id="drain"></i></div>` : ''}${main}</div></div>`;
  },
  finishq: () => { const l = A.w.ex.filter(more).length, some = A.w.ex.some(e => e.sets.length); return small(some ? 'Finish now?' : 'Nothing logged yet', para(some ? `${plural(l, 'exercise')} still ${l === 1 ? 'has' : 'have'} sets to do. Leaving them out never counts against you.` : 'If you stop now, there is nothing to save.') + btn('finish', some ? 'Finish workout' : 'Stop this workout') + quiet(lnk('shut', 'Keep going')), { noback: true }); },
  setcount: () => { const e = curE(), lo = fewest(), hi = Math.min(10, Math.max(6, lo + 1)), g = linked(A.i); return small('How many sets?', para(`${g.map(q => X(q.x).n).join(' and ')}. For this workout only. Your plan stays the same.`) + `<div class="nums">${Array.from({ length: hi - lo + 1 }, (_, i) => lo + i).map(n => `<button data-a="setn" data-v="${n}" class="${n === need(e) ? 'on' : ''}" aria-pressed="${n === need(e)}" aria-label="${plural(n, 'set')}">${n}</button>`).join('')}</div>` + (real(e).length ? para(`You have logged ${plural(real(e).length, 'set')}. Logged sets always stay.`) : '')); },
  aim: p => { const x = X(curE().x), u = x.k === 's' ? 'seconds' : 'reps', all = x.k === 's' ? [5, 10, 15, 20, 30, 45, 60, 90, 120, 180] : Array.from({ length: 20 }, (_, i) => i + 1), l = [...new Set([...all, p.lo, p.hi])].sort((a, b) => a - b), s = (k, t) => setrow(t, `<select data-g="${k}" aria-label="${t}, ${u}">${l.map(v => `<option value="${v}" ${v === p[k] ? 'selected' : ''}>${v}</option>`).join('')}</select>`); return small(x.k === 's' ? 'Seconds to aim for' : 'Reps to aim for', para(`${x.n}. We remember this for every workout, and your suggestions follow it.`) + s('lo', 'From') + s('hi', 'To') + para('Want one number? Pick it in both.') + GROW + btn('aimsave', `Aim for ${loHi(p)} ${p.hi === 1 ? 'rep' : u}`, 'steel')); },
  drop: () => { const e = A.w.ex[Math.max(0, dropAt())], d = A.drop || (A.drop = dropStart(e)); return small('Drop set', para(`${X(e.x).n}. Straight after your set, no rest. It does not change your suggestions.`) + setrow('Weight', `<input class="fld" id="dw" data-d="w" inputmode="decimal" value="${d.w ? nf(d.w) : ''}" aria-label="Weight in ${e.u}">`, e.u) + setrow('Reps', `<input class="fld" id="dr" data-d="r" inputmode="numeric" value="${d.r ?? ''}" placeholder="Tap to add" aria-label="Reps">`) + GROW + btn('dropdone', 'Done')); },
  more: () => { const e = curE(), d = dropAt(); return small(X(e.x).n, row('go', 'Swap exercise', { v: 'swap', sub: STATION.includes(X(e.x).eq) ? 'Machine taken? Start here.' : '' }) + row('skip', real(e).length ? 'Skip the rest of it' : 'Skip', { go: false }) + row('how', 'How to do it', { v: e.x }) + (more(e) || e.sk ? row('go', 'Why this weight?', { v: 'why' }) : '') + (S.set.warm ? row('go', 'Warm-up', { v: 'warm' }) : '') + (d >= 0 ? row('go', 'Drop set', { v: 'drop', sub: d === A.i ? '' : `After your last set, ${X(A.w.ex[d].x).n}` }) : '') + row('easy', 'Easy week', { go: false, pressed: S.easy > Date.now(), sub: S.easy > Date.now() ? `Until ${dateTxt(S.easy)}. Tap to stop.` : 'One light set of each, for 7 days' }) + row('report', 'Report a bug or idea')); },
  how: p => { const x = X(p.x), h = x.how ? x.how.split('|') : []; return small('How to do it', para(x.n) + bigPic(x) + (h.length > 1 ? `<div class="help"><ol>${h.map(s => `<li>${esc(s)}</li>`).join('')}</ol></div>` : para(h.length ? h[0] : 'We have no steps for this one yet. Ask at your gym if you are not sure.')) + (x.sub ? para(`Works: ${x.sub}.`) : '')); },
  why: () => { const [t, b] = why(curE()); return small(t, para(b) + para('It is an estimate. You always decide.')); },
  warm: () => { const l = warmups(curE()); return small('Warm-up', l.map(q => `<div class="row"><span>${esc(q[0])}</span><em>${q[1]}</em></div>`).join('') + para(l.note)); },
  swap: () => { const l = swaps(curE().x), j = nextIndex(); return small('Swap for today', para('Similar exercises first. Your plan stays the same.') + (more(curE()) && j >= 0 ? row('dolater', 'Do it later', { go: false, sub: `Next up: ${X(A.w.ex[j].x).n}. We bring you back.` }) : '') + l.map(y => row('pickx', y.n, { x: y.id, v: y.id, sub: y.eq })).join('') + (l.length ? '' : para('Nothing similar with the equipment you ticked.')) + quiet(lnk('swapall', 'Show all exercises'))); },
  finished: () => {
    if (fin.flash) { const l = fin.got, big = l.length === 1; return `<div class="show" data-a="shown"><h2>${big ? 'New trophy' : `${l.length} new trophies`}</h2><div class="won3 ${big ? 'one' : ''}">${l.map((g, i) => `<div class="tro" style="--i:${i}"><div class="glow">${'<i></i>'.repeat(12)}<div class="shine">${medal(g.name, big ? 210 : l.length < 5 ? 124 : 88)}</div></div><b>${esc(TRONAME[g.name])}</b><span>${esc(big ? troLine(g) : troShort(g))}</span></div>`).join('')}</div><button class="lnk" data-a="shown">Tap anywhere to continue</button></div>`; }
    const w = W.find(q => q.id === fin.id), g = fin.got[0], gl = goal(), pend = w.ex.find(e => e.odd === 'ask'), up = betterThanLast(w);
    const q = fin.odd && w.use === undefined ? askLine('Use this one for suggestions?', lnk('useyes', 'Yes'), lnk('useno', 'No')) : pend ? askLine(`${X(pend.x).n} was very different. Different machine or gym?`, lnk('oddyes', 'Yes', w.id), lnk('oddno', 'No', w.id)) : S.easy < Date.now() && downNow() ? '<p class="why">Fancy an easy week? One light set of each. Your targets will wait. Tap Plans, then Take an easy week.</p>' : '';
    return `<div class="scr c"><h2 class="top">Well done</h2><p class="lead">That's workout number ${alive().length}.</p>${g ? `<div class="medal">${medal(g.name, 180)}</div><p class="cheer won"><span>New trophy</span><b>${esc(TRONAME[g.name])}</b><small class="was">${esc(g.name)}</small>${esc(troLine(g))}${fin.got.length > 1 ? `<span>and ${fin.got.length - 1} more</span>` : ''}</p>` : `<div class="dial">${ring(w.ex.length, w.ex.length, 'done1')}</div><p class="cheer">${up ? `You lifted more than last time on ${plural(up, 'exercise')}.` : "You showed up. That's what builds it."}</p>`}${gl ? `<p class="lead">${weekDays().length} of ${gl} workouts done this week</p>` : ''}${q}${GROW}${btn('finishok', 'Finish')}${quiet(w.sick ? '<span class="why">Left out of your suggestions. Rest well.</span>' : lnk('sick', 'Sick or slept badly?'))}</div>`;
  },
  thoughts: () => small('Help us improve', ['What did you like?', 'What did you dislike?', 'What should we change?', 'What would you pay for?'].map((q, i) => `<label class="ql">${q}<textarea class="fld" id="th${i}" maxlength="400"></textarea></label>`).join('') + para('All optional. You see the email before it is sent.') + GROW + `<div class="stick two">${btn('thskip', 'Not now', 'ghost')}${btn('thsend', 'Send')}</div>`, { noback: true }),
  mail: p => small('Your email should be open', para('Nothing there? Copy these and send them from any email app. Nothing is sent until you send it yourself.') + setrow(esc(FEEDBACK || 'Reply to whoever sent you this app'), '') + (p.text ? `<p class="pre">${esc(p.text)}</p>` : '') + GROW + (FEEDBACK ? btn('copyaddr', 'Copy address', 'steel') : '') + quiet(lnk('copytext', 'Copy message'), lnk('mailagain', 'Open email again'), p.after ? lnk('thskip', 'Carry on') : ''), { noback: p.after }),
  saverem: () => small('Save a copy of your log?', para('It lives only on this phone. Pick your files or Google Drive.') + GROW + btn('savecopy', 'Save a copy', 'hot', 'home'), { back: 'home', backWord: 'Skip' }),
  choose: p => {
    const days = p.days || S.setup.days, on = '';
    return `<div class="scr tabs"><h2>How many days a week?</h2><div class="days">${[2, 3, 4, 5].map(d => `<button data-a="cdays" data-v="${d}" class="${days === d ? 'on' : ''}" aria-pressed="${days === d}" aria-label="${d} days">${d}</button>`).join('')}</div><button class="feat ${on ? '' : 'on'}" data-a="cardplan" data-v="" aria-pressed="${!on}"><span><h3>Made for you</h3><em>Fits your days, your time and what you can use.</em></span>${TICK(!on, 38)}</button>${QUICK}<button class="feat" data-a="own"><span><h3>Build my own</h3><em>Pick your own exercises, day by day.</em></span></button>${GROW}${on ? btn('useplan', 'Use this plan', 'hot', on) : btn('make', 'Make my plan', 'hot', days)}${quiet(lnk('go', 'See all plans', 'plans'), S.saved.length ? lnk('go', 'Saved plans', 'saved') : '')}${tabs('Plans')}</div>`;
  },
  make: p => p.focus ? focusScreen(p) : !p.quick && !p.days ? small('How many days a week?', para('Pick what you will really do.') + [2, 3, 4, 5].map(d => row('mkdays', `${d} days`, { v: d, em: S.setup.days === d ? 'Your days' : '' })).join('')) : p.quick ? small('How many days a week?', para('We make you a simple beginner plan with short workouts. You can change anything later.') + [2, 3, 4].map(d => row('mkquick', `${d} days`, { v: d, sub: d === 4 ? 'Upper body one day, legs the next' : 'Whole body, every workout', em: S.setup.days === d ? 'Your days' : '' })).join('')) : !p.kind ? small('What kind of plan?', KINDS.map(k => row('mkkind', k[1], { v: k[0], sub: k[2], em: S.setup.kind === k[0] ? 'Last time' : '' })).join('')) : p.exp ? small('How long is a workout?', LEN.map(l => row('mklen', l[1], { v: l[0], em: S.setup.len === l[0] ? 'Last time' : '' })).join('')) : small('How long have you been lifting?', EXP.map(e => row('mkexp', e[1], { v: e[0], sub: e[2], em: S.setup.exp === e[0] ? 'Last time' : '' })).join('')),
  made: p => small('Your new plan', para(`${(KINDS.find(k => k[0] === p.kind) || KINDS[0])[1]}, ${plural(p.days, 'day')} a week. You can change or swap anything later.`) + (focusLine(p.focus) ? `<p class="badge">${esc(focusLine(p.focus))}</p>` : '') + dayView(makeDays(p.days, p.exp, p.len, p.kind, p.seed, p.avoid, p.focus), p) + quiet(lnk('solo', 'Where I train', 0), lnk('solo', 'What I can use', 1)) + GROW + planBtns('usemade', 'latermade')),
  replace: p => small('Replace your plan?', para(`This takes the place of ${S.plan.title || S.plan.name}, which moves to your saved plans. Your workouts and records stay.`) + GROW + btn('replace', 'Use the new plan') + quiet(lnk('back', 'Keep my plan')), { noback: true }),
  plans: () => small('All plans', row('make', 'Make my plan', { sub: 'Fits your days, your time and what you can use' }) + PLANS.map(p => row('seeplan', p.title, { v: p.id, sub: `${p.name} plan · ${plural(p.days.length, 'day')}` })).join('') + row('own', 'Build my own') + savedRow()),
  aplan: p => { const q = PLANS.find(z => z.id === p.id); return small(q.title, para(q.line) + dayView(q.days, p) + `<details><summary>How hard to push</summary>${para(q.effort)}</details>` + GROW + planBtns('useplan', 'laterplan', q.id)); },
  saved: () => small('Saved plans', (S.saved.length ? '' : para('Nothing saved. Look at a plan and tap Save it for later.')) + S.saved.map(q => row('splan', q.title || q.name, { v: q.id, sub: `${plural(q.days.length, 'day')}: ${q.days.map(d => d.short || d.name).join(', ')}` })).join('')),
  splan: p => { const q = S.saved.find(z => z.id === p.id); return q ? small(q.title || q.name, dayView(q.days, p) + (p.rm ? askLine('Remove this saved plan?', lnk('rmsaved', 'Yes, remove it', q.id, 'rust'), lnk('askrmsaved', 'No')) : quiet(lnk('askrmsaved', 'Remove this plan'))) + GROW + planBtns('usesaved', '', q.id)) : small('Saved plans', para('That plan is not here any more.')); },
  yourplan: p => { const on = S.easy > Date.now(); return `<div class="scr sm tabs"><h2>Your plan</h2>${para(`${S.plan.title || S.plan.name}, ${plural(S.plan.days.length, 'workout')}`)}${dayView(S.plan.days, p)}<div class="gap"></div>${row('go', 'Change this plan', { v: 'edit' })}${savedRow()}${row('easy', 'Take an easy week', { go: false, pressed: on, sub: on ? `Until ${dateTxt(S.easy)}. Tap again to stop.` : 'One light set of each, for 7 days. Tap again to stop.' })}${quiet(lnk('go', 'Choose another plan', 'choose'))}${tabs('Plans')}</div>`; },
  edit: p => { const d = target(p); return small(p.own ? 'Build my own' : 'Change this plan', setrow('Name', `<input class="fld wide" data-n="plan" maxlength="40" value="${esc(d.name)}" aria-label="Plan name">`) + d.days.map((q, i) => row('eday', q.name, { v: i, sub: plural(q.ex.length, 'exercise') })).join('') + row('addday', 'Add a workout') + GROW + (p.own ? btn('saveplan', 'Use this plan') + quiet(lnk('laterown', 'Save it for later')) : btn('saveplan', 'Save this plan'))); },
  editday: p => { const d = target(p).days[p.i]; return small(d.name, setrow('Name', `<input class="fld wide" data-n="day" maxlength="40" value="${esc(d.name)}" aria-label="Workout name">`) + d.ex.map((e, j) => `<div class="${brk(d.ex, j)}">${row('eex', X(e.x).n, { x: e.x, v: j, sub: lineTxt(e) })}</div>`).join('') + row('addex', 'Add an exercise') + quiet(lnk('rmday', 'Remove this workout'))); },
  editex: p => {
    const d = target(p).days[p.i], e = d.ex[p.j], x = X(e.x), so = [2, 3, 4, 5, 6].map(n => [`${n}-${n}`, String(n)]), sv = `${e.min}-${e.max}`; if (!so.some(o => o[0] === sv)) so.push([sv, `${e.min} to ${e.max}`]);
    return small(x.n, setrow('Sets', sel('sets', sv, so, 'Sets')) + rangeRow(e.x, range(e.x, e), x, 'Reps') + setrow('Rest', sel('exrest', e.rest || 0, [[0, `Usual, ${mins(S.set[size(x)])}`], ...restOpts], 'Rest')) + (p.j ? row('mvup', 'Move up', { go: false }) : '') + (p.j < d.ex.length - 1 ? row('mvdown', 'Move down', { go: false }) + row('superset', 'Superset with the next one', { go: false, pressed: !!e.ss }) : '') + quiet(lnk('rmex', 'Remove')));
  },
  progress: () => {
    const h = headline(), g = goal(), wd = weekDays(), names = wd.map(shortName); if (S.plan) for (let i = 0, o = weekOrder(); names.length < g; i++) { const d = S.plan.days[o[i % o.length]]; names.push(d.short || d.name.split(' ')[0]); }
    const x = h && X(keyParts(h.k).x), u = h && unitOf(h.k), wait = '<p class="lead">Two more workouts and we\'ll draw your line.</p>', ab = s => `about ${nf(Math.round(s.sc))} ${u}`;
    const top = !alive().length ? '<h2>Your first plate starts here</h2><p class="lead">Log one workout and it will show up.</p>' : !h ? `<h2>Good start</h2>${wait}` : `<h2>${h.t}</h2><p class="lead">${h.by ? `<b class="up">${nf(h.by)} ${u} ${x.k === 'a' ? 'less help' : 'more'}</b> on ` : `${h.s} `}${esc(keyName(h.k))}</p>${h.ss.length > 2 || h.by ? chart(h.ss.map(s => s.sc), h.a ? wtxt(x, h.a.w, u) || 'No weight' : ab(h.ss[0]), h.b ? wtxt(x, h.b.w, u) || 'No help' : ab(h.ss[h.ss.length - 1]), `${x.n}, first day to now`) : wait}`;
    return `<div class="scr tabs">${top}${g ? `<div class="sheet"><h3>${wd.length} of ${g} workouts this week</h3><div class="rings">${names.slice(0, 5).map((t, i) => `<div>${TICK(i < wd.length, names.length > 4 ? 46 : 58)}<span>${esc(t)}</span></div>`).join('')}</div></div>` : ''}${GROW}${btn('go', 'See my exercises', 'hot', 'myex')}${quiet(lnk('go', 'Trophies', 'trophies'))}${tabs('Progress')}</div>`;
  },
  trophies: () => {
    const t = trophies(), latest = {}; t.got.forEach((g, i) => latest[g.name] = { ...g, i }); const four = Object.values(latest).sort((a, b) => b.i - a.i).slice(0, 4), nx = Trophies.LEVELS.Milestone.find(v => v > t.n);
    return `<div class="scr tabs"><h2>Trophies</h2>${four.length ? `<div class="cups">${four.map(g => `<div>${medal(g.name, 104)}<b>${esc(TRONAME[g.name])}</b><small class="was">${esc(g.name)}</small><span>${esc(troShort(g))}</span></div>`).join('')}</div>` : '<p class="lead">Your first trophy is one workout away.</p>'}${t.n && nx ? `<div class="sheet"><h3>Next: ${nx} workouts</h3><p>You have done ${t.n}. No rush.</p></div>` : ''}${GROW}${btn('tab', 'Back to progress', 'steel', 'Progress')}${quiet(lnk('go', 'See all', 'alltro'))}${tabs('Progress')}</div>`;
  },
  alltro: () => {
    const t = trophies(), lv = Trophies.LEVELS, last = k => t.have[k] ? lv[k][t.have[k] - 1] : 0, nx = k => lv[k].find(v => v > last(k)), of = (k, v, w = '') => nx(k) ? `${v} of ${nx(k)}${w}` : `${last(k)}${w}, all done`, mc = last("Milo's Calf");
    return small('All trophies', [['Prometheus', t.n ? 'Done' : '', 'For your first workout'], ['Milestone', of('Milestone', t.n), 'Workouts done, ever'], ['Steady March', of('Steady March', t.march, ' weeks'), 'Good weeks in a row: 2 workouts each'], ['Laurel', of('Laurel', t.laurels), 'Workouts with a new best'], ['Panoply', of('Panoply', t.armour), 'Chest, back, shoulders and legs within 14 days'], ["Milo's Calf", mc ? `${mc}%${nx("Milo's Calf") ? `, next is ${nx("Milo's Calf")}%` : ', all done'}` : 'Next is 10%', 'One exercise, up from where you started'], ['Odyssey', last('Odyssey') ? 'Done' : '', 'For coming back after a long break'], ['Janus', last('Janus') ? plural(last('Janus'), 'year') : '', last('Janus') ? 'For each year since your first workout' : 'For your first year']].map(r => `<div class="row"><span>${esc(TRONAME[r[0]])}<small class="was">${esc(r[0])}</small><small>${esc(r[2])}</small></span><em>${esc(r[1])}</em></div>`).join(''));
  },
  myex: p => small('My exercises', `<input class="fld" type="search" data-q="mine" placeholder="Search by name" aria-label="Search by name" value="${esc(p.q || '')}"><div id="res">${mineHtml(p.q || '')}</div>`),
  anex: p => {
    const x = X(keyParts(p.k).x), u = unitOf(p.k), ss = sessions(p.k), sc = ss.filter(s => s.sc), best = sc.length ? sc.reduce((a, b) => b.sc > a.sc ? b : a) : ss.length ? ss.reduce((a, b) => b.r > a.r ? b : a) : null, now = sc[sc.length - 1], lab = s => { const v = Math.round(s.sc - s.bw); return wtxt(x, v, u) || 'Body weight'; };
    return small(keyName(p.k), (best ? `<div class="row"><span>Best</span><em>${esc(st(x, best.w, best.r, u))}</em></div>` : '') + (now ? `<div class="row"><span>Strength now<small>Our estimate of the weight you could lift for 10 reps.</small></span><em>${esc(lab(now))}</em></div>` : '') + (sc.length > 2 ? chart(sc.map(s => s.sc), lab(sc[0]), lab(now), 'Strength, first day to now') : sc.length ? para("Two more workouts and we'll draw your line.") : '') + ss.slice(-12).reverse().map(s => row('pastw', dateTxt(s.t), { v: s.wid, em: st(x, s.w, s.r, u) })).join('') + rangeRow(x.id, range(x.id), x, 'Reps to aim for') + row('how', 'How to do it', { v: x.id }));
  },
  you: () => { const l = a => a.map(r => row('go', r[0], { v: r[1] })).join(''); return `<div class="scr sm tabs"><h2>You</h2>${l([['Help', 'help'], ["What's new", 'news'], ['Past workouts', 'past'], ['Bring in my history', 'import'], ['Back up', 'backup'], ['Body weight', 'bw'], ['Gyms and machines', 'gyms'], ['Your setup', 'yoursetup'], ['Settings', 'settings']])}${row('report', 'Report a bug or idea')}${l([['Credits', 'credits'], ['Privacy', 'privacy'], ['Delete my data', 'delete']])}<p>You're an early tester. Everything is open.</p><p>Version ${APP}</p>${tabs('You')}</div>`; },
  settings: () => {
    const s = S.set, U = s.unit, so = v => { const a = U === 'kg' ? [.5, 1, 1.25, 2, 2.5, 5, 10, 20] : [1, 2, 2.5, 5, 10, 15, 20, 25]; return (a.includes(v) ? a : [...a, v].sort((p, q) => p - q)).map(q => [q, `${q} ${U}`]); };
    return small('Settings', `<h3 class="sub">Rest timer</h3>${sw('timer', 'Rest timer', s.timer)}${sw('sound', 'Sound or buzz', s.sound, 'When your rest is over')}${setrow('Big exercises', sel('big', s.big, restOpts, 'Rest for big exercises'), 'Such as squats, presses and rows')}${setrow('Medium exercises', sel('medium', s.medium, restOpts, 'Rest for medium exercises'), 'Such as leg curls and side raises')}${setrow('Small exercises', sel('small', s.small, restOpts, 'Rest for small exercises'), 'Such as arms, calves and abs')}${sw('over', 'Count past zero', s.over, 'Shows how long you have gone over')}<h3 class="sub">During a workout</h3>${sw('awake', 'Keep the screen on', s.awake)}${sw('light', 'Light days', lightOn(), 'Go lighter when a muscle worked hard the day before')}${sw('warm', 'Warm-ups', s.warm, 'Found under Swap, skip, how to')}${setrow('Drop set', sel('drop', s.drop, [10, 15, 20, 25, 30, 40, 50].map(v => [v, `${v}% lighter`]), 'Drop set'))}<h3 class="sub">Weights</h3>${setrow('Pounds or kilograms', sel('unit', U, [['lb', 'lb'], ['kg', 'kg']], 'Pounds or kilograms'))}${setrow('Smallest step, barbell', sel('barbell', s.barbell, so(s.barbell), 'Smallest step, barbell'), 'Both sides together. Also machines you load with plates')}${setrow('Smallest step, dumbbell', sel('dumbbell', s.dumbbell, so(s.dumbbell), 'Smallest step, dumbbell'))}${setrow('Smallest step, machine', sel('machine', s.machine, so(s.machine), 'Smallest step, machine'), 'Weight stacks and cables')}`);
  },
  news: () => small("What's new", NEWS.map(n => `<h3 class="sub">Version ${n[0]}</h3><div class="help"><ul>${n[2].map(t => `<li>${esc(t)}</li>`).join('')}</ul></div>${para(n[1])}`).join('')),
  help: () => small('Help', HELP.map((h, i) => row('helpp', h[0], { v: i })).join('')),
  helpp: p => small(HELP[p.i][0], `<div class="help">${md(HELP[p.i][1])}</div>`),
  past: p => { const l = W.filter(w => !w.del && (w.ex.some(e => e.sets.length) || w.fresh)).sort((a, b) => b.t0 - a.t0), n = p.n || 60; return small('Past workouts', quiet(lnk('go', 'Add past workout', 'addpast'), lnk('go', 'Bin', 'bin')) + (l.length ? '' : para('Log one workout and it will show up.')) + l.slice(0, n).map(w => row('pastw', dateTxt(w.t0), { v: w.id, sub: w.name || nameOf(w) })).join('') + (l.length > n ? quiet(lnk('pastmore', 'Show more')) : '')); },
  pastw: p => { const w = W.find(q => q.id === p.id); if (!w || w.del) return small('Past workouts', para('That workout is not here any more.')); return small(`${w.name || nameOf(w)}, ${dateTxt(w.t0)}`, w.ex.map((e, i) => `<div class="blk"><div>${esc(X(e.x).n)}</div>${setButtons(w, i, w.id)}${w.fresh || !e.sets.length ? `<button class="setb" data-a="editset" data-v="${w.id}|${i}|-1">Add a set</button>` : ''}</div>`).join('') + row('pastadd', 'Add a set or exercise') + para('Tap any set to change it.') + (w.sick || w.use === false ? para('Left out of your suggestions.') + quiet(lnk('unsick', 'Use it after all', w.id)) : '') + (p.bin ? para('Move this workout to the bin? You can bring it back for 30 days.') + quiet(lnk('binyes', 'Yes', w.id), lnk('binno', 'No')) : quiet(lnk('binask', 'Move to bin')))); },
  editset: p => {
    const w = exFor(p), e = w.ex[p.i], x = X(e.x), s = p.j >= 0 ? e.sets[p.j] : e.sets[e.sets.length - 1] || lastSet(e, w) || { w: null, r: null }, u = e.u || unitOf(mkey(e.x, w.g, e.m));
    return small(p.j >= 0 ? 'Change a set' : 'Add a set', para(x.n) + (!noLoad(x) ? setrow(x.k === 'r' ? 'Added weight' : 'Weight', `<input class="fld" id="sw" inputmode="decimal" value="${s.w === null && !canAdd(x) ? '' : nf(s.w || 0)}" aria-label="Weight in ${u}">`, u) : '') + (x.k === 'b' ? setrow('That weight is', `<select id="sh" aria-label="Added or help"><option value="1">added</option><option value="-1"${s.w < 0 ? ' selected' : ''}>help</option></select>`) : '') + (canAdd(x) ? bySel('id="sb"', p.j >= 0 ? s.by : S.by[e.x], s.w) : '') + setrow(x.k === 's' ? 'Seconds' : x.k === 'm' ? 'Minutes' : 'Reps', `<input class="fld" id="sr" inputmode="numeric" value="${s.r ?? ''}" aria-label="Reps">`) + GROW + btn('setsave', 'Save', 'hot') + (p.j >= 0 && p.wid !== 'now' ? quiet(lnk('setdel', 'Delete this set', '', 'rust')) : ''));
  },
  addpast: () => small('Add past workout', setrow('Which day?', `<input class="fld" type="date" id="pd" max="${isoDay(Date.now())}" value="${isoDay(Date.now() - DAY)}" aria-label="Which day">`) + setrow('Which workout?', `<select id="pw" aria-label="Which workout">${S.plan ? S.plan.days.map((d, i) => `<option value="${i}">${esc(d.name)}</option>`).join('') : ''}<option value="-1">Something else</option></select>`) + GROW + btn('pastnext', 'Next')),
  bin: () => { const l = W.filter(w => w.del).sort((a, b) => b.del - a.del); return small('Bin', (l.length ? '' : para('Nothing in the bin.')) + l.map(w => `<div class="row"><span>${esc(w.name || nameOf(w))}, ${dateTxt(w.t0)}<small>Gone for good in ${plural(Math.max(1, Math.ceil((w.del + 30 * DAY - Date.now()) / DAY)), 'day')}</small></span>${lnk('bring', 'Bring back', w.id)}</div>`).join('')); },
  backup: () => { const d = S.savedAt ? today() - dayNo(S.savedAt) : null; return small('Back up', para((d === null ? 'Not saved yet.' : `Last saved ${d === 0 ? 'today' : plural(d, 'day') + ' ago'}.`) + ' Keep your copy somewhere other than this phone.') + GROW + btn('savecopy', 'Save a copy') + quiet(lnk('sheet', 'Export as a spreadsheet'))); },
  bw: () => { const l = [...S.bw].sort((a, b) => b.t - a.t), t = l.find(b => dayNo(b.t) === today()); return small('Body weight', row('askbw', 'Today', { em: t ? `${nf(t.w)} ${t.u}` : 'Tap to add' }) + l.filter(b => b !== t).slice(0, 30).map(b => `<div class="row"><span>${dateTxt(b.t)}</span><em>${nf(b.w)} ${b.u}</em></div>`).join('') + para('Used only for lifts such as dips and pull-ups.')); },
  gyms: () => { const ks = allKeys().filter(k => keyParts(k).g === S.gym); return small('Gyms and machines', S.gyms.map(q => row('gym', q.n, { v: q.id, go: false, pressed: q.id === S.gym, sub: q.id === S.gym ? 'You train here now' : '' })).join('') + quiet(lnk('addgym', 'Add a gym')) + para(`Machines at ${S.gyms.find(q => q.id === S.gym).n}`) + (ks.length ? ks.map(k => { const q = keyParts(k); return row('mach', X(q.x).n + (q.m ? ` (${q.m + 1})` : ''), { x: q.x, v: k }); }).join('') : para('They appear here once you have used them.'))); },
  machine: p => {
    const q = keyParts(p.k), x = X(q.x), mc = S.mach[p.k] || {}, u = unitOf(p.k), list = mc.list && mc.list.length ? mc.list : null, used = usedWeights(p.k), others = allKeys().filter(k => { const z = keyParts(k); return z.x === q.x && z.g === q.g; });
    return small(x.n + (q.m ? ` (${q.m + 1})` : ''), para(list ? `The weights it has. We only suggest these, or steps of ${stepOf(x, u)} ${u} past either end.` : 'Weights you have used here. Add the ones it has, and we will only suggest those.') + `<div>${(list || used).map(v => list ? `<button class="setb" data-a="chgw" data-v="${v}">${nf(v)} ${u}</button>` : `<span class="setb flat">${nf(v)} ${u}</span>`).join('')}</div>` + quiet(lnk('addmw', 'Add a weight')) + setrow('This machine is marked in', sel('munit', u, [['lb', 'lb'], ['kg', 'kg']], 'This machine is marked in')) + (others.length > 1 ? row('usem', 'Use this one now', { go: false, pressed: (S.cur[q.g + '|' + q.x] || 0) === q.m }) : '') + (list ? para('Tap a weight to change or remove it.') : ''));
  },
  yoursetup: () => { const s = S.setup; return small('Your setup', row('solo', 'Where you train', { v: 0, em: s.place }) + row('solo', 'What you can use', { v: 1, em: !kit().length ? 'No equipment' : plural(kit().length, 'kind') }) + row('solo', 'Days a week', { v: 2, em: String(s.days) }) + row('solo', 'Pounds or kilograms', { v: 3, em: S.set.unit })); },
  credits: () => small('Credits', '<p>Exercise data by <a href="https://repdb.co" target="_blank" rel="noopener">RepDB (repdb.co)</a></p><p>Exercise data by <a href="https://movekit.com" target="_blank" rel="noopener">MoveKit (movekit.com)</a>, <a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noopener">CC BY 4.0</a>. We changed it: names, muscle groups, rep ranges and how-to text are ours.</p><p>Exercise drawings by RepDB, made smaller.</p><p>Fonts: Piazzolla (Copyright 2018 The Piazzolla Project Authors) and Figtree (Copyright 2022 The Figtree Project Authors), <a href="fonts/OFL.txt" target="_blank" rel="noopener">SIL Open Font License 1.1</a>.</p>'),
  privacy: () => small('Privacy', para('Your log stays on this phone. We cannot see it. There is no account and there are no adverts.') + para('If you write to us, we see only your email address and what the email says.') + quiet(lnk('go', 'Delete my data', 'delete'))),
  delete: () => small('Delete my data', para('This erases every workout, plan and setting on this phone. It cannot be undone.') + GROW + btn('go', 'Save a copy first', 'hot', 'backup') + quiet(lnk('wipe', 'Delete everything', '', 'rust'))),
  all: p => { const some = p.for === 'add' && live() && A.w.ex.some(e => e.sets.length); return small(p.for === 'swap' ? 'Swap for any exercise' : p.for ? 'Add an exercise' : 'All exercises', `<input class="fld" type="search" data-q="all" placeholder="Search by name" aria-label="Search by name" value="${esc(p.q || '')}">${filters(p)}${quiet(lnk('newx', 'Add your own'), some ? lnk('finish', 'Finish workout') : '')}<div id="res">${listHtml(p)}</div>`); },
  own: p => small('Add your own', setrow('Name', `<input class="fld wide" id="on" maxlength="60" value="${esc(p.name || '')}" aria-label="Name">`) + [['Equipment', 'oe', EQOPT.map(o => [o, o])], ['Main muscle', 'om', MUOPT.map(o => [o, o])], ['Write down', 'ow', WHAT]].map(f => setrow(f[0], `<select id="${f[1]}" aria-label="${f[0]}">${f[2].map(o => `<option value="${o[0]}">${o[1]}</option>`).join('')}</select>`)).join('') + GROW + btn('ownsave', 'Save', 'hot')),
  ask: p => small(p.q, (p.sub ? para(p.sub) : '') + setrow(p.unit ? 'Weight' : 'Name', `<input class="fld ${p.unit ? '' : 'wide'}" id="av" ${p.unit ? 'inputmode="decimal"' : 'maxlength="40"'} value="${esc(p.val ?? '')}" aria-label="${esc(p.q)}">`, p.unit) + GROW + btn('asksave', 'Save', 'hot') + (p.rm ? quiet(lnk('askrm', 'Remove', '', 'rust')) : '')),
};
const usedWeights = k => [...new Set(sessions(k).map(s => r2(Math.abs(s.w))))].filter(v => v > 0).sort((a, b) => a - b);
function warmups(e) {
  const x = X(e.x), rg = range(e.x, e), key = mkey(e.x, A.w.g, e.m), warm = A.w.ex.some(o => X(o.x).mu === x.mu && real(o).length), out = [], mu = x.mu.toLowerCase(); out.note = 'Easy, and not counted.';
  if (['r', 's', 'm'].includes(x.k)) { out.push(['A few easy ones', x.k === 's' ? '10 seconds' : x.k === 'm' ? '2 minutes' : '4 to 6 reps']); return out; }
  const c = e.cur, w = c.first ? null : c.nu.w, bw = usesBw(x) ? bwNow(e.u) || 0 : 0;
  if (warm) out.note = `Easy, and not counted. Your ${mu} ${/s$/.test(mu) ? 'are' : 'is'} already warm, so one is enough.`;
  if (w === null || (['a', 'b'].includes(x.k) && !bw)) { if (!warm) out.push(['About half the weight', '8 to 10 reps']); out.push(['About three quarters', '4 to 6 reps']); return out; }
  const L = liftFor(key, rg, sessions(key, A.w.t0)), bar = x.eq === 'Barbell' ? (e.u === 'kg' ? 20 : 45) : 0;
  const at = (p, reps) => { const base = x.f & 4 ? 0 : bw, a = L.w.filter(v => v + base <= (w + base) * p + 1e-9); let v = a.length ? a[a.length - 1] : L.w[0]; if (bar && v < bar && w > bar) v = bar; out.push([x.k === 'b' && v < 0 ? `Assisted machine, ${nf(v)} ${e.u} help` : wtxt(x, v, e.u) || 'Just you', reps]); };
  if (!warm) at(.5, '8 to 10 reps'); at(.75, '4 to 6 reps'); if (!warm && rg.lo <= 6) at(.9, '1 rep'); return out;
}
function dropStart(e) { const s = e.sets[e.sets.length - 1], t = (s.w || 0) * (1 - S.set.drop / 100), key = mkey(e.x, A.w.g, e.m), L = liftFor(key, range(e.x, e), sessions(key, A.w.t0)), v = L.w.reduce((a, b) => Math.abs(b - t) < Math.abs(a - t) ? b : a); return { w: v < (s.w || 0) ? v : r2(t), r: null }; }
function betterThanLast(w) { let n = 0; for (const e of w.ex) { const key = mkey(e.x, w.g, e.m), p = sessions(key, w.t0).pop(), s = sess(e, X(e.x), unitOf(key), w); if (p && s && s.sc && p.sc && s.sc > p.sc + 1e-9) n++; } return n; }
const lastSet = (e, w) => { const s = sessions(mkey(e.x, w.g, e.m)).pop(); return s ? { w: s.w, r: s.r } : null; };

/* ---------- email, saving copies ---------- */
const about = scr => `\n\n--\nIron Gauntlet ${APP}, screen: ${scr}, ${IOS ? 'iPhone' : ANDROID ? 'Android' : 'computer'}${INSTALLED ? ', installed' : ', in the browser'}`;
let letter = null;
function mail(subject, body) { letter = { subject, body: body.slice(0, 1500) }; openMail(); }
function openMail() { const a = document.createElement('a'); a.href = 'mailto:' + FEEDBACK + '?subject=' + encodeURIComponent(letter.subject) + '&body=' + encodeURIComponent(letter.body); document.documentElement.dataset.letter = a.href; a.click(); }
async function copyTxt(t) { let ok = false; try { await navigator.clipboard.writeText(t); ok = true; } catch (e) { const x = document.createElement('textarea'); x.value = t; x.style.position = 'fixed'; document.body.append(x); x.select(); try { ok = document.execCommand('copy'); } catch (z) { } x.remove(); } note(ok ? 'Copied.' : 'Could not copy. Press and hold the words instead.'); }
const backupText = () => JSON.stringify({ app: 'iron-gauntlet', v: Store.V, made: new Date().toISOString(), note: 'Your Iron Gauntlet log. To get it back: open the app, tap Bring in my history, then Choose a file.', state: S, log: W });
function giveFile(name, type, text) {                           // must run straight from a tap. Resolves true if the copy was really handed over
  const file = new File([text], name, { type }), can = !!(navigator.canShare && navigator.share && navigator.canShare({ files: [file] })); let saved = false;
  const down = () => { const a = document.createElement('a'), u = URL.createObjectURL(file); a.href = u; a.download = name; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 60000); saved = true; };
  if (!IOS || !can) down();                                     // Android and computers: always in Downloads as well
  if (!can || !(IOS || ANDROID)) return Promise.resolve(saved);
  return navigator.share({ files: [file] }).then(() => true, e => { if (e.name !== 'AbortError' && !saved) down(); return saved; });
}
function csvOut() {
  const q = v => { let t = String(v ?? ''); if (/^[=+\-@\t]/.test(t) && !/^-?[\d.]+$/.test(t)) t = "'" + t; return /[",\r\n]/.test(t) ? `"${t.replace(/"/g, '""')}"` : t; }, L = [['Date', 'Workout', 'Exercise', 'Equipment', 'Set', 'Weight', 'Unit', 'Reps', 'Seconds', 'Minutes', 'Note']];
  for (const w of alive().sort((a, b) => a.t0 - b.t0)) for (const e of w.ex) { const x = X(e.x), hw = !noLoad(x); e.sets.forEach((s, i) => L.push([isoDay(w.t0), w.name, x.n, x.eq, i + 1, hw && (x.k !== 'r' || s.w) ? s.w : '', hw && (x.k !== 'r' || s.w) ? e.u : '', x.k === 's' || x.k === 'm' ? '' : s.r, x.k === 's' ? s.r : '', x.k === 'm' ? s.r : '', [byTxt(s) && 'added with' + byTxt(s).slice(1), s.d ? 'drop set' : w.sick ? 'sick or slept badly' : ''].filter(Boolean).join('; ')])); }
  return '\ufeff' + L.map(r => r.map(q).join(',')).join('\r\n');
}

/* ---------- bringing history in ---------- */
const NOPE = 'Nothing was changed. Try another, or send it to us.';
function readFile(text) {
  text = text.replace(/^\ufeff/, ''); const t = text.trimStart();
  if (t[0] === '{') { let o; try { o = JSON.parse(t); } catch (e) { throw Error('It may be cut short. ' + NOPE); } if (o.app !== 'iron-gauntlet' || !o.state || !Array.isArray(o.log)) throw Error(NOPE); return fromCopy(o); }
  if (/^Date,Workout,Exercise/.test(t)) throw Error('That is the spreadsheet. Choose the file you made with Save a copy instead. Nothing was changed.');
  return fromExport(text);
}
const n0 = (v, d = 0) => typeof v === 'number' && Number.isFinite(v) ? v : d, s0 = (v, m = 80) => typeof v === 'string' ? v.slice(0, m) : '', okId = v => typeof v === 'string' && /^[\w-]{1,60}$/.test(v), unit0 = v => v === 'kg' ? 'kg' : 'lb';
function cleanTg(t) { if (!t || typeof t !== 'object') return undefined; const o = { k: s0(t.k, 12) }; for (const k of ['w', 'r']) if (typeof t[k] === 'number') o[k] = t[k]; for (const k of ['back', 'jump', 'stall', 'old']) if (t[k] && typeof t[k] === 'object') { o[k] = { w: n0(t[k].w), r: n0(t[k].r, 1) }; if (t[k].n) o[k].n = n0(t[k].n, 1); } return o; }
function cleanE(e) {
  const q = { x: e.x, m: n0(e.m), u: unit0(e.u), sets: e.sets.filter(s => s && Number.isFinite(s.r) && s.r > 0).map(s => { const z = { w: Number.isFinite(s.w) ? s.w : null, r: s.r }; for (const k of ['t', 'tw', 'tr']) if (Number.isFinite(s[k])) z[k] = s[k]; if (s.d) z.d = 1; if (okBy(s.by)) z.by = s.by; return z; }) };
  if (Number.isFinite(e.bw)) q.bw = e.bw; if (e.cnt) q.cnt = 1; if (e.tg) q.tg = cleanTg(e.tg); if (e.easy) q.easy = true; if (e.light) q.light = 1; if (e.odd === 'ask' || e.odd === 'ok') q.odd = e.odd; return q;
}
function cleanW(w) {
  if (!w || !okId(w.id) || !Number.isFinite(w.t0) || !Array.isArray(w.ex)) return null;
  const o = { id: w.id, t0: w.t0, name: s0(w.name), g: okId(w.g) ? w.g : 'g1', ex: w.ex.filter(e => e && okId(e.x) && Array.isArray(e.sets)).map(cleanE) };
  for (const k of ['t1', 'day', 'del']) if (Number.isFinite(w[k])) o[k] = w[k]; if (okId(w.pid)) o.pid = w.pid; if (w.src) o.src = s0(w.src, 200); if (w.sick) o.sick = true; if (typeof w.use === 'boolean') o.use = w.use; return o;
}
const cleanEx = e => { const o = { x: e.x, min: clamp(n0(e.min, 3), 1, 10), max: clamp(n0(e.max, 3), 1, 10) }; if (e.lo && e.hi) { o.lo = n0(e.lo, 8); o.hi = n0(e.hi, 12); } if (e.rest) o.rest = n0(e.rest, 120); if (e.ss) o.ss = true; return o; };
const cleanPlan = p => p && okId(p.id) && Array.isArray(p.days) && (p.days.length || p.own) ? { id: p.id, name: s0(p.name, 40), title: s0(p.title, 40), own: !!p.own, fix: p.fix ? 1 : undefined, days: p.days.map(d => ({ name: s0(d.name, 40), short: s0(d.short, 14), mins: n0(d.mins) || undefined, ex: (d.ex || []).filter(e => e && okId(e.x)).map(cleanEx) })) } : null;
const okKey = k => /^[\w*-]{1,40}\|[\w-]{1,60}(\|\d+)?$/.test(k), each = o => o && typeof o === 'object' ? Object.entries(o) : [], many = a => Array.isArray(a) ? a : [];
function fromCopy(o) {
  const s = o.state, d = DEF(), empty = !W.length, had = new Set(W.map(w => w.id)), src = new Set(W.map(w => w.src).filter(Boolean)), add = o.log.map(cleanW).filter(w => w && !had.has(w.id) && !(w.src && src.has(w.src))), su = s.setup || {}, se = s.set || {};
  const N = { setup: { place: ['Gym', 'Home', 'Both'].includes(su.place) ? su.place : 'Gym', equip: Array.isArray(su.equip) ? su.equip.filter(e => KIT.some(k => k[0] === e)) : null, days: clamp(n0(su.days, 3), 2, 5), exp: EXP.some(e => e[0] === su.exp) ? su.exp : null, len: LEN.some(l => l[0] === su.len) ? su.len : null, kind: KINDS.some(k => k[0] === su.kind) ? su.kind : null, focus: su.focus && typeof su.focus === 'object' ? okFocus(su.focus) : null, done: !!su.done }, set: { ...d.set }, plan: cleanPlan(s.plan), draft: cleanPlan(s.draft), saved: many(s.saved).map(cleanPlan).filter(q => q && q.days.length), pos: n0(s.pos), easy: n0(s.easy), ranges: {}, aim: {}, cur: {}, by: {}, hideSafety: !!s.hideSafety };
  for (const k in d.set) if (typeof se[k] === typeof d.set[k]) N.set[k] = se[k]; if (se.light === false) N.set.light = false; N.set.unit = unit0(se.unit); for (const k of ['barbell', 'dumbbell', 'machine']) if (!(N.set[k] > 0)) N.set[k] = d.set[k]; for (const k of ['big', 'medium', 'small']) N.set[k] = clamp(n0(N.set[k], 120), 10, 900); N.set.drop = clamp(n0(N.set.drop, 20), 5, 80);
  for (const [k, v] of each(s.ranges)) if (okId(k) && Array.isArray(v) && v[0] > 0 && v[1] >= v[0]) { N.ranges[k] = [n0(v[0], 8), n0(v[1], 12)]; const t = s.aim && s.aim[k]; if (Number.isFinite(t) && t > 0) N.aim[k] = Math.min(t, Date.now()); }
  for (const [k, v] of each(s.cur)) if (okKey(k)) N.cur[k] = n0(v); for (const [k, v] of each(s.by)) if (okId(k) && okBy(v)) N.by[k] = v; for (const k of ['savedAt', 'firstAt']) if (Number.isFinite(s[k])) N[k] = s[k]; if (s.lastMade) N.lastMade = madeBefore(s);
  for (const c of many(s.custom)) if (c && okId(c.id) && !S.custom.some(q => q.id === c.id) && !BYID.has(c.id)) S.custom.push({ id: c.id, n: s0(c.n, 60) || 'Exercise', eq: s0(c.eq, 30), mu: s0(c.mu, 30), sub: s0(c.sub), lo: clamp(n0(c.lo, 8), 1, 600), hi: clamp(n0(c.hi, 12), 1, 600), k: c.k === 'a' || WHAT.some(w => w[0] === c.k) ? c.k : 'w', f: n0(c.f) & 15, how: '' });
  for (const [k, v] of each(s.mach)) if (okKey(k) && v) { const m = S.mach[k] = S.mach[k] || {}; if (Array.isArray(v.list)) m.list = [...new Set([...(m.list || []), ...v.list.filter(q => q > 0 && q < 5000)])].sort((a, b) => a - b); if (v.u && !m.u) m.u = unit0(v.u); }
  const gy = many(s.gyms).filter(g => g && okId(g.id)).map(g => ({ id: g.id, n: s0(g.n, 40) || 'Gym' })); if (empty && gy.length) { S.gyms = gy; S.gym = gy.some(g => g.id === s.gym) ? s.gym : gy[0].id; } else for (const g of gy) if (!S.gyms.some(q => q.id === g.id)) S.gyms.push(g);
  for (const b of many(s.bw)) if (b && b.w > 0 && Number.isFinite(b.t) && !S.bw.some(q => q.t === b.t)) S.bw.push({ t: b.t, w: b.w, u: unit0(b.u) });
  W.push(...add); const fresh = empty && !S.plan; imp = { copy: true, old: !s.tidy, N, n: add.filter(w => !w.del).length, tro: trophies().got.length, plan: fresh ? null : { name: N.plan && N.plan.name }, usePlan: true };
  if (fresh) applyCopy(); if (!s.tidy) tidy(); save();
}
function applyCopy() { const had = [...S.saved, ...(S.plan ? [S.plan] : [])]; Object.assign(S, copyOf(imp.N)); S.saved.forEach(fixPlan); for (const q of had) if (!S.plan || planTxt(q) !== planTxt(S.plan)) keepPlan(q, S.plan && S.plan.id); fixPlan(S.plan); fixPlan(S.draft); S.pos = S.plan ? S.pos % S.plan.days.length : 0; if (imp.old) tidy(); }
const EQT = { machine: 'Machine', cable: 'Cable', barbell: 'Barbell', dumbbell: 'Dumbbells', bodyweight: 'Bodyweight', kettlebell: 'Kettlebells', 'smith machine': 'Smith machine', smith: 'Smith machine', 'ez bar': 'EZ bar', 'trap bar': 'Trap bar', 'hex bar': 'Trap bar', band: 'Resistance bands', 'resistance band': 'Resistance bands', plate: 'Plates', 'weight plate': 'Plates', ring: 'Rings' };
const TWIN = { crunches: 'crunch', flies: 'fly', flyes: 'fly', flye: 'fly', flys: 'fly', calves: 'calf', pullup: 'pull up', pullups: 'pull up', chinup: 'chin up', chinups: 'chin up', pushup: 'push up', pushups: 'push up' }, DULL = 'with the on a of and machine cable barbell dumbbell dumbbells bodyweight smith kettlebell kettlebells ez bar'.split(' ');
const tokens = s => norm(s).split(' ').filter(w => w && !DULL.includes(w)).map(w => TWIN[w] || (/ss$/.test(w) ? w : w.replace(/s$/, ''))).join(' ').split(' ').filter(Boolean).sort().join(' ');
let MATCH = null;
function matches() {
  if (!MATCH) { MATCH = new Map(); for (const x of [...LIST].sort((a, b) => b.n.length - a.n.length)) MATCH.set(x.eq + '|' + tokens(x.n), x); for (const [k, n] of [['Barbell|squat', 'Barbell Back Squat'], ['Dumbbells|curl', 'Dumbbell Bicep Curl'], ['Machine|curl', 'Machine Bicep Curl']]) if (!MATCH.has(k)) MATCH.set(k, LIST.find(x => x.n === n)); }
  return MATCH;
}
function findEx(name, eq, kind) {
  if (/smith/i.test(name) && eq !== 'Smith machine') return null;
  const x = eq === 'Machine' && /assist/i.test(name) && /dip|pull|chin/i.test(name) ? LIST.find(y => y.k === 'a' && (/dip/i.test(name) ? /dip/i : /pull/i).test(y.n)) : matches().get(eq + '|' + tokens(name));
  return x && { w: ['w', 'a'], signed: ['b', 'a'], r: ['r', 'b'], s: ['s'] }[kind].includes(x.k) ? x : null;
}
const GUESS = [[/crunch|plank|sit.?up|leg raise|knee raise|toes to bar|dragon flag/i, 'Abs'], [/leg curl|romanian|hamstring|good morning|hip hing/i, 'Hamstrings'], [/calf|calves/i, 'Calves'], [/hip thrust|glute|abduct/i, 'Glutes'], [/squat|leg press|leg extension|lunge|step.?up/i, 'Quads'], [/adduct/i, 'Inner thighs'], [/tricep|pushdown|skull|close.grip bench/i, 'Triceps'], [/wrist|forearm|reverse curl/i, 'Forearms'], [/curl/i, 'Biceps'], [/back extension|hyperext/i, 'Lower back'], [/shoulder|lateral raise|front raise|overhead press|military|rear delt|reverse (butter)?fl[yi]|face pull|upright|arnold|\bpike\b/i, 'Shoulders'], [/\brows?\b|pull.?ups?\b|pull.?downs?\b|\bchin\b|chin.?ups?\b|shrug|deadlift/i, 'Back'], [/bench|chest|fly|flies|push.?up|\bdips?\b/i, 'Chest'], [/pull|\blats?\b/i, 'Back'], [/\babs?\b|twist|\bcore\b/i, 'Abs']];
/* version 1.0.0 guessed some muscles wrong ("Machine" contains "chin"). Kept only so tidy() can put those right */
const GUESS_OLD = [[/leg curl|romanian|hamstring|good morning/i, 'Hamstrings'], [/calf|calves/i, 'Calves'], [/hip thrust|glute|abduct/i, 'Glutes'], [/squat|leg press|leg extension|lunge|step.?up/i, 'Quads'], [/adduct/i, 'Inner thighs'], [/tricep|pushdown|skull|close.grip bench/i, 'Triceps'], [/wrist|forearm|reverse curl/i, 'Forearms'], [/curl/i, 'Biceps'], [/back extension|hyperext/i, 'Lower back'], [/shoulder|lateral raise|front raise|overhead press|military|rear delt|reverse fly|face pull|upright/i, 'Shoulders'], [/bench|chest|fly|flies|push.?up|dip/i, 'Chest'], [/row|pull|chin|lat |shrug|deadlift/i, 'Back'], [/crunch|plank|sit.?up|leg raise|knee raise|\bab\b|twist|core/i, 'Abs']];
const guess = (n, l = GUESS) => (l.find(g => g[0].test(n)) || [0, ''])[1], noShare = n => guess(n) === 'Abs' || /push.?up|hyperext|hip hing/i.test(n);
function pickEx(name, eq, kind, loaded) {                        // his own exercise with this name first, then our list, then a new one
  const n = name.slice(0, 60), mine = S.custom.find(c => c.n === n && c.eq === eq && (c.k === kind || (kind === 'signed' && ['b', 'a', ...(loaded ? [] : ['r'])].includes(c.k)))); if (mine) return mine;
  return findEx(name, eq, kind) || (kind === 'signed' && !loaded && findEx(name, eq, 'r')) || customFrom(name, eq, kind === 'signed' && !loaded && noShare(name) ? 'r' : kind);
}
function customFrom(name, eq, kind) {
  const n = name.slice(0, 60), k = kind === 'signed' ? (eq === 'Machine' && /assist/i.test(n) ? 'a' : 'b') : kind, had = S.custom.find(c => c.n === n && c.eq === eq && c.k === k); if (had) return had;
  const mu = guess(n), sm = ['Biceps', 'Triceps', 'Forearms', 'Calves', 'Abs', 'Shoulders'].includes(mu) && !/press/i.test(n), [lo, hi] = k === 's' ? [20, 60] : /back squat|front squat|deadlift/i.test(n) ? [6, 8] : /leg press|lunge/i.test(n) ? [10, 12] : sm ? [10, 15] : [8, 12];
  const c = { id: 'my-' + uid(), n, eq, mu, sub: mu.toLowerCase(), lo, hi, k, f: eq === 'Dumbbells' && k === 'w' ? 2 : 0, how: '' }; S.custom.push(c); return c;
}
/* rep ranges after bringing history in: where the usual reps sit outside our range, take the range that holds them. Never asks; editable in the plan */
const BANDS = [[8, 12], [6, 8], [10, 15], [4, 6], [15, 20], [3, 6], [1, 5], [20, 30]];
function autoRanges(list) {
  const seen = {}; let n = 0; for (const w of [...list].sort((a, b) => a.t0 - b.t0)) for (const q of w.ex) if (real(q).length) (seen[q.x] = seen[q.x] || []).push(real(q)[0].r);
  for (const id in seen) { const x = X(id), a = seen[id].slice(-8).sort((p, q) => p - q), u = a[Math.floor(a.length / 2)]; if (!['w', 'b', 'a'].includes(x.k) || S.ranges[id] || (u >= x.lo && u <= x.hi)) continue; const r = BANDS.find(v => u >= v[0] && u <= v[1]); if (r) { S.ranges[id] = [...r]; n++; } }
  return n;
}
function tidy() {                                               // once, for history brought in with 1.0.0: right muscles, and rep ranges without asking
  const old = W.filter(w => w.src), sets = id => W.flatMap(w => w.ex).filter(e => e.x === id).flatMap(e => e.sets);
  if (old.length) for (const c of S.custom) { const g = guess(c.n); if (c.mu === guess(c.n, GUESS_OLD) && g && g !== c.mu) { c.mu = g; c.sub = g.toLowerCase(); } if (c.k === 'b' && noShare(c.n) && sets(c.id).every(q => !q.w)) c.k = 'r'; }
  autoRanges(old); S.tidy = 1;
}
function fromExport(text) {
  const out = []; let w = null, e = null, head = '';
  for (const raw of text.split(/\r\n|\n|\r/)) {
    const l = raw.trim(); let m;
    if ((m = l.match(/^"((?:[^"]|"")*)";"(\d{4})-(\d\d)-(\d\d)(?:[ T](\d{1,2}):(\d\d)(?::\d\d)?\s*([ap]m)?)?"(?:;"([^"]*)")?/i))) {
      let h = +(m[5] || 12); if (/pm/i.test(m[7] || '') && h < 12) h += 12; if (/am/i.test(m[7] || '') && h === 12) h = 0;
      const t = new Date(+m[2], +m[3] - 1, +m[4], h, +(m[6] || 0)).getTime(), du = (m[8] || '').match(/(\d+):(\d+)\s*h|(\d+)\s*min/i); w = { title: m[1].replace(/""/g, '"'), t, len: du ? (du[3] ? +du[3] : +du[1] * 60 + +du[2]) : 0, ex: [] }; out.push(w); e = null; head = '';
    } else if (w && (m = l.match(/^"\d+\. (.+?) · (.+?)(?: · |")/))) { e = { n: m[1].replace(/\*+$/, '').trim(), eq: EQT[norm(m[2])] || EQT[norm(m[2]).replace(/s$/, '')] || 'Misc', rows: [], u: 'lb' }; w.ex.push(e); head = ''; }
    else if (l[0] === '#') { head = l.toUpperCase(); if (e) { e.u = /;KG/.test(head) ? 'kg' : 'lb'; e.secs = /SEC/.test(head); e.plain = !/;(LB|KG)/.test(head); } }
    else if (e && head && (m = l.match(/^\d+;(.+)$/))) { const c = m[1].split(';').map(v => v.trim()), r = num(c[e.plain ? 0 : 1]), v = e.plain ? 0 : num(c[0].replace('+', '')); if (r > 0 && v !== null) { e.rows.push({ w: v, r: Math.round(r) }); if (!e.plain && /^[+-]/.test(c[0])) e.signed = true; } }
  }
  if (!out.some(q => q.ex.some(z => z.rows.length))) throw Error(NOPE);
  const have = new Set(W.map(q => q.src).filter(Boolean)), added = []; out.sort((a, b) => a.t - b.t);
  const loaded = new Set(out.flatMap(q => q.ex).filter(z => z.signed && z.rows.some(s => s.w)).map(z => z.eq + '|' + z.n));      // body-weight moves ever done with added weight
  for (const q of out) {
    const src = `file:${q.t}:${q.title}`.slice(0, 200), ex = [];
    for (const z of q.ex) {
      let r = z.rows; if (!z.secs) { if (r.length > 1 && r[r.length - 1].r === 1 && r.slice(0, -1).some(s => s.r >= 5)) r = r.slice(0, -1); if (r.every(s => s.r === 1)) r = []; } if (!r.length) continue;       // one lonely rep means "not done"
      const kind = z.secs ? 's' : z.plain ? 'r' : z.signed ? 'signed' : 'w', x = pickEx(z.n, z.eq, kind, loaded.has(z.eq + '|' + z.n)); ex.push({ x: x.id, m: 0, u: z.u, ...(x.was && kind === 'signed' && loaded.has(z.eq + '|' + z.n) ? { cnt: 1 } : {}), sets: r.map(s => ({ w: x.k === 'a' ? -Math.abs(s.w) : s.w || (x.k === 'w' ? null : 0), r: s.r })) });
    }
    q.ids = ex.map(z => [z.x, z.sets.length]); if (have.has(src) || !ex.length) continue; have.add(src); added.push(q.w = { id: uid() + added.length, t0: q.t, t1: q.t + q.len * 6e4, name: q.title.split(' · ')[0].slice(0, 40), g: S.gym, src, ex });
  }
  W.push(...added);
  const dayOf = p => p.find(s => /^Day \d+$/.test(s)), inPlan = out.map(q => ({ q, p: q.title.split(' · ') })).filter(z => z.p.length >= 3 && dayOf(z.p) && z.q.ids && z.q.ids.length), lastP = inPlan[inPlan.length - 1]; let plan = null;      // the last plan in the file: the latest version of each day
  if (lastP && !S.plan && out[out.length - 1].t - lastP.q.t < 60 * DAY) {
    const nm = z => z.p[z.p.length - 1], dn = z => +dayOf(z.p).slice(4), days = new Map(); for (const z of inPlan) if (nm(z) === nm(lastP)) days.set(dn(z), z); const ks = [...days.keys()].sort((a, b) => a - b);
    plan = { id: 'mine-' + uid(), name: nm(lastP).slice(0, 40), title: '', own: false, nums: ks, next: (ks.indexOf(dn(lastP)) + 1) % ks.length, days: ks.map(k => { const z = days.get(k); return { name: z.p[0].slice(0, 40), short: z.p[0].split(' ')[0].slice(0, 10), ex: z.q.ids.map(i => ({ x: i[0], min: clamp(i[1], 2, 5), max: clamp(i[1], 2, 5) })) }; }) };
  }
  if (plan) for (const z of inPlan) if (z.q.w && z.p[z.p.length - 1] === lastP.p[lastP.p.length - 1]) { const i = plan.nums.indexOf(+dayOf(z.p).slice(4)); if (i >= 0) { z.q.w.pid = plan.id; z.q.w.day = i; } }
  if (plan) delete plan.nums; if (!S.setup.done) { const kg = added.flatMap(w => w.ex).filter(e => e.u === 'kg').length; setUnit(kg * 2 > added.reduce((a, w) => a + w.ex.length, 0) ? 'kg' : 'lb'); }
  imp = { n: added.length, tro: trophies().got.length, plan, usePlan: !!plan, ranges: autoRanges(added) }; save();
}

/* ---------- taps ---------- */
const P = () => topS().p;
const afterThoughts = () => { const now = Date.now(), base = Math.max(S.askAt || 0, S.savedAt || 0, S.firstAt || now); if (now - base >= 7 * DAY && alive().length) { S.askAt = now; save('state'); root('today', 'saverem'); } else home(); };
const STEPS = [[2.5, 1.25], [5, 2.5], [10, 5], [1, .5], [2, 1], [20, 10], [15, 10], [25, 10]];
function setUnit(u) { const s = S.set; if (u === s.unit) return; for (const k of ['barbell', 'dumbbell', 'machine']) { const m = STEPS.find(p => p[u === 'kg' ? 0 : 1] === s[k]); s[k] = m ? m[u === 'kg' ? 1 : 0] : (k === 'machine' ? [10, 5] : [5, 2.5])[u === 'kg' ? 1 : 0]; } s.unit = u; }
const refresh = () => { if (A) for (const e of A.w.ex) if (!real(e).length) { if (e.cur) prep(e); else mark(e); } };
const pickFor = {
  add: id => { if (!A) startWork(null); let i = A.w.ex.findIndex(e => e.x === id); if (i < 0) { i = A.w.ex.push(newEntry(id)) - 1; const p = A.w.ex[i - 1]; if (p) p.ss = undefined; } openEx(i, true); },
  swap: id => {
    const e = curE(), j = A.w.ex.findIndex(q => q.x === id); if (j >= 0) return j === A.i ? openEx(j, true) : jump(j); const n = newEntry(id, { min: e.min, max: e.max, ss: e.ss }); if (e.n) n.n = e.n;
    if (!real(e).length) { A.w.ex[A.i] = n; return openEx(A.i); }
    e.ss = undefined; e.n = real(e).length; for (const k of ['un', 'bk']) if (A[k] > A.i) A[k]++; A.w.ex.splice(A.i + 1, 0, n); openEx(A.i + 1);
  },
  plan: (id, p) => { const d = target(p).days[p.i]; d.ex.push({ x: id, min: 3, max: 3 }); delete d.mins; save('state'); back(); },
  past: (id, p) => { const w = W.find(q => q.id === p.id); let i = w.ex.findIndex(e => e.x === id); if (i < 0) i = w.ex.push({ x: id, m: curM(id), u: unitOf(mkey(id, w.g, curM(id))), sets: [] }) - 1; save('log'); stack.pop(); go('editset', { wid: w.id, i, j: -1 }); }
};
function afterEdit(w, e, p) { touched(w, e, p.i); if (p.wid !== 'now') { if (w.ex.some(q => q.sets.length)) { if (w.fresh) { delete w.fresh; w.t1 = w.t0; } } else w.fresh = true; save('log'); } back(); }
const planEdit = f => () => { const p = P(), d = target(p).days[p.i]; f(p, d, d.ex); save('state'); render(); };
const madeBefore = (s = S) => { const l = many(s.lastMade); return (typeof l[0] === 'string' ? [l] : l.filter(Array.isArray)).slice(0, 3).map(q => q.filter(okId)); };      // the exercises of the last three made plans, newest first. Version 1.13.0 kept only one
const build = q => { const p = { ...q, seed: Math.random() * 2 ** 31 | 0, avoid: madeBefore() }; S.lastMade = [makeDays(p.days, p.exp, p.len, p.kind, p.seed, p.avoid, p.focus).flatMap(d => d.ex.map(e => e.x)), ...p.avoid].slice(0, 3); save('state'); go('made', p); };
const madePlan = p => { S.setup.exp = p.exp; S.setup.len = p.len; S.setup.kind = p.kind; if (p.focus) S.setup.focus = { ...p.focus }; save('state'); return { id: 'made-' + uid(), name: `${(KINDS.find(k => k[0] === p.kind) || KINDS[0])[1]}, ${plural(p.days, 'day')}`, title: '', days: makeDays(p.days, p.exp, p.len, p.kind, p.seed, p.avoid, p.focus).map(({ s, ...d }) => d) }; };
const finW = () => W.find(w => w.id === fin.id);
const ACT = {
  back, home, shut: () => root('today', 'ex'), tab: v => root(v === 'Today' ? 'today' : v === 'Plans' ? (S.plan ? 'yourplan' : 'choose') : v.toLowerCase()), go: v => go(v),
  start: () => { if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => { }); go('setup', { q: 0 }); }, hide: () => { S.hideSafety = true; save('state'); render(); }, stay: () => { S.seenAdd = true; save('state'); root(S.setup.done ? 'today' : 'first'); }, install: async () => { const e = installEvt; installEvt = null; e.prompt(); await e.userChoice; render(); },
  place: v => { if (S.setup.place !== v && !S.setup.done) S.setup.equip = null; S.setup.place = v; save('state'); render(); }, nokit: () => { S.setup.equip = []; save('state'); render(); }, kit: v => { const h = kit(); S.setup.equip = h.includes(v) ? h.filter(x => x !== v) : [...h, v]; save('state'); render(); }, days: v => { S.setup.days = +v; save('state'); render(); }, unit: v => { setUnit(v); refresh(); save(); render(); },
  setupnext: () => { const p = P(); if (p.solo) return back(); if (p.q < 3) return go('setup', { q: p.q + 1 }); S.setup.done = true; save('state'); root(S.plan ? 'today' : 'ready'); }, solo: v => go('setup', { q: +v, solo: true }),
  lift: () => topS().s === 'ready' ? root('today', { s: 'all', p: { for: 'add' } }) : go('all', { for: 'add' }),
  cdays: v => { stack[stack.length - 1].p = { days: +v }; render(); }, cardplan: v => { P().id = v; render(); }, seeplan: v => go('aplan', { id: v }), useplan: v => { const { id, name, title, days } = PLANS.find(q => q.id === v); adopt(copyOf({ id, name, title, days }), P().days); },
  make: v => go('make', { days: +v || 0 }), mkdays: v => go('make', { days: +v }), mkkind: v => go('make', { ...P(), kind: v }), mkexp: v => go('make', { ...P(), exp: v }), quick: () => go('make', { quick: true }), mkquick: v => { const d = +v; build({ days: d, kind: d === 4 ? 'upper' : 'full', exp: 'new', len: 45 }); }, mklen: v => go('make', { ...P(), len: +v, focus: okFocus(S.setup.focus) }), mkbalanced: () => build({ ...P(), focus: {} }), mkgo: () => build({ ...P(), focus: { ...P().focus } }),
  mkfocus: v => { const f = P().focus, l = ['', 'F', 'L', 'S'], full = k => (k === 'F' && howMany(f, k) >= MOSTF) || (k === 'S' && howMany(f, k) >= MOSTS); let i = (l.indexOf(f[v] || '') + 1) % 4; if (full(l[i])) { if (l[i] === 'S') note('4 is the most to leave out, so every workout still has enough in it.'); i = (i + 1) % 4; } if (l[i]) f[v] = l[i]; else delete f[v]; render(); }, replace: () => { const p = P(); adopt(p.plan, p.days, true); },
  pday: v => { P().d = +v; render(); scrollTo(0, 0); }, laterplan: v => { const { id, name, title, days } = PLANS.find(q => q.id === v); later({ id, name, title, days }); }, latermade: () => later(madePlan(P())), splan: v => go('splan', { id: v }), usesaved: v => adopt(S.saved.find(q => q.id === v)), askrmsaved: () => { P().rm = !P().rm; render(); }, rmsaved: v => { S.saved = S.saved.filter(q => q.id !== v); save('state'); back(); note('Removed.'); },
  usemade: () => { const p = P(); adopt(madePlan(p), p.days); },
  own: () => { S.draft = S.draft || { id: 'own-' + uid(), name: 'My plan', title: '', own: true, days: [] }; save('state'); go('edit', { own: true }); }, eday: v => go('editday', { ...P(), i: +v }), addday: () => { const p = P(), d = target(p), n = d.days.length + 1; d.days.push({ name: `Workout ${n}`, short: `Day ${n}`, ex: [] }); save('state'); go('editday', { own: p.own, i: n - 1 }); },
  rmday: () => { const p = P(), d = target(p); if (!p.own && d.days.length === 1) return note('A plan needs at least one workout.'); d.days.splice(p.i, 1); if (!p.own) { if (p.i < S.pos) S.pos--; S.pos %= d.days.length; for (const w of A ? [...W, A.w] : W) if (w.pid === d.id && w.day !== undefined) { if (w.day === p.i) delete w.day; else if (w.day > p.i) w.day--; } save(); } save('state'); back(); }, addex: () => go('all', { ...P(), for: 'plan' }), eex: v => go('editex', { ...P(), j: +v }),
  mvup: planEdit((p, d, l) => { [l[p.j - 1], l[p.j]] = [l[p.j], l[p.j - 1]]; p.j--; l[l.length - 1].ss = undefined; }), mvdown: planEdit((p, d, l) => { [l[p.j + 1], l[p.j]] = [l[p.j], l[p.j + 1]]; p.j++; l[l.length - 1].ss = undefined; }), superset: planEdit((p, d, l) => { l[p.j].ss = l[p.j].ss ? undefined : true; }),
  rmex: () => { const p = P(), d = target(p).days[p.i]; d.ex.splice(p.j, 1); if (d.ex.length) d.ex[d.ex.length - 1].ss = undefined; delete d.mins; save('state'); back(); },
  laterown: () => { const d = S.draft; d.days = d.days.filter(q => q.ex.length); if (!d.days.length) { save('state'); render(); return note('Add a workout with at least one exercise first.'); } S.draft = null; later(d); },
  saveplan: () => { const p = P(), d = target(p); if (!d.days.some(q => q.ex.length)) return note('Add a workout with at least one exercise first.'); d.days = d.days.filter(q => q.ex.length); if (p.own) return adopt(d); S.pos %= d.days.length; save('state'); home(); },
  easy: () => { const on = S.easy > Date.now(); S.easy = on ? 0 : Date.now() + 7 * DAY; refresh(); save(); if (!onEx()) return render(); root('today', 'ex'); note(on ? 'Easy week is off.' : `Easy week until ${dateTxt(S.easy)}.${real(curE()).length ? ' It starts with your next exercise.' : ' Your targets will wait.'}`); },
  gohard: () => { A.hard = 1; refresh(); save('now'); render(); }, dolater: () => { const j = nextIndex(); if (j < 0) return ACT.shut(); openEx(j, true); note('Saved for later. We bring you back to it.'); }, otherday: v => go('todays', { i: +v }), work: v => { if (A) return resume(); const i = +v; if (!S.plan.days[i].ex.length) return note('This workout has no exercises yet.'); startWork(S.plan.days[i], i); openEx(0); }, how: v => go('how', { x: v }), keep: resume,
  tile: v => {
    const e = curE(), log = v[0] === 's', k = +v.slice(1); if (ed && ed.e === e && (log ? ed.j : ed.n) === k) return; if (!keepOpen(true)) return; if (e.sk) return ACT.unskip(); if (!log && k === real(e).length + 1) return render();
    const q = log ? e.sets[k] : ahead(e)[k - real(e).length - 1], c = { w: q.w, r: q.r, help: q.w < 0, by: log ? q.by : S.by[e.x], was: { w: q.w, r: q.r } }; ed = log ? { e, j: k, c } : { e, n: k, c }; render();
  },
  bump: v => { const [f, up] = v.split('|'); bump(f, !!up); }, edcancel: () => { ed = null; render(); }, edsave: () => { if (keepOpen(true)) render(); },
  usesug: () => { const e = curE(), c = e.cur; Object.assign(c, { w: c.nu.w, r: c.nu.r, help: c.nu.w < 0 }); if (e.pre) delete e.pre[real(e).length + 1]; save('now'); render(); },
  helpt: () => { const c = inHand(); c.help = !(c.help || c.w < 0); if (c.w) c.w = c.help ? -Math.abs(c.w) : Math.abs(c.w); save('now'); render(); },
  done: () => done(false), askyes: () => done(true), askfix: () => { const e = curE(), reps = !e.cur.r || /rep|sec|min/.test(e.ask); e.ask = undefined; save('now'); render(); const f = (reps && $('#fr')) || $('#fw') || $('#fr'); f.focus(); f.select(); },
  next, addset: () => { const n = need(curE()); if (n > 9) return note('Ten sets is the most.'); setCount(n + 1); }, addmore: () => go('all', { for: 'add' }), unskip: () => { curE().sk = undefined; openEx(A.i, true, A.bk); },
  skip: () => { const e = curE(), k = real(e).length; if (k) e.n = k; else e.sk = true; e.ask = undefined; const j = nextIndex(); openEx(j < 0 ? A.i : j, true); note("Skipped. It won't count against you."); },
  finishq: () => A.w.ex.some(e => e.sets.length) && !A.w.ex.some(more) ? finish() : go('finishq'), finish, restok: () => { delete A.ask; save('now'); render(); }, restoff: () => { A.off.push(X(curE().x).n); delete A.ask; save('now'); render(); note('Thanks. You can tell us more after the workout.'); },
  plus30: () => { const r = A.rest; if ((Date.now() - r.s) / 1000 > r.len) { r.s = Date.now(); r.len = 30; } else r.len += 30; r.rung = false; save('now'); render(); }, skiprest: () => { A.rest.live = false; save('now'); render(); },
  undo: () => {
    const i = undoAt(); if (i < 0) return; const e = A.w.ex[i], s = e.sets.pop(); delete A.un; prep(e); if (s.d) return openEx(i, true);
    if (A.rest) A.rest.live = false; if (!real(e).length) e.odd = undefined; A.n = Math.max(0, A.n - 1); Object.assign(e.cur, { w: e.cur.first && !s.w && X(e.x).k === 'w' ? null : s.w, r: s.r, help: s.w < 0 }); openEx(i, true);
  },
  dropdone: () => { const d = A.drop, i = dropAt(); if (!(d.w > 0)) return note('Add the weight first.'); if (!(d.r > 0)) return note('Add the reps first.'); const e = A.w.ex[i]; e.sets.push({ w: d.w, r: Math.round(d.r), t: Date.now(), d: 1 }); A.drop = null; A.un = i; A.rest = { s: Date.now(), len: restOf(e), live: nextIndex() >= 0 || more(curE()) }; prep(e); openEx(A.i, true); },
  swapall: () => go('all', { for: 'swap' }), pickx: v => pickFor[P().for || 'swap'](v, P()), morex: () => { moreX(); watchMore(); }, newx: () => go('own', { name: P().q || '' }),
  ownsave: () => { const n = $('#on').value.trim(); if (!n) return note('Give it a name first.'); const k = $('#ow').value, mu = $('#om').value, eq = $('#oe').value, sm = ['Biceps', 'Triceps', 'Forearms', 'Calves', 'Abs', 'Neck'].includes(mu), [lo, hi] = k === 's' ? [20, 60] : k === 'm' ? [10, 30] : sm ? [10, 15] : [8, 12]; S.custom.push({ id: 'my-' + uid(), n, eq, mu, sub: mu.toLowerCase(), lo, hi, k, f: eq === 'Dumbbells' && k === 'w' ? 2 : 0, how: '' }); save('state'); stack.pop(); Object.assign(P(), { q: n, eq: '', mu: '', n: 0 }); render(true); },
  setn: v => setCount(+v), aim: () => { const e = curE(); go('aim', range(e.x, e)); },
  aimsave: () => {
    const p = P(), e = curE(), x = X(e.x), was = range(e.x, e), c = e.cur; if (setAim(e.x, p.lo, p.hi, was)) { save('state'); reprep(e);
      if (c && c.first && e.cur.first) { e.cur.w = c.w; if (x.k !== 's' && c.r !== Math.floor((was.lo + was.hi) / 2)) e.cur.r = c.r; } }
    save('now'); root('today', 'ex');
  },
  shown: () => { if (Date.now() - fin.at < 700) return; fin.flash = false; render(true); },
  jump: v => jump(+v), leave,
  report: () => { go('mail', {}); mail('Iron Gauntlet: bug or idea', 'What happened, or what is your idea?\n\n' + about(live() ? `${X(curE().x).n}, during a workout` : 'You')); }, mailagain: openMail, copyaddr: () => copyTxt(FEEDBACK), copytext: () => copyTxt(letter.body),
  finishok: () => TESTING ? root('today', 'thoughts') : afterThoughts(), thskip: afterThoughts, thsend: () => { const t = [0, 1, 2, 3].map(i => $('#th' + i).value.trim()), body = ['Liked', 'Disliked', 'Change', 'Would pay for'].map((l, i) => `${l}: ${t[i] || '-'}`).join('\n') + (fin && fin.off.length ? `\nTapped Something's off during: ${fin.off.join(', ')}` : ''); root('today', { s: 'mail', p: { after: true, text: body } }); mail('Iron Gauntlet: after my workout', body + about('Your thoughts')); },
  sick: () => { finW().sick = true; save('log'); render(); }, useyes: () => { finW().use = true; save('log'); render(); }, useno: () => { finW().use = false; save('log'); render(); }, unsick: v => { const w = W.find(q => q.id === v); delete w.sick; w.use = true; save('log'); render(); },
  oddno: v => { for (const e of (v === 'now' ? A.w : W.find(q => q.id === v)).ex) if (e.odd === 'ask' && (v !== 'now' || e === curE())) e.odd = 'ok'; refresh(); save(); render(); },
  oddyes: v => { const w = v === 'now' ? A.w : W.find(q => q.id === v), only = v === 'now' ? curE().x : null; for (const e of w.ex) if (e.odd === 'ask' && (!only || e.x === only)) { let m = 1; for (const q of [...W, w]) for (const z of q.ex) if (z.x === e.x && z !== e && (z.m || 0) >= m) m = z.m + 1; e.m = m; e.odd = 'ok'; S.cur[(perGym(X(e.x)) ? w.g : '*') + '|' + e.x] = m; if (v === 'now') prep(e); else if (A) for (const z of A.w.ex) if (z.x === e.x && !real(z).length) z.m = m; } refresh(); save(); render(); note('Kept separately from now on.'); },
  askbw: () => { const b = bwNow(S.set.unit); go('ask', { q: 'What do you weigh?', sub: 'It counts as part of the lift. It stays on this phone.', unit: S.set.unit, val: b ? nf(b) : '', kind: 'bw' }); }, asknext: () => { const e = curE(); go('ask', { q: 'What is the next weight up?', sub: `After ${wtxt(X(e.x), e.cur.old.w, e.u)}. We'll remember it for this machine.`, unit: e.u, kind: 'next' }); },
  addgym: () => go('ask', { q: 'Add a gym', kind: 'gym' }), addmw: () => go('ask', { q: 'Add a weight', unit: unitOf(P().k), kind: 'mw', k: P().k }), chgw: v => go('ask', { q: 'Change this weight', unit: unitOf(P().k), kind: 'mw', k: P().k, old: +v, val: v, rm: true }), askrm: () => { const p = P(), m = S.mach[p.k]; m.list = m.list.filter(v => v !== p.old); refresh(); save(); back(); },
  asksave: () => {
    const p = P(), raw = $('#av').value.trim(), v = num(raw), kg = p.unit === 'kg'; if (p.unit ? !(v > 0 && v < 5000) : !raw) return note(p.unit ? 'Type a number first.' : 'Give it a name first.');
    if (p.kind === 'bw') { if (v < (kg ? 25 : 55) || v > (kg ? 400 : 900)) return note('That does not look right. Please check it.'); S.bw = S.bw.filter(b => dayNo(b.t) !== today()); S.bw.push({ t: Date.now(), w: v, u: p.unit }); if (A) for (const e of A.w.ex) if (bodyIn(X(e.x)) && real(e).length) e.bw = bwNow(e.u); }
    if (p.kind === 'gym') { const g = { id: 'g' + uid(), n: raw.slice(0, 40) }; S.gyms.push(g); S.gym = g.id; }
    if (p.kind === 'mw') { const m = S.mach[p.k] = S.mach[p.k] || {}, a = m.list && m.list.length ? m.list : usedWeights(p.k); m.list = [...new Set([...a.filter(q => q !== p.old), v])].sort((a, b) => a - b); }
    if (p.kind === 'next') { const e = curE(), a = X(e.x).k === 'a', key = mkey(e.x, A.w.g, e.m), w = Math.abs(e.cur.old.w); if (a ? v >= w : v <= w) return note(`It should be ${a ? 'less help' : 'more'} than ${nf(w)} ${e.u}.`); const m = S.mach[key] = S.mach[key] || {}; m.list = [...new Set([...(m.list || []), w, v])].sort((a, b) => a - b); }
    refresh(); save(); back();
  },
  gym: v => { S.gym = v; save('state'); render(); }, mach: v => go('machine', { k: v }), usem: () => { const q = keyParts(P().k); S.cur[q.g + '|' + q.x] = q.m; save('state'); render(); }, toggle: v => { S.set[v] = v === 'light' ? !lightOn() : !S.set[v]; if (v === 'light') refresh(); save(); render(); },
  helpp: v => go('helpp', { i: +v }), anex: v => go('anex', { k: v }), pastw: v => go('pastw', { id: v }), pastmore: () => { P().n = (P().n || 60) + 60; render(); }, pastadd: () => go('all', { for: 'past', id: P().id }), binask: () => { P().bin = true; render(); }, binno: () => { P().bin = false; render(); }, binyes: v => { W.find(q => q.id === v).del = Date.now(); save('log'); back(); note('Moved to the bin.'); }, bring: v => { delete W.find(q => q.id === v).del; save('log'); back(); note('It is back.'); },
  pastnext: () => { const d = $('#pd').value.split('-').map(Number), i = +$('#pw').value; if (d.length !== 3 || !d[0]) return note('Pick a day first.'); const t = new Date(d[0], d[1] - 1, d[2], 12).getTime(); if (dayNo(t) > today()) return note('That day has not happened yet.'); const pd = i >= 0 && S.plan.days[i], w = { id: uid(), t0: Math.min(t, Date.now()), name: pd ? pd.name : '', g: S.gym, fresh: true, ex: pd ? pd.ex.map(e => ({ x: e.x, m: curM(e.x), u: unitOf(mkey(e.x, S.gym, curM(e.x))), sets: [] })) : [] }; if (pd) { w.day = i; w.pid = S.plan.id; } W.push(w); save('log'); swap('pastw', { id: w.id }); },
  editset: v => { const [wid, i, j] = v.split('|'); go('editset', { wid, i: +i, j: +j }); }, setdel: () => { const p = P(), w = exFor(p), e = w.ex[p.i]; e.sets.splice(p.j, 1); afterEdit(w, e, p); },
  setsave: () => { const p = P(), w = exFor(p), e = w.ex[p.i], x = X(e.x), r = Math.round(num($('#sr').value) || 0), f = $('#sw'); let v = f ? num(f.value) : 0; if (!(r > 0) || r > 999) return note('Add the reps first.'); if (v !== null && Math.abs(v) >= 2000) return note('That weight does not look right.'); if (x.k === 'w' && !(v > 0)) v = null; if (x.k !== 'w' && v === null) v = 0; if (x.k === 'a' || (x.k === 'b' && $('#sh').value === '-1')) v = -Math.abs(v); e.u = e.u || unitOf(mkey(e.x, w.g, e.m)); const z = p.j >= 0 ? Object.assign(e.sets[p.j], { w: v, r }) : { w: v, r }, by = $('#sb') && $('#sb').value; if (p.j < 0) { if (late(x) && !e.sets.length) e.cnt = 1; e.sets.push(z); } if (v > 0 && okBy(by)) z.by = by; else delete z.by; if (bodyIn(x) && e.bw == null) e.bw = bwNow(e.u); afterEdit(w, e, p); },
  file: () => { const f = $('#file'); f.value = ''; f.click(); }, usePlan: () => { imp.usePlan = !imp.usePlan; render(); }, sendfile: () => { go('mail', { text: 'Attach your file to the email before you send it.' }); mail('Iron Gauntlet: a file it could not read', 'Please attach the file here. Which app is it from?\n\n' + about('Bring in my history')); },
  carry: () => { if (imp.usePlan && imp.plan) { if (imp.copy) applyCopy(); else { const { next: n, ...p } = imp.plan; S.plan = p; S.pos = n; S.setup.days = clamp(p.days.length, 2, 5); S.setup.done = true; if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => { }); } } save(); imp = null; if (S.setup.done) home(); else root('first', { s: 'setup', p: { q: 0 } }); },
  savecopy: v => { const at = Date.now(), keep = S.savedAt; S.savedAt = at; const text = backupText(); S.savedAt = keep; S.askAt = at; save('state'); giveFile(`iron-gauntlet-copy-${isoDay(at)}.txt`, 'text/plain', text).then(ok => { if (ok) { S.savedAt = at; save('state'); } if (v === 'home') home(); else render(); if (ok) note(ANDROID ? 'Saved. There is a copy in Downloads too.' : IOS ? 'Saved.' : 'Saved to your Downloads.'); }); },
  sheet: () => giveFile(`iron-gauntlet-log-${isoDay(Date.now())}.csv`, 'text/csv', csvOut()).then(ok => ok && note(IOS ? 'Exported.' : 'Saved to your Downloads.')),
  wipe: async () => { freeAwake(); await Store.wipe(); S = DEF(); S.seenAdd = true; W = []; A = null; fin = imp = null; root('first'); }
};
const CHG = {
  sets: v => { const p = P(), d = target(p).days[p.i], e = d.ex[p.j]; [e.min, e.max] = v.split('-').map(Number); delete d.mins; }, exrest: v => { const p = P(), e = target(p).days[p.i].ex[p.j]; if (+v) e.rest = +v; else delete e.rest; }, unit: setUnit,
  munit: v => { const k = P().k, m = S.mach[k] = S.mach[k] || {}, o = unitOf(k); m.u = v; if (m.list) m.list = m.list.map(w => conv(w, o, v)); }, rlo: (v, id) => setRange(id, +v, null), rhi: (v, id) => setRange(id, null, +v)
};
for (const k of ['big', 'medium', 'small', 'drop', 'barbell', 'dumbbell', 'machine']) CHG[k] = v => { S.set[k] = +v; };
function setRange(id, lo, hi) { const p = P(), r = range(id, p.j !== undefined ? target(p).days[p.i].ex[p.j] : null); setAim(id, lo !== null ? lo : Math.min(r.lo, hi), lo !== null ? Math.max(lo, r.hi) : hi, r); }

document.addEventListener('click', ev => { const el = ev.target.closest('[data-a]'); if (el) ACT[el.dataset.a](el.dataset.v ?? ''); sync(); });
document.addEventListener('change', ev => { if (ev.target.dataset.by) { const e = curE(); if (ed && ed.e === e) { ed.c.by = ev.target.value; return; } if (ev.target.value) S.by[e.x] = ev.target.value; else delete S.by[e.x]; return save('state'); } const c = ev.target.dataset.c; if (c) { const [k, id] = c.split(':'); CHG[k](ev.target.value, id); refresh(); save(); render(); } });
const showBy = w => { const b = $('.by'); if (b) b.hidden = !(w > 0); };
document.addEventListener('change', ev => { const k = ev.target.dataset.l; if (!k) return; const p = P(); p[k] = ev.target.value; p.n = 0; ev.target.className = p[k] ? 'on' : ''; $('#res').innerHTML = listHtml(p); watchMore(); });
document.addEventListener('change', ev => { const k = ev.target.dataset.g, v = +ev.target.value; if (!k) return; const p = P(); p[k] = v; if (k === 'lo') p.hi = Math.max(v, p.hi); else p.lo = Math.min(v, p.lo); render(); });
document.addEventListener('change', ev => { if (ev.target.id === 'sh') showBy(ev.target.value === '1' && num($('#sw').value)); });
document.addEventListener('input', ev => {
  if (ev.target.id === 'sw') showBy(!($('#sh') && $('#sh').value === '-1') && num(ev.target.value));
  const t = ev.target, d = t.dataset, v = t.value.trim();
  if (d.f) { const c = inHand(), x = X(curE().x), n = v === '' ? null : num(v); if (d.f === 'w') c.w = n === null ? null : x.k === 'a' || c.help || (x.k === 'b' && c.w < 0) ? -Math.abs(n) : Math.abs(n); else c.r = n === null ? 0 : Math.max(0, Math.round(n)); curE().ask = undefined; fresh(); save('now'); }
  if (d.d) { A.drop[d.d] = num(v); save('now'); }
  if (d.q) { P().q = t.value; P().n = 0; $('#res').innerHTML = d.q === 'all' ? listHtml(P()) : mineHtml(t.value); watchMore(); }
  if (d.n && v) { const p = P(); if (d.n === 'plan') { target(p).name = v; target(p).title = ''; } else { const q = target(p).days[p.i]; q.name = v; q.short = v.split(' ')[0].slice(0, 10); } save('state'); }
});
document.addEventListener('focusin', ev => { if (ev.target.matches('input[inputmode]')) setTimeout(() => ev.target.select(), 0); });
document.addEventListener('keydown', ev => { if (ev.key === 'Enter' && ev.target.matches('input')) { ev.preventDefault(); if (ev.target.id === 'av') ACT.asksave(); else ev.target.blur(); } });
$('#file').addEventListener('change', async ev => {
  const f = ev.target.files[0]; if (!f) return; const keep = [copyOf(S), copyOf(W)];
  try { if (f.size > 3e7) throw Error(NOPE); const b = new Uint8Array(await f.arrayBuffer()); readFile(new TextDecoder(b[0] === 255 && b[1] === 254 ? 'utf-16le' : 'utf-8').decode(b)); root('imported'); }
  catch (e) { [S, W] = keep; save(); swap('import', { fail: e.constructor === Error ? e.message : NOPE }); }
});
/* a sideways swipe: the next or previous exercise in a workout, the next or previous day of a plan. Strict on purpose: one finger, quick, long and level,
   not from the screen edge (the phone's own Back), not on a number, a row that scrolls sideways or while typing, and never when the page scrolled */
let swp = null; const swipeOn = () => topS().s === 'ex' && live() ? 'ex' : $('.pv') ? 'pv' : '', offset = () => scrollY + ($('.body') ? $('.body').scrollTop : 0);
document.addEventListener('touchstart', ev => { const t = ev.touches[0], v = window.visualViewport; swp = ev.touches.length === 1 && swipeOn() && !ed && !ev.target.closest('input,select,textarea,.strip,.dtabs,nav') && !document.activeElement.matches('input,select,textarea') && !(v && v.scale > 1.05) && t.clientX > 28 && t.clientX < innerWidth - 28 ? { x: t.clientX, y: t.clientY, t: Date.now(), top: offset() } : null; }, { passive: true });
document.addEventListener('touchmove', ev => {                  // a level move is ours; anything else is the page scrolling
  if (!swp) return; const t = ev.touches[0], dx = Math.abs(t.clientX - swp.x), dy = Math.abs(t.clientY - swp.y); if (ev.touches.length > 1 || dy > 35) swp = null; else if (dx > dy * 2 && ev.cancelable) ev.preventDefault();
}, { passive: false });
document.addEventListener('touchcancel', () => { swp = null; });
document.addEventListener('touchend', ev => {
  const q = swp, t = ev.changedTouches[0]; swp = null; if (!q || ev.touches.length) return; const by = q.x - t.clientX, dx = Math.abs(by), dy = Math.abs(t.clientY - q.y), way = by > 0 ? 1 : -1;
  if (dx < 80 || dx <= dy * 2.5 || Date.now() - q.t > 700 || Math.abs(offset() - q.top) > 4) return;
  if (swipeOn() === 'ex') { if (A.w.ex[A.i + way]) jump(A.i + way); } else { const p = P(), d = clamp((p.d || 0) + way, 0, +$('.pv').dataset.days - 1); if (d !== p.d) ACT.pday(d); }
});
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') return Store.flush(data()); keepAwake(); if (T) tick(); else if (topS().s === 'today') render(); if (reg) reg.update().catch(() => { }); update(); });
addEventListener('pagehide', () => Store.flush(data()));
addEventListener('storage', ev => { if (ev.key && ev.key.startsWith('irongauntlet.') && document.visibilityState === 'hidden') Store.load().then(d => { if (d) { take(d); boot(); } }); });
addEventListener('beforeinstallprompt', ev => { ev.preventDefault(); installEvt = ev; if (topS().s === 'add') render(); });
addEventListener('appinstalled', () => { installEvt = null; note('Installed. Open it from your home screen from now on.'); });

/* ---------- updates: fetched quietly, switched to only when nobody is working out ---------- */
let reg = null;
function update() { if (reg && reg.waiting && navigator.serviceWorker.controller && !A && stack.length === 1 && topS().s === 'today') { switching = true; reg.waiting.postMessage('use-new-version'); } }
if ('serviceWorker' in navigator) {
  navigator.serviceWorker.addEventListener('controllerchange', () => { if (switching && !A) location.reload(); switching = null; });
  const keepPics = () => navigator.serviceWorker.ready.then(r => { if (r.active && !(navigator.connection && navigator.connection.saveData)) r.active.postMessage('keep-pictures'); }).catch(() => { });      // fetches whatever is still missing, one sheet at a time
  setTimeout(keepPics, 2500); addEventListener('online', keepPics);
  navigator.serviceWorker.register('sw.js', { updateViaCache: 'none' }).then(r => { reg = r; update(); r.addEventListener('updatefound', () => { const n = r.installing; if (n) n.addEventListener('statechange', () => { if (n.state === 'installed') update(); }); }); }).catch(() => { });
}

/* ---------- start ---------- */
/* Every exercise in a plan has one number of sets, never 1. Plans saved by older versions said "1 or 2": ours are worked out again for the time chosen,
   the person's own and imported ones follow what they usually do. Numbers they picked themselves (one number, 3 or more) stay. */
function usualSets(id) { const l = W.filter(w => !w.del).sort((a, b) => b.t0 - a.t0).flatMap(w => w.ex.filter(e => e.x === id && real(e).length).map(e => real(e).length)).slice(0, 5).sort((a, b) => a - b); return l.length ? l[l.length >> 1] : 0; }
const sizeRank = e => ({ big: 0, medium: 1, small: 2 })[size(X(e.x))];
function fixPlan(p) {
  if (!p || p.fix || !p.days) return; const ready = PLANS.find(q => q.id === p.id), ours = ready || /^made-/.test(p.id);
  for (const d of p.days) {
    if (!d.ex.length) continue; const kept = d.ex.map(e => e.min === e.max && e.max > 2 ? e.max : 0);
    if (ours) { Maker.fit(d.ex, sizeRank, () => d.ex.reduce((a, e) => a + secsOf(e), BASE), Math.max(45, ready ? d.mins || 45 : S.setup.len || 60) * 61.8, false); d.ex.forEach((e, i) => { if (kept[i]) e.min = e.max = kept[i]; }); }
    else for (const e of d.ex) if (e.min !== e.max || e.max < 2) e.min = e.max = clamp(usualSets(e.x) || Math.max(3, e.max), 2, 5);
  }
  p.fix = 1;
}
function take(d) { const b = DEF(), cut = Date.now() - 30 * DAY; S = { ...b, ...d.state, ranges: { ...d.state.ranges }, aim: { ...d.state.aim }, custom: d.state.custom || [], saved: Array.isArray(d.state.saved) ? d.state.saved : [], setup: { ...b.setup, ...d.state.setup }, set: { ...b.set, ...d.state.set } }; W = d.log.filter(w => !(w.del && w.del < cut) && !(w.fresh && !w.ex.some(e => e.sets.length))); A = d.now || null; if (A && (!A.w || !A.w.ex.length)) A = null; if (A) { for (const e of A.w.ex) if (e.min !== e.max) e.min = e.max = clamp(e.max || 3, 2, 10); A.i = clamp(A.i || 0, 0, A.w.ex.length - 1); delete A.from; if (A.view === 'rest' && A.rest) A.rest.live = true; A.view = 'ex'; } const old = [S.plan, S.draft].some(p => p && !p.fix); fixPlan(S.plan); fixPlan(S.draft); if (old) Store.save(data(), ['state']); if (!d.state.tidy) { tidy(); save('state'); } }
function boot() {
  if (A && !A.left) { if (!curE().cur) prep(curE()); root('today', 'ex'); keepAwake(); }
  else if (S.setup.done || W.length) root('today'); else root(INSTALLED || S.seenAdd ? 'first' : 'add');
}
Store.load().then(d => { if (d) take(d); boot(); const k = history.state && history.state.k; if (Number.isInteger(k)) H = k; else history.replaceState({ k: 0 }, ''); booted = true; sync(); document.documentElement.dataset.ready = '1'; });
