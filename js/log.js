/* What the log says and what Heft makes of it. No screen code and no saved state, so every rule here can be tested alone.
   A decision carries its reason code, the sets it used and the target, and the words are made from that same decision. */

/* shown where nothing was recorded. The one place an em dash is allowed. */
export const NONE = '\u2014';
const WORDS = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten'];
export const say = (n) => WORDS[n] ?? String(n);
export const longDate = (t) => new Date(t).toLocaleDateString('en-CA', { month: 'long', day: 'numeric' });
const within = (lo, hi) => (v) => (Number.isInteger(v) && v >= lo && v <= hi ? v : null);
/* reps left (0 to 4, where 4 means four or more) and overall effort (1 to 10). Anything else is unknown, never a guess. */
export const effort = within(0, 4),
  rating = within(1, 10);

/* one entry for each session in which this person logged this exercise, newest first */
export const occurrences = (log, p, e) =>
  log
    .map((s) => ({
      id: s.id,
      t: s.t,
      end: s.end || s.t,
      light: !!s.light,
      xs: s.ex
        .map((x, i) => ({ ...x, after: !!x.from || !!s.ex[i - 1]?.closed }))
        .filter((x) => x.id === e && x.sets[p]?.length),
    }))
    .filter((o) => o.xs.length)
    .map((o) => ({ ...o, sets: o.xs.flatMap((x) => x.sets[p]) }))
    .sort((a, b) => b.t - a.t);

const same = (a, b) => Math.abs(a - b) < 0.05;
/* why a session cannot be used to suggest a target, or null when it can */
export const unclear = (o) => {
  const x = o.xs[0];
  if (o.xs.length > 1) return 'twice';
  if (x.after) return 'swapped';
  if (x.closed || o.sets.length < (x.of ?? x.n)) return 'partial';
  if (!o.sets.every((s) => same(s.w, o.sets[0].w))) return 'mixed';
  return null;
};
const low = (o) => Math.min(...o.sets.map((s) => s.r));

/* what to suggest. report is an open knee report, and closed is when the latest one was closed. tools holds the weight steps, which depend on the units and the equipment. */
export function decide({ log, p, e, lift, now, light, report, closed, tools }) {
  const [lo, hi] = lift.r,
    u = lift.u === 's' ? 5 : 1,
    h = occurrences(log, p, e),
    base = h.find((o) => !o.light) || h[0];
  if (report) return { code: 'report', manual: true, w: 0, r: lo, base, report };
  if (!base) return { code: 'new', first: 1, w: tools.start(), r: lo };
  const d = { base, latest: base === h[0], w: base.sets[0].w, r: lo },
    why = unclear(base);
  /* The first session after a knee report is lighter than anything lifted in the one before. back marks the sets of that
     first session when the report was closed in the middle of it. */
  const returned = h[0].t >= closed || (h[0].end >= closed && h[0].xs.some((x) => x.back?.includes(p)));
  if (closed && !returned) {
    const from = Math.min(...h[0].sets.map((s) => s.w)),
      w = tools.ease(from);
    return { ...d, base: h[0], latest: true, code: 'return', w, cut: from ? 1 - w / from : 0, closed };
  }
  if (why) return { ...d, code: why, manual: true, w: 0, light };
  /* cut is the share taken off, which is 0 when the weight is already as light as it goes */
  const lower = (f) => ({ ...f, w: tools.down(f.w), cut: f.w ? 1 - tools.down(f.w) / f.w : 0 });
  if (light) return { ...lower(d), code: 'light' };
  if (now - h[0].t > 21 * 864e5) return { ...lower(d), code: 'away' };
  const rated = base.sets.map((s) => effort(s.e)).filter((v) => v !== null),
    f = { ...d, min: low(base), rated: rated.length, zeros: rated.filter((v) => v === 0).length };
  if (f.min < lo) {
    /* two misses count only when they are neighbours, both sessions are clear, and nothing came in between */
    const b = h[1];
    if (f.latest && lower(f).cut && b && !b.light && !unclear(b) && low(b) < lo && b.sets[0].w >= f.w - 0.05)
      return { ...lower(f), code: 'reduce', prev: b };
    return { ...f, code: 'miss' };
  }
  if (f.zeros) return { ...f, code: 'hold', r: Math.min(hi, f.min) };
  /* one step on dumbbells is a large change, so the top of the range has to be reached twice */
  if (f.min >= hi && f.w && lift.q === 'db') {
    const b = h.filter((o) => !o.light)[1];
    if (!b || unclear(b) || !same(b.sets[0].w, f.w) || low(b) < hi) return { ...f, code: 'again', r: hi };
  }
  if (f.min >= hi) return f.w ? { ...f, code: 'up', w: tools.up(f.w) } : { ...f, code: 'top', r: hi };
  return { ...f, code: 'add', r: Math.min(hi, f.min + u) };
}

/* the short line for the gym and the longer account for Why. load(w) writes a weight in the chosen units. */
export function explain(d, lift, load) {
  const secs = lift.u === 's',
    unit = (n) => (secs ? (n === 1 ? 'second' : 'seconds') : n === 1 ? 'rep' : 'reps'),
    num = (n) => (secs ? String(n) : say(n)) + ' ' + unit(n),
    each = num(d.r) + ' in each set',
    at = d.w ? ' at ' + load(d.w) : '',
    [lo, hi] = lift.r,
    /* on light dumbbells one step is far more than 10% */
    less = d.cut > 0.15 ? 'the next weight down' : 'about 10% less weight',
    last = d.latest === false ? 'On ' + longDate(d.base.t) : 'Last time',
    what = lift.q === 'bw' ? 'today’s target' : 'today’s weight',
    review = ` Review the sets before choosing ${what}.`,
    did = `${last}, you completed at least ${num(d.min)} in each set.`,
    n = d.base?.sets.length,
    back =
      d.latest === false
        ? ` Your most recent session was in a lighter week, so Heft went back to the one on ${longDate(d.base.t)}.`
        : '',
    /* say what the suggestion rests on, and never treat a missing answer as a good one */
    basis = !d.rated
      ? ' You did not say how many reps you had left, so this suggestion is based only on what you completed.'
      : d.rated < n
        ? ` You rated ${say(d.rated)} of ${say(n)} sets, so this suggestion is based on what you completed.`
        : '';
  switch (d.code) {
    case 'report':
      return {
        line: `You reported knee discomfort on ${longDate(d.report.t)}. Choose what feels right for you today.`,
        why: 'Heft does not suggest a target for this exercise while the report is open.',
      };
    case 'new':
      return lift.q === 'bw'
        ? { line: `This exercise is new. Begin with ${each}.`, why: 'You have not logged this exercise before.' }
        : {
            line: 'This exercise is new. Choose a weight you could lift two or three more times than asked.',
            why: 'You have not logged this exercise before, so the weight shown is only a cautious place to begin.',
          };
    case 'mixed': {
      const k = d.base.sets.filter((s, i, a) => a.findIndex((q) => same(q.w, s.w)) === i).length,
        line = `${d.latest ? 'You' : last + ', you'} used ${say(k)} weights${d.latest ? ' last time' : ''}.${review}`;
      return { line, why: 'Heft cannot tell which of these sets were your main ones, so it leaves the choice to you.' };
    }
    case 'partial': {
      const x = d.base.xs[0],
        of = x.of ?? x.n;
      return {
        line:
          n < of
            ? `${last}, you logged ${say(n)} of ${say(of)} sets.${review}`
            : `${last}, you stopped this exercise early.${review}`,
        why: 'Heft does not change a target because of an unfinished exercise.',
      };
    }
    case 'swapped':
      return {
        line: `${last}, you changed to this exercise partway through.${review}`,
        why: 'Those sets followed another exercise, so Heft does not use them to suggest a target.',
      };
    case 'twice':
      return {
        line: `${last}, you did this exercise twice in one session.${review}`,
        why: 'Heft cannot tell which of these sets were your main ones, so it leaves the choice to you.',
      };
    case 'light':
      return {
        line: d.w
          ? 'This is a lighter week. Keep the weight easy and concentrate on moving well.'
          : `This is a lighter week. Aim for ${each} and concentrate on moving well.`,
        why:
          (d.cut ? `During a lighter week, Heft suggests ${less}` : 'During a lighter week, Heft suggests') +
          ` ${d.cut ? 'and ' : ''}the lower end of the range for each exercise.` +
          back,
      };
    case 'away':
      return {
        line: `It has been more than three weeks, so ${d.cut ? 'this is a little lighter to ease you back in' : 'begin with ' + each + at}.`,
        why: `You last logged this exercise on ${longDate(d.base.t)}. After more than three weeks, Heft suggests ${d.cut ? less : 'returning to the lower end of the range'}.`,
      };
    case 'return':
      return {
        line: `Your knee report is closed, so ${d.cut ? 'begin lighter' : 'begin gently'}. Try for ${each}${at}.`,
        why: `You closed the report on ${longDate(d.closed)}. For the first session back, Heft suggests ${d.cut ? (d.cut > 0.2 ? 'the next weight down' : 'about 15% less weight') + ' and ' : ''}the lower end of the range. After that it builds up again from what you do. This is a cautious habit, not a medical rule.`,
      };
    case 'again':
      return {
        line: `Repeat ${each}${at}. Once more like this and the weight goes up.`,
        why: `${did} That is the top of Heft’s range. The next dumbbells are a big step up, so Heft waits until you have done this in two sessions.${basis}${back}`,
      };
    case 'up':
      return {
        line: `Try for ${each}${at}. That is a little heavier than last time.`,
        why: `${did} That is the top of Heft’s range for this exercise, so it suggests a slightly heavier weight and goes back to ${num(lo)}.${basis}${back}`,
      };
    case 'top':
      return {
        line: secs
          ? `Repeat ${each}. This is the top of Heft’s range.`
          : `Repeat ${each}. To make it harder, ${lift.kit === 'Resistance band' ? 'use a stronger band or move more slowly' : 'move more slowly or pause halfway'}.`,
        why: `${did} That is the top of Heft’s range for this exercise.${basis}${back}`,
      };
    case 'hold':
      return {
        line: `Repeat ${each}${at}.`,
        why: `${d.rated < n ? `You rated ${say(d.rated)} of ${say(n)} sets. ` : ''}On ${d.zeros === n ? 'every set' : say(d.zeros) + (d.rated < n ? '' : ` of your ${say(n)} sets`)}, you felt you couldn’t ${secs ? 'have held on any longer' : 'do another rep'}, so Heft kept ${d.w ? 'the weight' : 'the target'} the same.${back}`,
      };
    case 'miss':
      return {
        line: `Try for ${each}${d.w ? ', staying at ' + load(d.w) : ''}.`,
        why: `${last}, you completed ${num(d.min)} in your lowest set. Heft’s range for this exercise begins at ${num(lo)}, so it suggests ${d.w ? 'staying at this weight' : 'the same target'} until you reach that in each set.${back}`,
      };
    case 'reduce':
      return {
        line: `Try for ${each}${at}. That is lighter than last time.`,
        why: `On ${longDate(d.prev.t)} and again on ${longDate(d.base.t)}, at least one set fell short of ${num(lo)}. Heft suggests ${less} so that you can build up again.`,
      };
    default: {
      const more = d.r - d.min;
      return {
        line: `Try for ${each}${at}.`,
        why: `${did} Heft added ${secs ? more + ' seconds' : say(more)} to ${secs ? 'that time' : 'that number'} to suggest today’s target.${basis}${back}`,
      };
    }
  }
}

/* one line of sets that never lends one set's weight to another */
export const setLine = (sets, lift, load) => {
  const s = lift.u === 's' ? ' s' : '';
  if (sets.every((q) => same(q.w, sets[0].w)))
    return (sets[0].w ? load(sets[0].w) + ' × ' : '') + sets.map((q) => q.r + s).join(', ');
  return sets.map((q) => (q.w ? load(q.w) + ' × ' : '') + q.r + s).join(', ');
};
/* the full record, one row for each set in the order they were done */
export const setTable = (sets, lift, load) => {
  const w = sets.some((q) => q.w);
  return `<table class="sets"><thead><tr><th>Set</th>${w ? '<th>Weight</th>' : ''}<th>${lift.u === 's' ? 'Seconds' : 'Reps'}</th><th>Reps left</th></tr></thead><tbody>${sets
    .map(
      (q, i) =>
        `<tr><td>${i + 1}</td>${w ? `<td>${q.w ? load(q.w) : NONE}</td>` : ''}<td>${q.r}</td><td>${effort(q.e) === null ? `<span aria-label="Not recorded">${NONE}</span>` : q.e === 4 ? '4 or more' : q.e}</td></tr>`,
    )
    .join('')}</tbody></table>`;
};
