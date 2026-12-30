'use strict';
/* Makes a plan on the phone, by rules. No server. Each slot is a kind of movement with a short list of ordinary exercises, best first.
   Marks: o = new lifters only; n = simple, their first pick; m = anyone; h = once you have lifted a while; y = years of lifting. After the bar: + = only if nothing better fits; b = needs a bench; p = needs a pull-up bar. */
const Maker = (() => {
  const EQ = { B: 'Barbell', E: 'EZ bar', D: 'Dumbbells', K: 'Kettlebells', M: 'Machine', C: 'Cable', W: 'Bodyweight', R: 'Resistance bands', S: 'Suspension straps', X: 'Misc' };
  const RAW = {
    squat: 'hB Barbell Back Squat;nM Leg Press;hM Hack Squat;yB Front Squat;nD Dumbbell Goblet Squat;nK Goblet Squat;mR Banded Squat|+;nW Bodyweight Squat|+',
    quad2: 'mM Leg Press;hM Hack Squat;hD Bulgarian Split Squat|b;nD Dumbbell Goblet Squat;nK Goblet Squat;yB Front Squat',
    lunge: 'mD Reverse Lunge;hD Dumbbell Walking Lunges;mD Dumbbell Split Squat;hB Barbell Reverse Lunge;mK Kettlebell Reverse Lunge;nW Split Squat|+;mW Bodyweight Reverse Lunge|+;hW Bulgarian Split Squat|+',
    legext: 'nM Leg Extension',
    hinge: 'hB Romanian Deadlift;hB Barbell Deadlift;mD Dumbbell Romanian Deadlift;nK Kettlebell Deadlift;mK Kettlebell Romanian Deadlift;mC Cable Pull-Through;mR Banded Romanian Deadlift|+;mW Single Legged Romanian Deadlifts|+',
    legcurl: 'nM Seated Leg Curl;mM Lying Leg Curl;mR Band Leg Curl|+;mS Suspension Hamstring Curl|+;hX Towel Slide Leg Curl|+',
    glute: 'hB Barbell Hip Thrust|b;nM Machine Hip Thrust;mD Dumbbell Hip Thrust|b;mB Barbell Glute Bridge;mK Kettlebell Hip Thrust|b;mC Cable Glute Kickback;mR Banded Glute Bridge|+;nW Glute Bridge|+;hW Single Leg Glute Bridge|+',
    calf: 'nM Standing Calf Raise;nM Seated Calf Raise;mM Leg Press Calf Raise;mD Dumbbell Calf Raise;mB Barbell Calf Raise;mK Kettlebell Calf Raise;nW Bodyweight Calf Raise|+;hW Single Leg Calf Raise|+',
    hpress: 'hB Barbell Bench Press|b;mD Dumbbell Bench Press|b;nM Machine Chest Press;hB Floor Press;mK Kettlebell Floor Press;mC Cable Chest Press;mW Push-Up|+;oW Incline Push-Up|+;mS Suspension Chest Press|+',
    incline: 'hB Incline Barbell Bench Press|b;mD Incline Dumbbell Press|b;nM Incline Machine Chest Press;hW Decline Push-Up|+',
    fly: 'nM Machine Chest Fly;mC Cable Fly;hD Dumbbell Fly|b',
    vpress: 'hB Barbell Overhead Press;mD Seated Dumbbell Shoulder Press|b;nM Machine Shoulder Press;mD Dumbbell Shoulder Press;mK One Arm Kettlebell Shoulder Press;mC Cable Overhead Press;mR Banded Overhead Press|+;mW Pike Push Ups|+',
    latraise: 'mD Dumbbell Lateral Raise;mC Cable Lateral Raise;nM Machine Lateral Raise;mR Band Lateral Raise|+',
    reardelt: 'mC Cable Face Pull;nM Machine Reverse Fly;mD Rear Delt Fly;mR Band Pull Apart|+;mS Suspension Face Pull|+',
    vpull: 'nC Lat Pulldown;hW Pull-Up|p;mC Close Grip Lat Pulldown;hW Chin-Ups|p;nM Assisted Pull Ups;oW Negative Pull Ups|p;mR Band Kneeling Pulldown|+',
    hpull: 'hB Bent-Over Barbell Row;nC Seated Cable Row;mD Single-Arm Dumbbell Row;nM Chest-Supported Machine Row;mD Chest-Supported Dumbbell Row|b;mK One Arm Kettlebell Row;mB Inverted Row;mS Suspension Row|+;mR Banded Standing Row|+;mX Backpack Row|+',
    shrug: 'hD Dumbbell Shrug;hB Barbell Shrug',
    biceps: 'nD Dumbbell Bicep Curl;mC Cable Curl;hE EZ-Bar Curl;mB Barbell Curl;mD Dumbbell Hammer Curl;yD Incline Dumbbell Curl|b;nM Machine Bicep Curl;mK Kettlebell Curl;mR Band Curl|+;mS Suspension Bicep Curl|+;mX Backpack Curls|+',
    triceps: 'nC Cable Tricep Pushdown;mC Cable Overhead Tricep Extension;hB Skull Crusher|b;mD Overhead Tricep Extension;hB Close-Grip Bench Press|b;nM Machine Triceps Extension;mB Barbell Overhead Extension;hD Dumbbell Skull Crusher|b;mK Kettlebell Overhead Tricep Extension;mS Suspension Triceps Extension|+;nW Bench Dips|+;hW Diamond Push Ups|+',
    abs: 'mC Cable Crunch;hW Hanging Knee Raise|p;nM Machine Seated Crunch;nW Plank;mW Reverse Crunches;nW Dead Bug;mW Crunches'
  };
  const POOL = {}, SLOT = {};
  for (const s in RAW) POOL[s] = RAW[s].split(';').map(t => { const [a, f = ''] = t.split('|'); SLOT[a.slice(3) + '|' + EQ[a[1]]] ??= s; return { lv: a[0], eq: EQ[a[1]], n: a.slice(3), late: f.includes('+'), bench: f.includes('b'), bar: f.includes('p') }; });
  const KIN = { squat: ['quad2', 'lunge'], quad2: ['lunge', 'squat'], lunge: ['quad2', 'squat'], legext: ['quad2', 'lunge', 'squat'], hinge: ['legcurl', 'glute'], legcurl: ['hinge', 'glute'], glute: ['hinge'], incline: ['hpress'], fly: ['incline', 'hpress'], vpull: ['hpull'], hpull: ['vpull'], latraise: ['reardelt'], reardelt: ['latraise'] };
  const RANK = { squat: 0, lunge: 0, quad2: 0, hinge: 0, hpress: 0, incline: 0, vpress: 0, vpull: 0, hpull: 0, biceps: 2, triceps: 2, calf: 2, shrug: 2, abs: 3 }, rank = s => RANK[s] ?? 1;
  /* Most important first. A short workout takes the front of the list; the finished day is then put in order, big lifts first. */
  const DAY = {
    F1: ['Whole body 1', 'Day 1', 'squat hpress hpull legcurl abs triceps latraise calf biceps glute'],
    F2: ['Whole body 2', 'Day 2', 'hinge vpress vpull quad2 calf biceps incline triceps abs reardelt calf abs'],
    F3: ['Whole body 3', 'Day 3', 'lunge incline hpull glute abs biceps latraise triceps calf legcurl'],
    U1: ['Upper body 1', 'Upper 1', 'hpress hpull vpress vpull biceps triceps fly latraise reardelt abs calf'],
    U2: ['Upper body 2', 'Upper 2', 'vpull incline hpull latraise triceps biceps fly reardelt vpress abs calf'],
    L1: ['Lower body 1', 'Lower 1', 'squat hinge calf abs legcurl legext glute lunge abs'],
    L2: ['Lower body 2', 'Lower 2', 'quad2 glute legcurl calf abs lunge legext hinge abs'],
    PS: ['Chest and shoulders', 'Chest', 'hpress vpress incline triceps latraise fly triceps abs reardelt calf abs'],
    PL: ['Back and biceps', 'Back', 'vpull hpull biceps reardelt hpull biceps shrug vpull hpull abs abs'],
    LG: ['Legs', 'Legs', 'squat hinge calf abs quad2 legcurl glute legext lunge'],
    PP: ['Push', 'Push', 'hpress vpress incline triceps latraise fly abs triceps reardelt calf abs'],
    PU: ['Pull', 'Pull', 'vpull hpull biceps reardelt hpull biceps abs shrug vpull abs'],
    P1: ['Push 1', 'Push 1', 'hpress squat vpress calf triceps incline legext latraise fly triceps abs calf'],
    P2: ['Push 2', 'Push 2', 'incline quad2 latraise calf triceps fly legext vpress hpress triceps abs calf'],
    Q1: ['Pull 1', 'Pull 1', 'vpull hinge hpull biceps abs legcurl reardelt glute shrug biceps abs glute hinge abs'],
    Q2: ['Pull 2', 'Pull 2', 'hpull glute vpull legcurl biceps abs reardelt hinge shrug biceps abs glute abs'],
    SA: ['Chest, back and shoulders', 'Upper', 'hpress hpull vpress vpull latraise fly reardelt incline shrug hpress abs'],
    SB: ['Legs, arms and abs', 'Legs', 'squat hinge biceps triceps calf abs legcurl legext glute biceps triceps abs'],
    CT: ['Chest and triceps', 'Chest', 'hpress incline triceps fly triceps hpress incline abs triceps calf abs'],
    CH: ['Chest', 'Chest', 'hpress incline fly hpress incline abs triceps fly calf abs triceps'],
    BK: ['Back', 'Back', 'vpull hpull vpull hpull shrug abs reardelt biceps vpull hpull abs biceps abs'],
    SH: ['Shoulders and abs', 'Shoulders', 'vpress latraise reardelt abs vpress latraise calf triceps abs reardelt shrug'],
    AR: ['Arms and abs', 'Arms', 'biceps triceps abs biceps triceps abs biceps triceps calf abs calf']
  };
  /* The kind of plan the person asked for, for 2 to 5 days. Where the days do not divide evenly the kinds take turns. Days that come round again pick other exercises where they can. */
  const KIND = {
    full: { 2: 'F1 F2', 3: 'F1 F2 F3', 4: 'F1 F2 F3 F1', 5: 'F1 F2 F3 F1 F2' },
    upper: { 2: 'U1 L1', 3: 'U1 L1 U2', 4: 'U1 L1 U2 L2', 5: 'U1 L1 U2 L2 U1' },
    push: { 2: 'P1 Q1', 3: 'PP LG PU', 4: 'P1 Q1 P2 Q2', 5: 'P1 Q1 P2 Q2 P1' },
    split: { 2: 'SA SB', 3: 'PS LG PL', 4: 'CT LG PL SH', 5: 'CH BK SH LG AR' }
  };
  /* What a slot works: the main muscle first, then the ones that help (they count for half). Rear shoulders are kept apart from the rest of the shoulder: pulling tires them, pressing does not. */
  const WORK = { squat: 'Quads Glutes', quad2: 'Quads Glutes', lunge: 'Quads Glutes', legext: 'Quads', hinge: 'Hamstrings Glutes', legcurl: 'Hamstrings', glute: 'Glutes Hamstrings', calf: 'Calves', hpress: 'Chest Triceps Shoulders', incline: 'Chest Triceps Shoulders', fly: 'Chest', vpress: 'Shoulders Triceps', latraise: 'Shoulders', reardelt: 'Rear', vpull: 'Back Biceps', hpull: 'Back Biceps Rear', shrug: 'Traps', biceps: 'Biceps', triceps: 'Triceps', abs: 'Abs' };
  const work = x => { const s = slotOf(x); return s && WORK[s] ? WORK[s].split(' ') : [x.mu]; };
  /* Which muscles are still tired the day after these hard sets. sets: [[muscles, number of sets]]. Tired: 2 or more sets of its own, or 3 or more with helping counted as half. */
  function tired(sets) {
    const own = {}, all = {}; for (const [l, n] of sets) l.forEach((m, i) => { if (!i) own[m] = (own[m] || 0) + n; all[m] = (all[m] || 0) + (i ? n / 2 : n); });
    return new Set(Object.keys(all).filter(m => own[m] >= 2 || all[m] >= 3));
  }
  const COUNT = { new: { 45: 6, 60: 8, 75: 9 }, while: { 45: 7, 60: 8, 75: 9 }, years: { 45: 7, 60: 8, 75: 9 } };
  const BENCH = /bench|incline|decline|seated|preacher|hip thrust|chest.supported|skull/i, FREE = ['Barbell', 'EZ bar', 'Dumbbells', 'Kettlebells'];
  /* which slot an exercise from the person's own history belongs to */
  function slotOf(x) {
    const s = SLOT[x.n + '|' + x.eq], n = x.n, t = (...l) => { const q = l.find(z => z[0].test(n)); return q && q[1]; }; if (s) return s;
    switch (x.mu) {
      case 'Chest': return t([/fly|flies|flye|pec.?dec|crossover/i, 'fly'], [/incline|low.to.high/i, 'incline'], [/press|push.?up|dip/i, 'hpress']);
      case 'Back': return t([/shrug/i, 'shrug'], [/pull.?over|straight.?arm|muscle.?up/i, ''], [/pull.?down|pull.?up|chin.?up/i, 'vpull'], [/row/i, 'hpull']);
      case 'Shoulders': return t([/rear|reverse|face pull/i, 'reardelt'], [/lateral|side raise/i, 'latraise'], [/push press|jerk|clean|snatch|landmine/i, ''], [/press/i, 'vpress']);
      case 'Quads': return t([/extension/i, 'legext'], [/jump|sissy|pistol|wall/i, ''], [/lunge|split|step.?up/i, 'lunge'], [/leg press|hack|pendulum|belt/i, 'quad2'], [/squat/i, 'squat']);
      case 'Hamstrings': return t([/curl/i, 'legcurl'], [/deadlift/i, 'hinge']);
      case 'Glutes': return t([/deadlift/i, 'hinge'], [/thrust|bridge|kick.?back/i, 'glute']);
      case 'Calves': return t([/raise|press|extension/i, 'calf']);
      case 'Biceps': return t([/curl/i, 'biceps']);
      case 'Triceps': return t([/push.?down|press.?down|extension|skull|dip|close|kick.?back/i, 'triceps']);
      case 'Abs': return t([/crunch|knee raise|leg raise|plank|sit.?up|roll.?out/i, 'abs']);
    }
  }
  /* One set count per exercise: 3, or 2 on the smallest ones when the time is short, or 4 on the biggest when there is plenty. time(): seconds for the day as it stands; size: 0 is the biggest */
  function fit(day, size, time, goal, more) {
    const set = (e, n) => { e.min = e.max = n; }, order = [...day].sort((a, b) => size(a) - size(b)); for (const e of day) set(e, 3);
    for (const e of [...order].reverse()) if (time() > goal) set(e, 2);
    for (const e of order) if (e.max === 2) { set(e, 3); if (time() > goal) set(e, 2); }
    if (more && day.every(e => e.max === 3)) for (const e of order.filter(e => !size(e))) { set(e, 4); if (time() > goal) set(e, 3); }
    return day;
  }
  /* o: days, exp (new, while, years), len (minutes), have (kit names), list (all exercises), can(x), kind (full, upper, push, split; left out: we choose), fam ({id: times done lately}), secs(plan line), base (seconds before the first set) */
  function make(o) {
    const has = k => o.have.includes(k), bench = has('Dumbbells and bench') || has('Machines'), key = new Map(o.list.map(x => [x.n + '|' + x.eq, x])), used = {}, top = o.exp === 'new' ? 2 : 3, own = {};
    for (const x of o.list) if (o.fam[x.id] && x.k !== 'm' && o.can(x) && (bench || !FREE.includes(x.eq) || !BENCH.test(x.n)) && (has('Machines') || x.eq !== 'Bodyweight' || !/\bdips?\b/i.test(x.n))) { const s = slotOf(x); if (s) (own[s] = own[s] || []).push(x); }
    for (const s in own) own[s].sort((a, b) => o.fam[b.id] - o.fam[a.id] || a.n.localeCompare(b.n));
    const LV = { new: 'nmo', while: 'nmh', years: 'nmhy' }[o.exp], OPT = {};
    for (const s in POOL) {
      let l = POOL[s].filter(q => (!q.bench || bench) && (!q.bar || has('Pull-up bar'))).map(q => ({ ...q, x: key.get(q.n + '|' + q.eq) })).filter(q => q.x && o.can(q.x)), a = l.filter(q => LV.includes(q.lv));
      if (o.exp === 'new') { a.sort((p, q) => (p.lv === 'm' ? 1 : 0) - (q.lv === 'm' ? 1 : 0)); if (!a.some(q => !q.late)) a = [...l.filter(q => q.lv === 'h' && !q.late && !q.bar), ...a]; }      // a plain barbell lift beats nothing at all
      const good = a.filter(q => !q.late).map(q => q.x), mine = own[s] || [];
      OPT[s] = { good: [...mine, ...good.filter(x => !mine.includes(x))], late: a.filter(q => q.late && !mine.includes(q.x)).map(q => q.x), n: top };
    }
    if (o.rnd) { const av = new Set(o.avoid || []);      // a fresh plan each time: shuffle the good choices, and lean away from the ones in the last plan
      for (const s in OPT) { const mine = new Set((own[s] || []).map(x => x.id)), later = new Set(POOL[s].filter(q => q.lv === 'm').map(q => q.n));
        OPT[s].good = OPT[s].good.map(x => [x, o.rnd() + (av.has(x.id) ? 1 : 0) - (mine.has(x.id) ? .35 : 0) + (o.exp === 'new' && later.has(x.n) ? 3 : 0)]).sort((a, b) => a[1] - b[1]).map(z => z[0]); } }
    const pick = (s, day) => {
      const names = new Set(day.map(d => d.x.n)), from = (l, n) => { l = l.filter(x => !names.has(x.n)).slice(0, n); return l.length ? l.reduce((a, b) => (used[b.id] || 0) < (used[a.id] || 0) ? b : a) : null; }, chain = [s, ...(KIN[s] || [])];
      for (const k of ['good', 'late']) for (const z of chain) { const x = from(OPT[z][k], OPT[z].n); if (x) return { x, s: z }; }
      return null;
    };
    const pulls = OPT.vpull.good.length + OPT.hpull.good.length, parts = pulls > 2 && OPT.hpress.good.length + OPT.incline.good.length > 1 && OPT.biceps.good.length && OPT.squat.good.length + OPT.quad2.good.length > 1, skilled = o.exp !== 'new' && parts;
    const thin = !pulls || !OPT.hpress.good.length;      // little to work with: whole-body days spread it best
    const week = o.kind ? KIND[o.kind][o.days].split(' ') : { 2: ['F1', 'F2'], 3: o.exp === 'years' && parts ? ['PS', 'LG', 'PL'] : ['F1', 'F2', 'F3'], 4: thin ? ['F1', 'F2', 'F3', 'F1'] : ['U1', 'L1', 'U2', 'L2'], 5: thin ? ['F1', 'F2', 'F3', 'F1', 'F2'] : skilled ? ['PS', 'PL', 'LG', 'U1', 'L2'] : ['U1', 'L1', 'F3', 'U2', 'L2'] }[o.days];
    const goal = o.len * 60 * (o.exp === 'new' ? .9 : 1), most = COUNT[o.exp][o.len], few = { 45: 6, 60: 6, 75: 7 }[o.len];
    let before = new Set();      // the muscles the day before has tired
    return week.map((d, i) => {
      let [name, short, slots] = DAY[d], day; slots = slots.split(' '); const weary = s => o.kind && o.kind !== 'full' && o.days > 2 && before.has(WORK[s].split(' ')[0]); let spare; if (o.kind) { const c = d[0]; if (/^[FULPQ]\d$/.test(d)) { const k = week.slice(0, i + 1).filter(q => /\d/.test(q) && q[0] === c).length; name = `${{ F: 'Whole body', U: 'Upper body', L: 'Lower body', P: 'Push', Q: 'Pull' }[c]} ${k}`; short = `${{ F: 'Day', U: 'Upper', L: 'Lower', P: 'Push', Q: 'Pull' }[c]} ${k}`; } } else if (thin) [name, short] = [`Whole body ${i + 1}`, `Day ${i + 1}`]; else if (o.days === 5) { if (d === 'F3') [name, short] = ['Whole body', 'Whole']; else if (skilled && d === 'U1') [name, short] = ['Upper body', 'Upper']; else if (skilled && d === 'L2') [name, short] = ['Lower body', 'Lower']; }
      const time = () => day.reduce((a, e) => a + o.secs({ x: e.x.id, min: e.min, max: e.max }), o.base), was = { ...used };
      for (const min of [3, 2]) {      // three sets each; two only when that would leave too few exercises
        let cut = false; day = []; spare = []; for (const k in used) delete used[k]; Object.assign(used, was);
        for (const s of slots) { if (day.length >= most) break; if (weary(s)) { spare.push(s); continue; } const q = pick(s, day); if (!q) continue; if (weary(q.s)) { spare.push(s); continue; } day.push({ ...q, min, max: min }); if (time() > goal * 1.03) { day.pop(); cut = true; if (day.length >= few) break; continue; } used[q.x.id] = (used[q.x.id] || 0) + 1; }
        if (!cut || day.length >= Math.min(few, slots.length - spare.length)) break;
      }
      for (const s of spare) { if (day.length >= (pulls ? 5 : few)) break; const q = pick(s, day); if (!q) continue; day.push({ ...q, min: 2, max: 2, low: weary(q.s) }); if (time() > goal * 1.03) { day.pop(); continue; } used[q.x.id] = (used[q.x.id] || 0) + 1; }      // still tired from the day before: only when little else is left to do
      day.sort((a, b) => rank(a.s) - rank(b.s));
      fit(day, e => rank(e.s), time, goal * 1.03, o.exp !== 'new' && o.len > 45); for (const e of day) if (e.low) e.min = e.max = 2;
      if (/ and abs$/.test(name) && !day.some(e => e.s === 'abs')) name = name.slice(0, -8);
      before = tired(day.map(e => [work(e.x), e.max]));
      return { name, short, ex: day.map(e => ({ x: e.x.id, min: e.min, max: e.max, ...(e.x.n === 'Plank' && o.exp === 'new' ? { lo: 20, hi: 45 } : {}) })), s: day.map(e => e.s) };
    });
  }
  return { make, fit, KIND, slotOf, rank, POOL, work, tired };
})();
