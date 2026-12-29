/* Which session belongs to which day. Rules only: no screen code, and nothing here saves.
   Every function is given the state S and, where it matters, the time now.

   S.week   the usual weekday of each session, such as { A: 1, B: 3 }. 0 is Sunday.
   S.dates  changes to a single date: { '2027-01-04': 'B' }, or '-' for a rest day
   S.hours  the usual start time of each session: { A: '18:00' }
   S.times  the start time for a single date, or '' for no set time

   A session with no weekday still takes its turn on days when nothing is planned.

   In the log, plan is the session that was done. counts is the session it stood in for, if it was an alternative, and
   extra marks a workout done on top of the plan. */
const ALL = ['A', 'B', 'C'];

/* ---------- dates. Noon is used throughout, so a change of clocks never moves a day. */
export const iso = (t) => {
  const d = new Date(t);
  return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
};
export const dayAt = (t, n = 0) => {
  const d = new Date(t);
  return +new Date(d.getFullYear(), d.getMonth(), d.getDate() + n, 12);
};
export const monday = (t) => dayAt(t, -((new Date(t).getDay() + 6) % 7));

/* ---------- reading the plan */
/* the regular sessions in use, and the same with a one-off workout if there is one */
export const order = (S) => ALL.slice(0, S.days);
export const keys = (S) => (S.plan.X ? [...order(S), 'X'] : order(S));
const usual = (S, t) => order(S).find((k) => S.week?.[k] === new Date(t).getDay()) || null;
/* the session planned on a day, or null */
export const planOn = (S, t) => {
  const own = S.dates[iso(t)];
  if (own === '-') return null;
  return keys(S).includes(own) ? own : usual(S, t);
};
export const timeOn = (S, t) => S.times[iso(t)] ?? (S.hours[planOn(S, t)] || '');
/* a one-off done before the present one was made is a different workout */
const did = (S, x, k) =>
  !x.extra && ((x.plan === k && !x.counts) || x.counts === k) && !(k === 'X' && x.t < (S.plan.X?.at || 0));
/* a session done earlier or later in the same week than planned is still done, and so is one an alternative stood in for */
export const doneIn = (S, k, t) => S.log.find((x) => did(S, x, k) && monday(x.t) === monday(t));
/* whether a workout has already been done on a day, not counting extras */
export const trained = (S, t) => S.log.some((x) => !x.extra && iso(x.t) === iso(t));
export const scheduled = (S) => order(S).some((k) => S.week?.[k] != null);
/* the sessions that have no weekday, once at least one has */
export const unplaced = (S) => (scheduled(S) ? order(S).filter((k) => S.week[k] == null) : []);

const lastDone = (S, k) => Math.max(0, ...S.log.filter((x) => did(S, x, k)).map((x) => x.t));
const longestAgo = (S, ks) => ks.reduce((a, b) => (lastDone(S, b) < lastDone(S, a) ? b : a));

/* the days of this week whose session was not done and has not been moved to a later day, earliest first */
export const missed = (S, now) => {
  const days = [];
  for (let t = monday(now); iso(t) <= iso(now); t = dayAt(t, 1)) {
    const k = planOn(S, t);
    if (iso(t) === iso(now) && !trained(S, now)) break;
    if (k && k !== 'X' && !doneIn(S, k, t) && !elsewhere(S, k, t, now)) days.push({ k, t });
  }
  return days;
};

/* What to do next, as { k, why } and, if it belongs to a day, that day as t.
   why is today, missed (earlier this week), loose (it has no weekday), later, or turn (no days have been chosen). */
export const nextUp = (S, now) => {
  let next = null;
  for (let i = trained(S, now) ? 1 : 0; i < 21 && !next; i++) {
    const t = dayAt(now, i),
      k = planOn(S, t);
    if (k && !doneIn(S, k, t)) next = { k, t, why: i ? 'later' : 'today' };
  }
  if (next?.why === 'today') return next;
  const [late] = missed(S, now);
  if (late) return { ...late, why: 'missed' };
  const waiting = unplaced(S).filter((k) => !doneIn(S, k, now));
  if (waiting.length) return { k: longestAgo(S, waiting), why: 'loose' };
  return next || { k: longestAgo(S, order(S)), why: 'turn' };
};

/* What doing session k at a time means for the plan:
   { counts }  it is an alternative, and stands in for that session
   { trade }   it was planned for later this week, so today's session takes that day instead
   {}          it is simply itself */
export const standsFor = (S, k, t) => {
  const due = nextUp(S, t);
  if (due.k === k || due.why === 'later') return {};
  if (k === 'X') return { counts: due.k };
  if (due.why !== 'today') return {};
  if (elsewhere(S, k, t, t)) return { trade: due.k };
  return doneIn(S, k, t) ? { counts: due.k } : {};
};

/* ---------- changing the plan */
/* the other day in the same week that already holds this session. Moving a session there and back is a trade. */
export const elsewhere = (S, k, t, now) =>
  Array.from({ length: 7 }, (_, i) => dayAt(monday(t), i)).find(
    (o) => iso(o) !== iso(t) && iso(o) >= iso(now) && planOn(S, o) === k && !doneIn(S, k, o),
  );

/* a change to one date that says the same as the usual week is not a change, and would get in the way later */
const tidyDates = (S) => {
  for (const d in S.dates) {
    const t = +new Date(d + 'T12:00');
    if (S.dates[d] === (usual(S, t) || '-')) delete S.dates[d];
  }
  for (const d in S.times) {
    const k = planOn(S, +new Date(d + 'T12:00'));
    if (!k || S.times[d] === (S.hours[k] || '')) delete S.times[d];
  }
};

/* put session k (or '-' for rest) on one date, starting at a time or '' */
export const setDate = (S, k, t, at, now) => {
  const was = planOn(S, t),
    other = k !== '-' && k !== was ? elsewhere(S, k, t, now) : null;
  S.dates[iso(t)] = k;
  S.times[iso(t)] = at;
  if (other) {
    S.dates[iso(other)] = was || '-';
    delete S.times[iso(other)];
  }
  tidyDates(S);
};

/* a change to the usual week starts from today: the days already gone keep what was planned for them */
const keepPast = (S, now, change) => {
  const past = [];
  for (let t = monday(now); iso(t) < iso(now); t = dayAt(t, 1)) past.push([t, planOn(S, t) || '-']);
  change();
  for (const [t, k] of past) S.dates[iso(t)] = k;
  tidyDates(S);
};
/* the usual days to begin with */
export const useDays = (S, now) =>
  keepPast(S, now, () => (S.week = S.days === 3 ? { A: 1, B: 3, C: 5 } : { A: 2, B: 5 }));

/* put session k (or '-' for rest) on this weekday every week */
export const setWeekday = (S, k, t, at, now) => {
  const day = new Date(t).getDay(),
    week = { ...S.week },
    other = k !== '-' && k !== planOn(S, t) ? elsewhere(S, k, t, now) : null,
    from = week[k];
  /* every session is checked, because a third one keeps its day while you train twice a week */
  for (const o of ALL)
    if (o !== k && week[o] === day) {
      delete week[o];
      /* the session that was here takes the day this one leaves */
      if (from != null && order(S).includes(o)) week[o] = from;
    }
  if (k !== '-') {
    week[k] = day;
    if (at) S.hours[k] = at;
    else delete S.hours[k];
  }
  keepPast(S, now, () => (S.week = week));
  for (const x of [t, other])
    if (x) {
      delete S.dates[iso(x)];
      delete S.times[iso(x)];
    }
  tidyDates(S);
};

/* forget every date given to the one-off workout */
export const dropOneOff = (S) => {
  for (const d in S.dates)
    if (S.dates[d] === 'X') {
      delete S.dates[d];
      delete S.times[d];
    }
};
