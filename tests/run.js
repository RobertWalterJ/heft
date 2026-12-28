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
    check('old default day picks up the new lifts', s.v === 2 && s.plan.A.ex[0][0] === 'hex_squat');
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
