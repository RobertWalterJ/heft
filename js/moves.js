/* Warm-ups, mobility, stretches, balance and yoga: 361 recorded moves from the Desk Break library by Shlomy Reshef (MIT),
   played on the same mannequin. tools/build_moves.py makes moves/moves.json and the .bin files. */
import { Figure } from './figure.js';
import { speak, hush, clip, chosen } from './voice.js';
import { play } from './sound.js';
const CAT = {
  'hips-legs': 'Hips and legs',
  'back-spine': 'Back and spine',
  'neck-shoulders-arms': 'Neck, shoulders, arms',
  'cardio-low-impact': 'Low-impact cardio',
  balance: 'Balance',
  'floor-lying': 'On the floor',
  'floor-seated': 'Seated on the floor',
  yoga: 'Yoga',
  chair: 'On a chair',
};
const ROUT = [
  {
    id: 'lift',
    n: 'Before lifting',
    k: 'Warm-up',
    s: 'Gets you warm, then loosens your hips, back and shoulders.',
    m: 'march-in-place arm-circles-small standing-hip-circles front-leg-swing good-morning-bodyweight sit-back-squat t-arms-trunk-rotation pull-aparts',
  },
  {
    id: 'row',
    n: 'Before rowing',
    k: 'Warm-up',
    s: 'Prepares your legs, hips and shoulders for the first few strokes.',
    m: 'high-knee-march standing-cat-cow hip-hinge hinge-row-no-weight sit-back-squat standing-trunk-twist calf-raise shoulder-rolls-back',
  },
  {
    id: 'after',
    n: 'Stretch after training',
    k: 'Stretching',
    s: 'Slow, comfortable stretches for your legs, hips, chest and back.',
    m: 'standing-hamstring-stretch lunge-hip-flexor-stretch standing-quad-stretch wall-calf-stretch figure-four-stretch cross-body-stretch chest-opener-clasp child-pose supine-twist',
  },
  {
    id: 'hips',
    n: 'Gentle hips and legs',
    k: 'Mobility',
    s: 'Easy movements with no weights. Leave out any that are uncomfortable.',
    m: 'glute-bridge clam-shell side-lying-leg-lift straight-leg-raise heel-slides mini-squat calf-raise standing-hamstring-curl',
  },
  {
    id: 'back',
    n: 'Back and shoulders',
    k: 'Mobility',
    s: 'A good way to recover from a long row, or a long day of sitting.',
    m: 'cat-cow thread-the-needle open-book bird-dog sphinx scapular-squeeze w-squeeze chin-tuck',
  },
  {
    id: 'desk',
    n: 'Desk break',
    k: 'Mobility',
    s: 'A few minutes of movement without leaving your chair.',
    m: 'chair-cat-cow chair-twist chair-chest-opener neck-side-tilt chair-figure-four wrist-flexor-stretch chair-hip-hinge',
  },
  {
    id: 'bal',
    n: 'Balance',
    k: 'Mobility',
    s: 'Practise standing on one leg. Stay close to a wall or a table.',
    m: 'balance-single-leg-stand heel-to-toe-stand balance-leg-swing-front-back single-leg-mini-hinge tree-pose-kickstand',
  },
  {
    id: 'yoga',
    n: 'Easy yoga',
    k: 'Yoga',
    s: 'A gentle sequence that begins standing and ends on the floor.',
    m: 'mountain-pose-breath sun-salutation-standing warrior-2 triangle-pose table-to-downward-dog low-lunge-kneeling baby-cobra yoga-child-pose supine-knee-twist savasana-rest',
  },
];
let DB;
const bins = {},
  at = (f) => new URL('../moves/' + f, import.meta.url),
  db = () =>
    (DB =
      DB ||
      fetch(at('moves.json'))
        .then((r) => {
          if (!r.ok) throw 0;
          return r.json();
        })
        .then((d) => {
          d.by = {};
          d.moves.forEach((m) => (d.by[m.id] = m));
          return d;
        })
        .catch((e) => {
          DB = null;
          throw e;
        })),
  bin = (c) =>
    (bins[c] =
      bins[c] ||
      fetch(at(c + '.bin'))
        .then((r) => {
          if (!r.ok) throw 0;
          return r.arrayBuffer();
        })
        .catch((e) => {
          delete bins[c];
          throw e;
        }));
async function clipOf(m) {
  const d = await db(),
    names = d.bones.filter((_, i) => (m.m >> i) & 1),
    a = new Int16Array(await bin(m.c), m.o, 60 + m.f * 3 + m.f * names.length * 4);
  return {
    dur: m.d,
    n: m.f,
    bones: d.bones,
    names,
    rest: a.subarray(0, 60),
    pos: a.subarray(60, 60 + m.f * 3),
    q: a.subarray(60 + m.f * 3),
    seat: m.seat,
    box: m.b,
    view: m.v,
  };
}
/* how long a move takes, from wording such as "20 seconds each side" or "8 reps" */
export const secs = (m) => {
  const a = m.a.toLowerCase(),
    n = parseInt(a) || 8,
    two = /each/.test(a) ? 2 : 1,
    s = /second/.test(a) ? n * two : /minute/.test(a) ? n * 60 : /breath/.test(a) ? n * 5 * two : n * m.d;
  return Math.round(Math.max(15, Math.min(120, s)));
};
const mmss = (s) => Math.floor(s / 60) + ':' + String(Math.floor(s % 60)).padStart(2, '0');
export function create(X) {
  const { esc, toast } = X,
    pg = document.getElementById('page'),
    q = (i) => document.getElementById(i);
  let fig,
    cat = 'hips-legs',
    find = '',
    lt = 'r',
    list = [],
    R = null,
    tick,
    wake,
    one = '';
  const kill = () => {
      fig?.stop();
      fig = null;
    },
    say = (clips, text) => speak(chosen(X.S.voice), clips, text);
  const leave = () => {
    stopRun();
    kill();
    R = null;
  };
  /* kind is lib, move or run. A routine that has been left is not started again by going back. */
  const page = (kind, title, body, foot = '', back = 'mx') => {
    X.opened(kind, A.mx, leave, { lib: () => A.mlib(), move: () => A.msee(one) }[kind]);
    kill();
    pg.hidden = false;
    document.body.style.overflow = 'hidden';
    pg.innerHTML = `<div class="top"><div class="w row sp"><b>${title}</b><button class="link" data-a="${back}">${back === 'mx' ? 'Close' : 'Back'}</button></div></div>${body}${foot ? `<div class="foot"><div class="w">${foot}</div></div>` : ''}`;
    pg.scrollTop = 0;
  };
  const stage = '<div class="stage"><canvas id="vc" role="img" aria-label="Moving 3D demonstration"></canvas></div>';
  const show = async (m) => {
    const c = q('vc');
    if (!c) return;
    try {
      const f = (fig = new Figure(c));
      f.play();
      const cl = await clipOf(m);
      if (fig === f) f.clip(cl);
    } catch (e) {
      c.parentNode.remove();
    }
  };
  const text = (m) =>
    `<ol>${m.s.map((s) => `<li>${esc(s)}</li>`).join('')}</ol>${m.w.map((w) => `<p><b>Careful:</b> ${esc(w)}</p>`).join('')}`;
  const rows = (d) => {
    const f = find.trim().toLowerCase();
    list = d.moves.filter((m) => (f ? m.n.toLowerCase().includes(f) : m.c === cat));
    return (
      list
        .map(
          (m) =>
            `<button class="li" data-a="msee" data-v="${m.id}"><b>${esc(m.n)}</b><span class="s mute" style="text-align:right;flex:none;max-width:45%">${esc(m.a)}</span></button>`,
        )
        .join('') || '<p class="mute" style="padding-block:14px">No movement matches that name.</p>'
    );
  };
  const fail = () => {
    A.mx();
    toast('The movements could not load. Please check your connection and try again.');
  };
  const stopRun = () => {
    clearInterval(tick);
    tick = 0;
    hush();
    try {
      wake?.release();
    } catch (e) {}
    wake = null;
  };
  const step = async () => {
    const d = await db(),
      m = d.by[R.ids[R.i]],
      nx = d.by[R.ids[R.i + 1]];
    R.len = R.left = secs(m);
    R.half = /each/.test(m.a) && /second|breath/.test(m.a);
    R.said = 0;
    R.last = Date.now();
    page(
      'run',
      `${esc(R.r.n)}, ${R.i + 1} of ${R.ids.length}`,
      `<div class="field" style="padding-top:0" id="mrun"><div class="w">${stage}<h1 style="font-size:36px">${esc(m.n)}</h1><div class="row sp" style="margin-top:8px"><b style="font-size:19px">${esc(m.a)}</b><b class="n" id="mt" role="timer">${mmss(R.left)}</b></div><div class="bar" style="background:#0002"><i id="mb" style="width:100%;background:#0a0a0a"></i></div></div></div><div class="w read" style="padding-block:18px 26px">${text(m)}${nx ? `<p class="s mute">Next: ${esc(nx.n)}</p>` : ''}</div>`,
      `<div class="row"><button class="btn" data-a="mprev" aria-label="Previous move">Back</button><button class="btn grow" data-a="mpause">${R.paused ? 'Resume' : 'Pause'}</button><button class="btn p grow" data-a="mnext">${nx ? 'Next' : 'Finish'}</button></div>`,
    );
    show(m);
    R.beat = 0;
    play('move');
    say([clip.move(m.id), ...(m.a ? [clip.amount(m.a)] : [])], m.n + '. ' + m.a);
  };
  const done = () => {
    stopRun();
    const min = Math.max(1, Math.round((Date.now() - R.t) / 6e4));
    X.S.cardio.push({ id: Date.now().toString(36), t: Date.now(), type: R.r.k, min, rpe: null });
    X.save();
    play('done');
    page(
      'run',
      esc(R.r.n),
      `<div class="field"><div class="w"><h1>Done</h1><p style="margin-top:10px;font-size:18px">${R.r.k}, ${min} ${min === 1 ? 'minute' : 'minutes'}. It is in your log.</p></div></div><div class="w" style="display:grid;gap:12px;padding-block:20px"><button class="btn p full" data-a="mx">Close</button><button class="btn full" data-a="mlib">Choose another routine</button></div>`,
    );
    R = null;
  };
  const A = {
    mx: () => {
      leave();
      X.closed();
      pg.hidden = true;
      pg.innerHTML = '';
      document.body.style.overflow = '';
      X.draw();
    },
    mlib: async () => {
      stopRun();
      R = null;
      let d;
      try {
        d = await db();
      } catch (e) {
        return fail();
      }
      const mins = (r) => Math.round(r.m.split(' ').reduce((a, i) => a + secs(d.by[i]) + 5, 0) / 60);
      page(
        'lib',
        'Warm-ups and mobility',
        `<div class="field" style="padding-block:4px 14px"><div class="w"><h1 class="h1s">Warm up and stretch</h1><div class="segt" style="margin-top:12px;background:#0002"><button data-a="mtab" data-v="r" aria-pressed="${lt === 'r'}">${ROUT.length} routines</button><button data-a="mtab" data-v="a" aria-pressed="${lt === 'a'}">${d.moves.length} moves</button></div></div></div>
      <div class="w" style="padding-block:6px 20px">${
        lt === 'r'
          ? ROUT.map(
              (r) =>
                `<button class="rowl" style="min-height:58px" data-a="mrun" data-v="${r.id}"><span><b>${r.n}</b><br><span class="s mute">${r.s}</span></span><span class="n">${mins(r)} min</span></button>`,
            ).join('')
          : `<label>Search<input id="mq" type="search" autocomplete="off" value="${esc(find)}"></label><div class="scroll" id="mcs" style="margin-top:10px">${Object.entries(
              CAT,
            )
              .map(
                ([k, t]) =>
                  `<button class="chip sm" data-a="mcat" data-v="${k}" aria-pressed="${k === cat}">${t}</button>`,
              )
              .join('')}</div><div id="mls" style="margin-top:4px">${rows(d)}</div>`
      }
      <p class="s mute" style="margin-top:12px">Moves and animations from Desk Break by Shlomy Reshef, MIT licence. If something hurts, leave it out.</p></div>`,
      );
    },
    mtab: (v) => {
      lt = v;
      A.mlib();
    },
    mcat: async (v) => {
      cat = v;
      find = '';
      const d = await db();
      q('mq').value = '';
      q('mls').innerHTML = rows(d);
      q('mcs')
        .querySelectorAll('.chip')
        .forEach((c) => c.setAttribute('aria-pressed', c.dataset.v === v));
    },
    msee: async (v) => {
      const d = await db(),
        m = d.by[v];
      if (!list.includes(m)) list = d.moves.filter((x) => x.c === m.c);
      const i = list.indexOf(m),
        nb = (k) => list[(i + k + list.length) % list.length].id;
      one = v;
      page(
        'move',
        CAT[m.c],
        `<div class="field" style="padding-top:0"><div class="w">${stage}<h1 style="font-size:36px">${esc(m.n)}</h1><div class="row sp" style="margin-top:8px"><b style="font-size:19px">${esc(m.a)}</b><button class="chip sm" data-a="mslow">Slow motion</button></div></div></div><div class="w read" style="padding-block:18px 26px">${text(m)}</div>`,
        `<div class="two"><button class="btn" data-a="msee" data-v="${nb(-1)}">Previous</button><button class="btn p" data-a="msee" data-v="${nb(1)}">Next</button></div>`,
        'mlib',
      );
      show(m);
    },
    mslow: () => {
      if (fig) fig.speed = fig.speed === 0.4 ? 1 : 0.4;
    },
    mrun: async (v) => {
      let d;
      try {
        d = await db();
      } catch (e) {
        return fail();
      }
      const r = ROUT.find((x) => x.id === v);
      R = { r, ids: r.m.split(' ').filter((i) => d.by[i]), i: 0, t: Date.now(), paused: false };
      try {
        wake = await navigator.wakeLock?.request('screen');
      } catch (e) {}
      clearInterval(tick);
      tick = setInterval(() => {
        if (!R || !q('mrun')) return stopRun();
        const now = Date.now(),
          dt = (now - R.last) / 1000;
        R.last = now;
        if (R.paused) return;
        R.left -= dt;
        if (R.half && !R.said && R.left < R.len / 2) {
          R.said = 1;
          play('switch');
          say(['switch'], 'Switch sides');
        }
        /* the last three seconds, counted */
        const left = Math.ceil(R.left);
        if (left > 0 && left <= 3 && R.beat !== left) {
          R.beat = left;
          play('beat');
        }
        if (R.left <= 0) return A.mnext();
        q('mt').textContent = mmss(R.left + 0.9);
        q('mb').style.width = Math.max(0, (R.left / R.len) * 100) + '%';
      }, 250);
      step();
    },
    mnext: () => {
      if (!R) return;
      if (R.i >= R.ids.length - 1) return done();
      R.i++;
      step();
    },
    mprev: () => {
      if (!R) return;
      R.i = Math.max(0, R.i - 1);
      step();
    },
    mpause: () => {
      if (!R) return;
      R.paused = !R.paused;
      if (fig) fig.speed = R.paused ? 0 : 1;
      if (R.paused) hush();
      document.querySelector('[data-a=mpause]').textContent = R.paused ? 'Resume' : 'Pause';
    },
  };
  pg.addEventListener('input', async (e) => {
    if (e.target.id !== 'mq') return;
    find = e.target.value;
    q('mls').innerHTML = rows(await db());
  });
  document.addEventListener('visibilitychange', () => {
    if (R) R.last = Date.now();
  });
  return { actions: A, routines: ROUT };
}
