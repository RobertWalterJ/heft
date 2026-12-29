/* The Learn tab: a front page that changes, cards and comparisons to flip through, finished workouts, the movement deck,
   the muscle atlas, a workout builder and longer reads. The words live in js/cards.js and js/lifts.js. */
import { Figure } from './figure.js';
import {
  NEEDS,
  DAYS,
  KITS,
  RELATION,
  covers,
  alternatives,
  relation,
  sameNeed,
  changes,
  kitOf,
  hasKit,
  lower,
} from './lifts.js';
import { BY, SRC, CARDS, WORKOUTS, LESSONS, logCards } from './cards.js';
/* name, what it does, what it does in the boat */
const M = {
  quads: [
    'Quads',
    'The four muscles at the front of your thighs, which straighten your knees.',
    'In rowing, they begin the drive and do much of its work.',
  ],
  hams: [
    'Hamstrings',
    'The muscles at the back of your thighs. They bend your knees and help to straighten your hips.',
    'In rowing, they connect the push of your legs to the swing of your body.',
  ],
  glutes: [
    'Glutes',
    'The large muscles of your backside, which straighten your hips.',
    'In rowing, they are what swings your body open during the drive.',
  ],
  calves: [
    'Calves',
    'The muscles at the back of your lower legs, which point your feet.',
    'In rowing, they add the last part of the push against the footplate.',
  ],
  tibs: [
    'Shins',
    'The muscles along the front of your shins, which lift your toes.',
    'In rowing, they help to draw you forward for the next stroke.',
  ],
  low: [
    'Lower back',
    'The muscles on either side of your spine, which hold it steady.',
    'In rowing, they carry the force of your legs through to the handle.',
  ],
  abs: [
    'Abs',
    'The muscles at the front of your trunk, which stop your back from arching.',
    'In rowing, they stop you leaning back at the end of a stroke and bring you forward again.',
  ],
  obl: [
    'Obliques',
    'The muscles at the sides of your trunk, which control twisting and leaning.',
    'In a boat, they help to keep you steady and level.',
  ],
  lats: [
    'Lats',
    'The broad muscles of your back, which pull your upper arms down and back.',
    'In rowing, they connect your arms to the rest of your body.',
  ],
  upb: [
    'Upper back',
    'The muscles between and around your shoulder blades, which draw them together.',
    'In rowing, they keep your shoulders in place and help to finish the stroke.',
  ],
  chest: [
    'Chest',
    'The muscles that push your arms forward and together.',
    'They do little in rowing, so you train them for all-round strength.',
  ],
  sho: [
    'Shoulders',
    'The muscles that lift your arms and hold them steady.',
    'You use them to guide the handle, and to carry the boat to the water.',
  ],
  bi: [
    'Biceps',
    'The muscles at the front of your upper arms, which bend your elbows.',
    'In rowing, they help to draw the handle in at the end of the stroke.',
  ],
  tri: [
    'Triceps',
    'The muscles at the back of your upper arms, which straighten your elbows.',
    'In rowing, they send your hands away after the finish.',
  ],
  fore: [
    'Forearms',
    'The muscles that close your hands and control your wrists.',
    'In rowing, they hold the handle for hundreds of strokes.',
  ],
};
export function create(X) {
  const { L, AREA, esc, toast } = X,
    ids = Object.keys(L),
    pg = document.getElementById('page'),
    q = (i) => document.getElementById(i);
  let map,
    mu = 'quads',
    fig,
    at = 0,
    area = 'all',
    view = '',
    B = { focus: 'row', min: 45, kit: 'gym', sets: 3, out: [] },
    wk = { l: 3, c: 2 },
    two = [] /* the figures on the page or front page that are not the single stage figure */,
    front = [],
    gr /* the group, workout and article last opened */,
    work,
    less,
    trail = []; /* cards read in this sitting, for going back */
  const names = (a) => a.map((m) => M[m][0]).join(', '),
    deck = () => ids.filter((i) => area === 'all' || L[i].a === area),
    areas = { all: 'All', ...AREA, cardio: 'Rowing' };
  const kill = () => {
      fig?.stop();
      fig = null;
      two.forEach((f) => f.stop());
      two = [];
      map?.stop();
      map = null;
    },
    stage = '<div class="stage"><canvas id="lc" role="img" aria-label="Moving 3D demonstration"></canvas></div>';
  /* how to draw each page again when going back to it */
  const again = (v) =>
    ({
      browse: () => A.lbrowse(),
      group: () => A.lgroup(gr),
      gallery: () => A.lgal(),
      workout: () => poster(work),
      card: () => read(trail.at(-1), 1),
      deck: card,
      atlas: () => A.latlas(),
      list: () => A.llist(),
      lesson: () => lesson(less),
      build: () => builder(),
    })[v];
  const page = (v, title, body, foot = '') => {
    X.opened(v, A.lx, kill, again(v));
    kill();
    view = v;
    pg.hidden = false;
    document.body.style.overflow = 'hidden';
    pg.innerHTML = `<div class="top"><div class="w row sp"><b>${title}</b><button class="link" data-a="lx">Close</button></div></div>${body}${foot ? `<div class="foot"><div class="w">${foot}</div></div>` : ''}`;
    pg.scrollTop = 0;
  };
  const put = (id, slow) => {
    const c = q('lc');
    if (!c) return;
    try {
      fig = new Figure(c);
      fig.lift(id, L[id]);
      fig.play();
      if (slow) fig.speed = 0.5;
    } catch (e) {
      c.parentNode.remove();
    }
  };
  const panel = () => {
    const [n, d, b] = M[mu],
      li = (i, c) => `<button class="${c}" data-a="lsee" data-v="${i}">${L[i].n}</button>`;
    return `<p><b>${n}.</b> ${d}</p><details><summary>What ${/s$/.test(n) ? 'they do' : 'it does'} in rowing</summary><p>${b}</p></details><div class="scroll pills" style="flex-wrap:nowrap;margin-top:8px">${ids
      .filter((i) => L[i].m.includes(mu))
      .map((i) => li(i, ''))
      .join('')}${ids
      .filter((i) => L[i].h.includes(mu))
      .map((i) => li(i, 'hp'))
      .join('')}</div>`;
  };
  const chips = () =>
    Object.keys(M)
      .map((m) => `<button class="chip" data-a="lmu" data-v="${m}" aria-pressed="${m === mu}">${M[m][0]}</button>`)
      .join('');
  /* the deck opens somewhere new each time, so it is worth flipping through */
  const card = () => {
    const d = deck();
    at = (at + d.length) % d.length;
    const i = d[at],
      l = L[i],
      cmp = CARDS.find((c) => c.lift === i && c.a && c.g !== 'training' && !c.ask),
      also = l.st === undefined ? [] : alternatives(i).slice(0, 4);
    page(
      'deck',
      `${at + 1} of ${d.length}`,
      `<div class="field" style="padding-top:0"><div class="w"><div class="scroll" id="ars">${Object.entries(areas)
        .map(([k, t]) => `<button class="chip" data-a="larea" data-v="${k}" aria-pressed="${k === area}">${t}</button>`)
        .join(
          '',
        )}</div>${stage}<h1 style="font-size:38px">${l.n}</h1><div class="row wrap" style="margin-top:10px">${cmp ? `<button class="chip sm" data-a="lcard" data-v="${cmp.id}" aria-pressed="true">See a common mistake</button>` : ''}<button class="chip sm" data-a="lslow">Slow motion</button>${l.st !== undefined ? `<button class="chip sm" data-a="ladd" data-v="${i}">Add to a workout</button>` : ''}</div></div></div>
    <div class="w read" id="swipe" style="padding-block:18px 28px"><p style="font-size:18px">${l.w}</p><div><h3>A common mistake</h3><p>${l.x}</p></div><div class="pills">${l.m.map((m) => `<span>${M[m][0]}</span>`).join('')}${l.h.map((m) => `<span class="hp">${M[m][0]}</span>`).join('')}</div><p class="s mute">On the figure, the main muscles are black and the supporting ones are hatched. Equipment: ${kitOf(l).toLowerCase()}.</p><div><h3>Getting into position</h3><p>${l.set}</p></div><div><h3>Doing the exercise</h3><ol style="margin-top:6px">${l.c.map((c) => `<li>${c}</li>`).join('')}</ol></div>${l.k ? `<div><h3>A note about your knees</h3><p>${l.k}</p></div>` : ''}${also.length ? `<div><h3>Exercises you could do instead</h3>${also.map((o) => `<button class="rowl" data-a="lsee" data-v="${o}"><span><b>${L[o].n}</b><br><span class="s mute">${[RELATION[relation(i, o)], changes(i, o)].filter(Boolean).join('. ')}</span></span></button>`).join('')}</div>` : ''}<a class="link" target="_blank" rel="noopener" href="https://www.youtube.com/results?search_query=${encodeURIComponent('how to ' + l.n + ' form')}">Watch videos of people doing it</a></div>`,
      `<div class="two"><button class="btn" data-a="lprev">Previous</button><button class="btn p" data-a="lnext">Next</button></div>`,
    );
    const on = pg.querySelector('#ars [aria-pressed=true]');
    if (on) on.parentNode.scrollLeft = on.offsetLeft - 120;
    put(i);
  };
  /* ---------- cards: comparisons, questions and ideas, one at a time */
  const today = () => new Date().toLocaleDateString('en-CA'),
    /* mixed at the end, so that changing the day really does change the order */
    hash = (t) => {
      let h = 7;
      for (const c of t) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
      h = Math.imul(h ^ (h >>> 15), 0x85ebca6b);
      return (h ^ (h >>> 13)) >>> 0;
    },
    all = () => [...logCards(X.S, L, X.wt), ...CARDS],
    find = (id) => all().find((c) => c.id === id),
    seen = (id) => X.S.seen?.[id] || 0;
  /* least recently seen first, then an order that changes each day and each time you ask for others */
  const fresh = (list) =>
    [...list].sort((a, b) => seen(a.id) - seen(b.id) || hash(today() + a.id) - hash(today() + b.id));
  const mark = (id) => {
    (X.S.seen ||= {})[id] = Date.now();
    X.save();
  };
  const wide = (id) => /^(plank|pushup|erg)/.test(id);
  const stages = (c) =>
    `<div class="duo${wide(c.a[0]) ? ' tall' : ''}">${[c.a, c.b].map((z) => `<figure><canvas role="img" aria-label="${z[1]}: moving figure"></canvas><figcaption>${z[1]}</figcaption></figure>`).join('')}</div>`;
  /* two figures, one camera, in step */
  const pair = (c, box, o) => {
    try {
      const [ca, cb] = box.querySelectorAll('.duo canvas'),
        A1 = new Figure(ca, o),
        B1 = new Figure(cb, o),
        plain = c.g !== 'training';
      const mu = (id) => (plain ? { m: [], h: [] } : L[id]);
      A1.lift(c.a[0], mu(c.a[0]));
      B1.lift(c.b[0], mu(c.b[0]));
      if (c.a[0].replace('_x', '') === c.b[0].replace('_x', '')) B1.match(A1);
      if (c.az) A1.az = B1.az = (c.az * Math.PI) / 180;
      A1.point(c.a[2]);
      /* with motion turned off, stop where the two differ most */
      A1.stillAt = B1.stillAt = c.at;
      const t0 = performance.now();
      A1.play(t0);
      B1.play(t0);
      return [A1, B1];
    } catch (e) {
      box.querySelector('.duo')?.remove();
      return [];
    }
  };
  const read = (id, back) => {
    const c = find(id);
    if (!c) return;
    if (!back && trail.at(-1) !== id) trail.push(id);
    const saved = X.S.cues?.[c.lift] === c.cue;
    mark(id);
    page(
      'card',
      c.k,
      `<div class="field" style="padding-top:2px"><div class="w"><h1 class="h1s" style="margin-bottom:8px">${esc(c.h)}</h1>${c.a ? stages(c) : !c.lift ? '' : `<div class="stage" style="height:min(30vh,250px)"><canvas id="lc" role="img" aria-label="${L[c.lift].n}, moving"></canvas></div>`}</div></div>
      <div class="w read" id="swipe" style="padding-block:16px 24px">${c.ask ? `<div id="asks" style="display:grid;gap:8px">${c.ask.map(([t], i) => `<button class="opt" data-a="lask" data-v="${c.id}:${i}">${t}</button>`).join('')}</div><div id="askr"></div>` : ''}<div id="body"${c.ask ? ' hidden' : ''} class="read">${c.p.map((t) => `<p>${esc(t)}</p>`).join('')}${c.try ? `<div class="tryit"><h3>Something to try</h3><p>${c.try}</p></div>` : ''}${c.see ? `<button class="btn" data-a="lsee" data-v="${c.lift}">How to do it</button>` : ''}${c.go ? `<button class="btn" data-a="${c.go[0]}" data-v="${c.go[1]}">${c.go[2]}</button>` : ''}<p class="s mute"><b>${BY[c.by]}.</b>${c.src ? ' ' + c.src.map((x) => `<a style="color:inherit" target="_blank" rel="noopener" href="${SRC[x][1]}">${SRC[x][0]}</a>`).join('; ') + '.' : ''}</p></div></div>`,
      `<div class="row">${c.cue ? `<button class="btn grow" data-a="lkeep" data-v="${c.id}" aria-pressed="${saved}">${saved ? 'Saved ✓' : 'Remember this'}</button>` : ''}<button class="btn p grow" data-a="lmore">Next</button></div>`,
    );
    if (c.a) two = pair(c, pg);
    else if (c.lift) put(c.lift);
  };
  /* the next card: something not seen lately, and a different kind from the last one */
  const nextCard = () => {
    const now = find(trail.at(-1)),
      list = fresh(all().filter((c) => c.id !== now?.id));
    read((list.slice(0, 8).find((c) => c.g !== now?.g || !!c.a !== !!now?.a) || list[0]).id);
  };
  /* ---------- finished workouts */
  const mins = (w) => Math.round((w.ex.reduce((a, [i, n]) => a + n * (L[i].rest + 45), 0) / 60 + 6) / 5) * 5,
    kits = (w) => [...new Set(w.ex.map(([i]) => kitOf(L[i])))].join(', ').toLowerCase(),
    thumbs = (w, n = 4) =>
      w.ex
        .slice(0, n)
        .map(([i]) => `<img data-th="${i}" alt="">`)
        .join('');
  const poster = (id) => {
    const w = WORKOUTS.find((x) => x.id === id);
    work = id;
    mark('w-' + id);
    page(
      'workout',
      `${mins(w)} minutes`,
      `<div class="field" style="padding-top:2px"><div class="w"><h1>${w.t}</h1><p style="margin:8px 0 12px;font-size:18px">${w.s}</p><div class="poster">${thumbs(w)}</div></div></div>
      <div class="w" style="padding-block:8px 20px">${w.ex.map(([i, n]) => `<button class="rowl" data-a="how" data-v="${i}"><b class="one">${L[i].n}</b><span class="n">${n} × ${L[i].r.join('–')}${L[i].u || ''}</span></button>`).join('')}<h3 style="margin-top:14px">Why these exercises belong together</h3><p>${w.why}</p><p class="s mute" style="margin-top:8px">You will need: ${kits(w)}${w.ex.some(([i]) => /^(db_bench|db_row|bench|db_incline)$/.test(i)) ? ' and a bench' : ''}. Heft will fill in the weights from your own log.</p></div>`,
      `<div class="row"><button class="btn" data-a="lgal">All</button><button class="btn p grow" data-a="ltake" data-v="${id}">Use for my next session</button></div>`,
    );
  };
  let sx;
  pg.addEventListener(
    'touchstart',
    (e) => {
      sx = e.target.closest('#swipe') ? [e.touches[0].clientX, e.touches[0].clientY] : null;
    },
    { passive: true },
  );
  pg.addEventListener('touchend', (e) => {
    if (!sx) return;
    const dx = e.changedTouches[0].clientX - sx[0],
      dy = e.changedTouches[0].clientY - sx[1];
    sx = null;
    if (Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy) * 2) {
      if (view === 'card') return dx < 0 ? nextCard() : A.lback();
      at += dx < 0 ? 1 : -1;
      card();
    }
  });
  document.addEventListener('keydown', (e) => {
    if (view === 'card' && !pg.hidden && !q('sheet').open) {
      if (e.key === 'ArrowRight') nextCard();
      if (e.key === 'ArrowLeft') A.lback();
    }
    if (pg.hidden || view !== 'deck' || q('sheet').open) return;
    if (e.key === 'ArrowRight') {
      at++;
      card();
    }
    if (e.key === 'ArrowLeft') {
      at--;
      card();
    }
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !pg.hidden && !q('sheet').open) A.lx();
  });
  /* ---------- builder: one lift for each thing the chosen kind of day needs, then second helpings while there is time */
  const fits = (i) => {
    const l = L[i];
    return l.st !== undefined && !l.solo && hasKit(B.kit, l);
  };
  const cost = (i) => (B.sets * (L[i].rest + 45)) / 60,
    total = (o) => Math.round(8 + o.reduce((a, x) => a + cost(x.id), 0)),
    late = ['trunk', 'brace', 'twist', 'backline'];
  const build = () => {
    B.sets = 3;
    const out = [];
    for (const round of [0, 1])
      for (const need of DAYS[B.focus][1]) {
        const id = NEEDS[need][1].find((x) => fits(x) && !out.some((o) => o.id === x));
        if (!id || (round && total([...out, { id }]) > B.min)) continue;
        out.push({ id, need, why: round ? 'A second exercise, from a different angle.' : NEEDS[need][0] + '.' });
      }
    /* trunk work goes last, so it is fresh for the big lifts */
    B.out = [...out.filter((x) => !late.includes(x.need)), ...out.filter((x) => late.includes(x.need))];
  };
  const CY = {
      min: [
        [30, '30 min'],
        [45, '45 min'],
        [60, '60 min'],
      ],
      kit: Object.entries(KITS),
    },
    now = (k) => CY[k].find((o) => String(o[0]) === String(B[k]))[1];
  const builder = () => {
    const ids = B.out.map((x) => x.id),
      cov = covers(B.focus, ids),
      met = cov.filter((c) => c.met).length;
    page(
      'build',
      'Build a workout',
      `<div class="field" style="padding-block:4px 14px"><div class="w"><h1 class="h1s">${DAYS[B.focus][0]}</h1><p class="b" style="margin-top:6px">About ${total(B.out)} minutes with a warm-up, ${B.sets} sets of each</p><div class="scroll" style="margin-top:10px">${Object.entries(
        DAYS,
      )
        .map(
          ([k, v]) =>
            `<button class="chip sm" data-a="lb" data-v="focus:${k}" aria-pressed="${B.focus === k}">${v[0]}</button>`,
        )
        .join('')}</div><div class="scroll" style="margin-top:8px">${Object.keys(CY)
        .map(
          (k) =>
            `<button class="chip sm" data-a="lcy" data-v="${k}" aria-label="${now(k)}. Tap to change">${now(k)} ▾</button>`,
        )
        .join('')}</div></div></div>
    <div class="w" style="padding-block:6px 14px">${total(B.out) > B.min ? `<div class="over" role="status"><p><b>This is longer than the ${B.min} minutes you chose.</b> You can make it shorter, or use it as it is.</p><div class="row wrap">${B.sets > 2 ? '<button class="chip sm" data-a="lcut" data-v="sets">Two sets of each</button>' : ''}${B.out.length > 1 ? `<button class="chip sm" data-a="lcut" data-v="last">Leave out the ${lower(L[B.out.at(-1).id].n)}</button>` : ''}</div></div>` : ''}<div>${B.out.map((x, i) => `<div class="rowl" style="min-height:52px"><button class="row grow" data-a="how" data-v="${x.id}"><img class="th" data-th="${x.id}" alt=""><span><b>${L[x.id].n}</b><br><span class="s mute">${x.why}</span></span></button><button class="link" data-a="lswap" data-v="${i}" aria-label="Swap ${L[x.id].n}">Swap</button></div>`).join('')}</div>
    <div class="row wrap" style="gap:6px;margin-top:10px"><b class="s">${met === cov.length ? 'Includes all ' + cov.length : 'Includes ' + met + ' of ' + cov.length}</b>${cov.map((c) => `<span class="need${c.met ? ' ok' : ''}">${c.met ? '' : 'Missing: '}${c.label}</span>`).join('')}</div>
    ${met < cov.length ? `<p class="s mute" style="margin-top:8px">${B.kit === 'gym' ? 'The missing parts would add to the time.' : 'With this equipment, Heft may have no exercise for the missing parts. A full gym gives you more choice.'}</p>` : ''}</div>`,
      `<button class="btn p full" data-a="luse">Use this workout</button>`,
    );
  };
  /* ---------- week and longer reads */
  const WEEK = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
  const week = () => {
    const w = {},
      l = wk.l === 2 ? [1, 4] : [0, 2, 4];
    l.forEach((d) => (w[d] = ['st', 'Strength']));
    const c =
      wk.l === 2
        ? [
            [6, 'ha', 'Hard row or run, 20 to 40 minutes'],
            [2, 'ea', 'Easy cardio, 30 to 45 minutes'],
            [5, 'ea', 'Easy cardio, 30 to 45 minutes'],
          ]
        : [
            [5, 'ha', 'Hard row or run, 20 to 40 minutes'],
            [1, 'ea', 'Easy cardio, 30 to 45 minutes'],
            [3, 'ea', 'Easy cardio, 30 to 45 minutes'],
          ];
    (wk.c === 1 ? [[c[0][0], 'ea', 'Easy cardio, 45 to 60 minutes']] : c.slice(0, wk.c)).forEach(
      ([d, k, t]) => (w[d] = [k, t]),
    );
    const b = (k, o) =>
      `<div class="row" style="margin-top:8px"><span style="width:76px">${k === 'l' ? 'Strength' : 'Cardio'}</span>${o.map((n) => `<button class="chip" data-a="lwk" data-v="${k}:${n}" aria-pressed="${wk[k] === n}">${n}</button>`).join('')}</div>`;
    return `<div id="wk"><h2>Try a week</h2>${b('l', [2, 3])}${b('c', [1, 2, 3])}<div class="week" style="margin-top:14px">${WEEK.map((d, i) => `<div><b>${d}</b><span class="${w[i]?.[0] || ''}">${w[i]?.[1] || 'Rest or a walk'}</span></div>`).join('')}</div></div>`;
  };
  const lesson = (n) => {
    less = n;
    n = +n;
    const l = LESSONS[n],
      nx = LESSONS[(n + 1) % LESSONS.length];
    page(
      'lesson',
      'Longer read',
      `<div class="field" style="padding-top:4px"><div class="w"><h1>${l.t}</h1><p style="margin-top:8px">${l.s}</p></div></div><div class="w read" style="padding-block:20px 28px">${l.b}${l.week ? week() : ''}${l.b2 || ''}${l.go ? `<button class="btn" data-a="l${l.go[0]}">${l.go[1]}</button>` : ''}${l.by ? `<p class="s mute"><b>${BY[l.by]}.</b></p>` : ''}${l.src ? `<p class="s mute">Sources: ${l.src.map((s) => `<a style="color:inherit" target="_blank" rel="noopener" href="${SRC[s][1]}">${SRC[s][0]}</a>`).join('; ')}</p>` : ''}</div>`,
      `<button class="btn full" data-a="lles" data-v="${(n + 1) % LESSONS.length}">Next: ${nx.t}</button>`,
    );
  };
  /* ---------- the library behind the front page */
  const GROUPS = {
    form: ['Checking your technique', 'Common mistakes, shown side by side'],
    training: ['Questions about training', 'How strength training works, and why'],
    rowing: ['Rowing', 'The stroke, the machine and how the gym helps'],
    log: ['From your log', 'Things worth noticing in your own training'],
  };
  const A = {
    lbrowse: () => {
      const row = (a, v, t, s) =>
        `<button class="rowl" style="min-height:58px" data-a="${a}" data-v="${v}"><span><b>${t}</b><br><span class="s mute">${s}</span></span></button>`;
      page(
        'browse',
        'Browse',
        `<div class="w" style="padding-block:4px 20px">${row('lgal', '', 'Workouts', `${WORKOUTS.length} complete sessions to choose from, or build your own`)}${row('ldeck', '', 'Movements', `Learn how to do ${ids.length} exercises`)}${row('latlas', '', 'Muscles', 'See what each one does and how to train it')}${Object.entries(
          GROUPS,
        )
          .filter(([g]) => all().some((c) => c.g === g))
          .map(([g, [t, s]]) => row('lgroup', g, t, s))
          .join(
            '',
          )}${row('llist', '', 'Longer reads', 'Short articles on the main ideas')}${row('mlib', '', 'Warm-ups', 'Guided routines for before and after training')}</div>`,
      );
    },
    lgroup: (g) => {
      gr = g;
      page(
        'group',
        GROUPS[g][0],
        `<div class="w" style="padding-block:4px 20px">${all()
          .filter((c) => c.g === g)
          .map(
            (c) =>
              `<button class="rowl" style="min-height:62px" data-a="lcard" data-v="${c.id}">${c.lift ? `<img class="th" data-th="${c.lift}" alt="">` : ''}<span class="grow"><b>${esc(c.h)}</b><br><span class="s mute">${c.s}</span></span></button>`,
          )
          .join('')}</div>`,
      );
    },
    lgal: () =>
      page(
        'gallery',
        'Workouts',
        `<div class="w" style="padding-block:4px 20px">${WORKOUTS.map((w) => `<button class="wk-card" data-a="lwork" data-v="${w.id}"><span class="poster sm">${thumbs(w)}</span><span><b>${w.t}</b><br><span class="s mute">${mins(w)} minutes. ${w.s}</span></span></button>`).join('')}</div>`,
        `<button class="btn full" data-a="lbuild">Build my own</button>`,
      ),
    lwork: poster,
    lcard: (v) => read(v),
    lmore: () => nextCard(),
    lback: () => {
      if (trail.length < 2) return;
      trail.pop();
      read(trail.at(-1), 1);
    },
    /* show different things on the front page */
    lother: () => {
      cover(true);
      X.draw();
    },
    lplan: () => {
      A.lx();
      X.go('plan');
    },
    lask: (v) => {
      const [id, i] = v.split(':'),
        c = find(id);
      pg.querySelectorAll('#asks .opt').forEach(
        (b, k) =>
          b.classList.toggle('yes', k === c.best && +i === c.best) ||
          (k === +i && +i !== c.best && b.classList.add('no')),
      );
      q('askr').innerHTML = `<p style="margin-top:4px"><b>${c.ask[i][1]}</b></p>`;
      if (+i === c.best) q('body').hidden = false;
    },
    /* one cue per lift, shown the next time that lift comes up at the gym */
    lkeep: (v) => {
      const c = find(v),
        cues = (X.S.cues ||= {}),
        on = cues[c.lift] === c.cue;
      if (on) delete cues[c.lift];
      else cues[c.lift] = c.cue;
      X.save();
      const b = pg.querySelector('[data-a=lkeep]');
      b.textContent = on ? 'Remember this' : 'Saved ✓';
      b.setAttribute('aria-pressed', !on);
      toast(on ? 'Removed' : `Heft will remind you the next time you do this exercise`);
    },
    /* use a finished workout next. Your regular days are untouched, and it can be undone. */
    ltake: (v) => {
      const w = WORKOUTS.find((x) => x.id === v);
      X.useNext({ name: w.t, who: 'Chosen from the workouts in Learn', type: w.type, ex: w.ex.map((e) => [...e]) });
    },
    latlas: () => {
      page(
        'atlas',
        'Muscles',
        `<div class="field" style="padding-top:0"><div class="w"><div class="stage" style="height:min(46vh,400px)"><canvas id="mc" role="img" aria-label="Front and back of the body. Tap a muscle, or use the buttons below"></canvas></div><div class="row s b" style="justify-content:space-around;margin:-2px 0 6px"><span>Front</span><span>Back</span></div><div class="scroll" id="mus">${chips()}</div></div></div><div class="pad" id="mup">${panel()}</div>`,
      );
      atlas();
    },
    lx: () => {
      kill();
      X.closed();
      pg.hidden = true;
      pg.innerHTML = '';
      view = '';
      document.body.style.overflow = '';
      X.draw();
    },
    lmu: (v) => {
      mu = v;
      q('mus').innerHTML = chips();
      q('mup').innerHTML = panel();
      map?.show([mu]);
      if (map && ['hams', 'glutes', 'calves', 'low', 'lats', 'upb', 'tri'].includes(mu) !== Math.sin(map.az) < 0)
        map.az = ((Math.sin(map.az) < 0 ? 55 : -125) * Math.PI) / 180;
      const on = q('mus').querySelector('[aria-pressed=true]');
      q('mus').scrollLeft = on.offsetLeft - q('mus').clientWidth / 2 + on.offsetWidth / 2;
    },
    ldeck: () => {
      area = 'all';
      at = Math.floor(Math.random() * ids.length);
      card();
    },
    larea: (v) => {
      area = v;
      at = 0;
      card();
    },
    lnext: () => {
      at++;
      card();
    },
    lprev: () => {
      at--;
      card();
    },
    lsee: (v) => {
      area = 'all';
      at = ids.indexOf(v);
      card();
    },
    lergMove: () => A.lsee('erg'),
    llist: () =>
      page(
        'list',
        'Longer reads',
        `<div class="w" style="padding-block:4px 20px">${LESSONS.map((l, i) => `<button class="rowl" style="min-height:58px" data-a="lles" data-v="${i}"><span><b>${l.t}</b><br><span class="s mute">${l.s}</span></span></button>`).join('')}</div>`,
      ),
    lcy: (v) => {
      const o = CY[v],
        i = o.findIndex((x) => String(x[0]) === String(B[v]));
      B[v] = o[(i + 1) % o.length][0];
      build();
      builder();
    },
    lwarm: () => {
      A.lx();
      X.act('mrun', 'lift');
    },
    lslow: () => {
      if (fig) fig.speed = fig.speed === 0.4 ? 1 : 0.4;
    },
    ladd: (v) => {
      const P = X.S.plan;
      q('sh').innerHTML = `<h2>Add ${L[v].n} to</h2><div>${Object.keys(P)
        .filter((k) => k === 'X' || 'ABC'.slice(0, X.S.days).includes(k))
        .map(
          (k) =>
            `<button class="li" data-a="ladd2" data-v="${k}:${v}"><b>${esc(P[k].name)}</b><span class="n">${P[k].ex.length} lifts</span></button>`,
        )
        .join('')}</div><button class="link" data-a="close">Close</button>`;
      q('sheet').showModal();
      X.settle();
    },
    ladd2: (v) => {
      const [k, i] = v.split(':'),
        P = X.S.plan[k];
      if (P.ex.some((x) => x[0] === i)) return toast('That exercise is already in this session');
      P.ex.push([i, 3]);
      X.save();
      X.shut();
      toast('Added to ' + P.name);
    },
    lbuild: () => {
      build();
      builder();
    },
    lb: (v) => {
      const [k, x] = v.split(':');
      B[k] = k === 'min' ? +x : x;
      build();
      builder();
    },
    /* swap one lift for the next one that fills the same place in the day and fits the choices */
    lswap: (v) => {
      const x = B.out[v];
      x.pool ||= [x.id, ...alternatives(x.id).filter((i) => fits(i) && sameNeed(x.id, i))];
      const free = x.pool.filter((i) => i === x.id || !B.out.some((y) => y.id === i));
      if (free.length < 2) return toast('There is nothing else that fits the choices you have made');
      x.id = free[(free.indexOf(x.id) + 1) % free.length];
      builder();
    },
    luse: () => {
      if (!B.out.length) return;
      X.useNext({
        name: 'My ' + DAYS[B.focus][0].toLowerCase(),
        who: 'Built by you',
        type: B.focus,
        kit: B.kit,
        ex: B.out.map((x) => [x.id, B.sets]),
      });
    },
    /* make a built workout shorter, one choice at a time */
    lcut: (v) => {
      if (v === 'sets') B.sets = 2;
      else B.out.pop();
      builder();
    },
    lles: lesson,
    lwk: (v) => {
      const [k, n] = v.split(':');
      wk[k] = +n;
      q('wk').outerHTML = week();
    },
  };
  const atlas = () => {
    const c = q('mc');
    try {
      map = new Figure(c, { flat: true });
      map.lift('stand', { m: [mu], h: [], all: 1 });
      map.at(0);
      map.speed = 0;
      map.play();
      let d;
      c.addEventListener('pointerdown', (e) => (d = [e.clientX, e.clientY]));
      c.addEventListener('pointerup', (e) => {
        if (d && Math.hypot(e.clientX - d[0], e.clientY - d[1]) < 8) {
          const m = map.pick(e);
          if (m) A.lmu(m);
        }
      });
    } catch (e) {
      c.parentNode.remove();
    }
  };
  /* ---------- the front page: one big thing, one workout, two short reads */
  /* what is showing is remembered, so it is still there when you come back from reading. It changes on a new day, when you
     ask for something else, or when a card no longer applies (your log has moved on). Each place remembers what it showed
     lately and goes through everything else before repeating. */
  const mainly = (c) => !!((c.a && !c.ask) || c.see || c.g === 'rowing'),
    /* a card from your log is tied to its wording, so an old observation cannot stay up under the same name */
    stamp = (c) => (c.g === 'log' ? c.id + '|' + c.h : c.id);
  const cover = (change) => {
    const S = X.S,
      cards = all(),
      works = WORKOUTS.map((w) => ({ ...w, id: 'w-' + w.id })),
      next = X.nextLifts(),
      was = S.cover || {},
      past = was.past || {},
      old = was.ids || {},
      turn = change || was.day !== today(),
      ids = {},
      out = {};
    const taken = (c) => Object.values(out).some((o) => o?.id === c.id);
    const choose = (place, pool, liked) => {
      const kept = pool.find((c) => stamp(c) === old[place] && !taken(c));
      if (kept && !turn) out[place] = kept;
      else {
        const seenAt = past[place] || [],
          /* not on the page you are leaving, if there is anything else */
          free = pool.filter((c) => !taken(c)),
          other = free.filter((c) => !Object.values(old).includes(stamp(c))),
          n = seenAt.length;
        out[place] = (other.length ? other : free)
          .map((c) => ({ c, last: seenAt.lastIndexOf(stamp(c)), like: n % 3 === 0 && liked?.(c) ? 0 : 1 }))
          .sort(
            (a, b) =>
              a.last - b.last ||
              a.like - b.like ||
              !!seen(a.c.id) - !!seen(b.c.id) ||
              hash(today() + n + a.c.id) - hash(today() + n + b.c.id),
          )[0]?.c;
        if (out[place]) past[place] = [...seenAt.filter((x) => x !== stamp(out[place])), stamp(out[place])].slice(-30);
      }
      if (out[place]) ids[place] = stamp(out[place]);
    };
    const short = cards.filter((c) => !(c.a && !c.ask));
    choose('top', cards.filter(mainly), (c) => next.includes(c.lift));
    choose('first', short, (c) => c.g === 'log' || next.includes(c.lift));
    choose(
      'second',
      short.filter((c) => c.g !== out.first?.g || short.every((x) => x.g === out.first?.g)),
    );
    choose('work', works);
    S.cover = { day: today(), ids, past };
    return { ...out, work: WORKOUTS.find((w) => 'w-' + w.id === out.work.id) };
  };
  let shown;
  return {
    actions: A,
    view: () => {
      shown = cover();
      const { top, first, second, work } = shown,
        row = (c) =>
          `<button class="rowl" data-a="lcard" data-v="${c.id}"><b class="two-lines">${esc(c.h)}</b></button>`;
      return `<div class="scr"><div class="field cover"><div class="w"><div class="row sp"><h1 class="h1s">Learn</h1><div class="row"><button class="chip sm" data-a="lother">Something else</button><button class="chip sm" data-a="lbrowse" aria-pressed="true">Browse</button></div></div>
      <button class="hero" data-a="lcard" data-v="${top.id}" aria-label="${esc(top.h)}">${top.a ? stages(top) : `<div class="duo one"><figure><canvas></canvas></figure></div>`}<span class="s b">${top.k}</span><h2>${esc(top.h)}</h2></button><button class="btn k full" data-a="lcard" data-v="${top.id}">${top.a ? 'Compare them' : 'Find out'}</button></div></div>
      <div class="pad"><button class="wk-card" data-a="lwork" data-v="${work.id}"><span class="poster sm">${thumbs(work)}</span><span><b>${work.t}</b><br><span class="s mute">${mins(work)} minutes, ${work.ex.length} exercises</span></span></button>${first ? row(first) : ''}${second ? row(second) : ''}</div></div>`;
    },
    mount: () => {
      front.forEach((f) => f.stop());
      front = [];
      const box = document.querySelector('#view .hero');
      if (!box || !pg.hidden || !shown) return;
      if (shown.top.a) front = pair(shown.top, box, { fps: 30, still: true });
      else
        try {
          const f = new Figure(box.querySelector('canvas'), { fps: 30, still: true });
          f.lift(shown.top.lift, L[shown.top.lift]);
          f.play();
          front = [f];
        } catch (e) {}
    },
  };
}
