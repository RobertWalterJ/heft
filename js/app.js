/* Heft: state, screens and actions. The lifts live in lifts.js, the figure in figure.js, the Learn tab in learn.js, warm-ups in moves.js and the experimental rep counter in coach.js.
   log.js decides what to suggest from the log and explains it, and schedule.js decides which session is on which day. */
import { backs } from './back.js';
import * as cal from './schedule.js';
import {
  AREA,
  L,
  KIT,
  PLAN,
  MUSCLE,
  NEEDS,
  DAYS,
  RELATION,
  covers,
  dayOf,
  alternatives,
  relation,
  changes,
  KITS,
  kitOf,
  hasKit,
  fitTo,
  lower,
} from './lifts.js';
import { effort, rating, decide, explain, occurrences, setLine, setTable, longDate, say, NONE } from './log.js';
import { VOICES, chosen, speak, warm } from './voice.js';
import * as sound from './sound.js';
const $ = (i) => document.getElementById(i),
  esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => '&#' + c.charCodeAt(0) + ';');
const DAY = 864e5,
  LB = 2.2046226;
/* ---------- state */
const KEY = 'heft:state',
  PREV = 'heft:before'; /* the log as it was before it was last replaced */
let S,
  tab = 'today',
  sheet = null,
  mem = null;
/* Everything that is saved. Not set until used: week (see schedule.js), kit (today's equipment), voice, undo (the last change to a session,
   forgotten on closing), cover and seen (what Learn has shown), and the parts of screens last looked at:
   pt (session in Plan), pv (s sessions, m month, w week) and pg (section of Progress). */
const blank = () => ({
  v: 3,
  unit: 'lb',
  sample: false,
  days: 3,
  people: [{ id: 'me', name: 'You' }],
  plan: PLAN() /* sessions A, B and C, and X when there is a one-off workout */,
  log: [],
  cardio: [],
  tests: [],
  weight: [],
  act: null /* the workout in progress */,
  lightUntil: 0,
  pick: null /* a session chosen by hand to be next, ahead of the calendar */,
  sel: ['me'] /* who is training next */,
  lift: 'rdl' /* the exercise and person shown in Progress */,
  who: 'me',
  knee: {},
  reports: [],
  gone: [] /* people removed who still have sets in the log */,
  dates: {},
  hours: {},
  times: {},
  cues: {},
  hex: 55 / 2.2046226,
});
const store = (k, text) => {
  try {
    localStorage.setItem(k, text);
    return true;
  } catch (e) {
    return false;
  }
};
/* returns whether the log really reached the phone's storage */
const save = () => {
  /* version 0.13 reads open knee reports from here, so an older copy of the app still shows them */
  S.knee = Object.fromEntries(S.reports.filter((x) => x.p === 'me' && !x.end).map((x) => [x.e, x.t]));
  const text = JSON.stringify(S),
    ok = store(KEY, text);
  if (ok) {
    mem = text;
    save.warned = false;
  } else if (!save.warned) {
    /* say so once: a full or blocked store would otherwise lose the session silently */
    save.warned = true;
    setTimeout(() => toast('Your phone could not save your log. Please copy a backup from Settings now.'));
  }
  return ok;
};
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
/* ---------- units */
const lbs = () => S.unit === 'lb',
  toU = (k) => (lbs() ? k * LB : k),
  toK = (x) => (lbs() ? x / LB : x);
const stepOf = (e) => (L[e].q === 'mach' ? (lbs() ? 10 : 5) : lbs() ? 5 : 2.5);
const f1 = (x) => String(Math.round(x * 10) / 10),
  wt = (k) => f1(Math.round(toU(k) * 2) / 2);
const snap = (k, e) => {
  const s = stepOf(e);
  return toK(Math.round(toU(k) / s) * s);
};
const ds = (t) => new Date(t).toLocaleDateString('en-CA', { month: 'short', day: 'numeric' });
const { iso, dayAt, monday } = cal;
const fromIso = (v) => {
  const n = new Date();
  const t = +new Date(v + 'T12:00');
  /* an empty or broken date means now */
  return !v || !Number.isFinite(t) || v === iso(n) ? +n : t;
};
const mid = (t) => {
    const d = new Date(t);
    d.setHours(0, 0, 0, 0);
    return +d;
  },
  mmss = (s) => {
    s = Math.max(0, s);
    const m = Math.floor(s / 60);
    return m + ':' + String(Math.floor(s % 60)).padStart(2, '0');
  };
const split = (s) => {
  const t = Math.round(s * 10) / 10,
    m = Math.floor(t / 60);
  return m + ':' + (t - m * 60).toFixed(1).padStart(4, '0');
};
const person = (id) => [...S.people, ...S.gone].find((p) => p.id === id)?.name || 'Partner';
const light = () => Date.now() < S.lightUntil;
/* ---------- training logic */
const hist = (p, e, all) => occurrences(S.log, p, e).filter((o) => all || !o.light);
const openReport = (p, e) => S.reports.find((x) => x.p === p && x.e === e && !x.end);
/* the suggestion and its explanation always come from the same decision */
function target(p, e) {
  /* about 10% lighter, by at least one step. The lightest step, or an empty bar, is as light as it goes. */
  const least = L[e].q === 'bar' ? toK(barOf(e)) : toK(stepOf(e)),
    down = (w) => (w > least + 0.05 ? Math.max(least, Math.min(w - toK(stepOf(e)), snap(w * 0.9, e))) : w),
    d = decide({
      log: S.log,
      p,
      e,
      lift: L[e],
      now: Date.now(),
      light: light(),
      report: openReport(p, e),
      closed: Math.max(0, ...S.reports.filter((x) => x.p === p && x.e === e && x.end).map((x) => x.end)),
      tools: {
        down,
        ease: (w) => (w > least + 0.05 ? Math.max(least, Math.min(w - toK(stepOf(e)), snap(w * 0.85, e))) : w),
        up: (w) => toK((Math.floor(toU(w) / stepOf(e) + 0.01) + 1) * stepOf(e)),
        start: () => snap(L[e].st / LB, e),
      },
    });
  return { ...d, ...explain(d, L[e], loadOf(e)) };
}
/* a weight in the chosen units, saying so when it is the weight of each dumbbell */
const loadOf = (e) => (w) => wt(w) + ' ' + S.unit + (L[e].q === 'db' && !L[e].one ? ' each' : '');
/* estimated max from the logged weight and reps alone, so a guess at reps left never moves the chart */
const e1 = (s) => s.w * (1 + s.r / 30);
const best = (sets) => Math.max(...sets.map(e1));
const lastWeight = () => [...S.weight].sort((a, b) => b.t - a.t)[0]?.kg,
  weightAt = (t) => [...S.weight].sort((a, b) => Math.abs(a.t - t) - Math.abs(b.t - t))[0]?.kg;
const watts = (t) => 2.8 / Math.pow(t.sec / t.m, 3);
const order = () => cal.order(S);
const lastOf = (k) =>
  Math.max(0, ...S.log.filter((s) => s.plan === k).map((s) => s.t)); /* when it was itself last done */
const keys = () => cal.keys(S);
/* ---------- the calendar. The rules are in schedule.js. */
const weekday = (t, how = 'long') => new Date(t).toLocaleDateString('en-CA', { weekday: how }),
  planOn = (t) => cal.planOn(S, t),
  timeOn = (t) => cal.timeOn(S, t),
  doneIn = (k, t) => cal.doneIn(S, k, t),
  scheduled = () => cal.scheduled(S),
  nextUp = () => cal.nextUp(S, Date.now());
/* a time in words, on the 12 or 24 hour clock the phone uses */
const h12 = new Intl.DateTimeFormat([], { hour: 'numeric' }).resolvedOptions().hour12,
  clockAt = (v) => (h12 ? `${+v.slice(0, 2) % 12 || 12}${v.slice(2)} ${v < '12' ? 'am' : 'pm'}` : v);
const startsAt = (t) => (timeOn(t) ? ' at ' + clockAt(timeOn(t)) : '');
const nextKey = () => (keys().includes(S.pick) ? S.pick : nextUp().k);
/* the equipment there is today. It goes back to the full gym the next day, or once the workout is saved. */
const KIT_SHORT = { gym: 'Full gym', mach: 'No barbell', db: 'Dumbbells', band: 'Band', bw: 'No equipment' };
const kitNow = () => (S.kit?.d === iso(Date.now()) ? S.kit.k : 'gym');
const exFor = (k, sel, kit = 'gym') => {
  const sets = Object.fromEntries(S.plan[k].ex);
  return fitTo(
    kit,
    S.plan[k].ex.map(([id]) => id),
  ).lifts.map(({ id, sub }) => ({
    id: sel.length < 2 && L[id].solo ? L[id].solo : id,
    n: Math.max(1, (sets[sub || id] || 3) - (light() ? 1 : 0)),
    ...(sub ? { sub } : {}),
  }));
};
/* ---------- sample training, made by running the same logic forward. Every record is marked, so it can be told apart
   from yours and removed without touching anything you logged yourself. */
const isSample = (x, all) => !!x.sample || (all && /^[swtc]\d{1,2}$/.test(x.id));
function sample() {
  S = blank();
  S.sample = true;
  S.people.push({ id: 'p1', name: 'Sam' }, { id: 'p2', name: 'Alex' });
  const now = Date.now,
    real = now.call(Date),
    noon = mid(real) + 12 * 36e5;
  const plan = [];
  for (let w = 8; w >= 0; w--) {
    plan.push([w * 7 + 7, 'B', ['me']]);
    if (w % 2 === 0) plan.push([w * 7 + 5, 'C', ['me']]);
    plan.push([w * 7 + 3, 'A', w % 3 === 1 ? ['me', 'p1'] : ['me', 'p1', 'p2']]);
  }
  plan.sort((a, b) => b[0] - a[0]);
  try {
    plan.forEach(([d, k, who], i) => {
      const t = noon - d * DAY;
      Date.now = () => t;
      S.log.push({
        id: 's' + i,
        t,
        end: t + (44 + (i % 4) * 4) * 6e4,
        plan: k,
        name: S.plan[k].name,
        who,
        ex: exFor(k, who).map((x, j) => ({
          id: x.id,
          n: x.n,
          sets: Object.fromEntries(
            who.map((p, pi) => {
              const g = target(p, x.id),
                u = L[x.id].u === 's' ? 5 : 1;
              if (g.first && pi) g.w = snap(g.w * (pi === 1 ? 1.35 : 0.8), x.id);
              return [
                p,
                Array.from({ length: x.n }, (_, q) => ({
                  w: g.w,
                  r: Math.max(
                    1,
                    g.r +
                      (g.first ? 2 * u : (i + j + pi) % 3 === 0 ? 0 : u) -
                      (q === x.n - 1 && (i + j + pi) % 4 === 0 ? u : 0),
                  ),
                  e: q === x.n - 1 ? 1 : 2,
                })),
              ];
            }),
          ),
        })),
        sample: true,
      });
    });
  } finally {
    Date.now = now;
  }
  for (let i = 9; i >= 0; i--)
    S.weight.push({
      id: 'w' + i,
      t: noon - i * 6 * DAY - DAY,
      kg: 83.6 + i * 0.27 + [0.3, -0.4, 0.2, -0.1, 0.5, -0.3][i % 6],
    });
  S.tests.push(
    { id: 't1', t: noon - 50 * DAY, kind: '2k', m: 2000, sec: 512.4 },
    { id: 't2', t: noon - 6 * DAY, kind: '2k', m: 2000, sec: 499.8 },
    { id: 't3', t: noon - 34 * DAY, kind: '30 min', m: 6480, sec: 1800 },
  );
  S.cardio.push(
    { id: 'c1', t: noon - DAY, type: 'Easy erg', min: 30, km: 6.3, rpe: 4, hr: 134 },
    { id: 'c2', t: noon - 4 * DAY, type: 'Home workout', min: 22, rpe: 5 },
    { id: 'c3', t: noon - 8 * DAY, type: 'Run', min: 28, km: 4.1, rpe: 6, hr: 148 },
  );
  for (const k of ['cardio', 'tests', 'weight']) S[k].forEach((x) => (x.sample = true));
}
/* Make a saved or pasted log safe to use: known lifts only, real dates and numbers, fixed choices.
   Free text is kept as typed, because every screen escapes it. Throws if this is not a log at all. */
function tidy(j) {
  if (!j || typeof j !== 'object' || !j.plan || !Array.isArray(j.log)) throw new Error('not a log');
  const s = { ...blank(), ...j },
    list = (v) => (Array.isArray(v) ? v : []),
    txt = (v, n) => String(v ?? '').slice(0, n),
    num = (v) => (Number.isFinite(+v) ? +v : 0),
    whole = (v, lo, hi, or) => Math.min(hi, Math.max(lo, Math.round(num(v)) || or)),
    when = (v) => (Number.isFinite(+v) && +v > 0 ? +v : Date.now()),
    id = (v) =>
      String(v ?? '')
        .replace(/[^\w-]/g, '')
        .slice(0, 24) || uid();
  s.unit = s.unit === 'kg' ? 'kg' : 'lb';
  s.days = s.days === 2 ? 2 : 3;
  s.people = list(s.people)
    .map((p) => ({ id: id(p?.id), name: txt(p?.name, 24) }))
    .filter((p) => p.name);
  if (!s.people.some((p) => p.id === 'me')) s.people.unshift({ id: 'me', name: 'You' });
  /* people who have been removed, or whom an older version forgot, keep the sets they logged */
  s.gone = list(s.gone)
    .map((p) => ({ id: id(p?.id), name: txt(p?.name, 24) }))
    .filter((p) => p.name && !s.people.some((q) => q.id === p.id));
  for (const x of s.log)
    for (const y of list(x?.ex))
      for (const [p, a] of Object.entries(y?.sets || {}))
        if (list(a).length && /^[\w-]{1,24}$/.test(p) && ![...s.people, ...s.gone].some((q) => q.id === p))
          s.gone.push({ id: p, name: 'Former partner' });
  const here = (p) => s.people.some((q) => q.id === p),
    known = (p) => here(p) || s.gone.some((q) => q.id === p),
    who = (v, ok = known) => {
      const w = list(v).filter(ok);
      return w.length ? w : ['me'];
    },
    some = (x, k) => (list(x[k]).some(here) ? { [k]: x[k].filter(here) } : {}),
    mine = (x) => (x?.sample ? { sample: true } : {});
  const sets = (o) =>
    Object.fromEntries(
      Object.entries(o || {})
        .filter(([p]) => known(p))
        .map(([p, a]) => [
          p,
          /* a set with no readable count of reps says nothing, so it is left out instead of being counted as one */
          list(a)
            .filter((x) => num(x?.r) >= 1)
            .map((x) => ({ w: Math.max(0, num(x.w)), r: whole(x.r, 1, 999, 1), e: effort(x.e) })),
        ]),
    );
  const lifts = (a) =>
    list(a)
      .filter((x) => x && L[x.id])
      .map((x) => ({
        id: x.id,
        n: whole(x.n, 1, 12, 1),
        sets: sets(x.sets),
        ...(x.note !== undefined ? { note: txt(x.note, 200) } : {}),
        ...(x.knee ? { knee: true } : {}),
        ...(x.closed ? { closed: true } : {}),
        ...(L[x.from] ? { from: x.from } : {}),
        ...(L[x.sub] ? { sub: x.sub } : {}),
        ...(x.of ? { of: whole(x.of, 1, 12, 1) } : {}),
        ...some(x, 'own'),
        ...some(x, 'ack'),
        ...some(x, 'skip'),
        ...some(x, 'back'),
        ...(x.cues
          ? {
              cues: list(x.cues)
                .filter((c) => known(c?.p))
                .map((c) => ({ p: c.p, c: txt(c.c, 80) })),
            }
          : {}),
      }));
  const plan = {},
    fresh = PLAN();
  for (const k of ['A', 'B', 'C', 'X']) {
    const p = s.plan[k];
    if (!p) {
      if (k !== 'X') plan[k] = fresh[k];
      continue;
    }
    plan[k] = {
      name: txt(p.name, 40) || 'Session',
      who:
        { 'Best with partners': fresh.A.who, 'Good on your own': fresh.B.who, 'Shorter, on your own': fresh.C.who }[
          p.who
        ] || txt(p.who, 70),
      ...(DAYS[p.type] ? { type: p.type } : {}),
      ...(KITS[p.kit] ? { kit: p.kit } : {}),
      ...(num(p.at) ? { at: num(p.at) } : {}),
      ex: list(p.ex)
        .filter((e) => L[e?.[0]]?.st !== undefined)
        .map((e) => [e[0], whole(e[1], 1, 6, 3)]),
    };
  }
  s.plan = plan;
  s.log = s.log
    .map((x) => ({
      id: id(x?.id),
      t: when(x?.t),
      end: num(x?.end) >= when(x?.t) ? when(x.end) : when(x?.t) /* no end recorded: no length */,
      /* a one-off stays a one-off in the log after it has left the plan */
      plan: plan[x?.plan] || x?.plan === 'X' ? x.plan : 'A',
      name: txt(x?.name, 40),
      who: who(x?.who),
      ...(rating(x?.rpe) ? { rpe: x.rpe } : {}),
      ...mine(x),
      ...(x?.light ? { light: true } : {}),
      ...('ABC'.includes(x?.counts || '-') ? { counts: x.counts } : {}),
      ...(x?.extra ? { extra: true } : {}),
      ex: lifts(x?.ex),
    }))
    .filter((x) => x.ex.length);
  s.cardio = list(s.cardio).map((x) => ({
    id: id(x?.id),
    t: when(x?.t),
    type: txt(x?.type, 30) || 'Other',
    min: Math.max(0, num(x?.min)),
    km: Math.max(0, num(x?.km)),
    hr: Math.max(0, num(x?.hr)),
    split: /^\d:\d\d(\.\d)?$/.test(x?.split) ? x.split : '',
    rpe: rating(x?.rpe),
    ...mine(x),
  }));
  s.tests = list(s.tests)
    .map((x) => ({
      id: id(x?.id),
      t: when(x?.t),
      kind: ['2k', '30 min', '6k', '5k', '500 m'].includes(x?.kind) ? x.kind : '2k',
      m: num(x?.m),
      sec: num(x?.sec),
      ...mine(x),
    }))
    .filter((x) => x.m > 0 && x.sec > 0);
  s.weight = list(s.weight)
    .map((x) => ({ id: id(x?.id), t: when(x?.t), kg: num(x?.kg), ...mine(x) }))
    .filter((x) => x.kg > 20 && x.kg < 400);
  if (s.act) {
    const ex = lifts(s.act.ex),
      w = who(s.act.who, here);
    s.act = !ex.length
      ? null
      : {
          ...s.act,
          id: id(s.act.id),
          t: when(s.act.t),
          plan: plan[s.act.plan] || s.act.plan === 'X' ? s.act.plan : 'A',
          name: txt(s.act.name, 40),
          who: w,
          ex,
          i: whole(s.act.i, 0, ex.length - 1, 0),
          p: w.includes(s.act.p) ? s.act.p : w[0],
          /* a rest still running survives a reload, or a change made in another tab */
          rest: Object.fromEntries(
            Object.entries(s.act.rest || {}).filter(
              ([k, v]) => w.includes(k) && v > Date.now() && v < Date.now() + 9e5,
            ),
          ),
          w: Math.max(0, num(s.act.w)),
          r: whole(s.act.r, 1, 999, 1),
          last: ex[s.act.last?.i]?.sets[s.act.last.p]?.length ? { i: s.act.last.i, p: s.act.last.p } : null,
          rpe: rating(s.act.rpe) ?? undefined,
          fin: num(s.act.fin),
          open: !!s.act.open,
        };
  }
  s.sel = who(s.sel, here);
  if (!s.sel.includes('me')) s.sel.unshift('me');
  s.who = here(s.who) ? s.who : 'me';
  s.pick = plan[s.pick] ? s.pick : null;
  s.pt = plan[s.pt] ? s.pt : null;
  s.pv = 'mw'.includes(s.pv || '-') ? s.pv : 's';
  s.pg = ['s', 'b', 'e', 'h'].includes(s.pg) ? s.pg : 's';
  s.lift = L[s.lift] ? s.lift : 'rdl';
  s.lightUntil = num(s.lightUntil);
  if (!KITS[s.kit?.k]) delete s.kit;
  const days = Object.entries(s.week || {}).filter(
    ([k, v]) => 'ABC'.includes(k) && Number.isInteger(v) && v >= 0 && v < 7,
  );
  if (s.week) s.week = Object.fromEntries(days.filter(([, v], i) => days.findIndex((q) => q[1] === v) === i));
  const clock = (v) => /^([01]\d|2[0-3]):[0-5]\d$/.test(v);
  s.hours = Object.fromEntries(Object.entries(s.hours || {}).filter(([k, v]) => plan[k] && clock(v)));
  s.times = Object.fromEntries(
    Object.entries(s.times || {}).filter(
      ([d, v]) => /^\d{4}-\d\d-\d\d$/.test(d) && +new Date(d) > Date.now() - 60 * DAY && (v === '' || clock(v)),
    ),
  );
  s.dates = Object.fromEntries(
    Object.entries(s.dates || {}).filter(
      ([d, k]) => /^\d{4}-\d\d-\d\d$/.test(d) && +new Date(d) > Date.now() - 60 * DAY && (k === '-' || plan[k]),
    ),
  );
  s.sample = !!s.sample;
  if (s.voice !== false && !VOICES[s.voice]) delete s.voice;
  if (s.sound !== false && !sound.SOUNDS[s.sound]) delete s.sound;
  /* once: Barbell day began with two heavy squats in a row. If it is still just as Heft wrote it, use the new one. */
  if (!(num(s.rev) >= 1) && plan.A.ex.join() === 'hex_squat,3,squat,3,bench,3,bb_row,3,pullup,3')
    plan.A.ex = PLAN().A.ex;
  s.rev = 1;
  delete s.undo;
  /* a knee report stays open until the person says otherwise. Older versions kept only the latest date for each lift. */
  s.reports = Array.isArray(j.reports)
    ? j.reports
        .filter((x) => x && L[x.e] && known(x.p) && num(x.t) > 0)
        .map((x) => ({ id: id(x.id), p: x.p, e: x.e, t: +x.t, ...(num(x.end) ? { end: +x.end } : {}) }))
    : Object.entries(s.knee || {})
        .filter(([k, v]) => L[k] && num(v) > 0)
        .map(([k, v]) => ({ id: uid(), p: 'me', e: k, t: +v }));
  delete s.quiz;
  s.cues = Object.fromEntries(
    Object.entries(s.cues || {})
      .filter(([k, v]) => L[k] && typeof v === 'string')
      .map(([k, v]) => [k, txt(v, 80)]),
  );
  s.seen = Object.fromEntries(
    Object.entries(s.seen || {})
      .filter(([, v]) => Number.isFinite(+v))
      .slice(-200),
  );
  delete s.turn;
  /* what the front page of Learn is showing, and what it showed lately in each place */
  const cov = s.cover && typeof s.cover === 'object' ? s.cover : {},
    texts = (o) =>
      Object.fromEntries(
        Object.entries(o && typeof o === 'object' ? o : {})
          .slice(0, 4)
          .map(([k, v]) => [k, Array.isArray(v) ? v.slice(-30).map((t) => txt(t, 200)) : txt(v, 200)]),
      );
  s.cover = { day: txt(cov.day, 10), ids: texts(cov.ids), past: texts(cov.past) };
  s.hex = num(s.hex) > 10 && num(s.hex) < 60 ? num(s.hex) : 55 / LB;
  return s;
}
/* read a saved or pasted log of any version, without touching the one in use */
function adopt(was) {
  const s = tidy(was);
  /* a log saved before version 2 keeps everything, but its untouched default barbell day picks up the newer lifts */
  if ((was.v || 1) < 2 && JSON.stringify(s.plan.A?.ex) === `[["box_squat",3],["bench",3],["bb_row",3],["deadbug",2]]`)
    s.plan.A = PLAN().A;
  s.v = 3;
  return s;
}
function load() {
  try {
    const j = localStorage.getItem(KEY);
    if (j) {
      S = adopt(JSON.parse(j));
      mem = j;
      return;
    }
  } catch (e) {
    /* a log that cannot be read is set aside, never overwritten */
    try {
      const j = localStorage.getItem(KEY);
      if (j) localStorage.setItem(KEY + ':unreadable', j);
    } catch (e2) {}
  }
  if (/github\.io$/.test(location.hostname)) {
    S = blank();
  } else sample();
  save();
}
/* ---------- pictures */
const barOf = (e) => (L[e].bar ? Math.round(toU(S.hex) * 2) / 2 : lbs() ? 45 : 20);
function plates(k, e) {
  const bar = barOf(e),
    set = lbs() ? [45, 35, 25, 10, 5, 2.5] : [20, 15, 10, 5, 2.5, 1.25];
  let r = (toU(k) - bar) / 2;
  const o = [];
  if (r < -0.1) return null;
  for (const p of set)
    while (r >= p - 0.05) {
      o.push(p);
      r -= p;
    }
  return o;
}
const PC = ['#1f4fe0', '#e0262b', '#0a0a0a', '#fff', '#0a0a0a', '#e0262b'],
  PH = [136, 122, 104, 78, 60, 48],
  PW = [30, 27, 24, 19, 15, 13];
function pic(k, e, blue) {
  const q = L[e].q,
    fg = blue ? '#fff' : '#0a0a0a',
    st = `stroke="${fg}" stroke-width="2"`;
  if (q === 'bar') {
    const p = plates(k, e);
    if (!p) return '';
    const set = lbs() ? [45, 35, 25, 10, 5, 2.5] : [20, 15, 10, 5, 2.5, 1.25];
    let x = 92,
      g = '';
    for (const v of p) {
      const i = set.indexOf(v),
        h = PH[i],
        w = PW[i];
      g += `<rect x="${x}" y="${75 - h / 2}" width="${w}" height="${h}" rx="5" fill="${PC[i]}" ${st}/><text x="${x + w / 2}" y="80" text-anchor="middle" font-size="${v % 1 ? 10 : 14}" font-weight="800" fill="${i === 3 ? '#0a0a0a' : '#fff'}">${v}</text>`;
      x += w + 3;
    }
    return `<svg viewBox="0 0 360 168" role="img" aria-label="Barbell, each side: ${p.join(' plus ') || 'no plates'}"><rect x="-400" y="70" width="480" height="10" fill="#9a9a9a"/><rect x="-400" y="70" width="480" height="3" fill="#d6d6d6"/><rect x="76" y="58" width="14" height="34" rx="3" fill="#6f6f6f"/><rect x="90" y="66" width="225" height="18" rx="3" fill="#b5b5b5"/><rect x="90" y="66" width="225" height="5" fill="#e4e4e4"/>${g}<text x="348" y="${p.length ? 164 : 120}" text-anchor="end" font-size="16" font-weight="700" fill="${fg}">${p.length ? 'Each side: ' + p.join(' + ') : 'Empty bar'}</text></svg>`;
  }
  if (q === 'db') {
    return `<svg viewBox="0 0 360 150" role="img" aria-label="Dumbbell"><rect x="130" y="66" width="100" height="18" rx="8" fill="#9a9a9a"/><rect x="130" y="66" width="100" height="6" rx="3" fill="#d6d6d6"/>${[62, 230].map((x) => `<path d="M${x + 14} 24h40l14 20v62l-14 20h-40l-14-20v-62z" fill="#0a0a0a" ${blue ? st : ''}/><path d="M${x + 14} 24h40l14 20h-68z" fill="#3a3a3a"/><text x="${x + 34}" y="86" text-anchor="middle" font-size="24" font-weight="800" fill="#fff">${wt(k)}</text>`).join('')}</svg>`;
  }
  if (q === 'mach') {
    const n = Math.min(9, Math.max(1, Math.round(toU(k) / (lbs() ? 20 : 10))));
    return `<svg viewBox="0 0 360 150" role="img" aria-label="Weight stack with the pin at ${wt(k)}"><rect x="172" y="0" width="6" height="16" fill="#6f6f6f"/>${Array.from({ length: 9 }, (_, i) => `<rect x="105" y="${14 + i * 14.5}" width="140" height="12.5" rx="2" fill="${i < n ? '#0a0a0a' : '#9a9a9a'}" opacity="${i < n ? 1 : 0.55}"/>`).join('')}<rect x="236" y="${17 + (n - 1) * 14.5}" width="34" height="6" rx="3" fill="#e0262b"/><text x="280" y="${26 + (n - 1) * 14.5}" font-size="18" font-weight="800" fill="${fg}">${wt(k)}</text></svg>`;
  }
  return '';
}
function line(id, pts, fmt, trend) {
  const el = $(id);
  if (!el) return;
  const W = el.clientWidth || 340,
    H = +el.dataset.h || 190;
  el.style.height = H + 'px';
  if (pts.length < 2) {
    el.innerHTML = `<text x="0" y="30" font-size="16" fill="currentColor">Your chart will appear once there are two entries.</text>`;
    return;
  }
  const ys = pts.map((p) => p.y),
    a = Math.min(...ys),
    b = Math.max(...ys),
    pad = (b - a || 1) * 0.18,
    t0 = pts[0].t,
    t1 = pts.at(-1).t || 1,
    X = (t) => 6 + ((W - 76) * (t - t0)) / (t1 - t0 || 1),
    Y = (y) => H - 26 - ((H - 50) * (y - a + pad)) / (b - a + 2 * pad),
    src = trend || pts,
    z = src.at(-1);
  el.setAttribute('viewBox', `0 0 ${W} ${H}`);
  el.style.height = H + 'px';
  el.innerHTML = `<line x1="0" x2="${W}" y1="${H - 24}" y2="${H - 24}" stroke="var(--line)"/>${trend ? pts.map((p) => `<circle cx="${X(p.t)}" cy="${Y(p.y)}" r="3.5" fill="var(--mute)" opacity=".6"/>`).join('') : ''}<polyline points="${src.map((p) => X(p.t) + ',' + Y(p.y)).join(' ')}" fill="none" stroke="var(--good)" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"/><circle cx="${X(z.t)}" cy="${Y(z.y)}" r="6" fill="var(--good)"/><text x="${X(z.t) + 12}" y="${Y(z.y) + 6}" font-size="19" font-weight="800" fill="currentColor">${fmt(z.y)}</text><text x="6" y="${Y(src[0].y) - 12}" font-size="15" fill="var(--mute)">${fmt(src[0].y)}</text><text x="6" y="${H - 5}" font-size="14" fill="var(--mute)">${ds(t0)}</text><text x="${X(t1)}" y="${H - 5}" text-anchor="end" font-size="14" fill="var(--mute)">${ds(t1)}</text>`;
}
/* ---------- screens */
const rep = (e, r) => (L[e].u === 's' ? r + ' s' : r);
const tgt = (e, g) =>
  g.code === 'report' ? 'Check first' : g.manual ? 'You choose' : (g.w ? wt(g.w) + ' × ' : '') + rep(e, g.r);
const chip = (a, v, on, t) =>
  `<button class="chip" data-a="${a}" data-v="${esc(v)}" aria-pressed="${!!on}">${esc(t)}</button>`;
const sessMin = (xs, n) =>
  Math.round(xs.reduce((a, x) => a + x.n * (L[x.id].rest + 45) * (n > 1 ? 1.15 : 1), 0) / 60 + 6);
/* what fitting a session to the equipment changed */
const both = (a) => (a.length > 1 ? a.slice(0, -1).join(', ') + ' or the ' + a.at(-1) : a[0]);
const fitted = (xs, left) => {
  if (!left.length)
    return xs.some((x) => x.sub) ? 'Changed to suit your equipment.' : 'Your equipment covers this session.';
  return `There is no good match for the ${both(left.map((e) => lower(L[e].n)))}, so ${left.length > 1 ? 'they are' : 'it is'} left out.`;
};
function today() {
  const k = nextKey(),
    P = S.plan[k],
    kit = kitNow(),
    xs = exFor(k, S.sel, kit),
    left = fitTo(
      kit,
      P.ex.map(([e]) => e),
    ).out,
    swapped = S.sel.length < 2 && S.plan[k].ex.some(([e]) => L[e].solo),
    first = xs[0] && target('me', xs[0].id),
    mins = sessMin(xs, S.sel.length),
    due = nextUp(),
    trainedToday = cal.trained(S, Date.now()),
    means = cal.standsFor(S, k, Date.now()),
    late = cal.missed(S, Date.now()).find((x) => x.k === k),
    /* one line on where this session comes from in the plan */
    from =
      due.k !== k
        ? means.counts || means.trade
          ? 'In place of ' + esc(S.plan[due.k].name)
          : late
            ? 'Still to do from ' + weekday(late.t)
            : 'Your choice'
        : due.why === 'today'
          ? startsAt(due.t)
            ? 'Today' + startsAt(due.t)
            : 'Planned today'
          : due.why === 'missed'
            ? 'Still to do from ' + (iso(due.t) === iso(Date.now()) ? 'today' : weekday(due.t))
            : due.why === 'later'
              ? (trainedToday ? 'Next, ' : '') + weekday(due.t) + startsAt(due.t)
              : 'Next up';
  const recent = (x) => !isSample(x, S.sample) && Date.now() - x.t < 36 * 36e5,
    hard = S.cardio.find((c) => c.rpe >= 7 && recent(c)),
    test = S.tests.find(recent),
    mon = mid(Date.now()) - ((new Date().getDay() + 6) % 7) * DAY;
  let did = 0;
  const wk = Array.from({ length: 7 }, (_, i) => {
    const d = new Date(mon);
    d.setDate(d.getDate() + i);
    const t = +d,
      s = S.log.some((x) => mid(x.t) === t),
      c = S.cardio.some((x) => mid(x.t) === t) || S.tests.some((x) => mid(x.t) === t);
    did += s || c ? 1 : 0;
    return `<i class="${t === mid(Date.now()) ? 'now' : ''}">${s ? '<u style="background:#0a0a0a"></u>' : ''}${c ? '<u style="background:#1f4fe0"></u>' : ''}</i>`;
  }).join('');
  return `<div class="scr"><div class="field"><div class="w">
  <div class="row sp"><b>${S.act ? 'In progress' : (trainedToday ? 'Done today. ' : '') + (light() && !trainedToday ? 'Lighter week' : from) + (trainedToday ? '' : ', about ' + mins + ' min')}</b><button class="wk" data-a="pgo" data-v="h" aria-label="This week: ${did} active ${did === 1 ? 'day' : 'days'}. Open history">${wk}</button></div>
  <h1 class="h1s" style="margin-top:4px">${esc(S.act ? S.act.name : P.name)}</h1>
  ${S.act ? '' : `<div class="tpic">${!xs[0] || !first ? '' : first.manual ? `<p>${first.line}</p>` : pic(first.w, xs[0].id)}</div><div class="row wrap" role="group" aria-label="Who is training" style="margin-top:10px">${S.people.map((p) => chip('sel', p.id, S.sel.includes(p.id), p.name)).join('')}<button class="chip" data-a="sheet" data-v="people" aria-label="Add a training partner">+</button></div>`}
  <div class="row" style="margin-top:12px">${S.act ? '' : `<button class="btn k kit" data-a="sheet" data-v="kit" aria-label="Equipment today: ${KITS[kit]}. Tap to change">${KIT_SHORT[kit]} ▾</button>`}<button class="btn k grow" data-a="${S.act ? 'resume' : 'start'}">${S.act ? 'Back to workout' : S.sel.length > 1 ? 'Start together' : 'Start'}</button></div></div></div>
  <div class="pad fill">${
    S.act
      ? '<p class="mute" style="padding-block:10px">You have a workout in progress. Everything you have logged so far is saved.</p>'
      : `<div class="scroll" role="group" aria-label="Session">${keys()
          .map(
            (o) =>
              `<button class="chip sm" data-a="pick" data-v="${o}" aria-pressed="${o === k}">${esc(S.plan[o].name)}</button>`,
          )
          .join('')}</div>
  <div style="margin-top:4px">${xs
    .map((x) => {
      const g = target('me', x.id);
      return `<button class="rowl" data-a="how" data-v="${x.id}"><img class="th" data-th="${x.id}" alt=""><b class="one">${L[x.id].n}</b><span class="n">${tgt(x.id, g)}<span class="s mute" style="font-weight:500"> · ${x.n} ${x.n === 1 ? 'set' : 'sets'}</span></span></button>`;
    })
    .join('')}</div>
  ${test ? `<p class="s" style="margin-top:6px">You did a ${test.kind} test on ${longDate(test.t)}. If your legs still feel it, stop your leg exercises a little earlier today.</p>` : hard ? `<p class="s" style="margin-top:6px">You rated your cardio on ${longDate(hard.t)} as ${hard.rpe} out of 10. If your legs still feel it, stop your leg exercises a little earlier today.</p>` : kit !== 'gym' ? `<p class="s mute" style="margin-top:6px">${fitted(xs, left)}</p>` : swapped ? '<p class="s mute hint" style="margin-top:6px">You are training alone, so the bench press has been changed to dumbbells.</p>' : ''}`
  }
  <div class="tiles" style="grid-template-columns:repeat(5,1fr);margin-top:auto;padding-top:10px">${[
    ['mrun', 'lift', 'Warm up'],
    ['mrun', 'after', 'Stretch'],
    ['sheet', 'cardio', 'Cardio'],
    ['sheet', 'test', 'Erg test'],
    ['sheet', 'weigh', 'Weight'],
  ]
    .map(([a, v, t]) => `<button data-a="${a}" data-v="${v}">${t}</button>`)
    .join('')}</div>
  ${S.sample ? '<p class="s mute" style="margin-top:8px">You are looking at sample training. <button class="link" style="min-height:0" data-a="sheet" data-v="fresh">Start my own</button></p>' : ''}</div></div>`;
}
/* the calendar in Plan, a month or a week at a time. calAt is how many months or weeks away from now it is showing. */
let calAt = 0,
  calDay = ''; /* the day picked in the month */
const inCal = () => S.pv === 'm' || S.pv === 'w';
const names = (xs) => xs.map(([e]) => L[e].n).join(', ');
/* what a day holds, for the month and the week, and the same in words for a screen reader */
const dayOn = (t) => {
  const d = iso(t),
    now = iso(Date.now()),
    logs = S.log.filter((x) => iso(x.t) === d),
    cardio = S.cardio.filter((x) => iso(x.t) === d),
    /* extras leave the day's plan standing */
    k = d >= now && !cal.trained(S, t) ? planOn(t) : null,
    early = k && doneIn(k, t),
    late = !logs.length && cal.missed(S, Date.now()).find((x) => iso(x.t) === d)?.k,
    name = logs.length ? logs[0].name : k || late ? S.plan[k || late].name : '',
    said = logs.length
      ? name + ', done'
      : early
        ? `${name}, already done on ${weekday(early.t)}`
        : k
          ? name + ', planned' + startsAt(t)
          : late
            ? name + ', missed'
            : d < now
              ? cardio.length
                ? ''
                : 'Nothing logged'
              : 'Rest day';
  return {
    d,
    logs,
    cardio,
    k,
    early,
    late,
    past: d < now,
    name,
    due: k && !early,
    now: d === now,
    label: `${weekday(t)}, ${longDate(t)}. ${[said, cardio.length ? 'Cardio logged' : ''].filter(Boolean).join('. ')}`,
  };
};
/* one day in full. Each workout that was done has its own row, so that each can be opened. */
const dayRows = (t) => {
  const o = dayOn(t),
    date = `<span class="date">${weekday(t, 'short')}<b>${new Date(t).getDate()}</b></span>`,
    row = (go, top, sub, extra = '') =>
      `<button class="rowl cal${o.now ? ' now' : ''}" ${go}>${date}<span class="grow">${top ? `<b class="calt">${top}</b>` : ''}${sub ? `<span class="s mute">${sub}</span>` : ''}${extra}</span></button>`,
    cardio = o.cardio.map((x) => esc(x.type) + ', ' + f1(x.min) + ' min').join('. '),
    also = cardio ? `<span class="s mute one">${cardio}</span>` : '';
  if (o.logs.length)
    return o.logs
      .map((x, i) =>
        row(
          `data-a="open" data-v="log:${x.id}"`,
          esc(x.name) + '<span class="need ok">Done</span>',
          (x.counts ? `Counted as ${esc(S.plan[x.counts].name)}. ` : x.extra ? 'Extra workout. ' : '') +
            names(x.ex.map((e) => [e.id])),
          i ? '' : also,
        ),
      )
      .join('');
  if (o.late)
    return row(
      `data-a="doMissed" data-v="${o.late}"`,
      esc(o.name) + '<span class="need">Missed</span>',
      names(S.plan[o.late].ex),
      also,
    );
  if (o.past)
    return o.cardio.length
      ? row(`data-a="open" data-v="cardio:${o.cardio[0].id}"`, '', '', also)
      : row('disabled', '<span class="mute">Nothing logged</span>');
  const change = `data-a="day" data-v="${o.d}"`;
  if (!o.k) return row(change, '<span class="mute">Rest day</span>', '', also);
  if (o.early)
    return row(change, `<span class="mute">${esc(o.name)}</span>`, 'Already done on ' + weekday(o.early.t), also);
  return row(
    change,
    esc(o.name) + (timeOn(t) ? `<span class="need ok">${clockAt(timeOn(t))}</span>` : ''),
    names(S.plan[o.k].ex) || 'No exercises yet',
    also,
  );
};
/* the first of the month that is showing */
const monthAt = () => {
  const d = new Date();
  return +new Date(d.getFullYear(), d.getMonth() + calAt, 1, 12);
};
/* the day whose details are at the bottom: the one picked, or today, or the first day showing */
const picked = () => {
  if (calDay) return +new Date(calDay + 'T12:00');
  if (!calAt) return dayAt(Date.now());
  return S.pv === 'm' ? monthAt() : dayAt(monday(Date.now()), calAt * 7);
};
const cellAttrs = (o, sel) =>
  `data-a="calDay" data-v="${o.d}" aria-pressed="${o.d === sel}"${o.now ? ' aria-current="date"' : ''} aria-label="${esc(o.label)}"`;
function month(sel) {
  const first = monthAt(),
    m = new Date(first).getMonth();
  let cells = '';
  for (
    let t = monday(first);
    t <= first || new Date(t).getMonth() === m || new Date(t).getDay() !== 1;
    t = dayAt(t, 1)
  ) {
    if (new Date(t).getMonth() !== m) {
      cells += '<span></span>';
      continue;
    }
    const o = dayOn(t);
    cells += `<button class="${o.logs.length ? 'did' : o.due ? 'due' : o.late ? 'late' : ''}${o.now ? ' now' : ''}" ${cellAttrs(o, sel)}><b>${new Date(t).getDate()}${o.cardio.length ? '<i></i>' : ''}</b><span>${o.logs.length || o.due || o.late ? esc(o.name) : ''}</span></button>`;
  }
  return `<div class="month"><div class="dow" aria-hidden="true">${['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((x) => `<span>${x}</span>`).join('')}</div><div class="mdays">${cells}</div>${LEGEND}</div>`;
}
const LEGEND =
  '<p class="key s mute"><span><i class="did"></i>Done</span><span><i class="due"></i>Planned</span><span><i class="dot"></i>Cardio</span></p>';
/* the week: a column for each day, with the hours running down. Sessions with no start time sit in a row above. */
function weekGrid(sel) {
  const from = dayAt(monday(Date.now()), calAt * 7),
    hour = (v) => +v.slice(0, 2) + v.slice(3) / 60,
    days = Array.from({ length: 7 }, (_, i) => {
      const t = dayAt(from, i),
        o = dayOn(t),
        blocks = o.logs.map((x) => {
          const at = new Date(x.t).toTimeString().slice(0, 5);
          return { cls: 'did', name: x.name, at, long: Math.max(0.5, (x.end - x.t) / 36e5 || 1) };
        });
      if (o.due) {
        const xs = S.plan[o.k].ex.map(([id, n]) => ({ id, n }));
        blocks.push({ cls: 'due', name: S.plan[o.k].name, at: timeOn(t), long: sessMin(xs, 1) / 60 });
      }
      if (o.late) blocks.push({ cls: 'late', name: o.name, at: timeOn(t), long: 1 });
      return { t, o, blocks };
    }),
    timed = days.flatMap((x) => x.blocks.filter((b) => b.at)),
    a = Math.min(6, ...timed.map((b) => Math.floor(hour(b.at)))),
    z = Math.max(22, ...timed.map((b) => Math.min(24, Math.ceil(hour(b.at) + b.long)))),
    pc = (h) => ((h - a) / (z - a)) * 100,
    loose = days.some((x) => x.blocks.some((b) => !b.at)),
    marks = [0, 3, 6, 9, 12, 15, 18, 21].filter((h) => h >= a && h < z),
    block = (b) =>
      `<span class="block ${b.cls}"${b.at ? ` style="top:min(${pc(hour(b.at)).toFixed(1)}%, 100% - 46px);height:${(pc(a + b.long) || 0).toFixed(1)}%"` : ''}>${b.at ? `<b>${clockAt(b.at).replace(' ', '')}</b>` : ''}${esc(b.name)}</span>`;
  return `<div class="month wkg"><div class="cols${loose ? ' loose' : ''}"><div class="gut" aria-hidden="true"><span></span>${loose ? '<em>No time</em>' : ''}<div>${marks.map((h) => `<span style="top:${pc(h).toFixed(1)}%">${clockAt(String(h).padStart(2, '0') + ':00').replace(h12 ? ':00' : '', '')}</span>`).join('')}</div></div>${days
    .map(
      ({ t, o, blocks }) =>
        `<button class="${o.now ? 'now' : ''}" ${cellAttrs(o, sel)}><span class="head">${weekday(t, 'short')}<b>${new Date(t).getDate()}</b>${o.cardio.length ? '<i></i>' : ''}</span>${
          loose
            ? `<span class="any">${blocks
                .filter((b) => !b.at)
                .map(block)
                .join('')}</span>`
            : ''
        }<span class="hours">${marks.map((h) => `<u style="top:${pc(h).toFixed(1)}%"></u>`).join('')}${blocks
          .filter((b) => b.at)
          .map(block)
          .join('')}</span></button>`,
    )
    .join('')}</div>${LEGEND}</div>`;
}
/* the picked day: its exercises, and a way to change it */
const pickedDay = (sel) =>
  `<div class="picked">${dayRows(picked())}${sel >= iso(Date.now()) && !dayOn(picked()).logs.length ? `<button class="btn full" data-a="day" data-v="${sel}">${planOn(picked()) ? 'Edit this day' : 'Plan this day'}</button>` : dayOn(picked()).late ? `<button class="btn full" data-a="doMissed" data-v="${dayOn(picked()).late}">Do it next</button>` : ''}</div>`;
function calendar() {
  const mon = S.pv === 'm',
    from = dayAt(monday(Date.now()), calAt * 7),
    base = S.days === 3 ? 'Monday, Wednesday and Friday' : 'Tuesday and Friday',
    title = mon
      ? new Date(monthAt()).toLocaleDateString('en-CA', { month: 'long', year: 'numeric' })
      : ['Last week', 'This week', 'Next week'][calAt + 1] || ds(from) + ' to ' + ds(dayAt(from, 6)),
    what = mon ? 'month' : 'week',
    sel = scheduled() || calDay ? iso(picked()) : '',
    notice = sel
      ? ''
      : `<div class="over"><p>You have not chosen your training days yet. Tap a day to put a session on it, or begin with ${base} and change them afterwards.</p><button class="btn p" data-a="usualDays">Use ${base}</button></div>`;
  const loose = cal.unplaced(S).map((k) => esc(S.plan[k].name)),
    note = loose.length
      ? `<p class="s mute">${loose.join(' and ')} ${loose.length > 1 ? 'have' : 'has'} no day yet. Tap a day.</p>`
      : '';
  return `<div class="scr fixed"><div class="field"><div class="w"><div class="row sp"><h1 class="h1s">${title}</h1><button class="chip sm" data-a="pv" data-v="s">Sessions</button></div>
  <div class="row" style="margin-top:10px"><button class="chip sm" data-a="wk" data-v="-1" aria-label="Earlier ${what}">‹</button><div class="segt grow" style="background:#0002"><button data-a="pv" data-v="m" aria-pressed="${mon}">Month</button><button data-a="pv" data-v="w" aria-pressed="${!mon}">Week</button></div><button class="chip sm" data-a="wk" data-v="1" aria-label="Later ${what}">›</button></div></div></div>
  <div class="pad fill" style="overflow:auto">${mon ? month(sel) : weekGrid(sel)}${note}${sel ? pickedDay(sel) : notice}</div></div>`;
}
function plan() {
  if (inCal()) return calendar();
  const ks = keys(),
    k = ks.includes(S.pt) ? S.pt : nextKey(),
    P = S.plan[k],
    ids = P.ex.map((e) => e[0]),
    kind = DAYS[P.type] ? P.type : dayOf(ids),
    cov = covers(kind, ids),
    undo = S.undo?.k === k;
  return `<div class="scr"><div class="field"><div class="w"><div class="row sp"><h1 class="h1s">${S.days} days a week</h1><button class="chip sm" data-a="pv" data-v="m">Calendar</button></div><div class="row wrap" style="margin-top:12px">${[2, 3].map((n) => chip('days', n, S.days === n, n + ' days')).join('')}<button class="chip" data-a="sheet" data-v="light" aria-pressed="${light()}">${light() ? 'Lighter week on' : 'Lighter week'}</button></div></div></div>
  <div class="pad fill"><div class="scroll" role="group" aria-label="Session">${ks.map((o) => `<button class="chip sm" data-a="pt" data-v="${o}" aria-pressed="${o === k}">${esc(S.plan[o].name)}</button>`).join('')}</div>
  <p class="s mute hint" style="margin:8px 0 2px">${esc(P.who)}, about ${sessMin(
    P.ex.map(([id, n]) => ({ id, n })),
    1,
  )} minutes. Tap an exercise to change it.</p>
  <div>${P.ex.map(([e, n], i) => `<button class="rowl" data-a="edit" data-v="${k}:${i}"><img class="th" data-th="${e}" alt=""><b class="one">${L[e].n}</b><span class="n">${n} × ${L[e].r.join('–')}${L[e].u || ''}</span></button>`).join('')}</div>
  <div class="row wrap" style="gap:6px;margin-top:10px"><button class="need kind" data-a="ptype" data-v="${k}" aria-label="Kind of day: ${DAYS[kind][0]}. Tap to change">${DAYS[kind][0]} ▾</button>${cov
    .map((c) => {
      if (c.met) return `<span class="need ok">${c.label}</span>`;
      /* a day does not have to hold everything: say where else in the week it is */
      const other = ks.find(
        (o) => o !== k && o !== 'X' && NEEDS[c.need][1].some((i) => S.plan[o].ex.some((e) => e[0] === i)),
      );
      return other
        ? `<span class="need else">${c.label}: ${esc(S.plan[other].name)}</span>`
        : `<button class="need" data-a="add" data-v="${k}:${c.need}" aria-label="${c.label} is not in your week. Tap to add one">+ ${c.label}</button>`;
    })
    .join('')}</div>
  <div class="tiles" style="grid-template-columns:repeat(${k === 'X' ? 4 : 3},1fr);margin-top:auto;padding-top:10px"><button data-a="add" data-v="${k}">Add a lift</button><button data-a="${undo ? 'unvary' : 'vary'}" data-v="${k}">${undo ? 'Undo' : 'Try variations'}</button>${k === 'X' ? '<button data-a="dropX">Remove</button>' : ''}<button data-a="nextUp" data-v="${k}" style="background:var(--ink);color:var(--bg)">Do this next</button></div></div></div>`;
}
const trendW = () => {
  const a = [...S.weight].sort((x, y) => x.t - y.t);
  let m = null,
    pt = 0;
  return a.map((p) => {
    const al = m === null ? 1 : 1 - Math.exp(-(p.t - pt) / (10 * DAY));
    m = m === null ? p.kg : m + al * (p.kg - m);
    pt = p.t;
    return { t: p.t, y: m };
  });
};
/* how many lifts have a higher estimate than they did five weeks ago */
function change() {
  const cut = Date.now() - 35 * DAY;
  let r = [];
  for (const e in L) {
    if (!L[e].st) continue;
    if (L[e].u) continue;
    const h = hist('me', e);
    if (h.length < 3) continue;
    const old = h.filter((x) => x.t <= cut)[0] || h.at(-1);
    if (old !== h[0]) r.push(best(h[0].sets) / best(old.sets) - 1);
  }
  return {
    n: r.length,
    up: r.filter((v) => v > 0.01).length,
  };
}
function progress() {
  const c = change(),
    five = S.log.filter((s) => Date.now() - s.t < 35 * DAY),
    head = S.sample ? 'Sample training' : 'The last five weeks',
    t = S.pg || 's',
    kg = lastWeight();
  let body = '';
  if (t === 's') {
    const done = Object.keys(L).filter((e) => !L[e].u && L[e].st && hist(S.who, e, 1).length);
    if (!done.includes(S.lift)) S.lift = done[0] || 'rdl';
    const vol = {};
    S.log
      .filter((s) => Date.now() - s.t < 7 * DAY)
      .forEach((s) => s.ex.forEach((x) => (vol[L[x.id].a] = (vol[L[x.id].a] || 0) + (x.sets.me?.length || 0))));
    body = `${S.people.length > 1 ? `<div class="scroll" style="margin-bottom:8px">${S.people.map((p) => `<button class="chip sm" data-a="who" data-v="${p.id}" aria-pressed="${S.who === p.id}">${esc(p.name)}</button>`).join('')}</div>` : ''}${done.length ? `<label><span class="row sp s">Estimated maximum, ${S.unit} <button class="link" style="min-height:28px" data-a="sheet" data-v="raw">See the sets</button></span><select id="liftSel">${done.map((e) => `<option value="${e}" ${e === S.lift ? 'selected' : ''}>${L[e].n}</option>`).join('')}</select></label><svg id="c1" data-h="${$('view').clientHeight < 620 ? 70 : 136}" role="img" aria-label="Estimated one-rep max over time" style="margin-top:8px"></svg>` : '<p class="mute" style="padding-block:14px">Once you have logged a few sessions, you will be able to see how each lift is changing.</p>'}
    <div style="margin-top:auto;padding-top:8px"><p class="s b">Sets you logged for each area in the last 7 days</p>${Object.keys(
      AREA,
    )
      .map(
        (a) =>
          `<div class="row" style="min-height:25px"><span class="s" style="width:132px;flex:none">${AREA[a]}</span><span class="bar grow" style="margin:0;height:12px"><i style="width:${((vol[a] || 0) / Math.max(1, ...Object.values(vol))) * 100}%"></i></span><b class="n" style="width:26px;font-size:15px">${vol[a] || 0}</b></div>`,
      )
      .join('')}</div>`;
  }
  if (t === 'b')
    body = `<svg id="c2" data-h="170" role="img" aria-label="Body weight trend"></svg><p style="margin-top:10px">${S.sample ? 'These are sample weights, not yours.' : !kg ? 'If you choose to record your weight, the line will show the overall direction and smooth out the daily ups and downs.' : 'Weight changes can have several causes. This chart alone can’t tell you whether you’re eating enough to support your training.'}</p><button class="btn p full" style="margin-top:auto" data-a="sheet" data-v="weigh">Add body weight</button>`;
  if (t === 'e') {
    const ts = [...S.tests].sort((a, b) => b.t - a.t),
      bestT = Math.max(1, ...ts.map(watts));
    body = `<div>${
      ts
        .slice(0, 5)
        .map((x) => {
          const w = watts(x),
            k = weightAt(x.t);
          return `<button class="rowl" style="min-height:52px" data-a="open" data-v="tests:${x.id}"><span class="grow"><b>${x.kind}</b> <span class="s mute">${ds(x.t)}</span><span class="bar" style="display:block;height:10px;margin-top:4px"><i style="width:${(w / bestT) * 100}%"></i></span></span><span class="n">${split((x.sec / x.m) * 500)}<span class="s mute" style="font-weight:500"> /500 m</span><br><span class="s mute" style="font-weight:500">${Math.round(w)} W${k ? ', ' + (w / k).toFixed(2) + ' W/kg' : ''}</span></span></button>`;
        })
        .join('') || '<p class="mute" style="padding-block:10px">No tests yet.</p>'
    }</div><p class="s mute" style="margin-top:10px">Begin with a 30 minute test at a pace you can keep up. After two or three weeks of regular rowing, try a 2k. Repeating each one every couple of months will show you how you are progressing.</p><button class="btn p full" style="margin-top:auto" data-a="sheet" data-v="test">Log a test</button>`;
  }
  if (t === 'h') {
    const rec = [
      ...S.log.map((x) => ({ ...x, k: 'log', l: x.name, r: Math.round((x.end - x.t) / 6e4) + ' min' })),
      ...S.cardio.map((x) => ({ ...x, k: 'cardio', l: x.type, r: x.min + ' min' })),
      ...S.tests.map((x) => ({
        ...x,
        k: 'tests',
        l: x.kind + ' erg test',
        r: x.kind === '30 min' ? x.m + ' m' : split(x.sec),
      })),
    ].sort((a, b) => b.t - a.t);
    body = `<div style="flex:1;min-height:0;overflow:auto">${
      rec
        .map(
          (x) =>
            `<button class="rowl" style="min-height:50px" data-a="open" data-v="${x.k}:${x.id}"><span><b>${esc(x.l)}</b>${isSample(x, S.sample) ? ' <span class="s mute">Sample</span>' : ''}<br><span class="s mute">${ds(x.t)}${
              x.who?.length > 1
                ? ', with ' +
                  x.who
                    .filter((p) => p !== 'me')
                    .map((p) => esc(person(p)))
                    .join(' and ')
                : ''
            }</span></span><span class="n">${x.r}</span></button>`,
        )
        .join('') || '<p class="mute" style="padding-block:10px">Everything you log will be listed here.</p>'
    }</div>`;
  }
  return `<div class="scr${t === 'h' ? ' fixed' : ''}"><div class="field"><div class="w"><h1 class="h1s">${head}</h1><div class="two" style="margin-top:8px"><div><div class="big" style="font-size:40px">${five.length}</div><b class="s">${five.length === 1 ? 'Session' : 'Sessions'}</b></div><div><div class="big" style="font-size:40px">${S.sample ? NONE : c.up}<small>${S.sample ? '' : 'of ' + c.n}</small></div><b class="s">Higher estimates</b></div></div></div></div>
  <div class="pad fill"><div class="segt" role="group" aria-label="Section">${[
    ['s', 'Strength'],
    ['b', 'Body'],
    ['e', 'Erg'],
    ['h', 'History'],
  ]
    .map(([v, n]) => `<button data-a="pg" data-v="${v}" aria-pressed="${t === v}">${n}</button>`)
    .join('')}</div><div class="fill" style="padding-top:10px">${body}</div></div></div>`;
}
const hasPrev = () => {
  try {
    return !!localStorage.getItem(PREV);
  } catch (e) {
    return false;
  }
};
function more() {
  const sg = (a, o, on, wide = 0) =>
    `<div class="segt" style="width:${wide ? `min(76%,${wide}px)` : 'min(58%,240px)'}">${o.map(([v, t]) => `<button data-a="${a}" data-v="${v}" aria-pressed="${on === v}">${t}</button>`).join('')}</div>`;
  return `<div class="scr"><div class="field"><div class="w"><h1 class="h1s">Settings</h1></div></div><div class="pad fill">
  <div class="rowl" style="min-height:64px"><b>Units</b>${sg(
    'unit',
    [
      ['lb', 'Pounds'],
      ['kg', 'Kilos'],
    ],
    S.unit,
  )}</div>
  <button class="rowl" style="min-height:52px" data-a="sheet" data-v="hex"><b>Hex bar weight</b><span class="n">${f1(Math.round(toU(S.hex) * 2) / 2)} ${S.unit}</span></button>
  <div class="rowl" style="min-height:52px"><b>Voice</b>${sg('voice', [...Object.entries(VOICES), ['', 'Off']], chosen(S.voice), 270)}</div>
  <div class="rowl" style="min-height:52px"><button class="link" data-a="sheet" data-v="sounds" aria-label="What the sounds mean">Sound</button>${sg('sound', [...Object.entries(sound.SOUNDS), ['', 'Off']], sound.sounding(S.sound), 240)}</div>
  <div style="padding-block:12px;border-bottom:1px solid var(--line)"><b>Training partners</b><div class="row wrap" style="margin-top:8px">${S.people
    .filter((p) => p.id !== 'me')
    .map(
      (p) =>
        `<button class="chip sm" data-a="rmAsk" data-v="${p.id}" aria-label="Remove ${esc(p.name)}">${esc(p.name)} ×</button>`,
    )
    .join('')}<button class="chip sm" data-a="sheet" data-v="people">+ Add</button></div></div>
  <div style="padding-block:12px"><b>Your log</b> <span class="s mute">is stored only on this phone</span><div class="tiles" style="grid-template-columns:repeat(${hasPrev() ? 4 : 3},1fr);margin-top:8px"><button data-a="backup">Copy backup</button><button data-a="sheet" data-v="restore">Restore</button>${hasPrev() ? '<button data-a="goBack">Earlier log</button>' : ''}<button data-a="sheet" data-v="fresh">Start fresh</button></div></div>
  <button class="btn full" style="margin-top:auto" data-a="sheet" data-v="about">About Heft</button></div></div>`;
}
/* ---------- in the gym */
const A = () => S.act,
  cur = () => A().ex[A().i],
  cnt = (x, p) => x.sets[p]?.length || 0,
  /* this person has nothing more to do here: every set is logged, or they chose to skip it */
  over = (x, p) => cnt(x, p) >= x.n || !!x.skip?.includes(p),
  full = (x) => !!x.closed || A().who.every((p) => over(x, p)),
  /* what has to be settled before this person's next set: an open knee report, or a weight only they can choose */
  gate = (x, p, g) =>
    over(x, p) || x.closed
      ? null
      : openReport(p, x.id) && !x.ack?.includes(p)
        ? 'report'
        : g.manual && !cnt(x, p) && !x.own?.includes(p)
          ? 'choose'
          : null,
  /* the note for a lift: today's if there is one (even an emptied one), otherwise the latest from past sessions */
  noteFor = (x) =>
    x.note !== undefined
      ? x.note
      : [...S.log]
          .sort((m, q) => q.t - m.t)
          .flatMap((z) => z.ex.filter((q) => q.id === x.id))
          .find((q) => q.note !== undefined)?.note || '';
function prep() {
  const a = A(),
    x = cur(),
    p = a.p,
    g = target(p, x.id),
    d = x.sets[p]?.at(-1);
  a.w = d ? d.w : g.w;
  a.r = d ? (L[x.id].u ? d.r : Math.min(g.r, d.r)) : g.r;
}
/* a workout left unfinished on an earlier day, with nothing logged for six hours */
const stale = () => {
  const a = A();
  return !!a && !a.fin && iso(a.t) !== iso(Date.now()) && Date.now() - Math.max(a.at || a.t, a.on || 0) > 6 * 36e5;
};
let asked;
function gymDraw() {
  const a = A(),
    el = $('run');
  el.hidden = !a || !a.open;
  if (el.hidden) return;
  if (a.fin) {
    el.innerHTML = finish();
    return;
  }
  const x = cur(),
    X = L[x.id],
    p = a.p,
    g = target(p, x.id),
    h = hist(p, x.id)[0],
    n = cnt(x, p),
    rs = a.rest[p] && a.rest[p] > Date.now(),
    done = full(x),
    stop = gate(x, p, g),
    u = X.u === 's',
    grp = a.who.length > 1;
  const warm =
    X.q === 'bar' && n === 0 && !openReport(p, x.id) && toU(a.w) > (lbs() ? 65 : 30)
      ? [
          [barOf(x.id), 8],
          [toU(snap(a.w * 0.5, x.id)), 5],
          [toU(snap(a.w * 0.75, x.id)), 3],
        ]
          .filter((s, i, all) => !i || s[0] > all[i - 1][0])
          .map((s) => f1(s[0]) + ' × ' + s[1])
          .join(', ')
      : '';
  const note = noteFor(x),
    /* only a reminder you saved yourself in Learn. The camera's old remarks stay in the log and are not repeated. */
    cue = p === 'me' && S.cues[x.id],
    /* the set just logged, whose reps left can still be filled in */
    was = a.last && a.ex[a.last.i]?.sets[a.last.p]?.at(-1);
  const info = [
    cue && `<b>Remember:</b> ${esc(cue)}`,
    note && `<b>Note:</b> ${esc(note)}`,
    rs ? 'The timer is only a guide. Take longer if you do not feel ready for the next set.' : g.line,
    h &&
      'Last time, on ' +
        ds(h.t) +
        (isSample(
          S.log.find((q) => q.id === h.id),
          S.sample,
        )
          ? ' (sample)'
          : '') +
        ', you did <b>' +
        setLine(h.sets, X, loadOf(x.id)) +
        '</b>.',
    warm && `<b>Warm up with</b> ${warm}`,
  ]
    .filter(Boolean)
    .map((t) => `<span class="clamp">${t}</span>`)
    .join('');
  /* once for each time it appears */
  const asks = stop && [a.id, a.i, p, stop].join();
  if (asks && asks !== asked) sound.play('care', undefined, 0.7);
  asked = asks;
  if (stop) {
    el.innerHTML = pause(stop, g, p);
    return;
  }
  el.innerHTML = `<div class="field ${rs ? 'blue' : ''}"><div class="w"><div class="row sp"><button class="link" data-a="hide">Close</button><span class="b" id="clk">${mmss((Date.now() - a.t) / 1e3)}</span><button class="link" data-a="end">Finish</button></div>
  <div class="steps">${a.ex.map((q, i) => `<button data-a="go" data-v="${i}" class="${i === a.i ? 'c' : full(q) ? 'd' : ''}" aria-label="${L[q.id].n}"></button>`).join('')}</div>
  ${grp ? `<div class="scroll" style="margin-bottom:8px">${a.who.map((q) => `<button class="chip sm" data-a="turn" data-v="${q}" aria-pressed="${q === p}">${esc(person(q))} ${cnt(x, q)}/${x.n}</button>`).join('')}</div>` : ''}
  <div class="row sp" style="align-items:baseline"><h2 class="one">${X.n}</h2><b style="flex:none">${rs ? 'Rest' : n < x.n ? 'Set ' + (n + 1) + ' of ' + x.n : n + ' sets done'}</b></div>
  ${
    rs
      ? `<div class="big" id="rst" role="timer" style="margin-top:6px">${mmss((a.rest[p] - Date.now()) / 1e3 + 0.9)}</div><p style="margin-top:8px;font-size:19px"><b>${done ? 'All sets done' : 'Next: ' + tgt(x.id, { w: a.w, r: a.r })}</b>${grp && !done ? ', ' + esc(person(p)) : ''}</p><div class="row" style="margin-top:12px"><button class="btn k" data-a="plus">+30 s</button><button class="btn k grow" data-a="skip">Skip rest</button></div><div class="pic">${done ? '' : pic(a.w, x.id, 1)}</div>`
      : `<div class="row" style="align-items:baseline;gap:12px;margin-top:6px">${a.w ? `<div class="big">${wt(a.w)}<small>${S.unit}${X.q === 'db' && !X.one ? ' each' : ''}</small></div><b class="xr">× ${a.r}${u ? ' s' : ''}</b>` : `<div class="big">${a.r}<small>${u ? 'seconds' : 'reps'}</small></div>`}</div><div class="pic">${pic(a.w, x.id)}</div>`
  }
  <button class="info" data-a="sheet" data-v="why" aria-label="Why this target?">${info}</button></div></div>
  <div class="ctl">${n ? `<div class="scroll" role="group" aria-label="Sets logged. Tap one to redo it"><span class="s mute" style="align-self:center;flex:none">Tap to redo</span>${x.sets[p].map((s, i) => `<button class="chip sm" data-a="undo" data-v="${i}" aria-label="Redo set ${i + 1}">${tgt(x.id, s)}</button>`).join('')}</div>` : ''}
  ${
    was
      ? `<div class="row"><span class="s b" style="flex:none;width:104px;line-height:1.2">${grp && a.last.p !== 'me' ? 'How many more could ' + esc(person(a.last.p)) + ' have done?' : 'How many more could you have done?'}</span><div class="seg grow">${[0, 1, 2, 3, 4].map((v) => `<button data-a="e" data-v="${v}" aria-pressed="${was.e === v}">${v === 4 ? '4+' : v}</button>`).join('')}</div></div>`
      : ''
  }
  ${
    done
      ? `<button class="btn p full" data-a="next">${a.ex.every(full) ? 'Finish workout' : 'Next lift'}</button>`
      : rs
        ? ''
        : `<div class="two">${X.q !== 'bw' ? `<div class="stepr"><button data-a="w" data-v="-1" aria-label="Less weight">−</button><button class="ty" data-a="type" data-v="w" aria-label="Type the weight"><b>${wt(a.w)}</b><span>${S.unit}</span></button><button data-a="w" data-v="1" aria-label="More weight">+</button></div>` : ''}<div class="stepr" ${X.q === 'bw' ? 'style="grid-column:1/-1"' : ''}><button data-a="r" data-v="-1" aria-label="Fewer">−</button><button class="ty" data-a="type" data-v="r" aria-label="Type the number"><b>${a.r}</b><span>${u ? 'seconds' : 'reps'}</span></button><button data-a="r" data-v="1" aria-label="More">+</button></div></div>
  <button class="btn p full" data-a="log">Log set${grp ? ' for ' + esc(p === 'me' ? 'you' : person(p)) : ''}</button>`
  }
  <div class="tiles" style="grid-template-columns:repeat(4,1fr)"><button data-a="how" data-v="${x.id}">Show me</button><button data-a="swap">Swap</button><button data-a="note">Note</button><button data-a="sheet" data-v="more">More</button></div></div>`;
}
/* the lift screen when something has to be settled first: no target, plates or warm-up until it is */
function pause(stop, g, p) {
  const a = A(),
    x = cur(),
    X = L[x.id],
    note = noteFor(x),
    cue = p === 'me' && S.cues[x.id],
    kept = `${cue ? `<p class="s"><b>Remember:</b> ${esc(cue)}</p>` : ''}${note ? `<p class="s"><b>Note:</b> ${esc(note)}</p>` : ''}`,
    who = a.who.length > 1 && p !== 'me' ? esc(person(p)) : '',
    sets = g.base?.sets || [],
    bw = X.q === 'bw',
    unique = [...new Set(sets.map((s) => (bw ? String(s.r) : wt(s.w))))],
    head = `<div class="row sp"><button class="link" data-a="hide">Close</button><span class="b" id="clk">${mmss((Date.now() - a.t) / 1e3)}</span><button class="link" data-a="end">Finish</button></div>
  <div class="steps">${a.ex.map((q, i) => `<button data-a="go" data-v="${i}" class="${i === a.i ? 'c' : full(q) ? 'd' : ''}" aria-label="${L[q.id].n}"></button>`).join('')}</div>
  ${a.who.length > 1 ? `<div class="scroll" style="margin-bottom:8px">${a.who.map((q) => `<button class="chip sm" data-a="turn" data-v="${q}" aria-pressed="${q === p}">${esc(person(q))} ${cnt(x, q)}/${x.n}</button>`).join('')}</div>` : ''}
  <div class="row sp" style="align-items:baseline"><h2 class="one">${X.n}</h2><b style="flex:none">Set ${cnt(x, p) + 1} of ${x.n}</b></div>`,
    tiles = (l) =>
      `<div class="tiles" style="grid-template-columns:repeat(${l.length},1fr)">${l.map(([k, v, t]) => `<button data-a="${k}" ${v ? `data-v="${v}"` : ''}>${t}</button>`).join('')}</div>`;
  if (stop === 'report') {
    const r = openReport(p, x.id),
      last = g.base && r.t >= g.base.t && r.t < g.base.t + DAY,
      when = r.t >= a.t ? 'earlier in this workout' : last ? 'last time' : 'on ' + longDate(r.t);
    return `<div class="field"><div class="w">${head}<p class="ask">${who ? who + ' reported' : 'You reported'} knee discomfort during this exercise ${when}.</p>${last ? `<p>That was on ${longDate(r.t)}.</p>` : ''}${sets.length ? setTable(sets, X, loadOf(x.id)) : ''}${kept}</div></div>
  <div class="ctl"><button class="btn p full" data-a="ack">Continue and choose my own ${bw ? 'target' : 'weight'}</button>${tiles(
    [
      ['how', x.id, 'Review exercise'],
      ['swap', '', 'Swap'],
      ['skipEx', '', 'Skip'],
    ],
  )}<div class="row sp"><button class="link" data-a="sheet" data-v="hurt">When to get help</button><button class="link" data-a="report" data-v="${r.id}">Update this report</button></div></div>`;
  }
  return `<div class="field"><div class="w">${head}<p class="ask">${who && !sets.length ? '' : g.line}</p>${sets.length ? `<p class="s b">${who ? who + ', ' : ''}${longDate(g.base.t)}</p>` + setTable(sets, X, loadOf(x.id)) : ''}${kept}</div></div>
  <div class="ctl">${unique.length ? `<div class="scroll" role="group" aria-label="${bw ? 'Reps' : 'Weights'} you used">${unique.map((v) => `<button class="chip" data-a="own" data-v="${v}">${v} ${bw ? (X.u ? 's' : 'reps') : S.unit}</button>`).join('')}</div>` : ''}<button class="btn p full" data-a="type" data-v="${bw ? 'r' : 'w'}">Type a ${bw ? 'target' : 'weight'}</button>${tiles(
    [
      ['how', x.id, 'Show me'],
      ['swap', '', 'Swap'],
      ['skipEx', '', 'Skip'],
      ['sheet', 'more', 'More'],
    ],
  )}</div>`;
}
function summary(s) {
  return (
    s.name +
    '\n' +
    s.ex
      .filter((x) => x.sets.me?.length)
      .map((x) => {
        return L[x.id].n + ': ' + setLine(x.sets.me, L[x.id], loadOf(x.id));
      })
      .join('\n')
  );
}
/* the exercises in this workout with a higher estimated maximum than any before it */
const records = (a) =>
  a.ex.filter((x) => {
    const h = hist('me', x.id, 1).filter((q) => q.id !== a.id);
    return (
      x.sets.me?.length &&
      !L[x.id].u &&
      L[x.id].st &&
      h.length &&
      best(x.sets.me) > Math.max(...h.map((q) => best(q.sets))) + 0.05
    );
  });
function finish() {
  const a = A(),
    me = a.ex.filter((x) => cnt(x, 'me')),
    sets = me.reduce((n, x) => n + cnt(x, 'me'), 0),
    pr = records(a),
    any = a.ex.some((x) => Object.values(x.sets).some((q) => q.length)),
    means = any ? cal.standsFor(S, a.plan, a.t) : {},
    other = means.counts || means.trade,
    stands = !other
      ? ''
      : `<div class="over" style="margin:0"><p>${a.extra ? `This is an extra workout. ${esc(S.plan[other].name)} is still to do.` : means.counts ? `This counts as ${esc(S.plan[other].name)}.` : `${esc(S.plan[other].name)} moves to ${weekday(cal.elsewhere(S, a.plan, a.t, a.t))}, and this takes its place today.`}</p><button class="btn" data-a="asExtra">${a.extra ? 'Let it count' : 'Make it an extra instead'}</button></div>`;
  return `<div class="field" style="flex:none;padding-block:10px 18px"><div class="w" style="display:block"><button class="link" data-a="unfin">Back</button><h1 class="h1s" style="margin:2px 0 12px">${sets ? 'Good work' : 'You have not logged anything yet'}</h1><div class="two"><div><div class="big" style="font-size:52px">${Math.max(1, Math.round((a.fin - a.t) / 6e4))}</div><b>Minutes</b></div><div><div class="big" style="font-size:52px">${sets}</div><b>Your sets</b></div></div>${pr.length ? `<p style="margin-top:12px;font-size:18px"><b>Highest estimated maximum so far:</b> ${pr.map((x) => L[x.id].n).join(', ')}</p>` : ''}</div></div>
  <div class="ctl" style="flex:1;min-height:0;align-content:start;overflow:auto">${stands}${me.length ? `<pre class="selectable" style="margin:0;font:inherit;white-space:pre-wrap;background:var(--soft);padding:12px;border-radius:12px;max-height:26dvh;overflow:auto">${esc(summary(a))}</pre>${sound.sounding(S.sound) ? '<button class="btn" data-a="replay">Hear this workout ♪</button>' : ''}` : ''}</div>
  <div class="ctl" style="padding-top:0"><div class="row">${me.length ? '<button class="btn" style="min-height:62px" data-a="copyS">Copy for Strava</button>' : ''}<button class="btn p grow" style="min-height:62px;font-size:21px" data-a="done">${any ? 'Save workout' : 'Leave without saving'}</button></div></div>`;
}
/* ---------- sheets */
/* a lift in a list: a small still of it, its name, what it works and the kit it needs */
const liftRow = (cl, e, sub) =>
    `<button class="li" data-a="${cl}" data-v="${e}" style="justify-content:flex-start"><img class="th" data-th="${e}" alt=""><span><b>${L[e].n}</b><br><span class="s mute">${sub ?? `${L[e].m.map((m) => MUSCLE[m]).join(', ')}. ${kitOf(L[e])}`}</span></span></button>`,
  opts = (cl, ids) => ids.map((e) => liftRow(cl, e)).join(''),
  /* swaps, grouped by how close they are, each with what it changes */
  swaps = (cl, from, skip = [], kit) =>
    ['same', 'similar', 'other']
      .map((g) => {
        const l = alternatives(from)
          .filter((i) => relation(from, i) === g && !skip.includes(i) && hasKit(kit, L[i]))
          .slice(0, g === 'other' ? 4 : 8);
        return l.length
          ? `<div><h3>${RELATION[g]}</h3>${l.map((e) => liftRow(cl, e, changes(from, e) || 'Uses the same equipment')).join('')}</div>`
          : '';
      })
      .join('');
const dateF = (t) =>
    `<label>Date<input id="fDate" type="date" value="${iso(t || Date.now())}" max="${iso(Date.now())}"></label>`,
  X_ = '<button class="link" data-a="close">Close</button>';
const UNTESTED =
  'Experimental. This counter hasn’t been tested on a person doing these exercises. Check the count before saving.';
let cand, waiting;
/* 1 is Monday */
const weekdayName = (n) => weekday(dayAt(Date.now(), n - new Date().getDay()));
const trade = (t, k) => {
  const was = planOn(t);
  if (k === '-') return `${S.plan[was].name} will come off this day.`;
  const o = cal.elsewhere(S, k, t, Date.now());
  return (
    `${S.plan[k].name} will be on ${weekday(t)}` +
    (o
      ? was
        ? `, and ${S.plan[was].name} will take its place on ${weekday(o)}.`
        : ` instead of ${weekday(o)}.`
      : was
        ? ` instead of ${S.plan[was].name}.`
        : '.')
  );
};
const cueOn = (x, p) => p === 'me' && !!S.cues[x.id];
const SH = {
  why: () => {
    const a = A(),
      x = cur(),
      X = L[x.id],
      g = target(a.p, x.id),
      load = loadOf(x.id),
      [lo, hi] = X.r,
      u = X.u ? 'seconds' : 'reps',
      past = S.reports.filter((r) => r.p === a.p && r.e === x.id && r.end),
      block = (o) => `<div><p class="s b">${longDate(o.t)}</p>${setTable(o.sets, X, load)}</div>`;
    return `<h2>${g.code === 'add' ? `Why ${X.u ? g.r + ' seconds' : say(g.r)}?` : g.manual ? 'Why is there no suggestion?' : `Why ${tgt(x.id, g)}?`}</h2><p>${g.manual ? g.line + ' ' : ''}${g.why}</p>${g.base ? block(g.base) : ''}${g.prev ? block(g.prev) : ''}<p><b>Heft’s range for this exercise is ${lo} to ${hi} ${u}.</b> You stay at one weight until you can reach ${hi} in every set. This is one of Heft’s own rules, so change the weight whenever your own judgement tells you something different.</p>${past.length ? `<p class="s mute">Earlier knee reports: ${past.map((r) => `${longDate(r.t)}, closed on ${longDate(r.end)}`).join('; ')}.</p>` : ''}<button class="btn" data-a="toLesson" data-v="8">Read about how Heft chooses weights</button>${X_}`;
  },
  /* the sets behind the estimate on the chart */
  raw: () => {
    const e = S.lift,
      X = L[e],
      load = loadOf(e),
      h = hist(S.who, e, 1).slice(0, 6);
    return `<h2>${X.n}</h2><p>Heft estimates a maximum with the Epley formula: the weight, plus one thirtieth of it for every rep. Each point on the chart uses the set that gives the highest estimate that day.</p>${h
      .map((o) => {
        const b = o.sets.reduce((m, q) => (e1(q) > e1(m) ? q : m));
        return `<div><h3>${longDate(o.t)}${o.light ? ', lighter week' : ''}</h3>${setTable(o.sets, X, load)}<p class="s mute">Estimate: ${Math.round(toU(e1(b)))} ${S.unit}, from set ${o.sets.indexOf(b) + 1}, ${setLine([b], X, load)}.</p></div>`;
      })
      .join(
        '',
      )}<p>Compare the same exercise at a similar effort. Stopping earlier can lower the estimate even if your strength hasn’t changed.</p><button class="btn" data-a="readMax">Read more about this estimate</button>${X_}`;
  },
  report: (v) => {
    const r = S.reports.find((q) => q.id === v);
    return r
      ? `<h2>${L[r.e].n}</h2><p>${r.p === 'me' ? 'You' : esc(person(r.p))} reported knee discomfort on ${longDate(r.t)}. Until you update this report, Heft will show it before every session with this exercise. Only you can say whether anything has changed.</p><button class="btn p" data-a="settle" data-v="${r.id}">Close this report</button><p class="s mute">A closed report stays in your history, and Heft goes back to suggesting a target.</p><button class="btn" data-a="close">Keep it open</button>`
      : X_;
  },
  /* the camera's count, to be checked before it is used. Nothing it noticed about technique is saved. */
  count: (v) => {
    const [n, , said] = v.split(':');
    return `<h2>${L[cur().id].n}</h2><p>The camera counted ${n} ${L[cur().id].u ? 'seconds' : n === '1' ? 'rep' : 'reps'}. Correct the number if it is wrong.</p><input id="fCount" inputmode="numeric" autocomplete="off" aria-label="Count" value="${n}">${said ? `<p class="s mute">It also showed the prompt “${esc(said)}”. Heft has not saved that.</p>` : ''}<p class="s mute">${UNTESTED}</p><button class="btn p" data-a="useCount">Use this number</button><button class="link" data-a="close">Ignore it</button>`;
  },
  /* a log waiting to replace this one, next to what is here now */
  review: () => {
    const row = (t, a, b) => `<tr><td>${t}</td><td>${a}</td><td>${b}</td></tr>`,
      latest = (s) => {
        const t = Math.max(0, ...['log', 'cardio', 'tests', 'weight'].flatMap((k) => s[k].map((x) => x.t)));
        return t ? new Date(t).toLocaleDateString('en-CA', { month: 'short', day: 'numeric', year: 'numeric' }) : NONE;
      },
      open = (s) => s.reports.filter((x) => !x.end).length,
      n = cand.next,
      now = A();
    return `<h2>${cand.title}</h2><table class="sets"><thead><tr><th></th><th>Now</th><th>${cand.label}</th></tr></thead><tbody>${row('Workouts', S.log.length, n.log.length)}${row('Cardio and tests', S.cardio.length + S.tests.length, n.cardio.length + n.tests.length)}${row('Latest entry', latest(S), latest(n))}${row('Open knee reports', open(S), open(n))}${row('Workout in progress', now ? 'Yes' : 'No', n.act ? 'Yes' : 'No')}${row('Sample training', S.sample ? 'Yes' : 'No', n.sample ? 'Yes' : 'No')}</tbody></table>${now ? `<p><b>The workout you have in progress, ${esc(now.name)}, will be replaced.</b>${Object.keys(now.rest).length ? ' Its rest timer will be lost.' : ''}</p>` : ''}<p>${cand.full ? 'Your phone does not have room to keep a copy of your current log. Copy a backup and paste it somewhere safe before you go on, because you will not be able to undo this.' : 'Heft will keep a copy of your current log, so you can bring it back from Settings. You will not be able to use Undo for earlier changes.'}</p>${cand.full ? '<button class="btn" data-a="backup">Copy backup</button>' : ''}<button class="btn" data-a="cancelNew">Cancel</button><button class="btn p" data-a="replaceLog">${cand.full ? 'Replace without a copy' : 'Replace my log'}</button>`;
  },
  /* a one-off session is about to replace another */
  taken: () =>
    `<h2>Replace your one-off workout?</h2><p>You already have ${esc(S.plan.X.name)} set up and have not done it yet. Using ${esc(waiting.name)} will replace it. Your regular days will not change.</p><button class="btn" data-a="cancelNew">Cancel</button><button class="btn p" data-a="takeIt">Replace it</button>`,
  hurt: () =>
    `<h2>Let’s stop there for a moment</h2><p>Check how you are set up, including the seat or box, the position of your feet and the weight. Then either change to an exercise that feels comfortable, or leave your legs alone for today.</p><p>Do not train through pain that is sharp or getting worse. If it keeps returning, see a physiotherapist or a doctor. Go promptly if your knee locks, gives way, swells badly or will not take your weight.</p><button class="btn p" data-a="swap">Choose a different exercise</button>${X_}`,
  hex: () =>
    `<h2>How much does your hex bar weigh?</h2><p>Hex bars vary from one gym to another. Look for a number printed or stamped on the bar, or ask a member of staff.</p><label>Weight of the bar without plates, ${S.unit}<input id="fHex" inputmode="decimal" value="${f1(Math.round(toU(S.hex) * 2) / 2)}"></label><button class="btn p" data-a="setHex">Save</button>${X_}`,
  how: (v) => {
    const x = L[v];
    return `<div class="demo"><canvas id="dc" role="img" aria-label="Moving 3D demonstration of the ${lower(x.n)}"></canvas></div><div class="row wrap sp"><span class="s mute">Drag the figure to turn it. The main muscles are black and the supporting ones are hatched.</span><button class="chip" data-a="slow" aria-pressed="false">Slow</button></div><h2>${x.n}</h2><p>${x.set}</p><ol>${x.c.map((c) => `<li>${c}</li>`).join('')}</ol>${x.k && ['legs', 'hinge'].includes(x.a) ? `<p><b>A note about your knees:</b> ${x.k}</p>` : ''}<p class="s mute">${kitOf(x)}. ${x.r.join(' to ')} ${x.u ? 'seconds' : 'reps'}, with about ${mmss(x.rest)} of rest between sets.</p>${A()?.open && COACHED.includes(v) ? `<button class="btn" data-a="coach" data-v="${v}">Try the experimental rep counter</button>` : ''}<a class="link" target="_blank" rel="noopener" href="https://www.youtube.com/results?search_query=${encodeURIComponent('how to ' + x.n + ' form')}">Watch videos of people doing it</a>${X_}`;
  },
  type: (v) =>
    `<h2>${v === 'w' ? 'Weight, ' + S.unit : L[cur().id].u ? 'Seconds' : 'Reps'}</h2><input id="fNum" inputmode="decimal" autocomplete="off" aria-label="Number" value="${v === 'w' ? wt(A().w) : A().r}"><button class="btn p" data-a="setNum" data-v="${v}">Set</button>${X_}`,
  note: () =>
    `<h2>Note on ${L[cur().id].n}</h2><label>What would you like to remember next time?<textarea id="fNote" maxlength="200">${esc(noteFor(cur()))}</textarea></label><button class="btn p" data-a="setNote">Save</button>${X_}`,
  sounds: () =>
    `<h2>What the sounds mean</h2><p class="s">You can follow a workout by ear. Tap each one to hear it.</p>${HEAR.map(([n, t], i) => `<button class="rowl" data-a="hear" data-v="${i}"><span class="grow"><b>${n}</b><br><span class="s mute">${t}</span></span><b aria-hidden="true">♪</b></button>`).join('')}<p class="s mute">Heft uses your phone’s media volume. Full adds quiet touch sounds and a soft bed during rests. Everything you hear is also shown on the screen.</p>${X_}`,
  kit: () => {
    const k = nextKey(),
      ids = S.plan[k].ex.map(([e]) => e);
    return `<h2>What equipment do you have today?</h2><p>${esc(S.plan[k].name)} will change to suit it, and it still counts. Your plan stays as it is.</p>${Object.keys(
      KITS,
    )
      .map((o) => {
        const f = fitTo(o, ids);
        return `<button class="rowl" data-a="setKit" data-v="${o}" aria-pressed="${o === kitNow()}"><span class="grow"><b>${KITS[o]}${o === kitNow() ? ' ✓' : ''}</b><br><span class="s mute">${f.lifts.map((x) => L[x.id].n).join(', ') || 'Nothing in this session'}${f.out.length ? `. Leaves out the ${both(f.out.map((e) => lower(L[e].n))).replace(' or the ', ' and the ')}` : ''}</span></span></button>`;
      })
      .join('')}<p class="s mute">If only one machine is taken, start the workout and use Swap instead.</p>${X_}`;
  },
  light: () => {
    const weeks = new Set(S.log.filter((s) => !s.light).map((s) => Math.floor((Date.now() - s.t) / (7 * DAY))));
    let run = 0;
    while (weeks.has(run)) run++;
    return `<h2>Lighter week</h2><p>For the next seven days, Heft will take one set away from each exercise, ask for the fewest reps in its range, and suggest lighter weights: about 10% less, or one step down where the steps are bigger than that. ${light() ? 'It is on until ' + ds(S.lightUntil) + '.' : run >= 6 ? `You have trained for ${run} weeks without a break, so this may be a good time.` : `You have trained ${run} ${run === 1 ? 'week' : 'weeks'} in a row. There is no fixed schedule for a lighter week. Take one when you have felt tired for a while, or when the rest of your life is demanding enough.`}</p><button class="btn p" data-a="light">${light() ? 'End lighter week' : 'Start a lighter week'}</button>${X_}`;
  },
  del: (v) => {
    const [k, id] = v.split(':'),
      x = S[k].find((q) => q.id === id);
    return `<h2>Delete this ${k === 'log' ? 'workout' : 'entry'}?</h2><p>${k === 'log' ? `${esc(x.name)}, ${longDate(x.t)}, with ${x.ex.reduce((n, e) => n + Object.values(e.sets).flat().length, 0)} sets` : `The one from ${longDate(x.t)}`} will leave your log for good.</p><button class="btn" data-a="sheet" data-v="open" data-w="${esc(v)}">Keep it</button><button class="btn p" data-a="del" data-v="${esc(v)}">Delete</button>`;
  },
  /* the log as text, for when the phone will not copy it or cannot store it */
  text: (why) =>
    `<h2>${why === 'full' ? 'Your phone could not save this workout' : 'Copy your backup by hand'}</h2><p>${why === 'full' ? 'Its storage may be full. Nothing is lost while Heft stays open. Keep a copy of the text below, free some space, then save the workout again.' : 'Your browser would not allow copying. Press and hold the text, choose Select all, then Copy, and paste it somewhere safe.'}</p><textarea class="in" rows="6" readonly aria-label="Your whole log">${esc(JSON.stringify(S))}</textarea>${X_}`,
  stale: () => {
    const a = A();
    return `<h2>This workout is from ${longDate(a.t)}</h2><p>${esc(a.name)} was never finished. Save it under its own date, and today’s sets will not be mixed with it.</p><button class="btn p" data-a="endOld">Finish the old workout</button><button class="btn" data-a="carryOn">Carry on with it</button>${X_}`;
  },
  rm: (v) =>
    `<h2>Remove ${esc(person(v))}?</h2><p>The sets you have already logged for them will stay in your history.</p><button class="btn p" data-a="rmPerson" data-v="${v}">Remove</button>${X_}`,
  about: () =>
    `<h2>About Heft</h2><p><b>Your watch and Strava.</b> You can leave your watch on whichever setting you normally use. Heft keeps the record of your sets and weights, and at the end of a workout it gives you a summary that you can paste into Strava.</p><p><b>The rep counter.</b> This is an experiment. It uses your phone’s camera to count your reps on twelve of the exercises, and it hasn’t been tested on a person doing these exercises, so check every count. Nothing is recorded. Please check your gym’s rules about cameras before you use it.</p><p><b>Credits.</b> The warm-up and mobility animations come from Desk Break by Shlomy Reshef and are used under the MIT licence. Heft draws its figures with three.js and follows your movement with MediaPipe.</p>${X_}`,
  more: () => {
    const a = A(),
      x = cur(),
      p = a.p;
    return `<h2>${L[x.id].n}</h2><div><button class="li" data-a="note"><b>${x.note ? 'Change your note' : 'Leave yourself a note for next time'}</b></button>${cueOn(x, p) ? '<button class="li" data-a="dropCue"><b>Stop showing me this reminder</b></button>' : ''}<button class="li" data-a="sheet" data-v="why"><b>Why has Heft suggested this?</b></button>${COACHED.includes(x.id) ? `<button class="li" data-a="coach" data-v="${x.id}"><b>Count my reps with the camera</b><span class="s mute">Experimental</span></button>` : ''}${['legs', 'hinge'].includes(L[x.id].a) ? (openReport(p, x.id) ? `<button class="li" data-a="report" data-v="${openReport(p, x.id).id}"><b>Update the knee report</b></button>` : `<button class="li" data-a="knee"><b>${p === 'me' ? 'My knee hurts' : esc(person(p)) + ' has a sore knee'}</b></button>`) : ''}<button class="li" data-a="extra"><b>Add another set</b></button><button class="li" data-a="sheet" data-v="join"><b>Someone has joined me</b></button>${p !== 'me' ? `<button class="li" data-a="out"><b>Stop logging ${esc(person(p))}</b></button>` : ''}</div>${X_}`;
  },
  swap: () =>
    `<h2>What to do instead of the ${lower(L[cur().id].n)}</h2>${swaps('doSwap', cur().id, [], A().kit)}${X_}`,
  edit: (v) => {
    const [k, i] = v.split(':'),
      [e, n] = S.plan[k].ex[i] || [];
    if (!e) return X_;
    return `<h2>${L[e].n}</h2><div class="stepr"><button data-a="sets" data-v="-1" aria-label="Fewer sets">−</button><div><b>${n}</b><span>sets</span></div><button data-a="sets" data-v="1" aria-label="More sets">+</button></div><div class="row wrap"><button class="btn" data-a="how" data-v="${e}">How to do it</button><button class="btn" data-a="rmEx">Remove</button></div>${
      k === 'X'
        ? ''
        : `<div><h3>Which sessions include it?</h3><div class="row wrap" style="margin-top:8px">${order()
            .map(
              (o) =>
                `<button class="chip sm" data-a="exDay" data-v="${o}" aria-pressed="${S.plan[o].ex.some((x) => x[0] === e)}">${S.week?.[o] != null ? weekdayName(S.week[o]) + ', ' : ''}${esc(S.plan[o].name)}</button>`,
            )
            .join('')}</div><p class="s mute" style="margin-top:6px">This changes the session every week.</p></div>`
    }<div>${swaps(
      'planSwap',
      e,
      S.plan[k].ex.map((x) => x[0]),
      S.plan[k].kit,
    )}</div>${X_}`;
  },
  day: (v) => {
    const [d, chosen, typed] = v.split('|'),
      t = +new Date(d + 'T12:00'),
      now = planOn(t),
      k = chosen || now || '-',
      day = weekday(t),
      X = S.plan[k],
      moved = k !== (now || '-'),
      at = typed ?? (moved ? S.hours[k] || '' : timeOn(t));
    return `<h2>${day}, ${longDate(t)}</h2><div class="row wrap" role="group" aria-label="Session">${[...keys(), '-'].map((o) => `<button class="chip sm" data-a="day" data-v="${d}|${o}" aria-pressed="${o === k}">${o === '-' ? 'Rest day' : esc(S.plan[o].name)}</button>`).join('')}</div>${
      X
        ? `<div class="row" style="align-items:end"><label class="grow">Start time<input id="fTime" type="time" step="300" value="${at}" data-was="${typed === undefined ? at : ''}"></label><button class="btn" data-a="noTime">No set time</button></div>`
        : ''
    }${moved ? `<p>${esc(trade(t, k))}</p>` : ''}${
      moved || X
        ? `<div class="two"><button class="btn p" data-a="setDay" data-v="${d}|${k}">Save for ${ds(t)}</button>${k === 'X' ? '' : `<button class="btn" data-a="setDay" data-v="${d}|${k}|all">Save every ${day}</button>`}</div>`
        : ''
    }${X ? `<div><h3>Exercises</h3>${X.ex.map(([e, n], i) => `<button class="rowl" data-a="edit" data-v="${k}:${i}"><img class="th" data-th="${e}" alt=""><b class="one">${L[e].n}</b><span class="n">${n} × ${L[e].r.join('–')}${L[e].u || ''}</span></button>`).join('')}<p class="s mute" style="margin-top:6px">Tap an exercise to change it or move it to another day.</p><button class="btn" data-a="add" data-v="${k}">Add an exercise</button></div>` : ''}${X_}`;
  },
  add: (v) => {
    const [k, need] = v.split(':'),
      have = S.plan[k].ex.map((e) => e[0]),
      free = (list) => list.filter((i) => !have.includes(i) && L[i].st !== undefined);
    return `<h2>Add a lift</h2>${need ? `<div><h3>${NEEDS[need][0]}</h3>${opts('planAdd', free(NEEDS[need][1]))}</div><h3>Everything else</h3>` : ''}${Object.keys(
      AREA,
    )
      .map((a) => `<div><h3>${AREA[a]}</h3>${opts('planAdd', free(Object.keys(L).filter((i) => L[i].a === a)))}</div>`)
      .join('')}${X_}`;
  },
  people: () =>
    `<h2>Add a training partner</h2><label>Name<input id="fName" maxlength="24" autocomplete="off"></label><button class="btn p" data-a="addPerson">Add</button>${X_}`,
  join: () => {
    const r = S.people.filter((p) => !A().who.includes(p.id));
    return `<h2>Who has joined you?</h2>${r.length ? `<div class="row wrap">${r.map((p) => chip('join', p.id, 0, p.name)).join('')}</div>` : ''}<label>Someone new<input id="fName" maxlength="24" autocomplete="off"></label><button class="btn p" data-a="addPerson">Add</button>${X_}`;
  },
  cardio: () =>
    `<h2>Cardio or home workout</h2><label>What did you do?<select id="fType">${['Erg warm-up', 'Easy erg', 'Erg intervals', 'Cool-down row', 'On the water', 'Run', 'Ride', 'Swim', 'Home workout', 'Other'].map((t) => `<option>${t}</option>`).join('')}</select></label><div class="two">${dateF()}<label>Minutes<input id="fMin" inputmode="decimal"></label><label>Distance, km<input id="fKm" inputmode="decimal" placeholder="Optional"></label><label>Average heart rate<input id="fHr" inputmode="numeric" placeholder="Optional"></label></div><label>Split per 500 m<input id="fSplit" inputmode="text" autocomplete="off" placeholder="Optional, such as 2:11"></label><label>How hard did it feel, from 1 to 10?<select id="fRpe">${['<option value="">I’d rather not say</option>', ...[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((n) => `<option value="${n}">${n}${n === 3 ? ', you could chat easily' : n === 6 ? ', you could manage short sentences' : n === 9 ? ', close to your limit' : ''}</option>`)].join('')}</select></label><button class="btn p" data-a="addCardio">Save</button>${X_}`,
  test: () =>
    `<h2>Erg test</h2><label>Test<select id="fKind"><option>2k</option><option>30 min</option><option>6k</option><option>5k</option><option>500 m</option></select></label><div class="two">${dateF()}<label id="fResL">Time, such as 8:20.4<input id="fRes" inputmode="text" autocomplete="off"></label></div><p class="s mute">Warm up first with about ten minutes of easy rowing and a few short, harder bursts. During the test, try to keep the same pace throughout, which usually means starting more slowly than you feel like doing. For the 30 minute test, enter the distance in metres.</p><button class="btn p" data-a="addTest">Save</button>${X_}`,
  weigh: () =>
    `<h2>Body weight</h2><div class="two">${dateF()}<label>Weight, ${S.unit}<input id="fW" inputmode="decimal"></label></div><p class="s mute">Weighing yourself first thing in the morning will give you the most consistent results.</p><button class="btn p" data-a="addW">Save</button>${X_}`,
  fresh: () =>
    S.sample
      ? `<h2>Start your own log?</h2><p>This removes the sample training. Anything you have logged yourself will stay, along with your plan and your units.</p><button class="btn p" data-a="fresh">Remove the sample and start</button>${X_}`
      : `<h2>Start fresh?</h2><p>This empties your log, including your ${S.log.length} ${S.log.length === 1 ? 'workout' : 'workouts'}. Your plan, your training partners and your settings will stay as they are.</p><button class="btn p" data-a="fresh">Continue</button>${X_}`,
  restore: () =>
    `<h2>Restore a backup</h2><label>Paste your backup here<textarea id="fJson"></textarea></label><button class="btn p" data-a="restore">Check this backup</button>${X_}`,
  open: (v) => {
    const [k, id] = v.split(':'),
      x = S[k].find((q) => q.id === id);
    if (!x) return X_;
    const del = `<button class="link" data-a="delAsk" data-v="${esc(v)}">Delete</button>`;
    if (k === 'log')
      return `<h2>${esc(x.name)}, ${ds(x.t)}</h2>${isSample(x, S.sample) ? '<p><b>This is sample training.</b></p>' : ''}${x.light ? '<p>This was a lighter week.</p>' : ''}${x.ex
        .map(
          (e) =>
            `<div><h3>${L[e.id].n}</h3>${S.reports.some((q) => q.e === e.id && q.t >= x.t && q.t <= x.end) || e.knee ? '<p class="s mute">Knee discomfort was reported during this exercise.</p>' : ''}${Object.entries(
              e.sets,
            )
              .filter((q) => q[1].length)
              .map(
                ([p, q]) =>
                  `<div>${x.who.length > 1 || p !== 'me' ? `<p class="s b">${esc(person(p))}</p>` : ''}${setTable(q, L[e.id], loadOf(e.id))}</div>`,
              )
              .join('')}${e.note ? `<p class="s mute">${esc(e.note)}</p>` : ''}</div>`,
        )
        .join(
          '',
        )}${sound.sounding(S.sound) ? `<button class="btn" data-a="replay" data-v="${x.id}">Hear this workout</button>` : ''}<button class="btn" data-a="copyL" data-v="${x.id}">Copy for Strava</button>${del}${X_}`;
    if (k === 'tests')
      return `<h2>${x.kind} test, ${ds(x.t)}</h2><p>${x.m} m in ${split(x.sec)}. ${split((x.sec / x.m) * 500)} per 500 m, ${Math.round(watts(x))} watts.</p>${del}${X_}`;
    return `<h2>${esc(x.type)}, ${ds(x.t)}</h2><p>${[x.min + ' minutes', x.km && x.km + ' km', x.split && esc(x.split) + ' per 500 m', x.hr && x.hr + ' bpm average', rating(x.rpe) ? 'effort ' + x.rpe + ' of 10' : 'effort not recorded'].filter(Boolean).join(', ')}</p>${del}${X_}`;
  },
};
/* ---------- going back. See js/back.js. */
/* the full pages from Learn and Warm-ups, in the order they were opened */
const pages = [];
/* a page that is already in the list is returned to, not added twice. again() draws it, and a page without one is not
   returned to. leave() stops its figures and timers. */
const opened = (kind, close, leave, again) => {
  const top = pages.at(-1),
    i = pages.findIndex((p) => p.kind === kind);
  if (top) top.scroll = $('page').scrollTop;
  if (top && top.leave !== leave) top.leave();
  if (i >= 0) pages.length = i;
  else if (top && !top.again) pages.pop();
  pages.push({ kind, close, leave, again });
  settle();
};
const closed = () => {
  pages.length = 0;
  settle();
};
const pageBack = async () => {
  const top = pages.pop(),
    to = pages.at(-1);
  if (!to) return top.close();
  top.leave();
  const at = to.scroll;
  await to.again();
  if (pages.at(-1)?.kind === to.kind) $('page').scrollTop = at || 0;
};
let calOver = false; /* the calendar was opened from the sessions, so back returns there */
const settle = backs(() => {
  const open = [];
  if (tab !== 'today') open.push(() => ACT.tab('today'));
  if (tab === 'plan' && inCal() && calOver) open.push(() => ACT.pv('s'));
  for (const p of pages) open.push(pageBack);
  if (S.act?.open) open.push(ACT.hide);
  if (S.act?.open && S.act.fin) open.push(ACT.unfin);
  if (!$('coach').hidden) open.push(coachOff);
  if ($('sheet').open) open.push(shut);
  return open;
});
/* its own Close button also turns the camera off. Before that has loaded there is only the empty screen to hide. */
const coachOff = () => {
  $('coach').querySelector('[data-c=x]')?.click();
  $('coach').hidden = true;
};
function show(n, v) {
  sheet = { n, v };
  $('sh').innerHTML = SH[n](v);
  const d = $('sheet');
  if (!d.open) {
    d.showModal();
    sound.play('open');
  }
  settle();
  d.scrollTop = 0;
  fig?.stop();
  fig = null;
  if (n === 'how') demo(v);
}
const COACHED = [
  'squat',
  'hex_squat',
  'good_morning',
  'box_squat',
  'goblet',
  'rdl',
  'db_rdl',
  'deadlift',
  'bb_row',
  'db_press',
  'pushup',
  'plank',
];
let fig;
/* the figure code is big, so it loads once, when first needed */
let figMod;
const figures = () => (figMod ||= import('./figure.js'));
/* Lift thumbnails: any <img data-th="lift id"> gets a small still of that lift. They are drawn a few at a time
   so the screen never stalls, and each is drawn only once. */
const fillThumbs = () => {
  const todo = [...document.querySelectorAll('img[data-th]:not([src])')];
  if (!todo.length) return;
  figures()
    .then(({ thumb }) => {
      const t0 = performance.now();
      for (const im of todo) {
        if (!im.isConnected || im.src) continue;
        const u = thumb(im.dataset.th, L[im.dataset.th]);
        if (u) im.src = u;
        else im.removeAttribute('data-th');
        if (performance.now() - t0 > 14) return requestAnimationFrame(fillThumbs);
      }
    })
    .catch(() => {});
};
new MutationObserver(() => requestAnimationFrame(fillThumbs)).observe(document.body, {
  childList: true,
  subtree: true,
});
/* The gym screen shows a small looping figure beside the plates, so there is nothing to tap to see the lift.
   Redrawing rebuilds the screen, so the figure's canvas is kept and put back each time. */
let live = null;
function attachLive() {
  const a = A(),
    slot = a && !a.fin && !$('run').hidden ? $('run').querySelector('.pic') : null;
  if (!slot) return;
  const id = cur().id,
    b = document.createElement('button');
  b.className = 'gf';
  b.dataset.a = 'how';
  b.dataset.v = id;
  b.setAttribute('aria-label', 'How to do the ' + lower(L[id].n) + '. Tap for more');
  slot.append(b);
  if (live && live.id === id && !live.fig.off) return b.append(live.canvas);
  figures()
    .then(({ Figure }) => {
      if (!b.isConnected) return; /* the screen was redrawn while this loaded */
      live?.fig.stop();
      const canvas = document.createElement('canvas');
      b.append(canvas);
      const fig = new Figure(canvas, { fps: 24, still: true });
      fig.lift(id, L[id]);
      fig.play();
      live = { id, fig, canvas };
    })
    .catch(() => b.remove());
}
function gym() {
  gymDraw();
  attachLive();
}
async function demo(v) {
  try {
    const { Figure } = await figures(),
      c = $('dc');
    if (!c || sheet?.v !== v) return;
    fig = new Figure(c);
    fig.lift(v, L[v]);
    fig.play();
  } catch (e) {
    $('dc')?.closest('.demo').remove();
  }
}
function shut() {
  sheet = null;
  if ($('sheet').open) {
    $('sheet').close();
    sound.play('shut');
  }
}
$('sheet').addEventListener('close', () => {
  settle();
  sheet = null;
  fig?.stop();
  fig = null;
});
$('sheet').addEventListener('click', (e) => {
  if (e.target === $('sheet')) shut();
});
/* change screen or state: save first, redraw, then let the new screen fade in.
   The fade is plain CSS, so taps are never held up waiting for it. */
const vt = (f) => {
  save();
  f();
  settle();
  (document.querySelector('#run:not([hidden]) .field') || document.querySelector('#view .scr'))?.classList.add('in');
};
let tt;
const toast = (m) => {
  const t = $('toast');
  t.textContent = m;
  t.hidden = false;
  /* the browser's top layer, so it is seen even while a sheet is open */
  try {
    if (t.matches(':popover-open')) t.hidePopover();
    t.showPopover();
  } catch (e) {}
  clearTimeout(tt);
  tt = setTimeout(() => (t.hidden = true), Math.max(2600, m.length * 55));
};
const copy = async (t, otherwise) => {
  try {
    await navigator.clipboard.writeText(t);
    toast('Copied');
  } catch (e) {
    if (otherwise) return otherwise();
    toast('Your browser would not allow copying. You can select the text and copy it yourself.');
  }
};
/* ---------- draw */
function charts() {
  if (tab !== 'progress') return;
  line(
    'c1',
    hist(S.who, S.lift, 1)
      .reverse()
      .map((h) => ({ t: h.t, y: toU(best(h.sets)) })),
    (y) => String(Math.round(y)),
  );
  line(
    'c2',
    [...S.weight].sort((a, b) => a.t - b.t).map((p) => ({ t: p.t, y: toU(p.kg) })),
    f1,
    trendW().map((p) => ({ t: p.t, y: toU(p.y) })),
  );
}
function draw() {
  $('view').innerHTML = {
    today,
    plan,
    progress,
    more,
    learn: () => (learn ? learn.view() : '<div class="field"><div class="w"><h1>Learn</h1><p>Loading</p></div></div>'),
  }[tab]();
  $('nav').innerHTML = [
    ['today', 'Today'],
    ['plan', 'Plan'],
    ['learn', 'Learn'],
    ['progress', 'Progress'],
    ['more', 'Settings'],
  ]
    .map(([k, t]) => `<button data-a="tab" data-v="${k}" ${k === tab ? 'aria-current="page"' : ''}>${t}</button>`)
    .join('');
  charts();
  gym();
  save();
  if (tab === 'learn') learn?.mount();
}
/* ---------- sound and clock */
let wl;
const wake = async () => {
  try {
    wl = await navigator.wakeLock?.request('screen');
  } catch (e) {}
};
setInterval(() => {
  const a = A(),
    on = a && a.open && !a.fin;
  sound.rest(on ? a.rest[a.p] : 0, on ? a.who.indexOf(a.p) : 0);
  if (!a || !a.open || a.fin) return;
  const c = $('clk'),
    r = $('rst'),
    end = a.rest[a.p];
  if (c) c.textContent = mmss((Date.now() - a.t) / 1e3);
  if (r) {
    /* no end time means the rest was skipped and the screen is about to redraw */
    if (!(end > 0)) return;
    if (end > Date.now()) r.textContent = mmss((end - Date.now()) / 1e3 + 0.9);
    else {
      delete a.rest[a.p];
      sound.restOver(end, a.who.indexOf(a.p));
      sound.buzz([200, 100, 200]);
      vt(gym);
    }
  }
}, 250);
/* your part of a workout as a tune, with a shimmer at the end if it holds a new best */
const tune = (a) => ({ sets: sound.tuneOf(a.ex, 'me', (e) => L[e].a), best: records(a).length > 0 });
/* what the sounds mean, for the list in Settings: a name, what it tells you, and what to play */
const HEAR = [
  [
    'Three sets, one by one',
    'Each note is a step closer to home. The last set lands on it.',
    [2, 1, 0].map((left, i) => ['set', { kg: 40, left }, i * 0.9]),
  ],
  [
    'Light, then heavy',
    'Metal is weight. Heavier is deeper and rings longer.',
    [5, 40, 160].map((kg, i) => ['weight', kg, i * 0.55]),
  ],
  [
    'Reps you had left',
    'One knock for each. None is a flat stop.',
    [
      ['spare', 1],
      ['spare', 4, 0.6],
      ['spare', 0, 1.5],
    ],
  ],
  [
    'Rest is nearly over',
    'Two soft notes with ten seconds left, then three knocks.',
    [['soon'], ...[1, 2, 3].map((i) => ['beat', undefined, 0.6 + i * 0.6])],
  ],
  ['Time to lift', 'In a group, the top note tells you whose turn it is.', [['go', 0]]],
  ['Please read the screen', 'A choice or a knee report is waiting for you.', [['care']]],
];
const num = (i) => parseFloat(String($(i)?.value).replace(',', '.'));
/* ---------- actions */
const nextP = () => {
  const a = A(),
    x = cur(),
    k = a.who.indexOf(a.p),
    o = [...a.who.slice(k + 1), ...a.who.slice(0, k + 1)],
    left = o.filter((p) => !over(x, p));
  if (left.length) {
    const m = Math.min(...left.map((p) => cnt(x, p)));
    a.p = left.find((p) => cnt(x, p) === m);
  } else a.p = a.who[0];
  prep();
};
const goEx = (i) => {
  const a = A();
  a.last = null;
  a.i = i;
  a.p = a.who.find((p) => !over(cur(), p)) || a.who[0];
  a.rest = {};
  prep();
};
/* the one way a one-off workout becomes the next session. It asks first only if that would lose one you have not done. */
const useNext = (X) => {
  waiting = X;
  const now = S.plan.X;
  if (now && lastOf('X') < (now.at || 1) && JSON.stringify(now.ex) !== JSON.stringify(X.ex)) show('taken');
  else ACT.takeIt();
};
/* with company, the barbell session comes first, unless today already has a plan */
const withPartners = () => {
  if (!S.pick && nextUp().why !== 'today') S.pick = 'A';
};
const ACT = {
  tab: (v) => {
    tab = v;
    sound.play('tab', ['today', 'plan', 'learn', 'progress', 'more'].indexOf(v));
    calOver = false;
    calAt = 0;
    calDay = '';
    vt(draw);
  },
  sheet: (v, b) => show(v, b?.dataset.w),
  close: () => shut(),
  how: (v) => show('how', v),
  open: (v) => show('open', v),
  edit: (v) => show('edit', v),
  add: (v) => show('add', v),
  pick: (v) => {
    S.pick = v;
    vt(draw);
  },
  dropX: () => {
    delete S.plan.X;
    S.pick = null;
    cal.dropOneOff(S);
    draw();
  },
  days: (v) => {
    S.days = +v;
    S.pick = null;
    draw();
  },
  unit: (v) => {
    S.unit = v;
    draw();
  },
  who: (v) => {
    S.who = v;
    draw();
  },
  sel: (v) => {
    if (v === 'me') return toast('You are always part of your own workout');
    S.sel = S.sel.includes(v) ? S.sel.filter((p) => p !== v) : [...S.sel, v];
    if (S.sel.length > 1) withPartners();
    if (S.sel.length < 2 && S.pick === 'A') S.pick = null;
    draw();
  },
  start: () => {
    const k = nextKey(),
      kit = kitNow(),
      xs = exFor(k, S.sel, kit);
    if (!xs.length)
      return toast(
        S.plan[k].ex.length
          ? 'Nothing in this session can be done with that equipment. Choose another session.'
          : 'This session is empty. Add an exercise to it first.',
      );
    wake();
    S.act = {
      id: uid(),
      t: Date.now(),
      plan: k,
      name: S.plan[k].name,
      who: [...S.sel],
      light: light(),
      ex: xs.map((x) => ({ ...x, sets: {} })),
      i: 0,
      p: 'me',
      rest: {},
      open: true,
      ...(kit !== 'gym' ? { kit } : S.plan[k].kit ? { kit: S.plan[k].kit } : {}),
    };
    prep();
    sound.play('start');
    vt(draw);
  },
  resume: () => {
    if (stale()) return show('stale');
    ACT.carryOn();
  },
  endOld: () => {
    const a = A();
    shut();
    a.fin = a.at || a.t;
    a.open = true;
    vt(draw);
  },
  carryOn: () => {
    A().on = Date.now(); /* the question has been answered */
    shut();
    wake();
    A().open = true;
    vt(draw);
  },
  hide: () => {
    A().open = false;
    try {
      wl?.release();
    } catch (e) {}
    vt(draw);
  },
  go: (v) => {
    goEx(+v);
    vt(gym);
    save();
  },
  turn: (v) => {
    A().p = v;
    prep();
    gym();
    save();
  },
  w: (v) => {
    const a = A(),
      e = cur().id;
    const was = a.w;
    a.w = Math.max(0, toK(Math.round((toU(a.w) + v * stepOf(e)) * 2) / 2));
    sound.play(a.w === was ? 'end' : 'weight', a.w);
    gym();
    save();
  },
  r: (v) => {
    const a = A();
    const was = a.r;
    a.r = Math.max(1, a.r + v * (L[cur().id].u ? 5 : 1));
    sound.play(a.r === was ? 'end' : 'reps', L[cur().id].u ? a.r / 5 : a.r);
    gym();
    save();
  },
  dropCue: () => {
    delete S.cues[cur().id];
    shut();
    gym();
    save();
  },
  setHex: () => {
    const w = toK(num('fHex'));
    if (!(w > 10 && w < 60)) return toast('That weight does not look right');
    S.hex = w;
    shut();
    draw();
    toast('Saved');
  },
  toLesson: (v) => {
    shut();
    if (S.act?.open) ACT.hide();
    ACT.lles?.(v);
  },
  /* how many reps were left in the set just logged. Tap again to clear it. */
  e: (v) => {
    const a = A(),
      s = a.last && a.ex[a.last.i]?.sets[a.last.p]?.at(-1);
    if (s) s.e = s.e === +v ? null : +v;
    if (s && s.e !== null) sound.play('spare', s.e);
    gym();
    save();
  },
  log: () => {
    const a = A(),
      x = cur();
    (x.sets[a.p] = x.sets[a.p] || []).push({ w: a.w, r: a.r, e: null });
    a.last = { i: a.i, p: a.p };
    a.at = Date.now();
    if (target(a.p, x.id).code === 'return' && !x.back?.includes(a.p)) (x.back ||= []).push(a.p);
    const all = full(x);
    a.rest[a.p] = Date.now() + L[x.id].rest * 1e3;
    const kg = x.sets[a.p].at(-1).w,
      mine = a.p,
      left = x.n - cnt(x, mine);
    if (!all) nextP();
    sound.play('set', { kg, left, ...(a.p !== mine && !all ? { next: a.who.indexOf(a.p) } : {}) });
    sound.buzz(25);
    vt(gym);
    save();
  },
  undo: (v) => {
    const a = A(),
      s = cur().sets[a.p].splice(+v, 1)[0];
    a.w = s.w;
    a.r = s.r;
    a.last = null;
    delete a.rest[a.p];
    sound.play('undo');
    gym();
    save();
  },
  plus: () => {
    A().rest[A().p] += 3e4;
    gym();
    save();
  },
  skip: () => {
    delete A().rest[A().p];
    vt(gym);
    save();
  },
  extra: () => {
    delete cur().closed;
    delete cur().skip;
    cur().n++;
    nextP();
    shut();
    gym();
    save();
  },
  next: () => {
    const a = A(),
      i = a.ex.findIndex((x, j) => j > a.i && !full(x)),
      j = i < 0 ? a.ex.findIndex((x) => !full(x)) : i;
    if (j < 0) a.fin = Date.now();
    else goEx(j);
    sound.play(j < 0 ? 'workout' : 'next', tune(a));
    vt(gym);
    save();
  },
  end: () => {
    A().fin = Date.now();
    if (A().ex.some((x) => cnt(x, 'me'))) sound.play('workout', tune(A()));
    vt(gym);
    save();
  },
  unfin: () => {
    A().fin = 0;
    if (stale()) {
      ACT.hide();
      return show('stale');
    }
    vt(gym);
    save();
  },
  slow: () => {
    if (!fig) return;
    fig.speed = fig.speed === 0.4 ? 1 : 0.4;
    document.querySelector('[data-a=slow]').setAttribute('aria-pressed', fig.speed === 0.4);
  },
  coach: async (v) => {
    shut();
    const c = $('coach');
    c.hidden = false;
    c.textContent = '';
    settle();
    const bye = () => {
      c.hidden = true;
      c.textContent = '';
      settle();
    };
    try {
      const m = await import('./coach.js');
      if (c.hidden) return;
      await m.open(c, {
        id: v,
        name: L[v].n,
        note: UNTESTED,
        voice: chosen(S.voice),
        onClose: bye,
        onUse: (n, s) => {
          bye();
          const a = A();
          if (!a || cur().id !== v) return;
          if (n > 0) show('count', n + '::' + (s[0]?.[0] || ''));
          else toast('The camera did not count any reps.');
        },
      });
    } catch (e) {
      bye();
      toast('The rep counter could not open');
    }
  },
  sound: (v) => {
    S.sound = v || false;
    sound.setSound(v);
    draw();
    sound.play('set', { kg: 60 });
  },
  /* play one of the sounds, from the list that explains them, or a workout from the log */
  hear: (v) => {
    const x = HEAR[v];
    x[2].forEach(([name, details, after]) => sound.play(name, details, after, true));
  },
  replay: (v) => {
    const x = v ? S.log.find((q) => q.id === v) : A();
    if (x) sound.play('workout', { sets: tune(x).sets });
  },
  voice: (v) => {
    S.voice = v || false;
    draw();
    /* let them hear it */
    speak(v, ['ready'], 'Ready');
  },
  type: (v) => {
    show('type', v);
    const i = $('fNum');
    i.focus();
    i.select();
  },
  useCount: () => {
    const n = Math.round(num('fCount'));
    if (!(n >= 1 && n <= 999)) return toast('That number does not look right');
    A().r = n;
    shut();
    gym();
    save();
    toast('The number is filled in. Tap Log set when you are ready.');
  },
  /* choosing for yourself when Heft has no suggestion */
  own: (v) => {
    const x = cur(),
      bw = L[x.id].q === 'bw';
    if (bw) A().r = +v;
    else {
      const s = target(A().p, x.id).base?.sets.find((q) => wt(q.w) === v);
      A().w = s ? s.w : toK(+v);
    }
    (x.own ||= []).push(A().p);
    vt(gym);
  },
  /* the report has been seen. It stays open, and the person decides what to do. */
  ack: () => {
    (cur().ack ||= []).push(A().p);
    vt(gym);
  },
  report: (v) => show('report', v),
  settle: (v) => {
    const r = S.reports.find((q) => q.id === v);
    if (r) r.end = Date.now();
    shut();
    if (A()) prep();
    draw();
    toast('The report has moved into your history. Your first session back will be lighter.');
  },
  skipEx: () => {
    const x = cur();
    (x.skip ||= []).push(A().p);
    if (full(x)) return ACT.next();
    nextP();
    vt(gym);
  },
  readMax: () => {
    shut();
    ACT.lcard?.('max');
  },
  setNum: (v) => {
    const n = num('fNum'),
      a = A();
    if (!(n >= 0) || n > 2000) return toast('That number does not look right');
    if (v === 'w') a.w = toK(n);
    else a.r = Math.max(1, Math.round(n));
    if (gate(cur(), a.p, target(a.p, cur().id)) === 'choose') (cur().own ||= []).push(a.p);
    shut();
    gym();
    save();
  },
  note: () => show('note'),
  setNote: () => {
    /* an emptied note is kept as empty, so an older note stops coming back */
    cur().note = $('fNote').value.trim();
    shut();
    gym();
    save();
  },
  swap: () => show('swap'),
  doSwap: (v) => {
    const a = A(),
      x = cur(),
      used = Object.values(x.sets).some((q) => q.length),
      mx = Math.max(0, ...a.who.map((p) => cnt(x, p)));
    if (used) {
      const left = Math.max(1, x.n - mx);
      x.of ??= x.n;
      x.n = mx;
      /* closed for everyone, even a partner who had logged fewer sets */
      x.closed = true;
      a.ex.splice(a.i + 1, 0, { id: v, n: left, sets: {}, from: x.id });
      goEx(a.i + 1);
    } else {
      a.ex[a.i] = { id: v, n: x.n, sets: {}, ...(x.from ? { from: x.from } : {}) };
      goEx(a.i);
    }
    shut();
    gym();
    save();
  },
  knee: () => {
    const x = cur(),
      p = A().p;
    if (p === 'me') x.knee = true;
    S.reports.push({ id: uid(), p, e: x.id, t: Date.now() });
    if (x.ack) x.ack = x.ack.filter((q) => q !== p);
    gym();
    save();
    show('hurt');
  },
  out: () => {
    const a = A();
    a.who = a.who.filter((p) => p !== a.p);
    nextP();
    shut();
    gym();
    save();
  },
  join: (v) => {
    A().who.push(v);
    shut();
    gym();
    save();
  },
  copyS: () => copy(summary(A())),
  copyL: (v) => copy(summary(S.log.find((s) => s.id === v))),
  /* on the finish screen: whether an alternative stands in for the planned session or is on top of it */
  asExtra: () => {
    A().extra = !A().extra;
    vt(gym);
  },
  setKit: (v) => {
    if (v === 'gym') delete S.kit;
    else S.kit = { k: v, d: iso(Date.now()) };
    shut();
    vt(draw);
  },
  /* do a missed session next */
  doMissed: (k) => {
    S.pick = k;
    tab = 'today';
    vt(draw);
  },
  done: () => {
    const before = JSON.stringify(S),
      a = A(),
      means = cal.standsFor(S, a.plan, a.t),
      ex = a.ex.filter((x) => x.knee || x.note !== undefined || Object.values(x.sets).some((q) => q.length));
    if (ex.some((x) => Object.values(x.sets).some((q) => q.length))) {
      if (means.trade && !a.extra) cal.setDate(S, a.plan, a.t, '', a.t);
      S.log.push({
        id: a.id,
        t: a.t,
        end: a.fin,
        plan: a.plan,
        name: a.name,
        who: a.who,
        ...(rating(a.rpe) ? { rpe: a.rpe } : {}),
        light: a.light,
        ...(a.extra ? { extra: true } : means.counts ? { counts: means.counts } : {}),
        ex,
      });
      delete S.kit;
    }
    S.act = null;
    S.pick = null;
    S.sel = ['me'];
    /* the workout stays open until the phone has really stored it */
    sound.stopTune();
    if (!save() && S.log.length > JSON.parse(before).log.length) {
      S = JSON.parse(before);
      return show('text', 'full');
    }
    try {
      wl?.release();
    } catch (e) {}
    tab = 'today';
    vt(draw);
  },
  sets: (v) => {
    const [k, i] = sheet.v.split(':'),
      x = S.plan[k].ex[i];
    x[1] = Math.min(6, Math.max(1, x[1] + +v));
    draw();
    show('edit', sheet.v);
  },
  rmEx: () => {
    const [k, i] = sheet.v.split(':');
    S.plan[k].ex.splice(i, 1);
    shut();
    draw();
  },
  planSwap: (v) => {
    const [k, i] = sheet.v.split(':');
    S.plan[k].ex[i][0] = v;
    shut();
    draw();
  },
  planAdd: (v) => {
    S.plan[sheet.v.split(':')[0]].ex.push([v, 3]);
    shut();
    draw();
  },
  light: () => {
    S.lightUntil = light() ? 0 : Date.now() + 7 * DAY;
    shut();
    draw();
  },
  ptype: (k) => {
    const kinds = Object.keys(DAYS),
      P = S.plan[k],
      now = DAYS[P.type] ? P.type : dayOf(P.ex.map((e) => e[0]));
    P.type = kinds[(kinds.indexOf(now) + 1) % kinds.length];
    draw();
  },
  /* swap each lift for one that does the same job, for variety. The old list is kept so it can be undone. */
  vary: (k) => {
    const P = S.plan[k],
      before = P.ex.map((e) => [...e]);
    let n = 0;
    for (const e of P.ex) {
      const have = P.ex.map((x) => x[0]),
        next = alternatives(e[0]).find(
          (i) =>
            relation(e[0], i) !== 'other' &&
            i !== 'nordic' &&
            hasKit(P.kit, L[i]) &&
            !have.includes(i) &&
            !before.some((b) => b[0] === i),
        );
      if (next) {
        e[0] = next;
        n++;
      }
    }
    if (!n) return toast('There are no similar exercises left to try');
    S.undo = { k, ex: before };
    draw();
    toast(`Changed ${n} ${n === 1 ? 'lift' : 'lifts'}. They train the same things in a different way.`);
  },
  unvary: (k) => {
    if (S.undo?.k === k) S.plan[k].ex = S.undo.ex;
    delete S.undo;
    draw();
  },
  pv: (v) => {
    calOver = v !== 's' && (calOver || !inCal());
    S.pv = v;
    calAt = 0;
    calDay = '';
    vt(draw);
  },
  wk: (v) => {
    calAt += +v;
    calDay = '';
    vt(draw);
  },
  calDay: (v) => {
    calDay = v;
    vt(draw);
  },
  /* choosing another session keeps a time that has just been typed */
  day: (v) => {
    const f = $('sheet').open && $('fTime');
    show('day', v + (f && f.value !== f.dataset.was && v.includes('|') ? '|' + f.value : ''));
  },
  noTime: () => {
    $('fTime').value = '';
  },
  usualDays: () => {
    cal.useDays(S, Date.now());
    vt(draw);
  },
  setDay: (v) => {
    const [d, k, every] = v.split('|'),
      t = +new Date(d + 'T12:00'),
      at = $('fTime')?.value || '',
      moved = k !== (planOn(t) || '-'),
      text = moved ? trade(t, k) : `${S.plan[k].name} will start ${at ? 'at ' + clockAt(at) : 'at no set time'}.`;
    (every ? cal.setWeekday : cal.setDate)(S, k, t, at, Date.now());
    S.pick = null;
    shut();
    vt(draw);
    toast(every ? text.replace(/\.$/, '') + ', every week.' : text);
  },
  exDay: (o) => {
    const [k, i] = sheet.v.split(':'),
      [e, n] = S.plan[k].ex[i],
      ex = S.plan[o].ex,
      at = ex.findIndex((x) => x[0] === e);
    if (at < 0) ex.push([e, n]);
    else if (order().filter((q) => S.plan[q].ex.some((x) => x[0] === e)).length < 2)
      return toast('This is the only session that includes it. Use Remove to take it out of your plan.');
    else ex.splice(at, 1);
    /* the sheet follows the exercise if it has just left the session it was opened from */
    const home = S.plan[k].ex.findIndex((x) => x[0] === e),
      to = home < 0 ? order().find((q) => S.plan[q].ex.some((x) => x[0] === e)) : k;
    draw();
    show('edit', to + ':' + S.plan[to].ex.findIndex((x) => x[0] === e));
  },
  pt: (v) => {
    S.pt = v;
    draw();
  },
  nextUp: (v) => {
    S.pick = v;
    tab = 'today';
    vt(draw);
  },
  pg: (v) => {
    S.pg = v;
    draw();
  },
  pgo: (v) => {
    S.pg = v;
    tab = 'progress';
    vt(draw);
  },
  rmAsk: (v) => show('rm', v),
  addPerson: () => {
    const n = $('fName').value.trim();
    if (!n) return toast('Please enter a name');
    const p = { id: uid(), name: n };
    S.people.push(p);
    if (A()?.open) A().who.push(p.id);
    else {
      S.sel.push(p.id);
      withPartners();
    }
    shut();
    draw();
  },
  rmPerson: (v) => {
    if (A()?.who.includes(v)) return toast('Finish your current workout before you remove someone');
    if ([...S.log, ...(A() ? [A()] : [])].some((s) => s.ex.some((x) => x.sets[v]?.length)))
      S.gone.push(S.people.find((p) => p.id === v));
    S.people = S.people.filter((p) => p.id !== v);
    S.sel = S.sel.filter((p) => p !== v);
    S.who = 'me';
    shut();
    draw();
    toast('Removed. Their earlier sets are still in your history.');
  },
  addCardio: () => {
    const m = num('fMin');
    if (!(m > 0)) return toast('Please enter how many minutes it took');
    S.cardio.push({
      id: uid(),
      t: fromIso($('fDate').value),
      type: $('fType').value,
      min: m,
      km: num('fKm') || 0,
      hr: num('fHr') || 0,
      split: /^\d:\d\d(\.\d)?$/.test($('fSplit').value.trim()) ? $('fSplit').value.trim() : '',
      rpe: rating(+$('fRpe').value),
    });
    shut();
    draw();
    toast('Saved');
  },
  addTest: () => {
    const k = $('fKind').value,
      v = $('fRes').value.trim();
    let m, sec;
    if (k === '30 min') {
      m = parseFloat(v.replace(/[ ,]/g, ''));
      sec = 1800;
      if (!(m > 1000 && m < 12000)) return toast('Please enter the distance in metres, such as 6500');
    } else {
      m = { '2k': 2000, '6k': 6000, '5k': 5000, '500 m': 500 }[k];
      const q = v.match(/^(\d+):(\d{1,2}(?:\.\d+)?)$/);
      if (!q) return toast('Please enter the time in this form: 8:20.4');
      sec = q[1] * 60 + +q[2];
      const s = (sec / m) * 500;
      if (s < 70 || s > 300) return toast('That time does not look right for this distance');
    }
    S.tests.push({ id: uid(), t: fromIso($('fDate').value), kind: k, m, sec });
    shut();
    tab = 'progress';
    S.pg = 'e';
    draw();
    toast('Saved');
  },
  addW: () => {
    const w = toK(num('fW'));
    if (!(w > 30 && w < 300)) return toast('That weight does not look right');
    S.weight.push({ id: uid(), t: fromIso($('fDate').value), kg: w });
    shut();
    draw();
    toast('Saved');
  },
  delAsk: (v) => show('del', v),
  del: (v) => {
    const [k, id] = v.split(':');
    S[k] = S[k].filter((x) => x.id !== id);
    shut();
    draw();
    toast('Deleted');
  },
  backup: () => copy(JSON.stringify(S), () => show('text')),
  /* a backup is read and checked first. Nothing changes until it has been compared and confirmed. */
  restore: () => {
    try {
      cand = { next: adopt(JSON.parse($('fJson').value)), title: 'Replace your log?', label: 'Backup' };
    } catch (e) {
      return toast('Heft could not read that as a backup. Your log has not changed.');
    }
    show('review');
  },
  goBack: () => {
    try {
      cand = {
        next: adopt(JSON.parse(localStorage.getItem(PREV))),
        title: 'Bring back this log?',
        label: 'Earlier log',
      };
    } catch (e) {
      return toast('Heft could not read the earlier log. Your log has not changed.');
    }
    show('review');
  },
  cancelNew: () => {
    cand = waiting = null;
    shut();
  },
  replaceLog: () => {
    if (!cand) return;
    const old = localStorage.getItem(PREV);
    if (!cand.full && !store(PREV, JSON.stringify(S))) {
      cand.full = true;
      return show('review');
    }
    /* the new log must be stored before it is used. If that fails, both the stored log and this one stay as they were. */
    const text = JSON.stringify(cand.next);
    if (!store(KEY, text)) {
      if (!cand.full) {
        localStorage.removeItem(PREV);
        if (old) store(PREV, old);
      }
      return toast('Your phone could not store that log, so nothing has changed.');
    }
    S = cand.next;
    mem = text;
    cand = waiting = null;
    document.getElementById('note')?.remove();
    shut();
    tab = 'today';
    vt(draw);
    toast('Your log has been replaced. The earlier one can be brought back from Settings.');
  },
  /* use a workout once, next. Your regular days, your history and any workout in progress are left alone. */
  takeIt: () => {
    const next = waiting,
      before = { X: S.plan.X && structuredClone(S.plan.X), pick: S.pick };
    if (!next) return;
    waiting = null;
    shut();
    S.plan.X = { ...next, at: Date.now() };
    S.pick = 'X';
    ACT.lx?.();
    tab = 'today';
    vt(draw);
    bar(
      'This is now your next session',
      'Undo',
      () => {
        if (before.X) S.plan.X = before.X;
        else delete S.plan.X;
        S.pick = before.pick;
        draw();
      },
      true,
    );
  },
  fresh: () => {
    if (!S.sample) {
      cand = {
        next: {
          ...blank(),
          ...Object.fromEntries(
            [
              'plan',
              'days',
              'week',
              'dates',
              'hours',
              'times',
              'pv',
              'unit',
              'hex',
              'voice',
              'sound',
              'rev',
              'people',
            ].flatMap((k) => (S[k] === undefined ? [] : [[k, S[k]]])),
          ),
        },
        title: 'Empty your log?',
        label: 'After',
      };
      return show('review');
    }
    for (const k of ['log', 'cardio', 'tests', 'weight']) S[k] = S[k].filter((x) => !isSample(x, true));
    const used = (p) => S.log.some((s) => s.ex.some((x) => x.sets[p]?.length)) || A()?.who.includes(p);
    S.people = S.people.filter((p) => !/^p[12]$/.test(p.id) || used(p.id));
    S.sel = S.sel.filter((p) => S.people.some((q) => q.id === p));
    S.who = 'me';
    S.sample = false;
    shut();
    tab = 'today';
    vt(draw);
  },
};
let logged = null; /* where and when a button that moves the workout on was last tapped */
document.addEventListener('click', (e) => {
  /* a workout that was already on screen when the app opened still needs sound and a lit screen: set them up on the first tap */
  if (S.act?.open && e.target.closest('#run')) {
    if (!wl || wl.released) wake();
  }
  const b = e.target.closest('[data-a]');
  /* The screen changes under your finger when the workout moves on. A second tap on the same spot was meant for the old one. */
  if (logged && e.detail && e.timeStamp - logged.t < 500 && Math.hypot(e.clientX - logged.x, e.clientY - logged.y) < 40)
    return;
  logged = ['start', 'log', 'skip', 'next'].includes(b?.dataset.a)
    ? { t: e.timeStamp, x: e.clientX, y: e.clientY }
    : null;
  if (b && ACT[b.dataset.a]) ACT[b.dataset.a](b.dataset.v, b);
  settle();
});
/* the screen lock is dropped when you leave the app: take it again on the way back */
document.addEventListener('visibilitychange', () => {
  if (document.visibilityState !== 'visible') return;
  if (stale() && A().open) ACT.hide();
  if (S.act?.open) wake();
});
document.addEventListener('change', (e) => {
  if (e.target.id === 'liftSel') {
    S.lift = e.target.value;
    charts();
    save();
  }
  if (e.target.id === 'fKind')
    $('fResL').firstChild.textContent =
      e.target.value === '30 min' ? 'Distance in metres, such as 6500' : 'Time, such as 8:20.4';
});
addEventListener('resize', charts);
document.addEventListener('keydown', (e) => {
  if (e.key === 'Enter' && e.target.id === 'fNum') document.querySelector('[data-a=setNum]')?.click();
});
/* another tab saved something: use that, so this one never writes an older log over it */
addEventListener('storage', (e) => {
  if (e.key !== KEY || !e.newValue || e.newValue === mem) return;
  try {
    S = adopt(JSON.parse(e.newValue));
    mem = e.newValue;
    draw();
    settle();
  } catch (e2) {}
});
const boot = () => {
  load();
  /* an old workout does not take over the screen: Today offers it, and asks what to do with it */
  if (stale()) A().open = false;
  draw();
};
boot();
/* fetch the recorded voice in the background, so it is there at the gym with no signal */
setTimeout(() => warm(chosen(S.voice)), 4000);
sound.setSound(sound.sounding(S.sound));
let learn;
import('./learn.js')
  .then((m) => {
    learn = m.create({
      wt,
      useNext,
      nextLifts: () => S.plan[nextKey()].ex.map((e) => e[0]),
      L,
      AREA,
      KIT,
      esc,
      toast,
      show,
      shut,
      opened,
      closed,
      settle,
      get S() {
        return S;
      },
      save,
      draw,
      go: (t) => {
        tab = t;
        vt(draw);
      },
      act: (a, v) => ACT[a]?.(v),
    });
    Object.assign(ACT, learn.actions);
    if (tab === 'learn') draw();
  })
  .catch(() => {});
import('./moves.js')
  .then((m) =>
    Object.assign(
      ACT,
      m.create({
        esc,
        toast,
        opened,
        closed,
        get S() {
          return S;
        },
        save,
        draw,
      }).actions,
    ),
  )
  .catch(() => {});
/* installed app: offline shell, durable storage, install and update prompts */
let ask;
/* a notice that floats over the page, so it never pushes the layout down. It can be dismissed and comes back next time the app opens. */
const bar = (t, b, go, undo) => {
  const now = document.getElementById('note');
  /* an Undo stays until it is used or dismissed. Other notices wait their turn. */
  if (now?.dataset.undo && !undo) return void bar.queue.push([t, b, go]);
  now?.remove();
  const n = document.createElement('div');
  n.id = 'note';
  if (undo) n.dataset.undo = 1;
  n.setAttribute('role', 'status');
  n.innerHTML = '<b></b><button></button><button class="x" aria-label="Dismiss">×</button>';
  const next = () => bar.queue.length && bar(...bar.queue.shift());
  n.children[0].textContent = t;
  n.children[1].textContent = b;
  n.children[1].onclick = () => {
    n.remove();
    go();
    next();
  };
  n.children[2].onclick = () => {
    n.remove();
    next();
  };
  document.body.append(n);
};
bar.queue = [];
addEventListener('beforeinstallprompt', (e) => {
  e.preventDefault();
  if (ask) return;
  ask = e;
  bar('Install Heft on your phone', 'Install', () => ask.prompt());
});
if ('serviceWorker' in navigator && /github\.io$|^localhost$/.test(location.hostname)) {
  navigator.storage?.persist?.();
  navigator.serviceWorker
    .register('sw.js')
    .then((r) => {
      const up = () => {
        if (r.waiting && navigator.serviceWorker.controller)
          bar('A new version is ready', 'Update', () => {
            navigator.serviceWorker.addEventListener('controllerchange', () => location.reload(), { once: true });
            r.waiting.postMessage('skipWaiting');
          });
      };
      up();
      r.addEventListener('updatefound', () =>
        r.installing?.addEventListener('statechange', (e) => {
          if (e.target.state === 'installed') up();
        }),
      );
    })
    .catch(() => {});
}
