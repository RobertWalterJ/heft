/* The Learn tab: a body map, exercises to flip through, a workout builder, short lessons and a quiz. Lift facts live in L in index.html. */
import { Figure } from './figure.js';
/* name, what it does, what it does in the boat */
const M = {
  quads: ['Quads', 'Straighten the knees.', 'They start the drive and do much of the work in it.'],
  hams: ['Hamstrings', 'Bend the knees and help open the hips.', 'They link the leg push to the body swing.'],
  glutes: ['Glutes', 'Open the hips.', 'They carry the drive from the legs into the swing.'],
  calves: ['Calves', 'Point the feet.', 'They finish the push off the footplate.'],
  tibs: ['Shins', 'Lift the toes and control the foot.', 'They help draw you up the slide on the recovery.'],
  low: ['Lower back', 'Holds the spine steady.', 'It passes leg power to the handle. Train it to hold, not to bend.'],
  abs: [
    'Abs',
    'Stop the spine arching and control the body.',
    'They catch you at the finish and bring you forward again.',
  ],
  obl: ['Obliques', 'Resist twisting and side bending.', 'They keep you level, above all in a sweep boat.'],
  lats: ['Lats', 'Pull the upper arms down and back.', 'They connect the arms to the body through the drive.'],
  upb: [
    'Upper back',
    'Draws the shoulder blades together.',
    'It holds the shoulders in place and finishes the stroke.',
  ],
  chest: ['Chest', 'Pushes the arms forward.', 'It does little in the stroke, so train it for balance.'],
  sho: ['Shoulders', 'Lift and steady the arms.', 'They guide the handle, and carry the boat.'],
  bi: ['Biceps', 'Bend the elbows.', 'They help with the arm draw at the end.'],
  tri: ['Triceps', 'Straighten the elbows.', 'They push the hands away after the finish.'],
  fore: ['Forearms', 'Grip.', 'They hold the handle for hundreds of strokes.'],
};
const SRC = {
  acsm: ['ACSM resistance training guidelines, 2026', 'https://acsm.org/resistance-training-guidelines-update-2026/'],
  conc: ['Schumann and others, 2022, 43 studies', 'https://pubmed.ncbi.nlm.nih.gov/34757594/'],
  def: ['Murphy and Koehler, 2022', 'https://www.pubmed.gov/34623696/'],
  row: ['Review of strength testing and training in rowers, 2011', 'https://www.pubmed.gov/21510717/'],
  can: ['Canadian 24-Hour Movement Guidelines', 'https://csepguidelines.ca/adults-18-64/'],
};
const LESSONS = [
  {
    t: 'How to build a workout',
    s: 'Five choices, in order',
    b: `<p>A good session is short and ordered. Pick one lift from each area and do the hardest first.</p><h2>The order</h2><ol><li><b>Legs.</b> A squat, press or step. It needs the most from you, so it goes first.</li><li><b>Hips.</b> A hinge, such as a Romanian deadlift.</li><li><b>Pull.</b> A row or pulldown.</li><li><b>Push.</b> A press, to balance the pulling.</li><li><b>Trunk.</b> A plank, carry or dead bug, last, so it is fresh for the lifts above.</li></ol><h2>How much</h2><p>Three sets of four or five lifts is plenty for 45 minutes. If time is short, cut lifts, not rest.</p><h2>Save time with pairs</h2><p>Alternate two lifts that do not compete, such as a row and a press. One area rests while the other works.</p>`,
    go: ['build', 'Build one now'],
  },
  {
    t: 'Sets, reps and weight',
    s: 'What each number is for',
    src: ['acsm'],
    b: `<p>Reps and weight trade off. Heavier teaches strength. Moderate weight with more sets builds muscle. Both help each other.</p><h2>Three useful zones</h2><div class="week"><div><b>3–6</b><span>Heavy. Best for strength. Rest two to three minutes.</span></div><div><b>6–12</b><span>Moderate. Strength and muscle together. Most of your plan lives here.</span></div><div><b>12–20</b><span>Light. Easier on joints. Good for small muscles.</span></div></div><h2>How hard</h2><p>Stop with one to three reps left. The 2026 ACSM review found that going to complete failure did not reliably help healthy adults.</p><h2>How many each week</h2><p>Train every main area at least twice a week if you can. About ten sets a week per muscle is the ACSM suggestion for building size. Fewer still works, especially in your first years.</p>`,
  },
  {
    t: 'Cardio and strength in one week',
    s: 'Fit them together without wearing out',
    src: ['conc', 'can'],
    week: 1,
    b: `<p>You can do both. A 2022 review of 43 studies found that adding cardio did not hold back strength or muscle size. Explosive power was the exception, mostly when both were done in the same session.</p>`,
    b2: `<h2>Simple rules</h2><ul><li><b>Keep most cardio easy.</b> You should be able to talk in sentences.</li><li><b>One hard row or run a week</b> is enough beside lifting. Add a second only when you recover well.</li><li><b>Same day?</b> Lift first if strength is the goal that day. Row first if it is a key row. A gap of several hours helps when you can get one.</li><li><b>Avoid heavy legs the day before</b> a test or a hard row.</li></ul><p>Canadian guidelines suggest 150 minutes of moderate to vigorous activity a week, and strength work at least twice.</p>`,
  },
  {
    t: 'Strength for rowing',
    s: 'Where stroke power comes from',
    src: ['row'],
    b: `<p>The stroke is a leg push that travels through a steady trunk to the handle. Your gym work should follow the same path.</p><h2>What to favour</h2><ul><li><b>Leg strength.</b> In rowers, stronger legs go with faster 2k times. That is a link, not proof, but it points the same way as the mechanics.</li><li><b>The hinge.</b> It trains the hips to open while the back holds.</li><li><b>Rows and pulldowns.</b> They hold the connection and finish the stroke.</li><li><b>Pressing.</b> It does little for boat speed, but it balances your shoulders.</li></ul><h2>Rowing still comes first</h2><p>Lifting raises your ceiling. Time on the erg or water teaches you to use it.</p>`,
    go: ['ergMove', 'Watch the stroke'],
  },
  {
    t: 'Getting stronger over months',
    s: 'How to keep progress coming',
    src: ['acsm'],
    b: `<p>Your body adapts to what you ask of it, so the ask has to grow a little at a time.</p><h2>The simple method</h2><p>Add reps until you reach the top of the range on every set. Then add the smallest weight step and start the range again. Heft does this for you.</p><h2>When it stalls</h2><ol><li>Check sleep and food first.</li><li>Repeat the weight once more.</li><li>Drop about 10% and build back.</li><li>Change to a similar lift for a few weeks.</li></ol><h2>Keep it boring</h2><p>Doing the same lifts for six to eight weeks lets you see progress. Showing up beats a clever plan.</p>`,
  },
  {
    t: 'Losing weight and keeping strength',
    s: 'Food does most of it',
    src: ['def'],
    b: `<p>Training protects muscle and strength. A modest cut in food is what moves the scale.</p><h2>Go gently</h2><p>In a review of trials, people lifting in an energy deficit still gained strength but gained less muscle. The authors advise keeping the gap under about 500 calories a day.</p><h2>Protect the work</h2><ul><li><b>Keep lifting as heavy as you can</b> with good form. Do not switch to light weights to burn more.</li><li><b>Protein at each meal.</b> About 1.6 g per kg of body weight a day is a common target.</li><li><b>Eat before hard sessions.</b> Trim on easy days instead.</li><li><b>Judge the trend</b> over weeks, not one morning.</li></ul><p>If you have a health condition or take medication, talk to your doctor or a dietitian about targets.</p>`,
  },
  {
    t: 'Warming up',
    s: 'Eight minutes, three parts',
    go: ['warm', 'Start a warm-up'],
    b: `<h2>1. Get warm</h2><p>Three to five minutes of easy rowing or cycling.</p><h2>2. Move the joints you will use</h2><p>Hips, back and shoulders, with easy swings, hinges and squats. The button below runs you through it.</p><h2>3. Ramp up the first lift</h2><p>Do two or three lighter sets, each heavier and shorter than the last. Heft lists these for barbell lifts. Later lifts need one light set, or none.</p>`,
  },
  {
    t: 'Looking after your knees',
    s: 'Train them, carefully',
    b: `<p>Knees usually do well with steady, sensible loading. The aim is to find what feels fine and build from there.</p><h2>Adjust in this order</h2><ol><li><b>Range.</b> Squat to a higher box.</li><li><b>Speed.</b> Lower for three seconds.</li><li><b>Weight.</b> Drop it by about 10%.</li><li><b>Lift.</b> Swap to a hinge or hip thrust for the day.</li></ol><h2>On the erg</h2><p>Stop coming forward when your shins are vertical. Keep the stroke rate low while you build up.</p><h2>When to get help</h2><p>See a physiotherapist or doctor for sharp pain, swelling, locking, giving way, or an ache that is still worse the next day.</p>`,
  },
  {
    t: 'How Heft decides',
    s: 'The rules behind your targets',
    b: `<ul><li><b>Add reps, then weight.</b> Reach the top of the range on every set and the weight goes up one step.</li><li><b>Stop with one to three reps left.</b> Close enough to build strength, with less fatigue to carry into the boat.</li><li><b>Legs and hips come first.</b> They supply most of the power in the rowing stroke.</li><li><b>Hard rows and heavy legs need space.</b> Leave a day between them when you can.</li><li><b>Knees get a vote.</b> Flag one and that lift drops back next time.</li></ul>`,
  },
  {
    t: 'Rest and sleep',
    s: 'Where the gains happen',
    src: ['can'],
    b: `<p>Training is the request. Recovery is when your body answers it.</p><ul><li><b>Sleep seven to nine hours,</b> with regular bed and wake times.</li><li><b>Leave a day</b> between sessions that work the same area hard.</li><li><b>Walk on rest days.</b> Easy movement is welcome.</li><li><b>Take an easy week</b> every six to eight weeks, or whenever several lifts slide at once.</li></ul>`,
  },
];
/* builder: which areas each focus asks for, in order, and why each comes where it does */
const FOCUS = {
  whole: ['Whole body', ['legs', 'hinge', 'pull', 'push', 'trunk', 'pull', 'push']],
  row: ['Rowing power', ['legs', 'hinge', 'pull', 'trunk', 'legs', 'pull', 'push']],
  upper: ['Upper body', ['pull', 'push', 'pull', 'push', 'trunk', 'pull', 'push']],
};
const WHY = {
  legs: ['Biggest lift first, while you are fresh.', 'More leg work, now that the heavy lift is done.'],
  hinge: ['Hips and hamstrings, to match the leg push.', 'A second hinge.'],
  pull: ['Pulling, for the back half of the stroke.', 'A second pull from a different angle.'],
  push: ['A press, to balance the pulling.', 'A second press from a different angle.'],
  trunk: ['Trunk last, so it is fresh for the big lifts.', 'More trunk.'],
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
    B = { focus: 'row', min: 45, kit: 'gym', knee: 1, out: [] },
    Q,
    wk = { l: 3, c: 2 };
  const names = (a) => a.map((m) => M[m][0]).join(', '),
    deck = () => ids.filter((i) => area === 'all' || L[i].a === area),
    areas = { all: 'All', ...AREA, cardio: 'Rowing' };
  const kill = () => {
      fig?.stop();
      fig = null;
    },
    stage = '<div class="stage"><canvas id="lc" role="img" aria-label="Moving 3D demonstration"></canvas></div>';
  const page = (v, title, body, foot = '') => {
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
    return `<p class="clamp"><b>${n}.</b> ${d} ${b}</p><div class="scroll pills" style="flex-wrap:nowrap;margin-top:8px">${ids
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
  const known = () => ids.filter((i) => (X.S.quiz?.[i] || 0) > 0).length;
  const card = () => {
    const d = deck();
    at = (at + d.length) % d.length;
    const i = d[at],
      l = L[i],
      alt = (k, t) =>
        l[k]
          ? `<button class="btn" data-a="lsee" data-v="${l[k]}"><span class="s mute" style="font-stretch:100%;font-weight:500">${t}</span><br>${L[l[k]].n}</button>`
          : '';
    page(
      'deck',
      `${at + 1} of ${d.length}`,
      `<div class="field" style="padding-top:0"><div class="w"><div class="scroll" id="ars">${Object.entries(areas)
        .map(([k, t]) => `<button class="chip" data-a="larea" data-v="${k}" aria-pressed="${k === area}">${t}</button>`)
        .join(
          '',
        )}</div>${stage}<h1 style="font-size:38px">${l.n}</h1><div class="row" style="margin-top:10px"><button class="chip sm" data-a="lslow">Slow motion</button>${l.st !== undefined ? `<button class="chip sm" data-a="ladd" data-v="${i}">Add to a workout</button>` : ''}</div></div></div>
    <div class="w read" id="swipe" style="padding-block:20px 28px"><div class="pills">${l.m.map((m) => `<span>${M[m][0]}</span>`).join('')}${l.h.map((m) => `<span class="hp">${M[m][0]}</span>`).join('')}</div><p class="s mute">Black works hardest. Hatched ones help.</p><p style="font-size:18px">${l.w}</p><div><h3>Set up</h3><p>${l.set}</p></div><div><h3>Do it</h3><ol style="margin-top:6px">${l.c.map((c) => `<li>${c}</li>`).join('')}</ol></div><div><h3>Common mistake</h3><p>${l.x}</p></div>${l.k ? `<div><h3>Knees</h3><p>${l.k}</p></div>` : ''}${l.e || l.d ? `<div class="two">${alt('e', 'Easier')}${alt('d', 'Harder')}</div>` : ''}<a class="link" target="_blank" rel="noopener" href="https://www.youtube.com/results?search_query=${encodeURIComponent('how to ' + l.n + ' form')}">See real people do it</a></div>`,
      `<div class="two"><button class="btn" data-a="lprev">Previous</button><button class="btn p" data-a="lnext">Next</button></div>`,
    );
    const on = pg.querySelector('#ars [aria-pressed=true]');
    if (on) on.parentNode.scrollLeft = on.offsetLeft - 120;
    put(i);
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
      at += dx < 0 ? 1 : -1;
      card();
    }
  });
  document.addEventListener('keydown', (e) => {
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
  /* ---------- builder */
  const fits = (i, a) => {
    const l = L[i];
    return (
      l.a === a &&
      (B.kit === 'gym' || l.q === 'bw' || (B.kit === 'db' && l.q === 'db')) &&
      !l.solo &&
      !(B.knee && ['split_squat', 'step_up', 'goblet', 'rev_lunge', 'squat', 'nordic'].includes(i))
    );
  };
  const RANK = {
    legs: [
      'box_squat',
      'leg_press',
      'hex_squat',
      'squat',
      'goblet',
      'split_squat',
      'rev_lunge',
      'step_up',
      'calf_raise',
      'tib_raise',
      'bw_squat',
    ],
    hinge: [
      'rdl',
      'db_rdl',
      'hip_thrust',
      'deadlift',
      'good_morning',
      'kb_swing',
      'leg_curl',
      'nordic',
      'glute_bridge',
    ],
    pull: ['cable_row', 'bb_row', 'pulldown', 'pullup', 'db_row', 'face_pull', 'curl'],
    push: ['db_bench', 'db_press', 'chest_press', 'db_incline', 'pushup', 'lat_raise', 'pushdown'],
    trunk: ['pallof', 'side_plank', 'deadbug', 'carry', 'plank', 'bird_dog'],
  };
  const cost = (i) => (3 * (L[i].rest + 45)) / 60,
    total = (o) => Math.round(8 + o.reduce((a, x) => a + cost(x.id), 0));
  const build = () => {
    const used = [],
      out = [],
      n = {};
    for (const a of FOCUS[B.focus][1]) {
      const need = a === 'trunk' && !n.trunk;
      if (!need && out.length >= 4 && total(out) >= B.min - 4) continue;
      const i =
        RANK[a].find(
          (x) =>
            fits(x, a) &&
            !used.includes(x) &&
            (n[a] === undefined || L[x].m[0] !== L[used.filter((u) => L[u].a === a)[0]].m[0] || a === 'trunk'),
        ) || RANK[a].find((x) => fits(x, a) && !used.includes(x));
      if (!i) continue;
      const c = [...out, { id: i, a, why: WHY[a][Math.min(1, n[a] || 0)] }];
      if (!need && out.length >= 3 && total(c) > B.min + 3) continue;
      out.push(c.at(-1));
      used.push(i);
      n[a] = (n[a] || 0) + 1;
    }
    B.out = [...out.filter((x) => x.a !== 'trunk'), ...out.filter((x) => x.a === 'trunk')];
  };
  const CY = {
      min: [
        [30, '30 min'],
        [45, '45 min'],
        [60, '60 min'],
      ],
      kit: [
        ['gym', 'Full gym'],
        ['db', 'Dumbbells'],
        ['bw', 'No equipment'],
      ],
      knee: [
        [1, 'Easy on knees'],
        [0, 'Any leg work'],
      ],
    },
    now = (k) => CY[k].find((o) => String(o[0]) === String(B[k]))[1];
  const builder = () => {
    const cov = {};
    B.out.forEach((x) => {
      L[x.id].m.forEach((m) => (cov[m] = (cov[m] || 0) + 3));
      L[x.id].h.forEach((m) => (cov[m] = (cov[m] || 0) + 1.5));
    });
    const hit = Object.keys(M)
        .filter((m) => cov[m])
        .sort((a, b) => cov[b] - cov[a]),
      miss = Object.keys(M).filter((m) => !cov[m]),
      noPull = !B.out.some((x) => x.a === 'pull');
    page(
      'build',
      'Build a workout',
      `<div class="field" style="padding-block:4px 14px"><div class="w"><h1 class="h1s">${FOCUS[B.focus][0]}</h1><p class="b" style="margin-top:6px">About ${total(B.out)} min with a warm-up, ${B.out.length} lifts, 3 sets each</p><div class="scroll" style="margin-top:10px">${Object.entries(
        FOCUS,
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
    <div class="w" style="padding-block:6px 14px"><div>${B.out.map((x, i) => `<div class="rowl" style="min-height:52px"><button class="grow" data-a="how" data-v="${x.id}"><b>${L[x.id].n}</b><br><span class="s mute">${x.why}</span></button><button class="link" data-a="lswap" data-v="${i}" aria-label="Swap ${L[x.id].n}">Swap</button></div>`).join('')}</div>
    <p class="s" style="margin-top:10px"><b>Covers:</b> ${names(hit).toLowerCase()}.${miss.length ? ` <span class="mute">Not covered: ${names(miss).toLowerCase()}.</span>` : ''}${noPull ? ' There is no good pull without equipment, so do rows on a gym day.' : ''}</p></div>`,
      `<button class="btn p full" data-a="luse">Use this workout</button>`,
    );
  };
  /* ---------- week and lessons */
  const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
  const week = () => {
    const w = {},
      l = wk.l === 2 ? [1, 4] : [0, 2, 4];
    l.forEach((d) => (w[d] = ['st', 'Strength']));
    const c =
      wk.l === 2
        ? [
            [6, 'ha', 'Hard row or run, 20 to 40 min'],
            [2, 'ea', 'Easy cardio, 30 to 45 min'],
            [5, 'ea', 'Easy cardio, 30 to 45 min'],
          ]
        : [
            [5, 'ha', 'Hard row or run, 20 to 40 min'],
            [1, 'ea', 'Easy cardio, 30 to 45 min'],
            [3, 'ea', 'Easy cardio, 30 to 45 min'],
          ];
    (wk.c === 1 ? [[c[0][0], 'ea', 'Easy cardio, 45 to 60 min']] : c.slice(0, wk.c)).forEach(
      ([d, k, t]) => (w[d] = [k, t]),
    );
    const b = (k, o) =>
      `<div class="row" style="margin-top:8px"><span style="width:76px">${k === 'l' ? 'Strength' : 'Cardio'}</span>${o.map((n) => `<button class="chip" data-a="lwk" data-v="${k}:${n}" aria-pressed="${wk[k] === n}">${n}</button>`).join('')}</div>`;
    return `<div id="wk"><h2>Try a week</h2>${b('l', [2, 3])}${b('c', [1, 2, 3])}<div class="week" style="margin-top:14px">${DAYS.map((d, i) => `<div><b>${d}</b><span class="${w[i]?.[0] || ''}">${w[i]?.[1] || 'Rest or a walk'}</span></div>`).join('')}</div></div>`;
  };
  const lesson = (n) => {
    n = +n;
    const l = LESSONS[n],
      nx = LESSONS[(n + 1) % LESSONS.length];
    page(
      'lesson',
      'Lesson',
      `<div class="field" style="padding-top:4px"><div class="w"><h1>${l.t}</h1><p style="margin-top:8px">${l.s}</p></div></div><div class="w read" style="padding-block:20px 28px">${l.b}${l.week ? week() : ''}${l.b2 || ''}${l.go ? `<button class="btn" data-a="l${l.go[0]}">${l.go[1]}</button>` : ''}${l.src ? `<p class="s mute">Source: ${l.src.map((s) => `<a style="color:inherit" target="_blank" rel="noopener" href="${SRC[s][1]}">${SRC[s][0]}</a>`).join('; ')}</p>` : ''}</div>`,
      `<button class="btn full" data-a="lles" data-v="${(n + 1) % LESSONS.length}">Next: ${nx.t}</button>`,
    );
  };
  /* ---------- quiz */
  const mixed = (a) => {
    a = [...a];
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  };
  const ask = () => {
    const s = X.S.quiz || {},
      pool = mixed(ids.filter((i) => !Q.done.includes(i))).sort((a, b) => (s[a] || 0) - (s[b] || 0)),
      i = pool[Math.floor(Math.random() * Math.min(8, pool.length))],
      l = L[i],
      kind = Q.n % 3;
    Q.done.push(i);
    Q.id = i;
    Q.kind = kind;
    if (kind === 0) {
      Q.t = 'What is this called?';
      Q.o = mixed(
        [
          i,
          ...mixed(ids.filter((x) => x !== i && L[x].a === l.a)).slice(0, 2),
          ...mixed(ids.filter((x) => x !== i && L[x].a !== l.a)),
        ].slice(0, 4),
      ).map((x) => [L[x].n, x === i]);
    }
    if (kind === 1) {
      Q.t = 'What does it work hardest?';
      Q.o = mixed([
        [M[l.m[0]][0], true],
        ...mixed(Object.keys(M).filter((m) => !l.m.includes(m) && !l.h.includes(m)))
          .slice(0, 3)
          .map((m) => [M[m][0], false]),
      ]);
    }
    if (kind === 2) {
      Q.t = 'Which mistake should you watch for?';
      Q.o = mixed([
        [l.x, true],
        ...mixed(ids.filter((x) => x !== i && L[x].a !== l.a))
          .slice(0, 2)
          .map((x) => [L[x].x, false]),
      ]);
    }
    page(
      'quiz',
      `${Q.n + 1} of 10`,
      `<div class="field" style="padding-top:0"><div class="w">${stage}<h2>${Q.kind ? l.n + '. ' : ''}${Q.t}</h2></div></div><div class="w" style="display:grid;gap:10px;padding-block:18px 28px" id="qo">${Q.o.map(([t], k) => `<button class="opt" data-a="lans" data-v="${k}">${t}</button>`).join('')}<div id="qr"></div></div>`,
    );
    const c = q('lc');
    try {
      fig = new Figure(c);
      fig.lift(i, kind === 1 ? { m: [], h: [] } : l);
      fig.play();
    } catch (e) {
      c.parentNode.remove();
    }
  };
  const A = {
    lx: () => {
      kill();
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
        'Lessons',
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
    },
    ladd2: (v) => {
      const [k, i] = v.split(':'),
        e = X.S.plan[k].ex;
      if (e.some((x) => x[0] === i)) return toast('It is already in there');
      e.push([i, 3]);
      X.save();
      X.shut();
      toast('Added to ' + X.S.plan[k].name);
    },
    lbuild: () => {
      build();
      builder();
    },
    lb: (v) => {
      const [k, x] = v.split(':');
      B[k] = k === 'min' || k === 'knee' ? +x : x;
      build();
      builder();
    },
    lswap: (v) => {
      const x = B.out[v],
        o = RANK[x.a].filter((i) => fits(i, x.a) && (i === x.id || !B.out.some((y) => y.id === i)));
      if (o.length < 2) return toast('Nothing else fits those choices');
      x.id = o[(o.indexOf(x.id) + 1) % o.length];
      builder();
    },
    luse: () => {
      if (!B.out.length) return;
      X.S.plan.X = {
        name: 'My ' + FOCUS[B.focus][0].toLowerCase() + ' day',
        who: 'Built by you',
        ex: B.out.map((x) => [x.id, 3]),
      };
      X.S.pick = 'X';
      kill();
      pg.hidden = true;
      pg.innerHTML = '';
      document.body.style.overflow = '';
      X.go('today');
      toast('Ready on Today, and saved in Plan');
    },
    lles: lesson,
    lwk: (v) => {
      const [k, n] = v.split(':');
      wk[k] = +n;
      q('wk').outerHTML = week();
    },
    lquiz: () => {
      Q = { n: 0, r: 0, done: [] };
      ask();
    },
    lans: (v) => {
      if (Q.locked) return;
      Q.locked = 1;
      const ok = Q.o[v][1],
        l = L[Q.id],
        s = (X.S.quiz = X.S.quiz || {});
      s[Q.id] = ok ? Math.min(3, (s[Q.id] || 0) + 1) : 0;
      if (ok) Q.r++;
      X.save();
      fig?.show(l.m, l.h);
      q('qo')
        .querySelectorAll('.opt')
        .forEach((b, k) => {
          if (Q.o[k][1]) b.classList.add('yes');
          else if (k === +v) b.classList.add('no');
        });
      q('qr').innerHTML = `<p style="margin:6px 0 12px"><b>${ok ? 'Yes.' : 'Not quite.'}</b> ${l.n} works ${names(l.m)
        .toLowerCase()
        .replace(
          /, ([^,]*)$/,
          ' and $1',
        )} hardest. ${l.w}</p><button class="btn p full" data-a="lgo">${Q.n === 9 ? 'See your score' : 'Next'}</button>`;
      q('qr').scrollIntoView({ block: 'nearest' });
    },
    lgo: () => {
      Q.locked = 0;
      Q.n++;
      if (Q.n < 10) return ask();
      page(
        'score',
        'Quiz',
        `<div class="field"><div class="w"><h1>${Q.r} of 10</h1><p style="margin-top:10px;font-size:18px">${Q.r >= 8 ? 'You know your way around.' : 'Misses come back first next time.'} ${known()} of ${ids.length} movements known so far.</p></div></div><div class="w" style="display:grid;gap:12px;padding-block:20px"><button class="btn p full" data-a="lquiz">Go again</button><button class="btn full" data-a="ldeck">Flip through exercises</button></div>`,
      );
    },
  };
  return {
    actions: A,
    view: () => `<div class="scr"><div class="field" style="flex:1;min-height:0;display:flex;flex-direction:column;padding-bottom:10px"><div class="w" style="flex:1;min-height:0;display:flex;flex-direction:column;width:100%"><div class="row sp" style="align-items:baseline"><h1 class="h1s">Learn</h1><b class="s">Tap a muscle</b></div><div class="stage" style="flex:1;height:auto;min-height:110px"><canvas id="mc" role="img" aria-label="Front and back of the body. Tap a muscle, or use the buttons below"></canvas></div><div class="row s b" style="justify-content:space-around;margin:-2px 0 6px"><span>Front</span><span>Back</span></div><div class="scroll" id="mus">${chips()}</div></div></div>
    <div class="pad" id="mup" style="padding-bottom:4px">${panel()}</div>
    <div class="pad"><div class="tiles" style="grid-template-columns:repeat(6,1fr)"><button style="grid-column:span 3;background:var(--ink);color:var(--bg)" data-a="ldeck">${ids.length} movements</button><button style="grid-column:span 3" data-a="lbuild">Build a workout</button><button style="grid-column:span 2" data-a="mlib">Warm-ups</button><button style="grid-column:span 2" data-a="llist">Lessons</button><button style="grid-column:span 2" data-a="lquiz">Quiz${known() ? ' · ' + known() : ''}</button></div></div></div>`,
    mount: () => {
      map?.stop();
      map = null;
      const c = q('mc');
      if (!c || !pg.hidden) return;
      try {
        map = new Figure(c, { flat: true });
        map.lift('stand', { m: [mu], h: [], all: 1 });
        map.az = 0.9;
        map.at(0);
        map.speed = 0;
        map.play();
        let d;
        c.addEventListener('pointerdown', (e) => (d = [e.clientX, e.clientY]));
        c.addEventListener('pointerup', (e) => {
          if (d && Math.hypot(e.clientX - d[0], e.clientY - d[1]) < 8) {
            const m = map.pick(e);
            if (m) {
              const az = map.az;
              A.lmu(m);
              map.az = az;
            }
          }
        });
      } catch (e) {
        c.parentNode.remove();
      }
    },
  };
}
