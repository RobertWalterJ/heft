/* The experimental rep counter. MediaPipe Pose Landmarker finds 33 body points in each frame, on the phone. Nothing is recorded or sent anywhere.
   Judge turns joint positions into reps and short cues. It takes plain points, so it can be tested without a camera. */
import { Figure } from './figure.js';
import { speak, hush, clip } from './voice.js';
import { play } from './sound.js';
const deg = 180 / Math.PI,
  ang = (a, b, c) => {
    const u = [a.x - b.x, a.y - b.y, a.z - b.z],
      w = [c.x - b.x, c.y - b.y, c.z - b.z],
      n = Math.hypot(...u) * Math.hypot(...w) || 1;
    return Math.acos(Math.max(-1, Math.min(1, (u[0] * w[0] + u[1] * w[1] + u[2] * w[2]) / n))) * deg;
  };
export const measure = (j) => ({
  knee: ang(j.hip, j.kn, j.an),
  hip: ang(j.sh, j.hip, j.kn),
  elbow: ang(j.sh, j.el, j.wr),
  line: ang(j.sh, j.hip, j.an),
  lean:
    Math.acos(
      Math.max(
        -1,
        Math.min(1, (j.sh.y - j.hip.y) / (Math.hypot(j.sh.x - j.hip.x, j.sh.y - j.hip.y, j.sh.z - j.hip.z) || 1)),
      ),
    ) * deg,
});
/* sig: the angle that counts reps. lo and hi: how far it must travel. first: which end the rep starts from. */
const squat = {
  sig: 'knee',
  lo: 120,
  hi: 152,
  first: 'hi',
  body: ['sh', 'hip', 'kn', 'an'],
  see: 'It pays attention to how deep you go, the angle of your chest and how quickly you lower the weight.',
  rules: [
    (r) => r.max.lean > 58 && ['Chest up a little more', ['chest', 'abs']],
    (r) => r.away < 0.9 && ['Slow the way down', ['thigh']],
    (r, p) =>
      p.length > 1 &&
      r.min.knee > Math.min(p[0].min.knee, p[1].min.knee) + 14 && [
        'That one was shallower than your first two',
        ['thigh'],
      ],
  ],
};
const hinge = {
  sig: 'hip',
  lo: 118,
  hi: 155,
  first: 'hi',
  body: ['sh', 'hip', 'kn', 'an'],
  see: 'It pays attention to your hips, your knees and how quickly you lower the weight. It cannot tell whether your back is rounded.',
  rules: [
    (r) => r.min.knee < 118 && ['Less knee bend. Send the hips back', ['shank', 'thigh']],
    (r) => r.max.hip < 153 && ['Finish standing tall', ['pelvis']],
    (r) => r.away < 0.9 && ['Slow the way down', ['thigh']],
  ],
};
export const WATCH = {
  box_squat: squat,
  goblet: squat,
  squat,
  good_morning: hinge,
  hex_squat: {
    sig: 'knee',
    lo: 120,
    hi: 152,
    first: 'lo',
    body: ['sh', 'hip', 'kn', 'an'],
    see: 'It pays attention to the angle of your chest and whether you finish standing tall.',
    rules: [
      (r) => r.max.lean > 64 && ['Chest up a little more', ['chest', 'abs']],
      (r) => r.max.knee < 155 && ['Finish standing tall', ['pelvis']],
    ],
  },
  rdl: hinge,
  db_rdl: hinge,
  deadlift: {
    ...hinge,
    first: 'lo',
    see: 'It checks whether you finish standing tall. It cannot tell whether your back is rounded.',
    rules: [(r) => r.max.hip < 153 && ['Finish standing tall', ['pelvis']]],
  },
  bb_row: {
    sig: 'elbow',
    lo: 105,
    hi: 135,
    first: 'hi',
    body: ['sh', 'el', 'wr', 'hip'],
    see: 'It pays attention to the pull and to how still your upper body stays.',
    rules: [
      (r) => r.max.lean - r.min.lean > 17 && ['Hold the hinge. Let the arms do it', ['chest', 'abs']],
      (r) => r.back < 0.7 && ['Lower it slower', ['uarm']],
    ],
  },
  db_press: {
    sig: 'elbow',
    lo: 105,
    hi: 140,
    first: 'lo',
    body: ['sh', 'el', 'wr', 'hip'],
    see: 'It checks whether your arms straighten fully and how far you lean back.',
    rules: [
      (r) => r.max.lean > 24 && ['Ribs down, less lean back', ['chest', 'abs']],
      (r) => r.back < 0.7 && ['Lower it slower', ['uarm']],
    ],
  },
  pushup: {
    sig: 'elbow',
    lo: 108,
    hi: 135,
    first: 'hi',
    body: ['sh', 'el', 'wr', 'hip', 'an'],
    see: 'It pays attention to how low you go and whether your body stays straight.',
    rules: [
      (r) => r.min.line < 155 && ['Keep hips level with shoulders', ['pelvis', 'abs']],
      (r) => r.away < 0.6 && ['Slow the way down', ['uarm']],
    ],
  },
  plank: { hold: 1, body: ['sh', 'hip', 'an'], see: 'It times you for as long as your body stays straight.' },
};
export class Judge {
  constructor(id) {
    this.w = WATCH[id];
    this.reps = [];
    this.held = 0;
    this.side = this.w.first;
    this.cur = null;
    this.n = {};
  }
  fresh(t) {
    return { t, min: {}, max: {} };
  }
  /* returns {rep}, {cue}, or nothing. t is in seconds */
  feed(j, t) {
    const m = measure(j),
      w = this.w;
    for (const k in m) this.n[k] = this.n[k] === undefined ? m[k] : this.n[k] + 0.45 * (m[k] - this.n[k]);
    const n = this.n;
    this.now = { ...n };
    if (w.hold) {
      const ok = n.line > 158 && n.lean > 50,
        dt = Math.min(0.3, t - (this.last ?? t));
      this.last = t;
      if (ok) this.held += dt;
      const was = this.ok;
      this.ok = ok;
      return was && !ok && this.held > 1 ? { cue: ['Hips back in line', ['pelvis', 'abs']] } : null;
    }
    const far = w.first === 'hi' ? 'lo' : 'hi',
      is = (e) => (e === 'lo' ? n[w.sig] < w.lo : n[w.sig] > w.hi);
    if (this.side === w.first) {
      if (is(w.first) && (!this.cur || this.near(n, w.first))) {
        this.cur = this.fresh(t);
        this.ready = 1;
      }
    }
    const c = this.cur;
    if (!c) return null;
    for (const k in n) {
      c.min[k] = Math.min(c.min[k] ?? n[k], n[k]);
      c.max[k] = Math.max(c.max[k] ?? n[k], n[k]);
    }
    const s = n[w.sig],
      deeper = far === 'lo' ? c.pv - s : s - c.pv;
    if (this.side !== w.first && deeper > 2) {
      c.pk = t;
      c.pv = s;
    }
    if (this.side === w.first && is(far)) {
      this.side = far;
      c.pk = t;
      c.pv = s;
    } else if (this.side === far && is(w.first)) {
      this.side = w.first;
      const d = t - c.t;
      c.away = c.pk - c.t;
      c.back = t - c.pk;
      this.cur = this.fresh(t);
      if (d < 0.6 || d > 15) return null;
      const r = c;
      let cue = null;
      for (const f of w.rules) {
        cue = f(r, this.reps);
        if (cue) break;
      }
      r.cue = cue || null;
      r.drive = (w.first === 'hi' && w.sig !== 'elbow') || w === WATCH.pushup ? r.back : r.away;
      this.reps.push(r);
      if (!cue && this.reps.length >= 5) {
        const b = Math.min(...this.reps.slice(0, -1).map((x) => x.drive));
        if (r.drive > b * 1.6 && r.drive - b > 0.35) r.cue = cue = ['Slowing down. Maybe one or two left', []];
      }
      return { rep: this.reps.length, cue };
    }
    return null;
  }
  near(n, e) {
    const x = n[this.w.sig],
      b = e === 'hi' ? this.cur.max[this.w.sig] : this.cur.min[this.w.sig];
    return b === undefined || Math.abs(x - b) < 5;
  }
  summary() {
    const c = {};
    this.reps.forEach((r) => r.cue && (c[r.cue[0]] = (c[r.cue[0]] || 0) + 1));
    return Object.entries(c).sort((a, b) => b[1] - a[1]);
  }
}
const IX = { sh: [12, 11], el: [14, 13], wr: [16, 15], hip: [24, 23], kn: [26, 25], an: [28, 27], toe: [32, 31] },
  LINES = [
    [11, 13],
    [13, 15],
    [12, 14],
    [14, 16],
    [11, 12],
    [23, 24],
    [11, 23],
    [12, 24],
    [23, 25],
    [25, 27],
    [24, 26],
    [26, 28],
    [27, 31],
    [28, 32],
  ];
let lm;
export async function loadPose() {
  if (lm) return lm;
  const { PoseLandmarker } = await import('../vendor/pose/vision_bundle.mjs'),
    at = (p) => new URL('../vendor/pose/' + p, import.meta.url).href,
    make = (d) =>
      PoseLandmarker.createFromOptions(
        { wasmLoaderPath: at('vision_wasm_internal.js'), wasmBinaryPath: at('vision_wasm_internal.wasm') },
        {
          baseOptions: { modelAssetPath: at('pose_landmarker_lite.task'), delegate: d },
          runningMode: 'VIDEO',
          numPoses: 1,
          minPoseDetectionConfidence: 0.6,
          minTrackingConfidence: 0.6,
        },
      );
  try {
    lm = await make('GPU');
  } catch (e) {
    lm = await make('CPU');
  }
  return lm;
}
/* world points to the figure's axes, standing on the floor */
function joints(W) {
  const V = (i) => ({ x: W[i].x, y: -W[i].y, z: -W[i].z }),
    o = {};
  for (const k in IX) {
    o[k + 'R'] = V(IX[k][0]);
    o[k + 'L'] = V(IX[k][1]);
  }
  return o;
}
export async function open(root, { id, name, voice, note, onUse, onClose }) {
  const w = WATCH[id];
  let face = 'environment',
    stream,
    run = true,
    J = new Judge(id),
    fig,
    seen = 0,
    started = 0,
    flash = 0,
    last = -1,
    wake;
  root.innerHTML = `<div class="cam"><video id="cv" playsinline muted></video><canvas id="co"></canvas><div class="ct"><button class="chip" data-c="x">Close</button><button class="chip" data-c="flip">Flip camera</button></div><div class="cm"><canvas id="cf"></canvas></div><div class="cb"><div class="big" id="cn">${w.hold ? '0:00' : '0'}</div><p id="cq">The camera is getting ready. The first time you use it, Heft downloads about 16 MB.</p></div></div>
  <div class="cd"><h2></h2><p class="s mute">Stand your phone at about hip height, two or three metres to one side of you, so that your whole body is in the picture. ${w.see}</p><div class="row"><button class="btn" data-c="again">Restart</button><button class="btn p grow" data-c="use">${w.hold ? 'Use this time' : 'Use this count'}</button></div><p class="s mute">The video never leaves your phone and is not saved. ${note || 'This is an experiment. Check the count before saving.'} It cannot tell you whether a lift is safe.</p></div>`;
  root.querySelector('h2').textContent = name;
  const q = (i) => root.querySelector('#' + i),
    vid = q('cv'),
    /* voice is the name of the chosen voice, or '' for quiet */
    say = (clips, text) => speak(voice, clips, text),
    tell = (t) => {
      const e = q('cq');
      if (e) e.textContent = t;
    };
  const cam = async () => {
    stream?.getTracks().forEach((t) => t.stop());
    stream = await navigator.mediaDevices.getUserMedia({
      video: { facingMode: face, width: { ideal: 960 }, height: { ideal: 720 } },
      audio: false,
    });
    if (!run) {
      stream.getTracks().forEach((t) => t.stop());
      return;
    }
    vid.srcObject = stream;
    vid.classList.toggle('mir', face === 'user');
    q('co').classList.toggle('mir', face === 'user');
    await vid.play();
  };
  const stop = () => {
    run = false;
    stream?.getTracks().forEach((t) => t.stop());
    fig?.stop();
    try {
      wake?.release();
    } catch (e) {}
    hush();
    root.innerHTML = '';
  };
  root.onclick = async (e) => {
    const a = e.target.closest('[data-c]')?.dataset.c;
    if (a === 'x') {
      stop();
      onClose();
    }
    if (a === 'flip') {
      face = face === 'user' ? 'environment' : 'user';
      try {
        await cam();
      } catch (e) {
        tell('That camera could not be opened.');
      }
    }
    if (a === 'again') {
      J = new Judge(id);
      q('cn').textContent = w.hold ? '0:00' : '0';
      tell('Ready when you are.');
    }
    if (a === 'use') {
      const n = w.hold ? Math.round(J.held) : J.reps.length,
        s = J.summary();
      stop();
      onUse(n, s);
    }
  };
  try {
    await cam();
  } catch (e) {
    tell(
      e?.name === 'NotAllowedError'
        ? 'Heft does not have permission to use your camera. You can allow it in your browser settings.'
        : 'Heft could not find a camera.',
    );
    return { stop };
  }
  let det;
  try {
    det = await loadPose();
  } catch (e) {
    tell('The rep counter could not load. Please check your connection and try again.');
    return { stop };
  }
  if (!run) return { stop };
  try {
    wake = await navigator.wakeLock?.request('screen');
  } catch (e) {}
  try {
    fig = new Figure(q('cf'));
    fig.dist = 4.6;
    fig.az = 0.35;
  } catch (e) {}
  tell('Step into the picture, with one side facing the camera.');
  const loop = () => {
    if (!run) return;
    requestAnimationFrame(loop);
    if (vid.readyState < 2 || vid.currentTime === last) return;
    last = vid.currentTime;
    const t = performance.now(),
      R = det.detectForVideo(vid, t),
      P = R.landmarks[0],
      W = R.worldLandmarks[0],
      cv = q('co'),
      g = cv.getContext('2d');
    if (cv.width !== vid.videoWidth) {
      cv.width = vid.videoWidth;
      cv.height = vid.videoHeight;
    }
    g.clearRect(0, 0, cv.width, cv.height);
    if (!P) {
      seen = 0;
      if (started && t - flash > 2500) tell('You are out of the picture. Step back in when you are ready.');
      return;
    }
    const vis = (s) => w.body.reduce((a, k) => a + (P[IX[k][s]].visibility ?? 1), 0) / w.body.length,
      side = vis(0) > vis(1) ? 0 : 1,
      inside = w.body.every((k) => {
        const p = P[IX[k][side]];
        return p.x > -0.02 && p.x < 1.02 && p.y > -0.02 && p.y < 1.02;
      }),
      good = vis(side) > 0.6 && inside;
    g.lineWidth = cv.width / 110;
    g.lineCap = 'round';
    g.strokeStyle = good ? '#ffd21f' : '#ffffff88';
    for (const [a, b] of LINES) {
      if ((P[a].visibility ?? 1) < 0.4 || (P[b].visibility ?? 1) < 0.4) continue;
      g.beginPath();
      g.moveTo(P[a].x * cv.width, P[a].y * cv.height);
      g.lineTo(P[b].x * cv.width, P[b].y * cv.height);
      g.stroke();
    }
    const j = joints(W);
    if (fig) {
      const V = fig.cam.position.constructor,
        f = {},
        fl = Math.min(...Object.values(j).map((p) => p.y)) - 0.05;
      for (const k in j) f[k] = new V(j[k].x, j[k].y - fl, j[k].z);
      const mid = (a, b) => f[a].clone().add(f[b]).multiplyScalar(0.5);
      f.pel = mid('hipL', 'hipR');
      f.neck = mid('shL', 'shR');
      const e = new V((W[7].x + W[8].x) / 2, -(W[7].y + W[8].y) / 2 - fl + 0.03, -(W[7].z + W[8].z) / 2);
      f.head = e;
      fig.pose(f);
      fig.look = new V(f.pel.x, 0.8, f.pel.z);
      if (t - flash > 1800) fig.light([]);
      fig.draw();
    }
    if (!good) {
      seen = 0;
      if (t - flash > 2500)
        tell(
          inside
            ? 'Turn so that one side of your body faces the camera.'
            : 'Move back until your whole body is in the picture.',
        );
      return;
    }
    if (++seen < 8) return;
    if (!started) {
      started = 1;
      tell('Ready when you are.');
      say(['ready'], 'Ready');
    }
    const S = side ? 'L' : 'R',
      one = {};
    for (const k in IX) one[k] = j[k + S];
    const r = J.feed(one, t / 1000);
    if (w.hold) q('cn').textContent = Math.floor(J.held / 60) + ':' + String(Math.floor(J.held % 60)).padStart(2, '0');
    if (r) {
      if (r.rep) q('cn').textContent = r.rep;
      flash = t;
      if (r.rep || r.cue) play(r.rep ? 'rep' : 'care', { n: r.rep, fault: !!r.cue });
      tell(r.cue ? r.cue[0] : 'Counted');
      say(
        [r.rep && clip.number(r.rep), r.cue && clip.cue(r.cue[0])].filter(Boolean),
        (r.rep || '') + (r.cue ? '. ' + r.cue[0] : ''),
      );
      if (r.cue) fig?.light(r.cue[1], 'bad');
    }
  };
  loop();
  return { stop };
}
