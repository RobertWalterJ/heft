/* The sound of Heft. Everything is made here from sine waves and noise, so there are no recordings to download.

   Three materials, each with one job, so a sound can be understood without looking:
     metal   weight. Heavier is deeper and rings for longer.
     wood    counting. More is higher.
     breath  rest. Out when a rest begins, and slowly brighter as it ends.

   One home note, D. Each set you log plays a note above home, one step for each set still to do, so the notes walk down
   and the last set lands on D. Nothing else in the gym sounds finished.

   A phone speaker plays almost nothing below about 300 Hz, so depth is suggested by overtones and by how long a sound
   rings, and no meaning is carried by bass alone. Every cue is also shown on the screen: sound is never the only sign. */

/* what the Sound setting offers. Full adds the touch sounds and the bed under a rest. '' is silent. */
export const SOUNDS = { full: 'Full', cues: 'Cues only' };
/* the setting for a saved value: false is off, nothing saved means everything */
export const sounding = (setting) => (setting === false ? '' : SOUNDS[setting] ? setting : 'full');

/* ---------- the notes: D major pentatonic, counted in steps from D4 */
const STEPS = [0, 2, 4, 7, 9];
export const pitch = (step, from = 293.66) => {
  const n = STEPS.length;
  return from * 2 ** (Math.floor(step / n) + STEPS[((step % n) + n) % n] / 12);
};
const HOME = 5; /* D5, the note that means finished */
/* a training partner's own note, by their place in the group. Nobody shares one, up to five people. */
const OWN = [8, 7, 9, 10, 6];
/* where each part of the body sits when a workout is played back: legs low, pulling high */
const PLACE = { legs: 0, hinge: 1, trunk: 2, push: 3, pull: 4 };
/* 0 for the lightest weight to 1 for a very heavy one. Each doubling counts the same, as it does to the ear. */
export const heft = (kg) => Math.max(0, Math.min(1, Math.log2(Math.max(kg, 2.5) / 2.5) / Math.log2(100)));

/* ---------- materials. Each takes the audio context c, where to play d, a start time t, and its own settings. */
const quiet = 0.0001;
const envelope = (g, t, peak, attack, decay) => {
  g.setValueAtTime(quiet, t);
  g.linearRampToValueAtTime(peak, t + attack);
  g.exponentialRampToValueAtTime(quiet, t + attack + decay);
};
/* something struck: a set of partials, each [times the pitch, loudness, share of the decay] */
const struck = (c, d, t, f, partials, level, decay) => {
  for (const [ratio, loud, share] of partials) {
    const o = c.createOscillator(),
      g = c.createGain(),
      long = decay * share;
    o.frequency.value = f * ratio;
    envelope(g.gain, t, level * loud, 0.002, long);
    o.connect(g).connect(d);
    o.start(t);
    o.stop(t + long + 0.02);
  }
};
const noises = new WeakMap();
const noise = (c) => {
  if (!noises.has(c)) {
    const b = c.createBuffer(1, c.sampleRate * 2, c.sampleRate),
      x = b.getChannelData(0);
    for (let i = 0; i < x.length; i++) x[i] = Math.random() * 2 - 1;
    noises.set(c, b);
  }
  return noises.get(c);
};
/* air through a filter that moves from one pitch to another. peak is how far through it is loudest. */
const air = (c, d, t, from, to, long, level, peak = 0.3) => {
  const s = c.createBufferSource(),
    f = c.createBiquadFilter(),
    g = c.createGain();
  s.buffer = noise(c);
  s.loop = true;
  f.type = 'bandpass';
  f.Q.value = 1.1;
  f.frequency.setValueAtTime(from, t);
  f.frequency.exponentialRampToValueAtTime(to, t + long);
  envelope(g.gain, t, level, long * peak, long * (1 - peak));
  s.connect(f).connect(g).connect(d);
  s.start(t, Math.random());
  s.stop(t + long + 0.05);
};
/* a bar of wood, damped quickly */
const wood = (c, d, t, f, level = 0.3) =>
  struck(
    c,
    d,
    t,
    f,
    [
      [1, 1, 1],
      [3.9, 0.35, 0.35],
      [9.2, 0.12, 0.15],
    ],
    level,
    0.16,
  );
/* an iron plate set down. h is its heft. */
const plate = (c, d, t, h, level = 0.4) => {
  struck(
    c,
    d,
    t,
    560 * 2 ** (-1.1 * h),
    [
      [1, 0.8, 1],
      [2.32, 0.55, 0.8],
      [4.25, 0.35, 0.5],
      [6.63, 0.18, 0.3],
    ],
    level,
    0.1 + 1.1 * h * h + 0.3 * h,
  );
  air(c, d, t, 1800 - 900 * h, 300, 0.05 + 0.07 * h, level * (0.6 + 0.6 * h), 0.03);
};
/* the clear note that carries the tune */
const note = (c, d, t, f, level = 0.3, decay = 0.5) =>
  struck(
    c,
    d,
    t,
    f,
    [
      [1, 1, 1],
      [2, 0.35, 0.6],
      [3, 0.16, 0.4],
      [5.4, 0.08, 0.15],
    ],
    level,
    decay,
  );
const knock = (c, d, t, level = 0.3) => {
  struck(
    c,
    d,
    t,
    330,
    [
      [1, 1, 1],
      [1.6, 0.6, 0.7],
    ],
    level,
    0.07,
  );
  air(c, d, t, 700, 350, 0.05, level * 0.6, 0.05);
};
/* the same place, moved left (-1) or right (1) */
const side = (c, d, pan) => {
  const p = c.createStereoPanner();
  p.pan.value = pan;
  p.connect(d);
  return p;
};
const finished = (c, d, t, level = 0.2) => {
  note(c, d, t, pitch(HOME), level * 1.3, 1.6);
  note(c, d, t + 0.015, pitch(HOME + 2), level * 0.6, 1.4);
  note(c, d, t + 0.03, pitch(3), level, 1.6);
};

/* ---------- the vocabulary. Each is (c, d, t, details). */
export const CUES = {
  /* begin a workout: a plate goes on the bar, and the notes open upwards */
  start(c, d, t) {
    plate(c, d, t, 0.5, 0.3);
    [0, 3, 8].forEach((s, i) => note(c, d, t + 0.14 + i * 0.13, pitch(s), 0.24, 0.6));
  },
  /* a set logged: the weight goes down, then the note for how many are left. then is the place of the partner who is next. */
  set(c, d, t, { kg = 0, left = 0, next } = {}) {
    if (kg) plate(c, d, t, heft(kg), 0.42);
    else knock(c, d, t, 0.34);
    if (left > 0) note(c, d, t + 0.13, pitch(HOME + Math.min(left, 6)), 0.3, 0.45);
    else finished(c, d, t + 0.13);
    if (next !== undefined) CUES.turn(c, d, t + 0.55, next);
  },
  /* whose turn it is */
  turn(c, d, t, who = 0) {
    const f = pitch(OWN[who % OWN.length]);
    for (const at of [0, 0.12]) wood(c, d, t + at, f, 0.26);
  },
  /* reps left in you: that many knocks, climbing. None is a flat stop. */
  spare(c, d, t, n = 0) {
    if (!n) return knock(c, d, t, 0.24);
    for (let i = 0; i < n; i++) wood(c, d, t + i * 0.06, pitch(3 + i), 0.2);
  },
  undo(c, d, t) {
    note(c, d, t, pitch(HOME), 0.14, 0.12);
    note(c, d, t + 0.1, pitch(3), 0.14, 0.2);
  },
  rest(c, d, t) {
    air(c, d, t, 2200, 500, 1.6, 0.16);
  },
  /* ten seconds left: two soft notes, enough time to stand up and chalk */
  soon(c, d, t) {
    note(c, d, t, pitch(6), 0.15, 0.4);
    note(c, d, t + 0.2, pitch(6), 0.15, 0.5);
  },
  beat(c, d, t) {
    wood(c, d, t, pitch(3), 0.34);
  },
  /* rest is over: a leap up from home, twice, landing on the note of the person who is up */
  go(c, d, t, who = 0) {
    for (const at of [0, 0.42]) {
      note(c, d, t + at, pitch(HOME), 0.34, 0.25);
      note(c, d, t + at + 0.13, pitch(OWN[who % OWN.length]), 0.46, at ? 0.9 : 0.25);
    }
    plate(c, d, t + 0.13, 0.25, 0.2);
  },
  next(c, d, t) {
    air(c, d, t, 500, 1700, 0.22, 0.12, 0.6);
    wood(c, d, t + 0.18, pitch(0), 0.26);
    wood(c, d, t + 0.29, pitch(3), 0.26);
  },
  /* stop and read this: level and calm, never an alarm */
  care(c, d, t) {
    for (const at of [0, 0.38]) note(c, d, t + at, pitch(1), 0.32, 0.55);
  },
  /* the camera counted a rep, higher each time. A fault adds a flat knock. */
  rep(c, d, t, { n = 1, fault = false } = {}) {
    wood(c, d, t, pitch(Math.min(n, 15)), 0.32);
    if (fault) knock(c, d, t + 0.14, 0.34);
  },
  /* guided moves: the next one, the other side (heard from left to right), and the end */
  move(c, d, t) {
    note(c, d, t, pitch(3), 0.16, 0.4);
    note(c, d, t + 0.12, pitch(HOME), 0.16, 0.6);
  },
  switch(c, d, t) {
    note(c, side(c, d, -0.8), t, pitch(4), 0.2, 0.4);
    note(c, side(c, d, 0.8), t + 0.2, pitch(4), 0.2, 0.5);
  },
  done(c, d, t) {
    [0, 2, 3].forEach((s, i) => note(c, d, t + i * 0.12, pitch(s), 0.2, 0.4));
    finished(c, d, t + 0.36);
  },
  /* a whole workout, played back. sets is what tuneOf() makes, and best ends it with a shimmer. */
  workout(c, d, t, { sets = [], best = false } = {}) {
    const beat = beatOf(sets);
    let at = t;
    sets.forEach((s, i) => {
      if (i && sets[i - 1].x !== s.x) at += beat;
      plate(c, d, at, s.h, 0.16);
      note(c, d, at, pitch(s.at), 0.26, 0.35);
      at += beat;
    });
    finished(c, d, at + beat * 0.5);
    if (best) [7, 8, 9, 10].forEach((s, i) => note(c, d, at + beat * 0.5 + 0.3 + i * 0.09, pitch(s), 0.1, 0.9));
  },
  /* ---- touch sounds, quiet, and only with the Full setting */
  tab(c, d, t, i = 0) {
    wood(c, side(c, d, (i - 2) * 0.35), t, pitch(i), 0.1);
  },
  open(c, d, t) {
    air(c, d, t, 600, 1500, 0.12, 0.07, 0.6);
  },
  shut(c, d, t) {
    air(c, d, t, 1400, 500, 0.12, 0.06, 0.2);
  },
  weight(c, d, t, kg = 0) {
    plate(c, d, t, heft(kg), 0.13);
  },
  reps(c, d, t, n = 1) {
    wood(c, d, t, pitch(Math.min(n, 20) - 1, 220), 0.16);
  },
  end(c, d, t) {
    knock(c, d, t, 0.18); /* it goes no lower */
  },
};
const TOUCH = ['tab', 'open', 'shut', 'weight', 'reps', 'end'];
const CUT = ['workout']; /* long enough that starting another sound should stop it */

/* the tune of a workout: one note for each of a person's sets. at is the note, h the heft, x the exercise it belongs to. */
export const tuneOf = (ex, p, areaOf) =>
  ex
    .flatMap((x, i) => (x.sets[p] || []).map((s) => ({ at: PLACE[areaOf(x.id)] ?? 2, h: heft(s.w), x: i })))
    .slice(0, 48);
/* quick enough that even a long workout is over in about six seconds */
const beatOf = (sets) => Math.min(0.17, 5 / (sets.length + new Set(sets.map((s) => s.x)).size));

/* ---------- the desk: everything goes through one short room and one limiter, then to the phone */
export const desk = (c, out = c.destination) => {
  const inn = c.createGain(),
    room = c.createConvolver(),
    wet = c.createGain(),
    limit = c.createDynamicsCompressor(),
    long = Math.floor(c.sampleRate * 0.9),
    echo = c.createBuffer(2, long, c.sampleRate);
  for (let ch = 0; ch < 2; ch++) {
    const x = echo.getChannelData(ch);
    let soft = 0;
    for (let i = 0; i < long; i++) {
      soft += (Math.random() * 2 - 1 - soft) * 0.4;
      x[i] = soft * (1 - i / long) ** 3;
    }
  }
  room.buffer = echo;
  wet.gain.value = 0.14;
  limit.threshold.value = -14;
  limit.ratio.value = 8;
  limit.attack.value = 0.002;
  limit.release.value = 0.12;
  inn.connect(limit);
  inn.connect(room).connect(wet).connect(limit);
  limit.connect(out);
  return inn;
};

/* The bed under a rest: a low open fifth that swells like slow breathing and grows brighter as the time runs out, so
   the end can be heard coming. It starts and stops at the given times. */
export const bed = (c, d, t, end) => {
  const long = end - t,
    f = c.createBiquadFilter(),
    g = c.createGain(),
    swell = c.createGain(),
    slow = c.createOscillator(),
    depth = c.createGain(),
    all = [slow];
  f.type = 'lowpass';
  f.frequency.setValueAtTime(420, t);
  f.frequency.exponentialRampToValueAtTime(1900, end);
  g.gain.setValueAtTime(quiet, t);
  g.gain.linearRampToValueAtTime(0.05, t + Math.min(4, long / 2));
  g.gain.setValueAtTime(0.05, end - Math.min(0.4, long / 4));
  g.gain.linearRampToValueAtTime(quiet, end);
  /* about six breaths a minute */
  slow.frequency.value = 0.1;
  swell.gain.value = 0.65;
  depth.gain.value = 0.35;
  slow.connect(depth).connect(swell.gain);
  for (const [hz, off] of [
    [pitch(0), -5],
    [pitch(0), 5],
    [pitch(3), 3],
    [pitch(-5), 0],
  ]) {
    const o = c.createOscillator();
    o.type = 'sawtooth';
    o.frequency.value = hz;
    o.detune.value = off;
    o.connect(f);
    all.push(o);
  }
  f.connect(swell).connect(g).connect(d);
  for (const o of all) {
    o.start(t);
    o.stop(end + 0.05);
  }
};

/* ---------- playing them */
let c,
  main,
  mode = 'full',
  tune = null; /* the long sound that is playing, if any */
export const setSound = (m) => {
  mode = m;
  if (mode !== 'full') cancelRest();
};
/* The one audio context, shared with the voice. Browsers only let it start after a tap, and a phone call can stop it. */
export const context = () => {
  try {
    if (!c) {
      c = new AudioContext();
      main = desk(c);
    }
    if (c.state !== 'running') c.resume().catch(() => {});
  } catch (e) {}
  return c;
};
addEventListener('pointerdown', context, { capture: true, passive: true });

/* a gain that can be faded out early, with whatever was sent to it */
const strand = () => {
  const g = c.createGain();
  g.connect(main);
  return g;
};
const fade = (g) => {
  g.gain.setTargetAtTime(0, c.currentTime, 0.04);
  setTimeout(() => g.disconnect(), 400);
};
/* seen by the tests: what was last asked for, whether or not it could be heard */
export const heard = [];
const run = (name, details, at) => {
  const g = strand();
  CUES[name](c, g, at, details);
  return g;
};
/* play a cue now. after is a delay in seconds. always is for examples, which are heard whatever the setting. */
export const play = (name, details, after = 0, always = false) => {
  if (!always && (!mode || (TOUCH.includes(name) && mode !== 'full'))) return;
  heard.push([name, details]);
  if (heard.length > 60) heard.shift();
  try {
    /* a context that has not been started by a tap would save the sound up and play it late */
    if (!context() || (c.state !== 'running' && !navigator.userActivation?.isActive)) return;
    stopTune();
    const g = run(name, details, c.currentTime + 0.01 + after);
    if (CUT.includes(name)) tune = g;
  } catch (e) {}
};
/* a workout being played back ends when its screen is left */
export const stopTune = () => {
  if (tune) fade(tune);
  tune = null;
};
export const buzz = (pattern) => {
  try {
    navigator.vibrate?.(pattern);
  } catch (e) {}
};

/* The sounds of a rest are put on the audio clock when it begins, so they stay on time even if the phone slows the page
   down. Call this as often as you like with the time the rest ends (or nothing, when there is none): it only acts when
   something has changed, or when the audio clock has slipped because a call or another app stopped it. */
let R = null; /* { end, who, at (the end on the audio clock), g } */
const slipped = (now) => Math.abs(c.currentTime + (R.end - now) / 1000 - R.at) > 0.25;
function cancelRest() {
  if (R) fade(R.g);
  R = null;
}
export const rest = (end, who = 0) => {
  const now = Date.now();
  if (!end || end <= now || !mode) {
    /* skipped, or ended early */
    if (R && R.end > now + 100) cancelRest();
    return;
  }
  if (!c || c.state !== 'running') return;
  if (R && R.end === end && R.who === who && R.mode === mode && !slipped(now)) return;
  const fresh = !R;
  cancelRest();
  /* a second copy of the app, open out of sight, leaves the sounds to the one in use */
  if (document.hidden) return;
  try {
    const t = c.currentTime + 0.02,
      at = c.currentTime + (end - now) / 1000,
      g = strand();
    R = { end, who, at, g, mode };
    if (fresh && at - t > 3) CUES.rest(c, g, t + 0.5);
    if (mode === 'full' && at - t > 8) bed(c, g, t + 1, at);
    if (at - t > 15) CUES.soon(c, g, at - 10);
    for (const s of [3, 2, 1]) if (at - s > t) CUES.beat(c, g, at - s);
    CUES.go(c, g, at, who);
  } catch (e) {
    R = null;
  }
};
/* the rest that ended at this time is over: make sure it was heard, late if it has to be */
export const restOver = (end, who = 0) => {
  const kept = R && R.end === end && c.state === 'running' && !slipped(Date.now());
  if (kept) R = null;
  else if (R || !document.hidden) {
    cancelRest();
    play('go', who);
  }
};
/* leave the phone's audio alone while nothing is going on */
document.addEventListener('visibilitychange', () => {
  if (document.hidden && c?.state === 'running' && !R)
    setTimeout(() => document.hidden && !R && !speaking && c.suspend().catch(() => {}), 4000);
});
/* the voice says when it is speaking, so the bed can drop beneath it */
let speaking = 0;
export const under = (seconds) => {
  const mine = (speaking = Date.now());
  setTimeout(() => speaking === mine && (speaking = 0), seconds * 1000);
  if (!main) return;
  main.gain.cancelScheduledValues(c.currentTime);
  main.gain.setTargetAtTime(0.35, c.currentTime, 0.05);
  main.gain.setTargetAtTime(1, c.currentTime + seconds, 0.2);
};
