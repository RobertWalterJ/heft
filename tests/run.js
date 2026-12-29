/* Browser tests for Heft.

   Run all:   node tests/run.js
   Run some:  node tests/run.js fit gym

   Needs Node 18 or newer and Playwright with Chromium:
     npm install --no-save playwright && npx playwright install chromium

   The tests serve this folder on a local port and drive the app in a phone-sized browser.
   On localhost the app loads sample training, which the tests rely on. */
const http = require('http');
const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright');

const ROOT = path.join(__dirname, '..');
const TYPES = {
  html: 'text/html',
  js: 'text/javascript',
  mjs: 'text/javascript',
  css: 'text/css',
  json: 'application/json',
  svg: 'image/svg+xml',
  png: 'image/png',
  wasm: 'application/wasm',
  webmanifest: 'application/manifest+json',
};
const PHONES = [
  [400, 860],
  [360, 740],
  [412, 880],
  [412, 760],
  [360, 640],
];
let BASE;

function serve() {
  const server = http.createServer((req, res) => {
    let file = path.normalize(decodeURIComponent(req.url.split('?')[0]));
    if (file.endsWith(path.sep)) file += 'index.html';
    file = path.join(ROOT, file);
    if (!file.startsWith(ROOT) || !fs.existsSync(file)) return res.writeHead(404).end();
    res.writeHead(200, { 'Content-Type': TYPES[path.extname(file).slice(1)] || 'application/octet-stream' });
    fs.createReadStream(file).pipe(res);
  });
  return new Promise((ok) => server.listen(0, '127.0.0.1', () => ok(server)));
}

/* one check that failed is recorded, and the suite carries on */
function checker(suite) {
  const failed = [];
  const check = (what, ok) => {
    if (!ok) failed.push(what);
  };
  check.failed = failed;
  check.suite = suite;
  return check;
}

async function open(browser, check, [width, height] = PHONES[0]) {
  const ctx = await browser.newContext({
    viewport: { width, height },
    serviceWorkers: 'block',
    reducedMotion: 'reduce',
  });
  const page = await ctx.newPage();
  page.setDefaultTimeout(8000);
  page.on('pageerror', (e) => check('page error: ' + e.message, false));
  await page.goto(BASE);
  await page.waitForSelector('#view .scr');
  const tap = (action, value, root = '') =>
    page
      .locator(`${root} [data-a="${action}"]` + (value === undefined ? '' : `[data-v="${value}"]`))
      .first()
      .click();
  const tab = async (name) => {
    await tap('tab', name, 'nav');
    if (name === 'learn') await page.waitForSelector('#view .hero');
  };
  const saved = () => page.evaluate(() => JSON.parse(localStorage['heft:state']));
  const text = (selector) => page.innerText(selector);
  return { ctx, page, tap, tab, saved, text };
}

const SUITES = {
  /* every tab and the gym screen shows its controls without scrolling */
  async fit(browser, check) {
    for (const size of PHONES) {
      const { ctx, page, tap, tab } = await open(browser, check, size);
      const fits = async (name, selector = '#view') => {
        const [content, room, wide, screen] = await page.evaluate((s) => {
          const e = document.querySelector(s);
          return [e.scrollHeight, e.clientHeight, document.documentElement.scrollWidth, innerWidth];
        }, selector);
        check(`${size.join('x')} ${name} fits (${content} in ${room})`, content <= room + 1 && wide <= screen);
      };
      await fits('today');
      await tab('plan');
      await tap('pt', 'A');
      await fits('plan');
      await tab('learn');
      await fits('learn');
      await tab('progress');
      for (const section of ['s', 'b', 'e', 'h']) {
        await tap('pg', section);
        await fits('progress ' + section);
      }
      await tab('more');
      await fits('settings');
      await tab('today');
      await tap('pick', 'A', '#view');
      await tap('sel', 'p1', '#view');
      await tap('start', undefined, '#view');
      await page.waitForSelector('#run h2');
      await fits('lift with partners', '#run');
      await tap('log', undefined, '#run');
      await fits('rest', '#run');
      await tap('end', undefined, '#run');
      await fits('finish', '#run');
      await tap('done', undefined, '#run');
      /* the real site starts with an empty log and may show the install notice */
      await tab('more');
      await tap('sheet', 'fresh');
      await tap('fresh');
      await page.evaluate(() => {
        const e = new Event('beforeinstallprompt');
        e.prompt = () => {};
        dispatchEvent(e);
      });
      await tap('pick', 'A', '#view');
      await fits('today with an empty log and the install notice');
      check(
        `${size.join('x')} session buttons keep their height`,
        (await page
          .locator('#view .chip.sm')
          .first()
          .evaluate((b) => b.getBoundingClientRect().height)) >= 40,
      );
      await ctx.close();
    }
  },

  /* an old saved log still loads, weights can be typed, a note comes back next time */
  async gym(browser, check) {
    const { ctx, page, tap, saved, text } = await open(browser, check);
    /* rewrite the saved log as version 1 wrote it: the old default barbell day and no version number */
    await page.evaluate(() => {
      const now = JSON.parse(localStorage['heft:state']),
        t = Date.now() - 5 * 864e5;
      const old = {
        unit: 'lb',
        days: 3,
        people: [{ id: 'me', name: 'You' }],
        sel: ['me'],
        cardio: [],
        tests: [],
        weight: [],
        log: [
          {
            id: 'o1',
            t,
            end: t + 3e6,
            plan: 'A',
            name: 'Barbell day',
            who: ['me'],
            rpe: 5,
            ex: [{ id: 'box_squat', n: 3, sets: { me: [{ w: 60, r: 8, e: 2 }] } }],
          },
        ],
        plan: {
          ...now.plan,
          A: {
            name: 'Barbell day',
            who: 'Best with partners',
            ex: [
              ['box_squat', 3],
              ['bench', 3],
              ['bb_row', 3],
              ['deadbug', 2],
            ],
          },
        },
      };
      localStorage['heft:state'] = JSON.stringify(old);
    });
    await page.reload();
    await page.waitForSelector('#view .scr');
    let s = await saved();
    check('old default day picks up the new lifts', s.v === 3 && s.plan.A.ex[0][0] === 'hex_squat');
    check('old sessions are kept', s.log.length === 1 && s.plan.B && s.plan.C);

    await tap('pick', 'A', '#view');
    await tap('start', undefined, '#view');
    await page.waitForSelector('#run h2');
    check('first lift is the hex bar squat', (await text('#run h2')) === 'Hex bar squat');
    await tap('type', 'w', '#run');
    await page.fill('#fNum', '295');
    await page.keyboard.press('Enter');
    await tap('type', 'r', '#run');
    await page.fill('#fNum', '8');
    await tap('setNum');
    check('typed weight shows', (await text('#run .big')).replace(/\s/g, '').startsWith('295'));
    check('plates count a 55 lb hex bar', (await text('#run .field')).includes('Each side: 45 + 45 + 25 + 5'));
    await tap('note', undefined, '#run');
    await page.fill('#fNote', 'Add 20 lb next week.');
    await tap('setNote');
    await tap('log', undefined, '#run');
    check('logging a set starts the rest', (await page.locator('#run .field.blue').count()) === 1);
    check('reps left is empty until it is entered', (await saved()).act.ex[0].sets.me[0].e === null);
    /* longer than the half second in which a tap on the same spot counts as a double tap */
    await page.waitForTimeout(550);
    await tap('e', '1', '#run');
    check('and is saved on the set just logged', (await saved()).act.ex[0].sets.me[0].e === 1);
    await tap('skip', undefined, '#run');
    await tap('end', undefined, '#run');
    await tap('done', undefined, '#run');

    s = await saved();
    const lift = s.log.at(-1).ex[0];
    check(
      'the set is saved',
      lift.id === 'hex_squat' && Math.round(lift.sets.me[0].w * 2.2046226) === 295 && lift.sets.me[0].r === 8,
    );
    check('the note is saved', lift.note === 'Add 20 lb next week.');
    await tap('pick', 'A', '#view');
    await tap('start', undefined, '#view');
    await page.waitForSelector('#run h2');
    check('the note comes back next time', (await text('#run .field')).includes('Add 20 lb next week.'));
    await ctx.close();
  },

  /* the atlas selects all fifteen muscles; the deck, the builder and the quiz work */
  async learn(browser, check) {
    const { ctx, page, tap, tab, text, saved } = await open(browser, check);
    await page.click('nav [data-v=learn]');
    await page.waitForSelector('#view .hero canvas');
    const first = await text('#view .hero h2');
    check(
      'the front page has one big feature, a workout and two reads',
      (await page.locator('#view .wk-card').count()) === 1 && (await page.locator('#view .rowl').count()) === 2,
    );
    await tap('lother');
    check('Others changes the front page', (await text('#view .hero h2')) !== first);
    await page.locator('#view .hero').click();
    await page.waitForSelector('#page h1');
    const read = new Set();
    for (let i = 0; i < 12; i++) {
      read.add(await text('#page h1'));
      await tap('lmore');
    }
    check(`flipping through cards does not repeat (${read.size} of 12)`, read.size === 12);

    await tap('lx');
    await tap('lbrowse');
    await tap('lgroup', 'form');
    await tap('lcard', 'rdl');
    await page.waitForTimeout(700);
    check(
      'a comparison draws two figures',
      (await page.locator('#page .duo canvas').count()) === 2 &&
        (await page.locator('#page .duo canvas').first().screenshot()).length > 4000,
    );
    await tap('lkeep');
    check(
      'a cue can be saved',
      (await saved()).cues.rdl === 'Push your hips back and keep the bar close to your legs.',
    );
    await tap('lx');
    await page.click('nav [data-v=today]');
    await tap('pick', 'B', '#view');
    await tap('start', undefined, '#view');
    await page.waitForSelector('#run h2');
    check(
      'and shows at the gym',
      (await text('#run .field')).includes('Push your hips back and keep the bar close to your legs.'),
    );
    await tap('sheet', 'more', '#run');
    await tap('dropCue');
    check('and can be dropped', !(await saved()).cues.rdl);
    await tap('end', undefined, '#run');
    await tap('done', undefined, '#run');

    await page.click('nav [data-v=learn]');
    await tap('lbrowse');
    await tap('lgroup', 'training');
    await tap('lcard', 'eightsix');
    await tap('lask', 'eightsix:1');
    check('a question answers', await page.locator('#page #body').isVisible());
    await tap('lx');
    const before = (await saved()).plan;
    await tap('lwork');
    await tap('ltake');
    await page.waitForSelector('#note');
    const after = await saved();
    check(
      'a finished workout is next in two taps, and the regular days are untouched',
      after.pick === 'X' &&
        JSON.stringify([after.plan.A, after.plan.B, after.plan.C]) === JSON.stringify([before.A, before.B, before.C]),
    );
    await page.locator('#note button').first().click();
    check('and can be undone', !(await saved()).plan.X && !(await saved()).pick);

    await page.click('nav [data-v=learn]');
    await tap('lbrowse');
    await tap('latlas');
    await page.waitForSelector('#mc');
    await page.waitForTimeout(500);
    const found = await page.evaluate(() => {
      const canvas = document.getElementById('mc'),
        box = canvas.getBoundingClientRect(),
        names = new Set();
      const name = () => document.querySelector('#mup b').textContent;
      const tapAt = (x, y) => {
        for (const type of ['pointerdown', 'pointerup'])
          try {
            canvas.dispatchEvent(new PointerEvent(type, { clientX: x, clientY: y, pointerId: 1, bubbles: true }));
          } catch (e) {}
      };
      for (let row = 0; row < 34; row++)
        for (let col = 0; col < 50; col++) {
          const x = box.left + ((col + 0.5) / 50) * box.width,
            y = box.top + ((row + 0.5) / 34) * box.height;
          for (const start of ['calves', 'quads']) {
            document.querySelector(`[data-a=lmu][data-v=${start}]`).click();
            const before = name();
            tapAt(x, y);
            if (name() !== before) names.add(name());
          }
        }
      return names.size;
    });
    check(`all 15 muscles can be tapped on the atlas (found ${found})`, found === 15);

    await tap('lx');
    await tap('lbrowse');
    await tap('ldeck');
    await page.waitForSelector('#page h1');
    check('the movement deck opens', /^\d+ of \d+$/.test((await text('#page .top b')).trim()));
    await tap('lx');
    await tap('lbrowse');
    await tap('lgal');
    await tap('lbuild');
    await page.waitForSelector('#page .rowl');
    check('the builder proposes a workout', (await page.locator('#page .rowl').count()) >= 3);
    await page.locator('#page .rowl [data-a=how]').first().click();
    await page.waitForSelector('#dc');
    await page.waitForTimeout(1200);
    check(
      'a lift demonstration draws when opened from the builder',
      (await page.locator('#dc').screenshot()).length > 6000,
    );
    await page.locator('#sheet [data-a=close]').click();
    await tap('luse');
    await page.waitForSelector('#view [data-a=start]');
    check('a built workout is next up on Today', (await text('#view h1')).startsWith('My '));
    await ctx.close();
  },

  /* warm-up routines and the move browser */
  async moves(browser, check) {
    const { ctx, page, tap, tab, saved, text } = await open(browser, check);
    await tab('learn');
    await tap('lbrowse');
    await tap('mlib');
    await page.waitForSelector('#page .rowl');
    check('eight routines are listed', (await page.locator('#page .rowl').count()) === 8);
    await tap('mtab', 'a');
    await page.fill('#mq', 'cat');
    check('search finds moves', (await page.locator('#mls .li').count()) > 0);
    await page.locator('#mls .li').first().click();
    await page.waitForSelector('#vc');
    await page.click('#page [data-a=mlib]');
    await tap('mtab', 'r');
    await tap('mrun', 'desk');
    await page.waitForSelector('#mt');
    await tap('mpause');
    const before = await text('#mt');
    await page.waitForTimeout(1200);
    check('pause holds the clock', before === (await text('#mt')));
    for (let i = 0; i < 7; i++) await tap('mnext');
    check('the routine finishes', (await text('#page h1')).trim() === 'Done');
    check('the routine is logged', (await saved()).cardio.at(-1).type === 'Mobility');
    await ctx.close();
  },

  /* the camera coach's rep counting and cues, fed with the demonstration movements instead of a camera */
  async coach(browser, check) {
    const { ctx, page } = await open(browser, check);
    const out = await page.evaluate(async () => {
      const { Judge, WATCH } = await import('/js/coach.js'),
        { solve, POSES } = await import('/js/figure.js');
      const ease = (x) => x * x * (3 - 2 * x);
      const run = (id, change = (j) => j, down = 1900, up = 1050) => {
        const judge = new Judge(id),
          cues = [],
          pose = POSES[id],
          go = pose.up ? up : down,
          back = pose.up ? down : up;
        let t = 0;
        for (let rep = 0; rep < 5; rep++)
          for (let q = 0; q < go + back + 900; q += 40, t += 40) {
            const s =
                q < 450 ? 0 : q < 450 + go ? ease((q - 450) / go) : q < 900 + go ? 1 : 1 - ease((q - 900 - go) / back),
              all = solve(id, s),
              j = {};
            for (const k of ['sh', 'el', 'wr', 'hip', 'kn', 'an'])
              j[k] = all[k + 'R'].clone().add({ x: Math.sin(t * 37) * 0.008, y: Math.cos(t * 51) * 0.008, z: 0 });
            const r = judge.feed(change(j, rep, s), t / 1000);
            if (r?.cue) cues.push(r.cue[0]);
          }
        return { reps: judge.reps.length, held: judge.held, cues };
      };
      const clean = Object.keys(WATCH)
        .filter((id) => !WATCH[id].hold)
        .map((id) => [id, run(id)]);
      return {
        clean,
        fast: run('box_squat', undefined, 600, 700),
        heave: run('bb_row', (j, r, s) => {
          j.sh.y += s * 0.14;
          j.sh.x -= s * 0.15;
          j.el.y += s * 0.14;
          j.wr.y += s * 0.14;
          return j;
        }),
        knees: run('rdl', (j, r, s) => {
          j.kn.x += s * 0.18;
          return j;
        }),
        plank: run('plank'),
        sag: run('plank', (j, rep) => {
          if (rep === 2) j.hip.y -= 0.2;
          return j;
        }),
      };
    });
    for (const [id, r] of out.clean)
      check(
        `${id}: five clean reps, no cue (${r.reps} reps, ${r.cues.length} cues)`,
        r.reps === 5 && r.cues.length === 0,
      );
    check('a fast squat is told to slow down', out.fast.cues.includes('Slow the way down'));
    check(
      'a heaved row is caught',
      out.heave.cues.some((c) => c.startsWith('Hold the hinge')),
    );
    check(
      'bent knees in a hinge are caught',
      out.knees.cues.some((c) => c.startsWith('Less knee bend')),
    );
    check('a plank is timed', out.plank.held > 15 && out.sag.cues.includes('Hips back in line'));
    await ctx.close();
  },

  /* every lift has a demonstration, and every recorded move fits inside its data file */
  async data(browser, check) {
    const { ctx, page } = await open(browser, check);
    const out = await page.evaluate(async () => {
      const { L } = await import('/js/lifts.js'),
        { solve, POSES, MUSCLES } = await import('/js/figure.js');
      const bad = [];
      for (const id in L) {
        if (!POSES[id]) {
          bad.push(id + ' has no pose');
          continue;
        }
        for (const s of [0, 0.5, 1])
          for (const p of Object.values(solve(id, s)))
            if (![p.x, p.y, p.z].every(Number.isFinite)) bad.push(id + ' has a broken joint');
        for (const m of [...L[id].m, ...L[id].h])
          if (!MUSCLES.includes(m)) bad.push(id + ' names an unknown muscle ' + m);
        for (const k of ['e', 'd']) if (L[id][k] && !L[L[id][k]]) bad.push(id + ' points to a missing lift');
      }
      const d = await (await fetch('/moves/moves.json')).json(),
        sizes = {};
      for (const m of d.moves) {
        sizes[m.c] ??= (await (await fetch(`/moves/${m.c}.bin`)).arrayBuffer()).byteLength;
        const moving = d.bones.filter((_, i) => (m.m >> i) & 1).length;
        if (m.o + 2 * (60 + m.f * 3 + m.f * moving * 4) > sizes[m.c]) bad.push(m.id + ' runs past its file');
      }
      return { bad: [...new Set(bad)], lifts: Object.keys(L).length, moves: d.moves.length };
    });
    /* every phrase the app can speak has a recording in each voice */
    const voice = await page.evaluate(async () => {
      const { clip, VOICES } = await import('/js/voice.js');
      const d = await (await fetch('/moves/moves.json')).json(),
        code = await (await fetch('/js/coach.js')).text(),
        missing = [];
      const cues = [...code.matchAll(/\['([A-Z][^']+)',\s*\[/g)].map((m) => m[1]);
      const need = [
        'ready',
        'switch',
        ...Array.from({ length: 50 }, (_, i) => clip.number(i + 1)),
        ...cues.map(clip.cue),
        ...d.moves.map((m) => clip.move(m.id)),
        ...d.moves.filter((m) => m.a).map((m) => clip.amount(m.a)),
      ];
      for (const name of Object.keys(VOICES).filter((v) => v !== 'phone')) {
        const index = await (await fetch(`/voice/${name}.json`)).json(),
          size = (await (await fetch(`/voice/${name}.pack`)).arrayBuffer()).byteLength;
        for (const k of need)
          if (!index.clips[k] || index.clips[k][0] + index.clips[k][1] > size || index.clips[k][1] < 500)
            missing.push(name + ' ' + k);
      }
      return { missing, cues: cues.length };
    });
    check(
      `every spoken phrase has a recording (${voice.cues} coach cues): ` + voice.missing.slice(0, 5).join('; '),
      voice.missing.length === 0 && voice.cues >= 10,
    );
    const cards = await page.evaluate(async () => {
      const { CARDS, WORKOUTS, LESSONS, SRC, BY } = await import('/js/cards.js'),
        { L } = await import('/js/lifts.js'),
        { POSES } = await import('/js/figure.js');
      const bad = [];
      for (const c of CARDS) {
        if (!L[c.lift] || !BY[c.by] || !c.h || !c.p.length) bad.push(c.id + ' is incomplete');
        if (c.by === 'research' && !c.src?.length) bad.push(c.id + ' claims research with no source');
        for (const z of [c.a, c.b]) if (z && !POSES[z[0]]) bad.push(c.id + ' has no pose ' + z[0]);
      }
      for (const x of [...CARDS, ...LESSONS]) for (const k of x.src || []) if (!SRC[k]) bad.push('missing source ' + k);
      for (const w of WORKOUTS) for (const [id] of w.ex) if (L[id]?.st === undefined) bad.push(w.id + ' uses ' + id);
      if (new Set(CARDS.map((c) => c.id)).size !== CARDS.length) bad.push('two cards share an id');
      return bad;
    });
    check('cards are complete and sourced: ' + cards.slice(0, 5).join('; '), cards.length === 0);
    check('lift and move data is consistent: ' + out.bad.slice(0, 5).join('; '), out.bad.length === 0);
    check(`there are lifts and moves to show (${out.lifts}, ${out.moves})`, out.lifts > 30 && out.moves > 300);
    await ctx.close();
  },

  /* odd input and edge cases found in code review */
  async edges(browser, check) {
    const { ctx, page, tap, tab, saved, text } = await open(browser, check);
    const backup = await page.evaluate(() => {
      const s = JSON.parse(localStorage['heft:state']);
      s.plan.A.ex.unshift(['front_squat', 3]);
      s.tests.push({ id: 'x1', t: 1, kind: '<img id=planted src=x>', m: 2000, sec: 500 });
      s.unit = '<b>';
      return JSON.stringify(s);
    });
    await tab('more');
    await tap('sheet', 'restore');
    await page.fill('#fJson', backup);
    await tap('restore');
    await tap('replaceLog');
    await page.waitForSelector('#toast:not([hidden])');
    let s = await saved();
    check(
      'a restored backup drops lifts this version does not have',
      !s.plan.A.ex.some((e) => e[0] === 'front_squat') && s.plan.A.ex.length > 0,
    );
    check(
      'a restored backup keeps only allowed choices',
      s.unit === 'lb' && s.tests.every((t) => ['2k', '30 min', '6k', '5k', '500 m'].includes(t.kind)),
    );
    await tab('progress');
    await tap('pg', 'e');
    check('nothing in a backup is treated as markup', (await page.locator('#planted').count()) === 0);
    await page.reload();
    await page.waitForSelector('#view .scr');
    check('the app opens again after a restore', (await page.locator('#view [data-a=start]').count()) === 1);

    await tap('sheet', 'weigh', '#view');
    await page.fill('#fDate', '');
    await page.fill('#fW', '185');
    await tap('addW');
    check('an empty date means today', Math.abs((await saved()).weight.at(-1).t - Date.now()) < 60000);

    await tap('pick', 'A', '#view');
    await tap('sel', 'p1', '#view');
    await tap('start', undefined, '#view');
    await page.waitForSelector('#run h2');
    await tap('note', undefined, '#run');
    await page.fill('#fNote', 'use straps');
    await tap('setNote');
    check('a note shows on the lift', (await text('#run .field')).includes('use straps'));
    await tap('note', undefined, '#run');
    check('the note sheet opens with that note', (await page.inputValue('#fNote')) === 'use straps');
    await page.fill('#fNote', '');
    await tap('setNote');
    check('an emptied note goes away', !(await text('#run .field')).includes('use straps'));

    await tap('log', undefined, '#run');
    await tap('swap', undefined, '#run');
    await page.locator('#sheet [data-a=doSwap]').first().click();
    check(
      'swapping part-way closes the old lift for a partner too',
      await page
        .locator('#run .steps button')
        .first()
        .evaluate((b) => b.classList.contains('d')),
    );
    await ctx.close();
  },

  /* what Heft suggests, and the words that go with it, from histories that are easy to misread */
  async rules(browser, check) {
    const { ctx, page } = await open(browser, check);
    const out = await page.evaluate(async () => {
      const { decide, explain, setLine, setTable, effort, occurrences } = await import('/js/log.js'),
        { L } = await import('/js/lifts.js');
      const D = 864e5,
        N = Date.now(),
        load = (w) => w + ' lb',
        tools = { start: () => 50, down: (w) => Math.round((w * 0.9) / 5) * 5, up: (w) => w + 5 };
      const ex = (id, sets, more) => ({
          id,
          n: 3,
          sets: { me: sets.map(([w, r, e = null]) => ({ w, r, e })) },
          ...more,
        }),
        on = (d, list, more) => ({ id: 'd' + d, t: N - d * D, ex: list, ...more }),
        x3 = (w, r, e) => [0, 1, 2].map(() => [w, r, e]),
        ask = (e, log, more) => {
          const d = decide({ log, p: 'me', e, lift: L[e], now: N, tools, ...more });
          return { ...d, ...explain(d, L[e], load) };
        };
      const miss = (d) => on(d, [ex('squat', x3(155, 2))]);
      const two = ex('squat', x3(100, 5));
      two.sets.p1 = two.sets.me.slice(0, 2);
      return {
        uniform: ask('bench', [
          on(5, [
            ex('bench', [
              [115, 8, 2],
              [115, 7, 1],
              [115, 6, 1],
            ]),
          ]),
        ]),
        peak: ask('squat', [
          on(5, [
            ex('squat', [
              [90, 7],
              [95, 10],
              [85, 6],
            ]),
          ]),
        ]),
        blank: ask('bench', [on(5, [ex('bench', x3(115, 12))])]),
        zero: ask('bench', [
          on(5, [
            ex('bench', [
              [115, 12],
              [115, 12, 0],
              [115, 12, 2],
            ]),
          ]),
        ]),
        plank: ask('plank', [on(5, [ex('plank', x3(0, 30, 2))])]),
        stopped: ask('bench', [on(5, [ex('bench', [[115, 12]], { n: 1, of: 3, closed: true })])]),
        swapped: ask('db_bench', [
          on(5, [
            ex('bench', [[115, 12]], { n: 1, closed: true }),
            ex(
              'db_bench',
              [
                [40, 12],
                [40, 12],
              ],
              { n: 2 },
            ),
          ]),
        ]),
        twice: ask('squat', [on(5, [ex('squat', x3(155, 2)), ex('squat', x3(155, 2))])]),
        again: ask('squat', [miss(5), miss(9)]),
        broken: ask('squat', [miss(5), on(7, [ex('squat', [[155, 2]])]), miss(9)]),
        other: ask('squat', [miss(5), on(7, [ex('bench', x3(100, 8))]), miss(9)]),
        eased: ask('squat', [miss(5), on(7, [ex('squat', x3(140, 5))], { light: true }), miss(9)]),
        after: ask('squat', [on(2, [ex('squat', x3(140, 5))], { light: true }), miss(5), miss(9)]),
        away: ask('squat', [on(30, [ex('squat', x3(155, 8))])]),
        both: ask('squat', [on(30, [ex('squat', x3(155, 8))])], { light: true }),
        knee: ask('squat', [on(5, [ex('squat', x3(155, 5))])], { light: true, report: { t: N - 5 * D } }),
        me: ask('squat', [on(5, [two])]),
        p1: ask('squat', [on(5, [two])], { p: 'p1' }),
        seen: occurrences([on(5, [ex('squat', x3(1, 1)), ex('squat', x3(1, 1))])], 'me', 'squat')[0].xs.length,
        line: setLine(
          [
            { w: 185, r: 6 },
            { w: 205, r: 5 },
            { w: 205, r: 4 },
          ],
          L.deadlift,
          load,
        ),
        table: setTable([{ w: 0, r: 30, e: 9 }], L.plank, load),
        efforts: ['x', 99, -3, 2.5, null, undefined, 0, 1, 4].map(effort),
      };
    });
    const text = (o) => o.line + ' ' + o.why;
    check(
      'a uniform load: the lowest set plus one, in the words of the brief',
      out.uniform.w === 115 &&
        out.uniform.r === 7 &&
        out.uniform.line === 'Try for seven reps in each set at 115 lb.' &&
        out.uniform.why ===
          'Last time, you completed at least six reps in each set. Heft added one to that number to suggest today’s target.',
    );
    check(
      'three weights: you choose, and nothing claims ten on every set',
      out.peak.manual && out.peak.line.startsWith('You used three weights') && !/ten|10/.test(text(out.peak)),
    );
    check(
      'no effort recorded: the reps are named as the basis',
      out.blank.code === 'up' &&
        out.blank.why.includes('based only on what you completed') &&
        !/ready/.test(text(out.blank)),
    );
    check(
      'one zero holds the weight and says why',
      out.zero.w === 115 &&
        out.zero.why ===
          'You rated two of three sets. On one, you felt you couldn’t do another rep, so Heft kept the weight the same.',
    );
    check(
      'a timed hold speaks in seconds and has no weight',
      out.plank.r === 35 && !/lb|weight|reps/.test(text(out.plank)),
    );
    check('an unfinished exercise changes nothing', out.stopped.manual && out.swapped.manual);
    check('the same exercise twice is one session, not two misses', out.twice.manual && out.seen === 2);
    check('two clear misses in a row reduce the weight', out.again.code === 'reduce' && out.again.w === 140);
    check(
      'an unfinished session between two misses breaks the run',
      out.broken.code === 'miss' && out.broken.w === 155,
    );
    check('a session without the exercise does not', out.other.code === 'reduce');
    check('a lighter week between two misses breaks the run', out.eased.code === 'miss' && out.eased.w === 155);
    check('a lighter week after them is not followed by a second reduction', out.after.w === 155);
    check(
      'time away or a lighter week: one of them, never both',
      out.away.w === 140 && out.both.w === 140 && !/three weeks/.test(text(out.both)),
    );
    check(
      'an open knee report outranks a lighter week and gives no target',
      out.knee.code === 'report' && out.knee.manual,
    );
    check('partners are judged on their own sets', out.me.code === 'add' && out.p1.manual);
    check('each set keeps its own weight', out.line === '185 lb × 6, 205 lb × 5, 205 lb × 4');
    check('an unknown answer shows as a dash', out.table.includes('\u2014') && !out.table.includes('Weight'));
    check('only real answers count', JSON.stringify(out.efforts) === '[null,null,null,null,null,null,0,1,4]');
    await ctx.close();
  },

  /* nothing is invented, lost or replaced by surprise */
  async records(browser, check) {
    const { ctx, page, tap, tab, saved, text } = await open(browser, check);
    const D = 864e5,
      now = Date.now(),
      sets = (...e) => e.map((v) => ({ w: 50, r: 9, ...(v === undefined ? {} : { e: v }) }));
    const old = {
      v: 2,
      unit: 'lb',
      days: 3,
      people: [{ id: 'me', name: 'You' }],
      plan: (await saved()).plan,
      knee: { rdl: now - 5 * D + 1000 },
      cues: { squat: 'Sit down between your heels.' },
      log: [
        {
          id: 'aaaa1',
          t: now - 5 * D,
          end: now - 5 * D + 3e6,
          plan: 'B',
          name: 'One',
          who: ['me', 'zz'],
          rpe: 7,
          ex: [
            {
              id: 'rdl',
              n: 3,
              sets: { me: sets(null, 0, 1), zz: sets(2) },
              cues: [{ p: 'me', c: 'Finish standing tall' }],
            },
            { id: 'squat', n: 3, sets: { me: sets(4, 'x', 99) } },
          ],
        },
        {
          id: 'aaaa2',
          t: now - 9 * D,
          end: now - 9 * D + 3e6,
          plan: 'B',
          name: 'Two',
          who: ['me'],
          ex: [{ id: 'squat', n: 3, sets: { me: sets(undefined, 2, 2) } }],
        },
      ],
      cardio: [
        { id: 'c', t: now, type: 'Run', min: 20, rpe: 'x' },
        { id: 'd', t: now, type: 'Run', min: 20 },
        { id: 'e', t: now, type: 'Run', min: 20, rpe: 4 },
      ],
      act: {
        id: 'act1',
        t: now,
        plan: 'B',
        name: 'Now',
        who: ['me'],
        ex: [{ id: 'squat', n: 3, sets: { me: sets(0) } }],
        i: 0,
        p: 'me',
        w: 50,
        r: 8,
        rest: { me: now + 6e4 },
        open: false,
      },
      tests: [],
      weight: [],
    };
    /* compare first: cancelling, and nonsense, change nothing */
    const paste = async (v) => {
      await tab('more');
      await tap('sheet', 'restore', '#view');
      await page.fill('#fJson', typeof v === 'string' ? v : JSON.stringify(v));
      await tap('restore');
    };
    const before = JSON.stringify((await saved()).log);
    await paste('{"nope":1}');
    check('nonsense is refused and nothing changes', JSON.stringify((await saved()).log) === before);
    await page.locator('#sheet [data-a=close]').click();
    await paste(old);
    check(
      'a backup is compared with the log before anything happens',
      (await text('#sheet')).includes('Workouts') && JSON.stringify((await saved()).log) === before,
    );
    await tap('cancelNew');
    check('cancelling keeps the log', JSON.stringify((await saved()).log) === before);
    /* a phone with no room */
    await paste(old);
    await page.evaluate(() => {
      window.realSet = Storage.prototype.setItem;
      Storage.prototype.setItem = () => {
        throw new DOMException('full', 'QuotaExceededError');
      };
    });
    await tap('replaceLog');
    check(
      'with no room for a copy, it says so and offers a backup',
      (await page.locator('#sheet [data-a=backup]').count()) === 1,
    );
    await tap('replaceLog');
    check(
      'the message is visible over the open sheet',
      await page.evaluate(() => document.querySelector('#toast').matches(':popover-open')),
    );
    check('a failed write leaves the stored log alone', JSON.stringify((await saved()).log) === before);
    check('and does not claim success', (await text('#toast')).includes('nothing has changed'));
    await page.evaluate(() => (Storage.prototype.setItem = window.realSet));
    await page.locator('#sheet [data-a=cancelNew]').click();
    check(
      'the log in use is still the old one',
      !(await page.locator('#sheet[open]').count()) && (await saved()).log.length > 2,
    );

    await paste(old);
    await tap('replaceLog');
    const look = async (when) => {
      const s = await saved(),
        e = (i, j, p = 'me') => JSON.stringify(s.log[i].ex[j].sets[p].map((q) => q.e));
      check(
        when + ': blank, zero and rated sets stay distinct',
        e(0, 0) === '[null,0,1]' && e(0, 1) === '[4,null,null]' && e(1, 0) === '[null,2,2]',
      );
      check(when + ': session effort is kept or absent, never filled in', s.log[0].rpe === 7 && !('rpe' in s.log[1]));
      check(
        when + ': cardio effort is kept or unknown',
        JSON.stringify(s.cardio.map((c) => c.rpe)) === '[null,null,4]',
      );
      check(when + ': a forgotten partner keeps their sets', e(0, 0, 'zz') === '[2]' && s.gone[0].id === 'zz');
      check(
        when + ': an old knee report is open',
        s.reports.length === 1 && s.reports[0].e === 'rdl' && !s.reports[0].end,
      );
      check(when + ': the workout in progress is there', s.act.ex[0].sets.me[0].e === 0);
      return s;
    };
    await look('restored');
    await page.reload();
    await page.waitForSelector('#view .scr');
    const again = await look('reopened');
    await paste(again);
    await tap('replaceLog');
    await look('exported and restored');
    check('a blank cardio rating never says you worked hard', !(await text('#view')).includes('out of 10'));
    await tab('more');
    await tap('goBack');
    await tap('replaceLog');
    check('the log from before can be brought back', (await saved()).log.length === 2 && (await saved()).v === 3);

    /* the knee report */
    await page.evaluate(() => {
      const s = JSON.parse(localStorage['heft:state']);
      s.act = null;
      s.plan.B.ex = [
        ['rdl', 3],
        ['squat', 3],
      ];
      s.pick = 'B';
      s.lightUntil = Date.now() + 864e5;
      localStorage['heft:state'] = JSON.stringify(s);
    });
    await page.reload();
    await page.waitForSelector('#view .scr');
    await tap('start', undefined, '#view');
    const gym = () => text('#run');
    check(
      'a knee report comes before any target, plates or warm-up, even in a lighter week',
      (await gym()).includes('You reported knee discomfort during this exercise last time.') &&
        !/Warm up with|Each side/.test(await gym()) &&
        (await page.locator('#run [data-a=log]').count()) === 0,
    );
    check('the old camera remark does not come back', !(await gym()).includes('Finish standing tall'));
    await tap('ack', undefined, '#run');
    check(
      'having seen it, you choose the weight',
      (await page.locator('#run [data-a=own]').count()) >= 1 && (await page.locator('#run [data-a=log]').count()) === 0,
    );
    await page.locator('#run [data-a=own]').first().click();
    await tap('log', undefined, '#run');
    await tap('go', '1', '#run');
    check('a reminder saved in Learn still shows', (await gym()).includes('Sit down between your heels.'));
    await tap('end', undefined, '#run');
    check('the finish screen asks nothing', (await page.locator('#run [data-a=rpe]').count()) === 0);
    await tap('done', undefined, '#run');
    check(
      'training again does not close the report',
      !(await saved()).reports[0].end && !('rpe' in (await saved()).log.at(-1)),
    );
    await tap('pick', 'B', '#view');
    await tap('start', undefined, '#view');
    check('and it is shown again next time', (await page.locator('#run [data-a=ack]').count()) === 1);
    await tap('report', undefined, '#run');
    await tap('settle');
    check(
      'only you can close it, and it stays in the history',
      !!(await saved()).reports[0].end && (await page.locator('#run [data-a=ack]').count()) === 0,
    );
    await tap('end', undefined, '#run');
    await tap('done', undefined, '#run');

    /* sample training and your own */
    await page.evaluate(() => localStorage.clear());
    await page.reload();
    await page.waitForSelector('#view .scr');
    await page.evaluate(() => {
      const s = JSON.parse(localStorage['heft:state']);
      s.log.push({ ...s.log[0], id: 'mine1', sample: undefined, t: Date.now() });
      localStorage['heft:state'] = JSON.stringify(s);
    });
    await page.reload();
    await page.waitForSelector('#view .scr');
    await tab('progress');
    check('sample training is named on Progress', (await text('#view h1')) === 'Sample training');
    await tab('today');
    await tap('sheet', 'fresh', '#view');
    await tap('fresh');
    const mine = await saved();
    check(
      'leaving the sample keeps what you logged yourself',
      mine.log.length === 1 && mine.log[0].id === 'mine1' && !mine.weight.length && !mine.sample,
    );

    /* removing a partner */
    await tab('more');
    check(
      'a partner with sets is still listed',
      mine.people.length === 1 || (await page.locator('[data-a=rmAsk]').count()) >= 1,
    );
    while (await page.locator('#view [data-a=rmAsk]').count()) {
      await page.locator('#view [data-a=rmAsk]').first().click();
      await page.locator('#sheet [data-a=rmPerson]').click();
    }
    const sum = (s) => Object.keys(s.log[0].ex[0].sets).length;
    await page.reload();
    await page.waitForSelector('#view .scr');
    check(
      'removing a partner keeps their sets after reopening',
      sum(await saved()) === sum(mine) && (await saved()).people.length === 1,
    );
    await ctx.close();
  },

  /* the phone's back button closes one screen at a time, and never leaves the app while something is open */
  async back(browser, check) {
    const { ctx, page, tap, tab, saved, text } = await open(browser, check);
    const depth = () => page.evaluate(() => history.state?.heft || 0),
      wait = () => page.waitForTimeout(120),
      top = () => page.innerText('#page .top b'),
      shown = (id) => page.locator(id).isVisible(),
      at = async (n, what) => {
        await wait();
        /* the browser steps back in its own time, so give it up to three seconds */
        for (let i = 0; i < 20 && (await depth()) !== n; i++) await wait();
        const d = await depth();
        check(`${what}: ${n} to go back through (${d})`, d === n);
      },
      back = async () => {
        await page.evaluate(() => history.back());
        await wait();
      },
      on = (name) => page.locator(`nav [data-v=${name}][aria-current]`).count();
    await at(0, 'Today');

    for (const t of ['plan', 'learn', 'progress', 'more']) await tab(t);
    await at(1, 'after visiting every tab');
    await back();
    check('back from a tab goes to Today', (await text('#view')).includes('Start') && page.url().startsWith(BASE));
    await at(0, 'Today again');

    /* the calendar, and a sheet over it */
    await tab('plan');
    await tap('pv', 'm');
    await tap('pv', 'w');
    await page.locator('#view .cols button').nth(6).click();
    await tap('day', undefined, '#view .picked');
    await at(3, 'a day in the calendar');
    await back();
    check('back closes the day', !(await shown('#sheet')) && (await page.locator('#view .cols button').count()) === 7);
    await back();
    check(
      'then returns to the sessions',
      (await page.locator('#view .cols').count()) === 0 && (await page.locator('#view [data-a=pt]').count()) > 0,
    );
    await back();

    /* a sheet closed by its own button or by the browser leaves nothing behind */
    await tap('sheet', 'cardio');
    await at(1, 'a sheet');
    await page.locator('#sheet [data-a=close]').click();
    await at(0, 'a closed sheet');
    await tap('sheet', 'cardio');
    await page.keyboard.press('Escape');
    await at(0, 'a sheet the browser closed');

    /* pages in Learn, one at a time, returning to the same place */
    await tab('learn');
    await tap('lbrowse');
    await page.locator('#page [data-a=lgroup]').nth(1).click();
    const group = await top();
    await page.evaluate(() => (document.querySelector('#page').scrollTop = 120));
    const scrolled = await page.evaluate(() => document.querySelector('#page').scrollTop);
    /* clicked in the page, because Playwright would scroll the list first */
    await page.evaluate(() => [...document.querySelectorAll('#page [data-a=lcard]')].at(-1).click());
    await tap('lmore');
    await at(4, 'a card in a group');
    await back();
    check('back from a card returns to its group', (await top()) === group);
    check(
      'at the same place in the list',
      scrolled > 0 && (await page.evaluate(() => document.querySelector('#page').scrollTop)) === scrolled,
    );
    await back();
    check('then to Browse', (await top()) === 'Browse');
    await back();
    check('then to Learn', !(await shown('#page')) && (await page.locator('#view .hero').count()) === 1);
    for (const [a, n] of [
      ['lgal', 'lwork'],
      ['ldeck', 'lnext'],
      ['latlas', 'lsee'],
      ['llist', 'lles'],
      ['mlib', 'mrun'],
    ]) {
      await tap('lbrowse');
      await tap(a, undefined, '#page');
      await page.waitForFunction(() => document.querySelector('#page .top b').innerText !== 'Browse');
      const name = await top();
      await page.locator(`#page [data-a=${n}]`).first().click();
      await wait();
      await back();
      if (a === 'ldeck') check('back from the movements returns to Browse', (await top()) === 'Browse');
      else {
        check(`back from ${n} returns to ${name}`, (await top()) === name);
        await back();
        check(`and then to Browse from ${name}`, (await top()) === 'Browse');
      }
      await back();
      await at(1, 'Learn after ' + a);
    }
    await tap('lbrowse');
    await tap('lgal', undefined, '#page');
    await tap('lx');
    await at(1, 'Learn after closing two pages at once');
    await back();

    /* a warm-up opened from Today, finished, then another chosen */
    await tap('mrun', 'lift', '#view');
    await page.waitForSelector('#mrun');
    await at(1, 'a warm-up');
    await back();
    check('back from a warm-up goes to Today', !(await shown('#page')));
    await tap('mrun', 'after', '#view');
    await page.waitForSelector('#mrun');
    for (let i = 0; i < 40 && (await page.locator('#page [data-a=mnext]').count()); i++) await tap('mnext');
    await tap('mlib', undefined, '#page');
    await page.waitForSelector('#page [data-a=mrun]');
    await at(1, 'another routine after a finished one');
    await back();
    check('back does not start the finished routine again', !(await shown('#page')));

    /* the gym: back keeps the workout */
    await tap('start', undefined, '#view');
    await tap('log');
    await tap('sheet', 'more', '#run');
    await at(2, 'a sheet at the gym');
    await back();
    check('back closes the sheet and stays at the gym', !(await shown('#sheet')) && (await shown('#run')));
    await tap('end');
    await at(2, 'the finish screen');
    await back();
    check('back from the finish screen returns to the workout', (await saved()).act.open && !(await saved()).act.fin);
    await back();
    const act = (await saved()).act;
    check(
      'back from the gym keeps the workout and its sets',
      !(await shown('#run')) && act && !act.open && act.ex[0].sets.me.length === 1,
    );
    await at(0, 'Today with a workout in progress');

    /* opened again partway through a workout */
    await tap('resume');
    await at(1, 'the workout again');
    await page.reload();
    await page.waitForSelector('#run .field');
    await page.locator('#run .field').click({ position: { x: 4, y: 4 } });
    await at(1, 'the workout after reopening');
    await back();
    check('back after reopening goes to Today', !(await shown('#run')) && (await shown('#view')));
    await tap('resume');
    await tap('end');
    await tap('done');
    await at(0, 'after finishing');
    await ctx.close();
  },

  /* the rules in schedule.js, without a screen. 4 January 2027 is a Monday. */
  async schedule(browser, check) {
    const { ctx, page } = await open(browser, check);
    const out = await page.evaluate(async () => {
      const c = await import('/js/schedule.js'),
        at = (d, m = 0) => +new Date(2027, m, d, 12),
        make = (o = {}) => ({ days: 3, plan: { A: {}, B: {}, C: {} }, log: [], dates: {}, hours: {}, times: {}, ...o }),
        week = (S, d = 4) => Array.from({ length: 7 }, (_, i) => c.planOn(S, at(d + i)) || '-').join(''),
        done = (k, t) => ({ plan: k, t }),
        out = {};
      /* one session given a day leaves the others their turns */
      let S = make();
      c.setWeekday(S, 'A', at(5), '', at(5));
      S.log.push(done('A', at(5)));
      out.others = c.nextUp(S, at(6)).k;
      S.log.push(done('B', at(6)));
      out.third = c.nextUp(S, at(7)).k;
      S.log.push(done('C', at(7)));
      out.then = c.nextUp(S, at(8));
      /* today's plan comes before a session with no day */
      out.today = c.nextUp(S, at(12)).k;
      /* two days, then three */
      S = make({ days: 2, week: { A: 2, B: 5 } });
      S.days = 3;
      out.gained = [c.unplaced(S).join(), c.nextUp(S, at(4)).k];
      /* a hidden third session cannot share a day */
      S = make({ days: 2, week: { A: 1, B: 3, C: 5 } });
      c.setWeekday(S, 'B', at(8), '', at(4));
      S.days = 3;
      out.hidden = [week(S), c.unplaced(S).join()];
      /* there and back again leaves nothing behind */
      S = make({ week: { A: 1, B: 3 }, hours: { A: '18:00' } });
      c.setDate(S, 'B', at(11), '07:00', at(5));
      out.traded = week(S, 11);
      c.setDate(S, 'A', at(11), '18:00', at(5));
      out.back = [week(S, 11), Object.keys(S.dates).length + Object.keys(S.times).length];
      c.setWeekday(S, 'A', at(5), '', at(5));
      out.moved = week(S, 11);
      /* a day chosen twice, a rest day, and a one-off workout */
      S = make({ week: { A: 1, B: 3, C: 5 } });
      S.plan.X = {};
      c.setDate(S, 'X', at(6), '', at(4));
      out.oneOff = week(S);
      c.dropOneOff(S);
      c.setDate(S, '-', at(4), '', at(4));
      out.rest = [week(S), week(S, 11)];
      /* any changes in any order: no session twice in a usual week, no two on one day, no idle entries */
      let seed = 7;
      const pick = (n) => (seed = (seed * 48271) % 2147483647) % n;
      out.odd = 0;
      for (let run = 0; run < 300; run++) {
        S = make({ days: 2 + pick(2) });
        for (let i = 0; i < 12; i++) {
          if (!pick(6)) S.days = 5 - S.days;
          const k = [...c.order(S), '-'][pick(S.days + 1)],
            t = at(4 + pick(28));
          (pick(2) ? c.setWeekday : c.setDate)(S, k, t, ['', '07:00', '18:30'][pick(3)], at(4));
          if ((c.planOn(S, t) || '-') !== k) out.odd++;
          const v = Object.values(S.week || {});
          if (new Set(v).size !== v.length) out.odd++;
          if (!c.nextUp(S, at(4)).k) out.odd++;
        }
      }
      /* the clocks change on 14 March 2027 */
      out.clocks =
        Array.from({ length: 7 }, (_, i) => c.iso(c.dayAt(c.monday(at(14, 2)), i))).join() ===
        '2027-03-08,2027-03-09,2027-03-10,2027-03-11,2027-03-12,2027-03-13,2027-03-14';
      return out;
    });
    check('sessions with no day still come up', out.others === 'B' && out.third === 'C');
    check('then the next planned day', out.then.k === 'A' && out.then.why === 'later' && out.today === 'A');
    check('a third session is offered when you add a day', out.gained.join() === 'C,C');
    check(`a hidden session gives up its day (${out.hidden})`, out.hidden.join() === 'A---B--,C');
    check(`two sessions trade for one week (${out.traded})`, out.traded === 'B-A----');
    check(`and trading back leaves nothing behind (${out.back})`, out.back.join() === 'A-B----,0');
    check(`so a later weekly change is clean (${out.moved})`, out.moved === '-AB----');
    check('a one-off can have a date and give it up', out.oneOff === 'A-X-C--');
    check('a rest day is for that date only', out.rest.join() === '--B-C--,A-B-C--');
    check(`any order of changes keeps the week sound (${out.odd})`, out.odd === 0);
    check('a change of clocks moves nothing', out.clocks);
    await ctx.close();
  },

  /* the sounds: what each one tells you, that none is too loud or lost on a phone, and when they play */
  async sound(browser, check) {
    const { ctx, page, tap, tab, saved, text } = await open(browser, check, [360, 640]);
    const m = await page.evaluate(async () => {
      const S = await import('/js/sound.js'),
        rate = 22050,
        out = {};
      const render = async (put, secs = 2.5) => {
        const c = new OfflineAudioContext(2, rate * secs, rate);
        put(c, S.desk(c));
        return (await c.startRendering()).getChannelData(0);
      };
      const facts = (x) => {
        let peak = 0,
          last = 0;
        for (const v of x) peak = Math.max(peak, Math.abs(v));
        for (let i = 0; i < x.length; i++) if (Math.abs(x[i]) > peak / 50) last = i;
        return { peak, long: last / rate, end: Math.abs(x[x.length - 1]) };
      };
      /* how strong one pitch is, between two times */
      const at = (x, f, from, to) => {
        let a = 0,
          b = 0;
        for (let i = Math.floor(from * rate); i < to * rate; i++) {
          a += x[i] * Math.cos((2 * Math.PI * f * i) / rate);
          b += x[i] * Math.sin((2 * Math.PI * f * i) / rate);
        }
        return Math.hypot(a, b);
      };
      for (const k in S.CUES)
        out[k] = facts(
          await render((c, d) =>
            S.CUES[k](c, d, 0.02, k === 'workout' ? { sets: [{ at: 1, h: 0.5, x: 0 }] } : undefined),
          ),
        );
      /* the note after the plate, for three, two, one and no sets left */
      const ladder = [];
      for (const left of [3, 2, 1, 0]) {
        const x = await render((c, d) => S.CUES.set(c, d, 0.02, { left }));
        const notes = [5, 6, 7, 8].map((n) => at(x, S.pitch(n), 0.2, 0.5));
        ladder.push(notes.indexOf(Math.max(...notes)) + 5);
      }
      const ring = [];
      for (const kg of [5, 40, 160]) ring.push(facts(await render((c, d) => S.CUES.weight(c, d, 0.02, kg))).long);
      const tune = S.tuneOf(
        [
          { id: 'a', sets: { me: [{ w: 100 }, { w: 100 }], p: [{ w: 5 }] } },
          { id: 'b', sets: { me: [{ w: 0 }] } },
        ],
        'me',
        (i) => ({ a: 'legs', b: 'pull' })[i],
      );
      const long = Array.from({ length: 48 }, (_, i) => ({ at: 1, h: 0.5, x: Math.floor(i / 3) }));
      const whole = facts(await render((c, d) => S.CUES.workout(c, d, 0.02, { sets: long, best: true }), 10));
      const bed = facts(await render((c, d) => S.bed(c, d, 0.1, 9), 10));
      return { out, ladder, ring, tune, whole, bed };
    });
    for (const [k, f] of Object.entries(m.out)) {
      check(
        `${k} can be heard, does not distort and ends (${JSON.stringify(f)})`,
        f.peak > 0.01 && f.peak < 1 && f.end < 0.003,
      );
    }
    const loud = (k) => m.out[k].peak;
    check(
      'touch sounds are quieter than cues',
      ['tab', 'open', 'shut', 'weight', 'reps', 'end'].every((k) => loud(k) < loud('set') / 2),
    );
    check('the end of a rest is the loudest cue in a set', loud('go') >= loud('beat') * 2 && loud('go') > loud('soon'));
    check(`the notes walk down to home (${m.ladder})`, m.ladder.join() === '8,7,6,5');
    check(`heavier rings longer (${m.ring})`, m.ring[0] < m.ring[1] && m.ring[1] < m.ring[2]);
    check(
      'a workout becomes one note for each of your sets',
      m.tune.length === 3 && m.tune[0].at < m.tune[2].at && m.tune[0].h > m.tune[2].h,
    );
    check(`even a long workout plays in under eight seconds (${m.whole.long})`, m.whole.long < 8);
    check('the bed under a rest stays far below the cues', m.bed.peak < loud('set') / 3);

    /* in the app */
    const heard = () => page.evaluate(async () => (await import('/js/sound.js')).heard.splice(0));
    const names = (h) => h.map((x) => x[0]);
    await heard();
    await tap('start', undefined, '#view');
    check('starting is heard', names(await heard()).includes('start'));
    /* let the first exercise be one that can be logged straight away */
    if (await page.locator('#run [data-a=choose], #run [data-a=own]').count())
      await page.locator('#run [data-a=own]').first().click();
    const n = (await saved()).act.ex[0].n;
    await tap('w', '1');
    await tap('r', '1');
    check('weight is metal and reps are wood', names(await heard()).join() === 'weight,reps');
    await tap('log');
    let h = await heard();
    check('a set says how many are left', h[0][0] === 'set' && h[0][1].left === n - 1 && h[0][1].kg > 0);
    await tap('e', '3');
    h = await heard();
    check('reps left are heard as a number', h[0][0] === 'spare' && h[0][1] === 3);
    await page.evaluate(() => {
      const s = JSON.parse(localStorage['heft:state']);
      s.act.rest.me = Date.now() + 1500;
      localStorage['heft:state'] = JSON.stringify(s);
    });
    await page.reload();
    await page.waitForSelector('#run .field');
    check('the question about reps left survives a reload', (await page.locator('#run [data-a=e]').count()) === 5);
    await page.waitForSelector('#rst', { state: 'detached' });
    check('the end of a rest is played even if it could not be prepared', names(await heard()).includes('go'));
    await tap('end');
    h = await heard();
    check(
      'finishing plays your workout back',
      h.some((x) => x[0] === 'workout' && x[1].sets.length === 1),
    );
    await page.locator('#run [data-a=replay]').click();
    check('and it can be heard again', names(await heard()).includes('workout'));
    await tap('done');
    /* the setting */
    await tab('more');
    await tap('sheet', 'sounds');
    await tap('hear', '0');
    check('the list plays examples', names(await heard()).filter((x) => x === 'set').length === 3);
    await tap('close', undefined, '#sheet');
    await tap('sound', 'cues');
    await heard();
    await tab('today');
    check('cues only leaves out the touch sounds', !(await heard()).length && (await saved()).sound === 'cues');
    await tab('more');
    await tap('sound', '');
    await heard();
    await tab('today');
    await tap('start', undefined, '#view');
    check('off is silent, and stays off', !(await heard()).length && (await saved()).sound === false);
    await page.reload();
    await page.waitForSelector('#run .field');
    check('after reopening too', (await saved()).sound === false && !names(await heard()).length);
    await ctx.close();
  },

  /* faults found by an adversarial review of 0.14.5, and the training rules that changed with them */
  async faults(browser, check) {
    /* two actions or sheets with one name: the later one silently wins */
    const src = fs.readFileSync(path.join(ROOT, 'js/app.js'), 'utf8');
    for (const start of ['const ACT = {', 'SH = {']) {
      const from = src.indexOf(start),
        keys = [...src.slice(from, src.indexOf('\n};', from)).matchAll(/^ {2}(\w+):/gm)].map((x) => x[1]);
      check(`no name is used twice in ${start}`, keys.length > 20 && new Set(keys).size === keys.length);
    }
    const { ctx, page, tap, tab, saved, text } = await open(browser, check, [400, 860]);
    const put = async (code, when) => {
      if (when) await page.clock.setFixedTime(when);
      await page.evaluate((code) => {
        const s = JSON.parse(localStorage['heft:state']);
        Object.assign(s, {
          sample: false,
          log: [],
          cardio: [],
          tests: [],
          reports: [],
          act: null,
          pick: null,
          dates: {},
          week: undefined,
          lightUntil: 0,
        });
        delete s.plan.X;
        new Function('s', code)(s);
        localStorage['heft:state'] = JSON.stringify(s);
      }, code);
      await page.reload();
      await page.waitForSelector('#view .scr');
    };
    const day = (d, h = 9) => new Date(2027, 0, d, h),
      week = 's.days = 3; s.week = { A: 1, B: 3, C: 5 };',
      sets = (w, r, n = 3) => JSON.stringify(Array.from({ length: n }, () => ({ w, r, e: 2 }))),
      log = (d, plan, e, sets, more = '') =>
        `s.log.push({ id: 'l' + s.log.length, t: ${+day(d)}, end: ${+day(d, 10)}, plan: '${plan}', name: '${plan === 'X' ? 'Hotel' : 'Day'}', who: ['me'], ex: [{ id: '${e}', n: 3, sets: { me: ${sets} } }]${more} });`;
    const target = async (e) => {
      await page.evaluate((e) => {
        const s = JSON.parse(localStorage['heft:state']);
        s.plan.B.ex = [[e, 3]];
        s.pick = 'B';
        localStorage['heft:state'] = JSON.stringify(s);
      }, e);
      await page.reload();
      await page.waitForSelector('#view .rowl .n');
      return (await text('#view .rowl .n')).replace(/\s+/g, ' ');
    };

    /* deleting asks first */
    await put(log(4, 'A', 'rdl', sets(50, 8)), day(5));
    await tab('plan');
    await tap('pv', 'm');
    await tap('calDay', '2027-01-04');
    await page.locator('#view .picked [data-a=open]').click();
    await tap('delAsk');
    check(
      'deleting a workout asks first',
      (await saved()).log.length === 1 && (await text('#sheet')).includes('Delete this workout?'),
    );
    await tap('del');
    check('and then deletes it', (await saved()).log.length === 0);

    /* a one-off stays a one-off after it leaves the plan */
    await put(week + log(4, 'X', 'rdl', sets(50, 8)), day(5));
    await page.reload();
    await tap('pick', 'A');
    check(
      'history does not change when a one-off is removed',
      (await page.evaluate(() => JSON.parse(localStorage['heft:state']).log[0].plan)) === 'X',
    );

    /* a full phone */
    await put('', day(5));
    await tap('start', undefined, '#view');
    await tap('log');
    await page.evaluate(() => {
      window.keep = Storage.prototype.setItem;
      Storage.prototype.setItem = () => {
        throw new Error('full');
      };
    });
    await tap('end');
    await tap('done');
    check(
      'a workout that cannot be stored stays open, with a copy to keep',
      (await text('#sheet')).includes('could not save') &&
        (await page.locator('#sheet textarea').inputValue()).includes('"act":{'),
    );
    await page.evaluate(() => (Storage.prototype.setItem = window.keep));
    await tap('close', undefined, '#sheet');
    await tap('done');
    check('and is saved once there is room', (await saved()).log.length === 1 && !(await saved()).act);

    /* a second tap on the same spot */
    await put('', day(5));
    await tap('start', undefined, '#view');
    const box = await page.locator('#run [data-a=log]').boundingBox();
    for (const at of [0.2, 0.5, 0.8]) {
      const x = box.x + box.width * at,
        y = box.y + box.height / 2;
      if (!(await page.locator('#run [data-a=log]').count())) await tap('skip');
      const before = (await saved()).act.ex[0].sets.me?.length || 0;
      await page.mouse.click(x, y);
      await page.mouse.click(x, y);
      const me = (await saved()).act.ex[0].sets.me;
      check(
        `a double tap on Log set logs one set and answers nothing (${at})`,
        me.length === before + 1 && me.at(-1).e === null,
      );
    }

    /* the partner who left */
    await put(
      `s.people = [{ id: 'me', name: 'You' }, { id: 'sam', name: 'Sam' }]; s.act = { id: 'q', t: ${+day(5, 8)}, plan: 'A', name: 'Day', who: ['me'], open: false, i: 0, p: 'me', w: 50, r: 8, rest: {}, ex: [{ id: 'rdl', n: 3, sets: { me: ${sets(50, 8, 1)}, sam: ${sets(40, 8, 1)} } }] };`,
      day(5),
    );
    await tab('more');
    await tap('rmAsk', 'sam');
    await tap('rmPerson', 'sam');
    await page.reload();
    const after = await saved();
    check(
      'a partner’s unsaved sets survive their removal',
      after.act.ex[0].sets.sam.length === 1 && after.gone.some((p) => p.name === 'Sam'),
    );

    /* adding a set is not the same as marking an extra workout */
    await put('', day(5));
    await tap('start', undefined, '#view');
    const had = (await saved()).act.ex[0].n;
    await tap('sheet', 'more', '#run');
    await tap('extra', undefined, '#sheet');
    check('Add another set adds a set', (await saved()).act.ex[0].n === had + 1 && !(await saved()).act.extra);

    /* an extra does not use up a later day, and a missed session is called one */
    await put(week + log(4, 'C', 'rdl', sets(50, 8), ', extra: true'), day(4, 12));
    await tab('plan');
    await tap('pv', 'm');
    await tap('calDay', '2027-01-08');
    check('an extra leaves the later session planned', !(await text('#view .picked')).includes('Already done'));
    await put(week, day(6));
    await tap('pick', 'A');
    check(
      'a missed session is not called a replacement',
      (await text('#view .field .row b')).startsWith('Still to do from Monday'),
    );

    /* an old workout */
    const old = `s.act = { id: 'q', t: ${+day(5, 8)}, at: ${+day(5, 8) + 6e5}, plan: 'A', name: 'Day', who: ['me'], open: true, i: 0, p: 'me', w: 50, r: 8, rest: {}, ex: [{ id: 'rdl', n: 3, sets: { me: ${sets(50, 8, 1)} } }] };`;
    await put(old, day(8));
    await tap('resume');
    check('an unfinished workout from another day asks', (await text('#sheet')).includes('from January 5'));
    await tap('endOld');
    await tap('done');
    const kept = (await saved()).log[0];
    check('and is saved under its own date and length', new Date(kept.t).getDate() === 5 && kept.end - kept.t === 6e5);

    /* the backup, when copying is refused */
    await page.evaluate(() =>
      Object.defineProperty(navigator, 'clipboard', { value: { writeText: () => Promise.reject(new Error('no')) } }),
    );
    await tab('more');
    await tap('backup');
    await page.waitForSelector('#sheet textarea');
    check(
      'a backup that cannot be copied is shown',
      JSON.parse(await page.locator('#sheet textarea').inputValue()).log.length === 1,
    );

    /* suggestions */
    const lb = (x) => x / 2.2046226;
    await put(log(1, 'B', 'goblet', sets(lb(12.5), 12)) + log(3, 'B', 'goblet', sets(lb(12.5), 12)), day(5));
    check('the next weight up is one step up', (await target('goblet')).startsWith('15 '));
    await put(log(3, 'B', 'goblet', sets(lb(20), 12)), day(5));
    check('dumbbells wait for a second session at the top', (await target('goblet')).startsWith('20 × 12'));
    await put(log(1, 'B', 'goblet', sets(lb(20), 12)) + log(3, 'B', 'goblet', sets(lb(20), 12)), day(5));
    check('and then go up', (await target('goblet')).startsWith('25 × 8'));
    await put(log(3, 'B', 'rdl', sets(lb(100), 10)), day(5));
    check('a barbell goes up after one', (await target('rdl')).startsWith('105 × 8'));
    const hurt = (end) => `s.reports = [{ id: 'k', p: 'me', e: 'leg_press', t: ${+day(3, 9)}, end: ${end} }];`;
    await put(log(3, 'C', 'leg_press', sets(lb(200), 12)) + hurt(+day(4)), day(5));
    check('the first session after a knee report is lighter', (await target('leg_press')).startsWith('170 × 10'));
    await put(
      log(2, 'C', 'leg_press', sets(lb(200), 12)) + log(3, 'C', 'leg_press', sets(lb(200), 5, 1)) + hurt(+day(4)),
      day(5),
    );
    check('even when the session before was cut short', (await target('leg_press')).startsWith('170 × 10'));
    await put(
      log(3, 'C', 'leg_press', sets(lb(200), 12)) + log(4, 'C', 'leg_press', sets(lb(170), 10)) + hurt(+day(3, 20)),
      day(5),
    );
    check('and then it builds up again from there', (await target('leg_press')).startsWith('170 × 11'));

    /* a report closed in the middle of a workout: that workout was the lighter one */
    await put(
      log(3, 'C', 'leg_press', sets(lb(200), 12)) +
        `s.reports = [{ id: 'k', p: 'me', e: 'leg_press', t: ${+day(3)} }]; s.plan.B.ex = [['leg_press', 1]]; s.pick = 'B';`,
      day(5),
    );
    await tap('start', undefined, '#view');
    await page.clock.setFixedTime(day(5, 10));
    await page.locator('#run [data-a=report]').first().click();
    await tap('settle', undefined, '#sheet');
    await tap('log');
    check(
      'closing the report makes this one lighter',
      Math.round((await saved()).act.ex[0].sets.me[0].w * 2.2046226) === 170,
    );
    await tap('end');
    await tap('done');
    check('but not the one after it', (await target('leg_press')).startsWith('170 '));

    /* moving on twice */
    await put(`s.plan.B.ex = [['db_bench', 1], ['db_press', 2]]; s.pick = 'B';`, day(5));
    await tap('start', undefined, '#view');
    await tap('log');
    await page.waitForTimeout(600);
    const nx = await page.locator('#run [data-a=next]').boundingBox();
    for (let i = 0; i < 2; i++) await page.mouse.click(nx.x + nx.width / 2, nx.y + nx.height / 2);
    const moved = (await saved()).act;
    check('a double tap on Next lift logs nothing', moved.i === 1 && !moved.ex[1].sets.me?.length);

    /* going back into an old workout from its finish screen, and carrying on */
    await page.clock.setFixedTime(day(8));
    await page.evaluate(
      (code) => {
        const s = JSON.parse(localStorage['heft:state']);
        new Function('s', code)(s);
        localStorage['heft:state'] = JSON.stringify(s);
      },
      old.replace('open: true', `open: true, fin: ${+day(5, 9)}`),
    );
    await page.reload();
    await tap('unfin');
    check('going back into an old workout asks too', (await text('#sheet')).includes('from January 5'));
    await tap('carryOn');
    await page.evaluate(() => document.dispatchEvent(new Event('visibilitychange')));
    check('carrying on is remembered', (await page.locator('#run [data-a=log]').count()) === 1);

    /* a new one-off is not already done */
    await put(
      log(4, 'X', 'rdl', sets(50, 8)) +
        `s.plan.X = { name: 'Park', who: 'x', at: ${+day(5)}, ex: [['pushup', 1]] }; s.dates = { '2027-01-09': 'X' };`,
      day(6),
    );
    await tab('plan');
    await tap('pv', 'm');
    await tap('calDay', '2027-01-09');
    check('a new one-off is not marked done by an older one', !(await text('#view .picked')).includes('lready done'));

    /* leaving an empty workout on a full phone */
    await put('', day(5));
    await tap('start', undefined, '#view');
    await tap('end');
    await page.evaluate(() => {
      window.keep = Storage.prototype.setItem;
      Storage.prototype.setItem = () => {
        throw new Error('full');
      };
    });
    await tap('done');
    check(
      'an empty workout can always be left',
      (await page.locator('#run .field:visible').count()) === 0 && !(await page.locator('#sheet textarea').count()),
    );
    await page.evaluate(() => (Storage.prototype.setItem = window.keep));

    /* Barbell day */
    const five = `[['hex_squat',3],['squat',3],['bench',3],['bb_row',3],['pullup',3]]`;
    await put(`delete s.rev; s.plan.A.ex = ${five};`);
    await tap('pick', 'A');
    let A = (await saved()).plan.A.ex.map((x) => x[0]);
    check(
      'Barbell day keeps one heavy squat',
      A.includes('hex_squat') && !A.includes('squat') && A.includes('deadbug'),
    );
    await put(`s.plan.A.ex = ${five};`);
    await tap('pick', 'A');
    check(
      'unless you put the second one back',
      (await saved()).plan.A.ex.some((x) => x[0] === 'squat'),
    );
    await put(`delete s.rev; s.plan.A.ex = ${five.replace("'squat',3", "'squat',5")};`);
    await tap('pick', 'A');
    check('or changed its number of sets', (await saved()).plan.A.ex[1].join() === 'squat,5');
    await put(`delete s.rev; s.plan.A.ex = [['squat',3],['bench',3]];`);
    await tap('pick', 'A');
    check('and a session you changed is left alone', (await saved()).plan.A.ex.length === 2);

    /* a band */
    const band = await page.evaluate(async () => {
      const { PLAN, fitTo, L } = await import('/js/lifts.js'),
        { POSES } = await import('/js/figure.js');
      return {
        fits: Object.values(PLAN()).every((p) =>
          fitTo(
            'band',
            p.ex.map(([e]) => e),
          ).lifts.some((x) => ['band_row', 'band_pulldown'].includes(x.id)),
        ),
        drawn: Object.keys(L)
          .filter((i) => i.startsWith('band_'))
          .every((i) => !POSES || POSES[i]),
      };
    });
    check('with a band, every session keeps a pull', band.fits && band.drawn);
    await ctx.close();
  },

  /* alternatives that count, missed sessions, and training with other equipment. 4 January 2027 is a Monday. */
  async stand(browser, check) {
    const { ctx, page, tap, tab, saved, text } = await open(browser, check, [360, 640]);
    const fits = async (what) => {
      const f = await page.evaluate(() => [
        document.querySelector('#view').scrollHeight - document.querySelector('#view').clientHeight,
        document.documentElement.scrollWidth - innerWidth,
      ]);
      check(
        `${what} fits (${f})`,
        f.every((x) => x <= 1),
      );
    };
    /* start from a plan of Monday, Wednesday and Friday, on a given January day */
    const at = async (d, more = '') => {
      await page.clock.setFixedTime(new Date(2027, 0, d, 9));
      await page.evaluate((more) => {
        const s = JSON.parse(localStorage['heft:state']);
        Object.assign(s, {
          sample: false,
          log: [],
          cardio: [],
          tests: [],
          reports: [],
          act: null,
          pick: null,
          kit: undefined,
          week: { A: 1, B: 3, C: 5 },
          dates: {},
          days: 3,
        });
        delete s.plan.X;
        new Function('s', more)(s);
        localStorage['heft:state'] = JSON.stringify(s);
      }, more);
      await page.reload();
      await page.waitForSelector('#view .scr');
    };
    const log = (k, d, more = '') =>
      `s.log.push({ id: '${k}${d}', t: +new Date(2027, 0, ${d}, 8), end: +new Date(2027, 0, ${d}, 9), plan: '${k}', name: s.plan.${k}.name, who: ['me'], ex: [{ id: 'rdl', n: 1, of: 1, sets: { me: [{ w: 50, r: 8, e: 2 }] } }]${more} });`;
    const X = `s.plan.X = { name: 'Hotel room', who: 'x', ex: [['pushup', 1]] };`;
    const finish = async () => {
      await tap('start', undefined, '#view');
      await tap('log');
      await tap('end');
    };
    const h1 = () => text('#view h1'),
      head = async () => (await text('#view .field .row b')).trim();
    const names = { A: 'Barbell day', B: 'Hinge and pull', C: 'Steady legs' };

    /* a one-off stands in for the day */
    await at(6, log('A', 4) + X);
    check('the programme comes first', (await h1()) === names.B && (await head()).startsWith('Planned today'));
    await tap('pick', 'X');
    check('an alternative says what it replaces', (await head()).startsWith('In place of ' + names.B));
    await fits('Today with an alternative');
    await finish();
    check('finishing says it counts', (await text('#run')).includes(`This counts as ${names.B}.`));
    await tap('asExtra');
    check('or can be an extra', (await text('#run')).includes(`${names.B} is still to do`));
    await tap('asExtra');
    await tap('done');
    check(
      'and the day is settled',
      (await saved()).log.at(-1).counts === 'B' &&
        (await h1()) === names.C &&
        (await head()).startsWith('Done today. Next, Friday'),
    );
    await tab('plan');
    await tap('pv', 'm');
    check('the calendar says what it counted as', (await text('#view .picked')).includes('Counted as ' + names.B));
    /* an extra leaves the day as it was */
    await at(6, log('A', 4) + X + "s.pick = 'X';");
    await finish();
    await tap('asExtra');
    await tap('done');
    check('an extra leaves today’s session to do', (await h1()) === names.B && (await saved()).log.at(-1).extra);
    /* a session from later in the week trades places */
    await at(6, log('A', 4) + "s.pick = 'C';");
    await finish();
    check(
      'a session from later in the week says it trades',
      (await text('#run')).includes(`${names.B} moves to Friday`),
    );
    await tap('done');
    check(
      'and does',
      (await h1()) === names.B &&
        (await head()).startsWith('Done today. Next, Friday') &&
        !(await saved()).log.at(-1).counts,
    );
    /* missed */
    await at(5);
    check(
      'a missed session is offered on the next free day',
      (await h1()) === names.A && (await head()).startsWith('Still to do from Monday'),
    );
    await at(6);
    check('but today’s own session comes first', (await h1()) === names.B);
    await tab('plan');
    await tap('pv', 'm');
    await tap('calDay', '2027-01-04');
    check('the calendar marks it missed', (await text('#view .picked')).includes('Missed'));
    await tap('doMissed', undefined, '#view .picked');
    await finish();
    await tap('done');
    check(
      'doing it late leaves today’s session still to do',
      (await h1()) === names.B && (await head()).includes('Still to do from today'),
    );
    await at(11);
    check('a new week starts clean', (await h1()) === names.A && (await head()).startsWith('Planned today'));
    /* changing the usual week does not make earlier days look missed */
    await at(7, log('A', 4) + 's.week = undefined;');
    await tab('plan');
    await tap('pv', 'm');
    await tap('usualDays');
    await tap('calDay', '2027-01-06');
    check('days before the plan began are not missed', !(await text('#view .picked')).includes('Missed'));

    /* equipment */
    await at(6, log('A', 4));
    for (const [kit, needs] of [
      ['mach', []],
      ['db', []],
      ['bw', ['lat pulldown']],
    ]) {
      await tap('sheet', 'kit', '#view');
      await tap('setKit', kit);
      const t = await text('#view');
      check(
        `${kit} keeps the session and says what changed`,
        (await h1()) === names.B &&
          (needs.length ? t.includes('no good match') : t.includes('Changed to suit your equipment')) &&
          needs.every((n) => t.includes(n)),
      );
      await fits('Today with ' + kit);
    }
    await finish();
    const act = (await saved()).act,
      kinds = await page.evaluate(
        async (ids) => {
          const { L } = await import('/js/lifts.js');
          return ids.every((i) => L[i].q === 'bw' && !L[i].kit);
        },
        act.ex.map((x) => x.id),
      );
    check('no equipment means body weight only, and a full session', kinds && act.ex.length >= 4 && act.kit === 'bw');
    check('it is the programme’s session, not an alternative', !(await text('#run')).includes('This counts as'));
    await tap('done');
    const s = await saved();
    check(
      'and it counts, with the plan unchanged and the full gym next time',
      s.log.at(-1).plan === 'B' && !s.kit && s.plan.B.ex[0][0] === 'rdl' && (await h1()) === names.C,
    );
    await at(6, `s.kit = { k: 'bw', d: '2027-01-05' };`);
    check('yesterday’s equipment is forgotten', (await text('#view .kit')).includes('Full gym'));
    /* every session, with every kit */
    const bad = await page.evaluate(async () => {
      const { PLAN, KITS, L, fitTo, hasKit } = await import('/js/lifts.js'),
        out = [];
      for (const [k, p] of Object.entries(PLAN()))
        for (const kit in KITS) {
          const ids = p.ex.map(([i]) => i),
            f = fitTo(kit, ids),
            to = f.lifts.map((x) => x.id);
          if (new Set(to).size !== to.length || !to.every((i) => hasKit(kit, L[i])) || to.length < 3) out.push(k + kit);
          if (kit === 'gym' && to.join() !== ids.join()) out.push(k + 'same');
        }
      return out.join();
    });
    check(`every session fits every kind of equipment (${bad})`, !bad);
    await ctx.close();
  },

  /* the month in Plan */
  async month(browser, check) {
    for (const size of [
      [400, 860],
      [360, 640],
    ]) {
      const { ctx, page, tap, tab, saved, text } = await open(browser, check, size);
      const go = async (y, m, d) => {
        await page.clock.setFixedTime(new Date(y, m, d, 9));
        await page.reload();
        await page.waitForSelector('#view .scr');
        await tab('plan');
      };
      const cell = (d) => page.locator(`#view .mdays [data-v="${d}"]`),
        fit = async (what) => {
          const f = await page.evaluate(() => {
            const e = document.querySelector('#view'),
              p = document.querySelector('#view .fill');
            return [
              e.scrollHeight - e.clientHeight,
              p.scrollHeight - p.clientHeight,
              document.documentElement.scrollWidth - innerWidth,
              /* the details must start below the month, not on top of it */
              document.querySelector('#view .month').getBoundingClientRect().bottom -
                (document.querySelector('#view .picked')?.getBoundingClientRect().top ?? 1e4),
            ];
          });
          check(
            `${size.join('x')}: ${what} fits (${f})`,
            f.every((x) => x <= 1),
          );
        };
      await go(2027, 0, 14);
      await tap('pv', 'm');
      check(
        'Calendar opens on the month',
        (await text('#view h1')) === 'January 2027' && (await page.locator('#view .mdays button').count()) === 31,
      );
      await fit('a month with no days chosen');
      check(
        'the first of the month is under the right weekday',
        await page.evaluate(
          () =>
            [...document.querySelector('#view .mdays').children].findIndex((x) => x.dataset.v === '2027-01-01') === 4,
        ),
      );
      await tap('usualDays');
      const s = await saved(),
        A = s.plan.A.name;
      check(
        'sessions show on their days',
        (await cell('2027-01-18').innerText()).includes(A) && (await cell('2027-01-19').innerText()).trim() === '19',
      );
      check(
        'days that have gone are not shown as planned',
        (await cell('2027-01-11').getAttribute('class')).trim() !== 'due',
      );
      await cell('2027-01-18').click();
      const names = await page.evaluate(
        async (ids) => {
          const { L } = await import('/js/lifts.js');
          return ids.map((i) => L[i].n);
        },
        s.plan.A.ex.map((x) => x[0]),
      );
      check(
        'tapping a day lists every exercise',
        (await Promise.all(names.map(async (n) => (await text('#view .picked')).includes(n)))).every(Boolean),
      );
      await fit('a month with a day picked');
      await tap('day', '2027-01-18', '#view .picked');
      await page.locator('#sheet [data-a=day]', { hasText: 'Rest day' }).click();
      await page.locator('#sheet [data-a=setDay]').first().click();
      check(
        'a change shows in the month, for that date only',
        !(await cell('2027-01-18').innerText()).includes(A) && (await cell('2027-01-25').innerText()).includes(A),
      );
      await tap('wk', '1');
      check(
        'later months follow the same week',
        (await text('#view h1')) === 'February 2027' && (await cell('2027-02-01').innerText()).includes(A),
      );
      await tap('wk', '1');
      await tap('wk', '-1');
      await tap('wk', '-1');
      check('and earlier ones return', (await text('#view h1')) === 'January 2027');
      /* six weeks, on the last day of a longer month */
      await go(2027, 7, 31);
      check('the month is still there after reopening', (await text('#view h1')) === 'August 2027');
      await fit('a month of six weeks');
      await tap('wk', '1');
      check('no month is skipped from the 31st', (await text('#view h1')) === 'September 2027');
      /* a workout that was done */
      const done = new Date((await saved()).log.at(-1).t);
      await go(done.getFullYear(), done.getMonth(), done.getDate());
      check('a finished workout shows as done', (await page.locator('#view .mdays .did').count()) >= 1);
      await page.locator('#view .mdays .did').last().click();
      check('with what was done', (await text('#view .picked')).includes('Done'));
      await fit('a finished day');
      await page.locator('#view .picked .cal').click();
      check('and opens the record', (await text('#sheet')).includes('Copy for Strava'));
      await ctx.close();
    }
  },

  /* faults found by the reviews of 0.14.3, on the real screens */
  async review(browser, check) {
    const { ctx, page, tap, tab, saved, text } = await open(browser, check);
    const DAY = 864e5,
      put = async (f, arg) => {
        await page.evaluate(
          ([f, arg]) => {
            const s = JSON.parse(localStorage['heft:state']);
            new Function('s', 'arg', f)(s, arg);
            localStorage['heft:state'] = JSON.stringify(s);
          },
          [f, arg],
        );
        await page.reload();
        await page.waitForSelector('#view .scr');
      },
      set = (e, days, w, reps) => ({
        id: 'z' + e + days,
        t: Date.now() - days * DAY,
        end: Date.now() - days * DAY + 3e6,
        plan: 'B',
        name: 'Test',
        who: ['me'],
        ex: [{ id: e, n: 3, of: 3, sets: { me: reps.map((r) => ({ w, r, e: 2 })) } }],
      });
    /* light weights: never to nothing */
    const kg = 1 / 2.2046226;
    const line = async (e, logs, light) => {
      await put(
        `s.log = arg.logs; s.cardio = []; s.tests = []; s.reports = []; s.act = null; s.week = undefined; s.lightUntil = arg.light; s.plan.B.ex = [[arg.e, 3]]; s.pick = 'B'; s.sample = false;`,
        { e, logs, light: light ? Date.now() + DAY : 0 },
      );
      await tap('start', undefined, '#view');
      const s = await saved();
      return { w: Math.round(s.act.w / kg), t: await text('#run .field') };
    };
    let x = await line('lat_raise', [set('lat_raise', 5, 5 * kg, [9, 9, 9]), set('lat_raise', 2, 5 * kg, [8, 8, 8])]);
    check(`two misses at 5 lb stay at 5 lb (${x.w})`, x.w === 5 && !x.t.includes('lighter than last time'));
    x = await line('lat_raise', [set('lat_raise', 2, 5 * kg, [15, 15, 15])], true);
    check(`a lighter week at 5 lb stays at 5 lb (${x.w})`, x.w === 5);
    x = await line('squat', [set('squat', 5, 45 * kg, [3, 3, 3]), set('squat', 2, 45 * kg, [3, 3, 3])]);
    check(`an empty bar is not reduced (${x.w})`, x.w === 45);
    x = await line('squat', [set('squat', 5, 200 * kg, [3, 3, 3]), set('squat', 2, 200 * kg, [3, 3, 3])]);
    check(`a heavy lift still comes down by 10% (${x.w})`, x.w === 180 && x.t.includes('lighter than last time'));
    /* labels */
    const rel = await page.evaluate(async () => {
      const { relation } = await import('/js/lifts.js');
      return [
        ['lat_raise', 'pushdown'],
        ['calf_raise', 'tib_raise'],
        ['rdl', 'deadlift'],
        ['plank', 'deadbug'],
        ['rdl', 'db_rdl'],
      ]
        .map((p) => relation(...p))
        .join();
    });
    check(`exercises are only called the same when they are (${rel})`, rel === 'other,other,similar,similar,same');
    /* a recent test counts as hard work */
    await put(`s.act = null; s.tests = [{ id: 'q', t: Date.now() - 36e5, kind: '2k', m: 2000, sec: 500 }];`);
    check('a hard erg test is mentioned', (await text('#view')).includes('You did a 2k test'));
    /* company does not replace what is planned today */
    await put(
      `s.pick = null; s.log = []; s.people = [{ id: 'me', name: 'You' }, { id: 'p1', name: 'Sam' }]; s.week = { B: new Date().getDay() };`,
    );
    await tap('sel', 'p1');
    check(
      'adding a partner keeps today’s plan',
      (await saved()).pick !== 'A' && (await text('#view')).includes('Planned today'),
    );
    /* two workouts on one day */
    await put(
      `s.log = [1, 2].map((n) => ({ id: 'two' + n, t: Date.now() - n * 6e4, end: Date.now(), plan: 'A', name: 'Workout ' + n, who: ['me'], ex: [{ id: 'rdl', n: 1, of: 1, sets: { me: [{ w: 50, r: 8, e: 2 }] } }] })); s.pv = 'm';`,
    );
    await tab('plan');
    check('each workout of the day can be opened', (await page.locator('#view .picked [data-a=open]').count()) === 2);
    check('sessions with no day are named', (await text('#view')).includes('have no day yet'));
    /* a rest timer survives a reload, and a second tab */
    await tab('today');
    await put(`s.log = []; s.pick = 'A'; s.sel = ['me'];`);
    await tap('start', undefined, '#view');
    await tap('log');
    const two = await ctx.newPage();
    await two.goto(BASE);
    await two.waitForSelector('#run .field');
    await page.waitForTimeout(400);
    check('a rest keeps running with a second tab open', (await saved()).act.rest.me > Date.now());
    await two.close();
    await page.reload();
    await page.waitForSelector('#run .field');
    check('and after a reload', (await saved()).act.rest.me > Date.now() && (await page.locator('#rst').count()) === 1);
    await ctx.close();
  },

  /* the week in Plan: seeing and changing what is on which day, and Today following it */
  async calendar(browser, check) {
    for (const size of [
      [400, 860],
      [360, 640],
    ]) {
      const { ctx, page, tap, tab, saved, text } = await open(browser, check, size);
      /* a Monday, so the whole week is ahead */
      await page.clock.setFixedTime(new Date(2027, 0, 4, 9));
      await page.evaluate(() => {
        const s = JSON.parse(localStorage['heft:state']);
        s.log = s.log.filter((x) => x.t < +new Date(2027, 0, 3));
        s.cardio = [];
        localStorage['heft:state'] = JSON.stringify(s);
      });
      await page.reload();
      await page.waitForSelector('#view .scr');
      const rows = async () => page.locator('#view .cols button').evaluateAll((b) => b.map((x) => x.ariaLabel)),
        pickDay = async (n) => {
          await page.locator('#view .cols button').nth(n).click();
          await tap('day', undefined, '#view .picked');
        },
        name = async (k) => (await saved()).plan[k].name;
      const [A, B, C] = [await name('A'), await name('B'), await name('C')];
      const before = await text('#view h1');
      await tab('plan');
      await tap('pv', 'm');
      await tap('pv', 'w');
      check('looking at the calendar changes nothing on its own', !(await saved()).week && (await rows()).length === 7);
      await tab('today');
      check('and Today still takes turns', (await text('#view h1')) === before);
      await tab('plan');
      await tap('usualDays');
      let w = await rows();
      check(
        'each day shows its session',
        w[0].includes(A) && w[2].includes(B) && w[4].includes(C) && w[1].includes('Rest day'),
      );
      const fit = await page.evaluate(() => [
        document.querySelector('#view').scrollHeight - document.querySelector('#view').clientHeight,
        document.documentElement.scrollWidth - innerWidth,
      ]);
      check(`${size.join('x')}: the calendar fits (${fit})`, fit[0] <= 1 && fit[1] <= 0);
      await tab('today');
      check(
        'Today shows what is planned today',
        (await text('#view h1')) === A && (await text('#view')).includes('Planned today'),
      );

      /* start times: every week, then one date, then none */
      const time = async (n, v, which) => {
          await tab('plan');
          await pickDay(n);
          if (v) await page.fill('#fTime', v);
          else await tap('noTime');
          await page.locator('#sheet [data-a=setDay]').nth(which).click();
          return rows();
        },
        tall = (n) =>
          page.evaluate((n) => {
            const b = document.querySelectorAll('#view .cols button')[n].querySelector('.hours .block');
            return (
              b &&
              (b.getBoundingClientRect().top - b.parentNode.getBoundingClientRect().top) / b.parentNode.clientHeight
            );
          }, n);
      w = await time(0, '18:30', 1);
      check('a start time shows on the day', w[0].includes(`${A}, planned at 6:30 pm`) && !w[2].includes(' at '));
      const late = await tall(0);
      await tab('today');
      check('and on Today', (await text('#view')).includes('Today at 6:30 pm'));
      w = await time(0, '07:00', 0);
      check('one date can differ', w[0].includes('at 7:00 am') && (await saved()).hours.A === '18:30');
      check('morning sits above evening', (await tall(0)) < late && (await tall(0)) >= 0);
      const over = await page.evaluate(() => {
        const e = document.querySelector('#view .fill');
        return [
          e.scrollHeight - e.clientHeight,
          ...[...document.querySelectorAll('#view .cols button, #view .cols .block')].map(
            (b) => b.scrollHeight - b.clientHeight,
          ),
        ];
      });
      check(
        `${size.join('x')}: the week fits with times (${over})`,
        over.every((x) => x <= 1),
      );
      await tap('wk', '1');
      check('other weeks keep the usual time', (await rows())[0].includes('at 6:30 pm'));
      await tap('wk', '-1');
      await time(0, '23:45', 0);
      check('a late session stays inside the day', (await tall(0)) < 0.95);
      w = await time(0, '', 0);
      check('a date can have no set time', !w[0].includes(' at '));
      await pickDay(1);
      await page.locator('#sheet [data-a=day]', { hasText: C }).click();
      await page.fill('#fTime', '06:15');
      await page.locator('#sheet [data-a=day]', { hasText: A }).click();
      check('a time you typed survives choosing another session', (await page.inputValue('#fTime')) === '06:15');
      await page.locator('#sheet [data-a=close]').click();
      await page.evaluate(() => {
        const s = JSON.parse(localStorage['heft:state']);
        Object.assign(s, { hours: { A: '99:99', Z: '10:00' }, times: { junk: '10:00' } });
        localStorage['heft:state'] = JSON.stringify(s);
      });
      await page.reload();
      await page.waitForSelector('#view .scr');
      await tab('plan');
      check('unreadable times are dropped', !(await rows()).join().includes(' at '));

      /* one week only */
      await tab('plan');
      await pickDay(1);
      await page.locator('#sheet [data-a=day]', { hasText: A }).click();
      check(
        'a move says what will happen first',
        (await text('#sheet')).includes(`${A} will be on Tuesday instead of Monday.`) &&
          !Object.keys((await saved()).dates).length,
      );
      await page.locator('#sheet [data-a=setDay]').first().click();
      w = await rows();
      check('a session can move for one week', w[1].includes(A) && w[0].includes('Rest day'));
      await tap('wk', '1');
      w = await rows();
      check('and the next week keeps its usual days', w[0].includes(A) && w[1].includes('Rest day'));
      await tab('today');
      check('Today follows the move', (await text('#view h1')) === A && (await text('#view')).includes('Tuesday'));

      /* every week: two sessions trade places */
      await tab('plan');
      await tap('wk', '1');
      await pickDay(4);
      await page.locator('#sheet [data-a=day]', { hasText: B }).click();
      await page.locator('#sheet [data-a=setDay]').nth(1).click();
      w = await rows();
      check(
        'two sessions can trade days for good',
        w[4].includes(B) && w[2].includes(C) && (await saved()).week.B === 5 && (await saved()).week.C === 3,
      );

      /* one exercise */
      await pickDay(4);
      await page.locator('#sheet [data-a=edit]').first().click();
      const e = (await text('#sheet h2')).trim();
      await tap('exDay', 'A', '#sheet');
      await tap('exDay', 'B', '#sheet');
      await page.locator('#sheet [data-a=close]').click();
      const s = await saved(),
        has = (k) =>
          page.evaluate(
            async ([ids, n]) => {
              const { L } = await import('/js/lifts.js');
              return ids.some((i) => L[i].n === n);
            },
            [s.plan[k].ex.map((x) => x[0]), e],
          );
      check('an exercise can move from one day to another', (await has('A')) && !(await has('B')));
      await page.locator('#view .cols button').nth(0).click();
      const there = await text('#view .picked');
      await page.locator('#view .cols button').nth(4).click();
      check('and the calendar shows it there', there.includes(e) && !(await text('#view .picked')).includes(e));

      /* a rest day, and staying put after reopening */
      await pickDay(2);
      await page.locator('#sheet [data-a=day]', { hasText: 'Rest day' }).click();
      await page.locator('#sheet [data-a=setDay]').first().click();
      check('a day can be cleared', (await rows())[2].includes('Rest day'));
      const kept = await rows();
      await page.reload();
      await page.waitForSelector('#view .scr');
      await tab('plan');
      await tap('wk', '1');
      check('the calendar is the same after reopening', JSON.stringify(await rows()) === JSON.stringify(kept));

      /* done on another day than planned */
      await page.evaluate(() => {
        const s = JSON.parse(localStorage['heft:state']);
        s.log.push({
          ...s.log.at(-1),
          id: 'early',
          plan: 'A',
          name: s.plan.A.name,
          t: Date.now(),
          end: Date.now() + 3e6,
        });
        localStorage['heft:state'] = JSON.stringify(s);
      });
      await page.reload();
      await page.waitForSelector('#view .scr');
      check('a session done early is not asked for again', (await text('#view h1')) !== A);
      await tab('plan');
      w = await rows();
      check('and the calendar shows it as done', w[0].includes('done') && w[1].includes('already done on Monday'));
      await tap('wk', '-1');
      check(
        'past weeks show what was logged, and empty days cannot be planned',
        (await text('#view .picked')).includes('Nothing logged') &&
          (await page.locator('#view .picked [data-a=day]').count()) === 0,
      );
      await ctx.close();
    }
  },

  /* the front page over a month, and replacing a one-off workout */
  async cover(browser, check) {
    const { ctx, page, tap, tab, saved } = await open(browser, check);
    const run = async (byDay, n, log) =>
      page.evaluate(
        async ([byDay, n, log]) => {
          const { create } = await import('/js/learn.js'),
            { L, AREA } = await import('/js/lifts.js'),
            real = Date.now(),
            S = { log, unit: 'lb', cover: {}, seen: {} },
            pages = [];
          const now = Date.now,
            D = Date;
          let shift = 0;
          window.Date = class extends D {
            constructor(...a) {
              super(...(a.length ? a : [real + shift]));
            }
            static now() {
              return real + shift;
            }
          };
          try {
            const l = create({
              L,
              AREA,
              S,
              esc: String,
              toast() {},
              wt: String,
              nextLifts: () => ['rdl', 'squat'],
              draw() {},
              save() {},
            });
            const look = () => {
              l.view();
              return { ...S.cover.ids };
            };
            let stable = true;
            for (let i = 0; i < n; i++) {
              if (byDay) shift = i * 864e5;
              else if (i) l.actions.lother();
              const a = look();
              stable &&= JSON.stringify(a) === JSON.stringify(look());
              pages.push(a);
            }
            return { pages, stable, longest: Math.max(...Object.values(S.cover.past).map((x) => x.length)) };
          } finally {
            window.Date = D;
          }
        },
        [byDay, n, log],
      );
    const log = (await saved()).log.map((s, i) => ({ ...s, sample: undefined, id: 'own' + i }));
    for (const [name, byDay, l] of [
      ['30 days', true, log],
      ['30 taps', false, log],
      ['30 days, empty log', true, []],
      ['30 taps, empty log', false, []],
    ]) {
      const { pages, stable, longest } = await run(byDay, 30, l),
        kinds = {},
        repeats = pages.filter(
          (p, i) => i && Object.values(p).some((id) => Object.values(pages[i - 1]).includes(id)),
        ).length;
      for (const k of ['top', 'first', 'second', 'work']) kinds[k] = new Set(pages.map((p) => p[k])).size;
      if (process.env.REPORT) console.log(name, JSON.stringify(kinds), 'repeats', repeats);
      check(
        `${name}: the page varies ${JSON.stringify(kinds)}`,
        kinds.top >= 12 && kinds.first >= 6 && kinds.second >= 6 && kinds.work === 8,
      );
      check(`${name}: nothing repeats from one page to the next (${repeats})`, repeats === 0);
      check(
        `${name}: no page shows a card twice`,
        pages.every((p) => new Set(Object.values(p)).size === Object.values(p).length),
      );
      check(`${name}: it stays put while you read`, stable && longest <= 30);
    }

    /* one-off workouts, from both places, with and without one already waiting */
    const plan = async () => {
        const s = await saved();
        return JSON.stringify([s.plan.X?.name, s.plan.X?.ex, s.pick]);
      },
      finished = async (i) => {
        await tab('learn');
        await tap('lbrowse');
        await tap('lgal');
        await page.locator('#page [data-a=lwork]').nth(i).click();
        await tap('ltake');
      },
      built = async () => {
        await tab('learn');
        await tap('lbrowse');
        await tap('lgal');
        await tap('lbuild');
        await tap('luse');
      };
    await tap('pick', 'C', '#view');
    const none = await plan();
    for (const [name, use] of [
      ['a finished workout', () => finished(0)],
      ['a built workout', built],
    ]) {
      await use();
      check(`${name} needs no question when nothing is waiting`, (await saved()).pick === 'X');
      await page.locator('#note button').first().click();
      check(`undoing ${name} puts back the day you had chosen`, (await plan()) === none);
    }
    await finished(1);
    await page.locator('#note .x').click();
    const one = await plan();
    for (const [name, use] of [
      ['a finished workout', () => finished(2)],
      ['a built workout', built],
    ]) {
      await use();
      check(
        `${name} asks before replacing one you have not done`,
        (await plan()) === one && (await page.locator('#sheet [data-a=takeIt]').count()) === 1,
      );
      await tap('cancelNew');
      check(`cancelling ${name} changes nothing`, (await plan()) === one);
      await page.locator('#page [data-a=lx]').click();
      await use();
      await tap('takeIt');
      check(`${name} replaces it once confirmed`, (await plan()) !== one);
      await page.locator('#note button').first().click();
      check(`undoing ${name} brings the earlier one back`, (await plan()) === one);
    }

    /* times and equipment */
    await tab('learn');
    await tap('lbrowse');
    await tap('lgal');
    await tap('lbuild');
    await tap('lb', 'min:30').catch(() => {});
    const minutes = async () => +(await page.innerText('#page .field p.b')).match(/\d+/)[0];
    for (let i = 0; i < 3 && !(await page.locator('#page .over').count()); i++) await tap('lcy', 'min');
    check('a workout longer than you asked for says so', (await page.locator('#page .over').count()) === 1);
    for (let i = 0; i < 8 && (await page.locator('#page [data-a=lcut]').count()); i++)
      await page.locator('#page [data-a=lcut]').first().click();
    check(`and can be cut until it fits (${await minutes()})`, (await minutes()) <= 30);
    const bad = await page.evaluate(async () => {
      const { L, hasKit } = await import('/js/lifts.js');
      return ['bw', 'db'].flatMap((k) =>
        ['pullup', 'kb_swing', 'nordic', 'bench', 'leg_press'].filter((i) => hasKit(k, L[i])),
      );
    });
    check('pull-ups, swings and curls need their own equipment', bad.length === 0);

    /* every muscle can be read in full, also with large text */
    await page.locator('#page [data-a=lx]').click();
    await tap('lbrowse');
    await tap('latlas');
    await page.addStyleTag({ content: '#mup{font-size:26px}#mup p{font-size:26px!important}' });
    const cut = await page.evaluate(() => {
      const out = [];
      for (const b of [...document.querySelectorAll('[data-a=lmu]')].map((x) => x.dataset.v)) {
        document.querySelector(`[data-a=lmu][data-v=${b}]`).click();
        const d = document.querySelector('#mup details');
        d.open = true;
        for (const p of document.querySelectorAll('#mup p'))
          if (p.scrollHeight > p.clientHeight + 1 || !p.textContent.trim()) out.push(b);
      }
      return [document.querySelectorAll('[data-a=lmu]').length, out];
    });
    check(`all fifteen descriptions are readable with large text: ${cut[1]}`, cut[0] === 15 && !cut[1].length);
    await ctx.close();
  },

  /* seeing lifts without tapping, the day checklist, and swapping for variety */
  async program(browser, check) {
    const { ctx, page, tap, tab, saved, text } = await open(browser, check);
    await page.waitForFunction(() => document.querySelectorAll('#view img.th[src]').length >= 3);
    check('lift rows on Today show a still of each lift', true);
    await tap('start', undefined, '#view');
    await page.waitForSelector('#run .gf canvas');
    check('the gym screen shows the lift moving without a tap', (await page.locator('#run .gf canvas').count()) === 1);
    await tap('w', '1', '#run');
    check('the moving figure survives a redraw', (await page.locator('#run .gf canvas').count()) === 1);
    await tap('hide', undefined, '#run');

    await tab('plan');
    await tap('pt', 'C');
    check('a gap is explained by the rest of the week', (await page.locator('#view .need.else').count()) >= 1);
    for (let i = 0; i < 7 && !(await page.locator('#view button.need:not(.kind)').count()); i++)
      await tap('ptype', 'C', '#view');
    const before = (await saved()).plan.C.ex.map((e) => e[0]);
    await page.locator('#view button.need:not(.kind)').first().click();
    await page.locator('#sheet [data-a=planAdd]').first().click();
    let now = (await saved()).plan.C.ex.map((e) => e[0]);
    check('tapping something missing from the week adds a lift', now.length === before.length + 1);
    await tap('vary', 'C', '#view');
    const varied = (await saved()).plan.C.ex.map((e) => e[0]);
    check(
      'Vary it swaps lifts for equivalents',
      varied.length === now.length && varied.filter((id, i) => id !== now[i]).length >= 2,
    );
    await tap('unvary', 'C', '#view');
    check('and can be undone', JSON.stringify((await saved()).plan.C.ex.map((e) => e[0])) === JSON.stringify(now));
    await tap('ptype', 'C', '#view');
    check('the kind of day can be changed', !!(await saved()).plan.C.type);

    await tab('learn');
    await tap('lbrowse');
    await tap('lgal');
    await tap('lbuild');
    await page.waitForSelector('#page .rowl');
    for (const kind of ['legs', 'chest', 'back', 'core', 'whole']) {
      await tap('lb', 'focus:' + kind);
      check(
        `a built ${kind} day covers everything it needs`,
        (await text('#page .w .row.wrap b')).startsWith('Includes all'),
      );
    }
    await ctx.close();
  },

  /* installed: every file the app needs is cached, and it opens with no connection */
  async offline(browser, check) {
    const ctx = await browser.newContext({ viewport: { width: 400, height: 860 }, reducedMotion: 'reduce' });
    const page = await ctx.newPage();
    page.setDefaultTimeout(20000);
    page.on('pageerror', (e) => check('page error: ' + e.message, false));
    await page.goto(BASE);
    await page.waitForSelector('#view .scr');
    await page.evaluate(() => navigator.serviceWorker.ready);
    const cached = await page.evaluate(async () => {
      for (let i = 0; i < 100; i++) {
        const name = (await caches.keys()).find((k) => k.startsWith('heft-shell-'));
        const n = name ? (await (await caches.open(name)).keys()).length : 0;
        if (n > 20) return n;
        await new Promise((r) => setTimeout(r, 150));
      }
      return 0;
    });
    check(`the app files are cached (${cached})`, cached > 20);
    await ctx.setOffline(true);
    await page.reload();
    await page.waitForSelector('#view .scr');
    await page.locator('nav [data-a="tab"][data-v="learn"]').click();
    await page.waitForSelector('#view .hero');
    await page.locator('[data-a="lbrowse"]').first().click();
    await page.locator('[data-a="mlib"]').first().click();
    await page.waitForSelector('#page .rowl');
    check('Learn and the warm-ups open offline', (await page.locator('#page .rowl').count()) === 8);
    await ctx.close();
  },
};

(async () => {
  const wanted = process.argv.slice(2).length ? process.argv.slice(2) : Object.keys(SUITES);
  const server = await serve();
  BASE = `http://localhost:${server.address().port}/`;
  const browser = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-webgl', '--ignore-gpu-blocklist'] });
  /* three suites at a time: each draws 3D figures, and more than that starves the machine */
  const results = [];
  const queue = [...wanted];
  await Promise.all(
    [1, 2, 3].map(async () => {
      while (queue.length) {
        const name = queue.shift(),
          check = checker(name);
        try {
          await SUITES[name](browser, check);
        } catch (e) {
          check(
            'stopped early: ' +
              e.message.split('\n')[0] +
              ' ' +
              (e.stack.match(/run\.js:\d+/g) || []).slice(0, 3).join(' '),
            false,
          );
        }
        results.push(check);
      }
    }),
  );
  await browser.close();
  server.close();
  for (const r of results)
    console.log(r.failed.length ? `FAIL ${r.suite}\n  ${r.failed.join('\n  ')}` : `ok   ${r.suite}`);
  process.exit(results.some((r) => r.failed.length) ? 1 : 0);
})();
