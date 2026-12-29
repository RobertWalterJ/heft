/* A 3D figure used twice: to demonstrate each lift, and to mirror the person in front of the camera.
   Axes in metres: x is the way the figure faces, y is up, z is its right. */
import * as T from '../vendor/three.module.min.js';
/* The rig shares its bone names, offsets and lengths with the Desk Break mannequin (MIT, see moves/), so that library's recorded moves play on it. */
const SC = 1.03,
  D = Math.PI / 180,
  B = {
    thigh: 0.42 * SC,
    shank: 0.4 * SC,
    torso: 0.52 * SC,
    uarm: 0.29 * SC,
    farm: 0.25 * SC,
    sh: 0.205 * SC,
    hip: 0.09 * SC,
  };
const v = (x, y, z = 0) => new T.Vector3(x, y, z);
/* a and b are the two ends of the rep. h hip, t torso lean in degrees, f ankle, w wrist, hz half the hand width, fz half the foot width,
   k and e the way knees and elbows point, ft the way the toes point. R and L keys override one side. grip places the hands from the body.
   up: moving a to b is the effort. mus: parts drawn as working. */
export const POSES = {
  box_squat: {
    a: { h: [0, 0.92], t: 6 },
    b: { h: [-0.36, 0.53], t: 40 },
    all: { grip: 'back', hz: 0.38, e: [-0.5, -1], fz: 0.18 },
    prop: 'bar',
    box: [[-0.5, 0.21, 0, 0.36, 0.42, 0.5]],
    mus: ['thigh', 'pelvis'],
    az: 40,
  },
  goblet: {
    a: { h: [0, 0.92], t: 4 },
    b: { h: [-0.24, 0.47], t: 24 },
    all: { grip: 'chest', hz: 0.05, e: [0.1, -1], fz: 0.19 },
    prop: 'goblet',
    mus: ['thigh', 'pelvis'],
    az: 40,
  },
  leg_press: {
    a: { h: [0, 0.42], t: -48, f: [0.58, 0.98] },
    b: { f: [0.36, 0.76] },
    all: { w: [0.08, 0.36], hz: 0.27, k: [-0.4, 1], ft: [-0.7, 0.7], e: [-1, 0] },
    prop: 'sled',
    box: [
      [-0.27, 0.52, 0, 0.09, 0.8, 0.5, 48],
      [0, 0.28, 0, 0.34, 0.1, 0.5],
    ],
    mus: ['thigh', 'pelvis'],
    az: 20,
  },
  step_up: {
    a: { h: [0.04, 0.9], t: 12, fL: [0, 0.08] },
    b: { h: [0.42, 1.21], t: 2, fL: [0.44, 0.38] },
    all: { fR: [0.42, 0.38], grip: 'hang', arc: 0.14 },
    prop: 'dbs',
    up: 1,
    box: [[0.46, 0.15, 0, 0.42, 0.3, 0.7]],
    mus: ['thigh', 'pelvis'],
    az: 25,
  },
  deadlift: {
    a: { h: [-0.32, 0.55], t: 60, w: [0.12, 0.285] },
    b: { h: [0, 0.92], t: -2, w: [0.13, 0.88] },
    all: { hz: 0.25, fz: 0.12 },
    prop: 'bar',
    big: 1,
    up: 1,
    mus: ['thigh', 'pelvis', 'back'],
    az: 35,
  },
  rdl: {
    a: { h: [0, 0.92], t: -1, w: [0.12, 0.88] },
    b: { h: [-0.3, 0.8], t: 68, w: [0.11, 0.46] },
    all: { hz: 0.25 },
    prop: 'bar',
    mus: ['thigh', 'pelvis'],
    az: 25,
  },
  db_rdl: {
    a: { h: [0, 0.92], t: -1, w: [0.14, 0.88] },
    b: { h: [-0.3, 0.8], t: 68, w: [0.13, 0.46] },
    all: { hz: 0.2 },
    prop: 'dbz',
    mus: ['thigh', 'pelvis'],
    az: 25,
  },
  hip_thrust: {
    a: { h: [0, 0.22], t: -62 },
    b: { h: [0.05, 0.45], t: -89 },
    all: { f: [0.47, 0.08], grip: 'hip', hz: 0.3, k: [0.2, 1], fz: 0.15, e: [-0.2, 0.4], head: -60 },
    prop: 'bar',
    up: 1,
    box: [[-0.6, 0.2, 0, 0.38, 0.4, 1]],
    mus: ['pelvis', 'thigh'],
    az: 30,
  },
  leg_curl: {
    a: { sa: -6 },
    b: { sa: -108 },
    all: { h: [0, 0.53], t: -10, kn: [0.43, 0.55], w: [0.12, 0.5], hz: 0.26 },
    prop: 'roller',
    up: 1,
    box: [
      [0.1, 0.43, 0, 0.5, 0.1, 0.46],
      [-0.17, 0.82, 0, 0.09, 0.72, 0.42, 10],
    ],
    mus: ['thigh'],
    az: 15,
  },
  bb_row: {
    a: { w: [0.13, 0.56] },
    b: { w: [-0.03, 0.87] },
    all: { h: [-0.28, 0.8], t: 55, hz: 0.27, e: [-1, 0.6] },
    prop: 'bar',
    up: 1,
    mus: ['back', 'uarm'],
    az: 30,
  },
  pulldown: {
    a: { w: [0.02, 1.53] },
    b: { w: [0.13, 1.12] },
    all: { h: [0, 0.54], t: -9, f: [0.42, 0.08], hz: 0.34, e: [-0.1, -1, 0.5] },
    prop: 'latbar',
    up: 1,
    box: [
      [0, 0.44, 0, 0.36, 0.09, 0.4],
      [0.24, 0.7, 0, 0.12, 0.1, 0.44],
    ],
    mus: ['back', 'uarm'],
    az: 55,
  },
  band_pulldown: {
    a: { w: [0.02, 1.53] },
    b: { w: [0.13, 1.12] },
    all: { h: [0, 0.54], t: -9, f: [0.42, 0.08], hz: 0.34, e: [-0.1, -1, 0.5] },
    prop: 'cable',
    anchor: [0.05, 2.25],
    up: 1,
    box: [[0, 0.44, 0, 0.36, 0.09, 0.4]],
    mus: ['back', 'uarm'],
    az: 55,
  },
  cable_row: {
    a: { t: 14, w: [0.62, 0.76] },
    b: { t: -4, w: [0.2, 0.64] },
    all: { h: [0, 0.42], f: [0.72, 0.36], ft: [0.15, 1], k: [0, 1], hz: 0.06, e: [-1, -0.3] },
    prop: 'cable',
    anchor: [1.2, 0.6],
    up: 1,
    box: [
      [0, 0.31, 0, 0.5, 0.09, 0.36],
      [0.8, 0.36, 0, 0.05, 0.34, 0.5],
    ],
    mus: ['back', 'uarm'],
    az: 25,
  },
  band_row: {
    a: { t: 14, w: [0.62, 0.76] },
    b: { t: -4, w: [0.2, 0.64] },
    all: { h: [0, 0.42], f: [0.72, 0.36], ft: [0.15, 1], k: [0, 1], hz: 0.06, e: [-1, -0.3] },
    prop: 'cable',
    anchor: [0.8, 0.42],
    up: 1,
    box: [[0, 0.31, 0, 0.5, 0.09, 0.36]],
    mus: ['back', 'uarm'],
    az: 25,
  },
  db_row: {
    a: { wR: [0.15, 0.53] },
    b: { wR: [-0.08, 0.86] },
    all: { h: [-0.3, 0.84], t: 65, wL: [0.36, 0.56], hz: 0.2, e: [-1, 0.6] },
    prop: 'db1',
    up: 1,
    box: [
      [0.55, 0.44, -0.15, 0.8, 0.09, 0.3],
      [0.55, 0.2, -0.15, 0.08, 0.4, 0.2],
    ],
    mus: ['back', 'uarm'],
    az: 30,
  },
  face_pull: {
    a: { w: [0.5, 1.42], hz: 0.08 },
    b: { w: [0.14, 1.52], hz: 0.27 },
    all: { h: [0, 0.92], t: -4, e: [-0.5, -0.1, 1] },
    prop: 'rope',
    anchor: [1.3, 1.5],
    up: 1,
    mus: ['back', 'sho'],
    az: 50,
  },
  bench: {
    a: { w: [-0.2, 1.1] },
    b: { w: [-0.12, 0.72] },
    all: { h: [0.25, 0.56], t: -90, f: [0.62, 0.08], hz: 0.32, k: [0, 1], e: [0.3, -1, 0.9], fz: 0.24 },
    prop: 'bar',
    box: [
      [-0.12, 0.4, 0, 1.15, 0.09, 0.3],
      [0.3, 0.18, 0, 0.08, 0.36, 0.26],
      [-0.6, 0.18, 0, 0.08, 0.36, 0.26],
    ],
    mus: ['chest', 'uarm'],
    az: 35,
  },
  db_bench: {
    a: { w: [-0.2, 1.1], hz: 0.2 },
    b: { w: [-0.14, 0.74], hz: 0.36 },
    all: { h: [0.25, 0.56], t: -90, f: [0.62, 0.08], k: [0, 1], e: [0.3, -1, 0.9], fz: 0.24 },
    prop: 'dbz',
    box: [
      [-0.12, 0.4, 0, 1.15, 0.09, 0.3],
      [0.3, 0.18, 0, 0.08, 0.36, 0.26],
      [-0.6, 0.18, 0, 0.08, 0.36, 0.26],
    ],
    mus: ['chest', 'uarm'],
    az: 35,
  },
  chest_press: {
    a: { w: [0.17, 0.92] },
    b: { w: [0.44, 0.95] },
    all: { h: [0, 0.52], t: -9, f: [0.42, 0.08], hz: 0.27, e: [-0.7, -0.4, 0.8] },
    prop: 'levers',
    up: 1,
    box: [
      [0.03, 0.42, 0, 0.42, 0.09, 0.42],
      [-0.19, 0.8, 0, 0.09, 0.8, 0.4, 9],
    ],
    mus: ['chest', 'uarm'],
    az: 40,
  },
  db_press: {
    a: { w: [0.05, 1.1], hz: 0.31 },
    b: { w: [0, 1.63], hz: 0.2 },
    all: { h: [0, 0.54], t: -6, f: [0.42, 0.08], e: [0.2, -1, 0.7], fz: 0.2 },
    prop: 'dbz',
    up: 1,
    box: [
      [0.03, 0.44, 0, 0.42, 0.09, 0.36],
      [-0.16, 0.8, 0, 0.09, 0.66, 0.32, 8],
    ],
    mus: ['sho', 'uarm'],
    az: 55,
  },
  pushup: {
    a: { h: [0, 0.49], t: 74 },
    b: { h: [0.05, 0.2], t: 87 },
    all: {
      f: [-0.78, 0.13],
      w: [0.5, 0.07],
      hz: 0.24,
      k: [0, -1],
      e: [-1, 0.2, 0.5],
      ft: [0.25, -1],
      fz: 0.08,
      head: 80,
    },
    mus: ['chest', 'uarm'],
    az: 25,
  },
  deadbug: {
    a: { fR: [0.42, 0.55], wL: [-0.5, 0.64] },
    b: { fR: [0.8, 0.2], wL: [-0.98, 0.2] },
    all: {
      h: [0, 0.13],
      t: -90,
      fL: [0.42, 0.55],
      wR: [-0.5, 0.64],
      k: [0, 1],
      e: [0, -1],
      ft: [0.3, 1],
      hz: 0.18,
      fz: 0.1,
    },
    mus: ['abs'],
    az: 20,
  },
  pallof: {
    a: { w: [0.2, 1.2] },
    b: { w: [0.56, 1.22] },
    all: { h: [0, 0.89], t: 4, hz: 0.03, fz: 0.2, e: [-0.3, -1, 0.5] },
    prop: 'cable',
    anchor: [0.4, 1.2, -1.3],
    up: 1,
    mus: ['abs'],
    az: 60,
  },
  band_pallof: {
    a: { w: [0.2, 1.2] },
    b: { w: [0.56, 1.22] },
    all: { h: [0, 0.89], t: 4, hz: 0.03, fz: 0.2, e: [-0.3, -1, 0.5] },
    prop: 'cable',
    anchor: [0.4, 1.2, -1.3],
    up: 1,
    mus: ['abs'],
    az: 60,
  },
  side_plank: {
    a: {},
    b: {},
    all: { h: [0, 0.92], t: 0, roll: 69, fz: 0.03, wR: [0.27, 0.04, 1.36], wL: [0.04, 0.55, 0.9], e: [-0.4, -1] },
    hold: 1,
    mus: ['abs', 'pelvis'],
    az: 80,
  },
  plank: {
    a: {},
    b: {},
    all: {
      h: [0, 0.25],
      t: 79,
      f: [-0.78, 0.13],
      w: [0.7, 0.05],
      hz: 0.17,
      k: [0, -1],
      e: [-1, -1],
      ft: [0.25, -1],
      fz: 0.08,
      head: 80,
    },
    hold: 1,
    mus: ['abs'],
    az: 20,
  },
  carry: {
    a: { fR: [0.24, 0.08], fL: [-0.26, 0.13] },
    b: { fR: [-0.26, 0.13], fL: [0.24, 0.08] },
    all: { h: [0, 0.9], t: 2, grip: 'hang' },
    prop: 'dbs',
    walk: 1,
    mus: ['abs', 'farm'],
    az: 35,
  },
  split_squat: {
    a: { h: [0, 0.86], t: 6 },
    b: { h: [0, 0.56], t: 10 },
    all: { fR: [0.38, 0.08], fL: [-0.42, 0.15], grip: 'hang' },
    prop: 'dbs',
    mus: [],
    az: 25,
  },
  bw_squat: {
    a: { h: [0, 0.92], t: 4, w: [0.3, 1.2] },
    b: { h: [-0.27, 0.47], t: 32, w: [0.55, 1.05] },
    all: { hz: 0.12, fz: 0.18, e: [0, -1] },
    mus: [],
    az: 40,
  },
  calf_raise: {
    a: { h: [0, 0.92], f: [0, 0.08] },
    b: { h: [0.05, 1.01], f: [0.04, 0.17], ft: [1, -0.75] },
    all: { t: 0, grip: 'hang' },
    prop: 'dbs',
    up: 1,
    mus: [],
    az: 20,
  },
  kb_swing: {
    a: { h: [-0.28, 0.74], t: 62, w: [-0.14, 0.53] },
    b: { h: [0, 0.92], t: -3, w: [0.5, 1.28] },
    all: { hz: 0.05, fz: 0.2, e: [0, -1] },
    prop: 'kb',
    up: 1,
    quick: 1,
    mus: [],
    az: 25,
  },
  glute_bridge: {
    a: { h: [0, 0.13], t: -90 },
    b: { h: [-0.07, 0.38], t: -120 },
    all: { f: [0.42, 0.08], w: [0.02, 0.05], hz: 0.3, k: [0.2, 1], head: -90, fz: 0.14, e: [0, 1] },
    up: 1,
    mus: [],
    az: 20,
  },
  curl: {
    a: { w: [0.06, 0.89] },
    b: { w: [0.22, 1.27] },
    all: { h: [0, 0.92], t: 0, hz: 0.2, e: [-0.55, -0.85] },
    prop: 'dbz',
    up: 1,
    mus: [],
    az: 35,
  },
  pushdown: {
    a: { w: [0.28, 1.17] },
    b: { w: [0.15, 0.89] },
    all: { h: [-0.03, 0.92], t: 6, hz: 0.08, e: [-0.6, -0.8] },
    prop: 'cable',
    anchor: [0.34, 2.1],
    up: 1,
    mus: [],
    az: 30,
  },
  lat_raise: {
    a: { ra: 12 },
    b: { ra: 86 },
    all: { h: [0, 0.92], t: 3, e: [-0.4, 0, 0.3] },
    prop: 'dbs',
    up: 1,
    mus: [],
    az: 60,
  },
  db_incline: {
    a: { w: [-0.2, 1], hz: 0.36 },
    b: { w: [-0.13, 1.37], hz: 0.19 },
    all: { h: [0, 0.52], t: -45, f: [0.45, 0.08], e: [0.2, -1, 0.8], fz: 0.2 },
    prop: 'dbz',
    up: 1,
    box: [
      [0.05, 0.41, 0, 0.38, 0.09, 0.34],
      [-0.3, 0.68, 0, 0.09, 0.78, 0.32, 45],
    ],
    mus: [],
    az: 35,
  },
  bird_dog: {
    a: { fL: [-0.42, 0.07], wR: [0.5, 0.04] },
    b: { fL: [-0.84, 0.5], wR: [1.03, 0.56] },
    all: {
      h: [0, 0.51],
      t: 88,
      fR: [-0.42, 0.07],
      wL: [0.5, 0.04],
      k: [1, -1],
      ft: [-1, -0.1],
      e: [-1, -0.2],
      hz: 0.17,
      fz: 0.1,
      head: 75,
    },
    mus: [],
    az: 20,
  },
  hex_squat: {
    a: { h: [-0.3, 0.53], t: 50, w: [0.06, 0.33] },
    b: { h: [0, 0.92], t: 1, w: [0.03, 0.9] },
    all: { hz: 0.33, fz: 0.14 },
    prop: 'hex',
    up: 1,
    mus: [],
    az: 35,
  },
  squat: {
    a: { h: [0, 0.92], t: 6 },
    b: { h: [-0.3, 0.5], t: 42 },
    all: { grip: 'back', hz: 0.38, e: [-0.5, -1], fz: 0.18 },
    prop: 'bar',
    mus: [],
    az: 40,
  },
  good_morning: {
    a: { h: [0, 0.92], t: 4 },
    b: { h: [-0.27, 0.82], t: 64 },
    all: { grip: 'back', hz: 0.38, e: [-0.5, -1], fz: 0.14 },
    prop: 'bar',
    mus: [],
    az: 25,
  },
  pullup: {
    a: { h: [0, 1.12], t: 0, f: [0, 0.29] },
    b: { h: [-0.06, 1.6], t: -10, f: [0.02, 0.78] },
    all: { w: [0.05, 2.2], hz: 0.3, e: [0.2, -1, 0.9], ft: [0.3, -1], fz: 0.1 },
    prop: 'pbar',
    up: 1,
    box: [
      [0.05, 1.1, -0.8, 0.07, 2.2, 0.07],
      [0.05, 1.1, 0.8, 0.07, 2.2, 0.07],
    ],
    mus: [],
    az: 40,
  },
  rev_lunge: {
    a: { h: [0, 0.92], t: 2, fL: [0, 0.08] },
    b: { h: [-0.14, 0.57], t: 12, fL: [-0.62, 0.14] },
    all: { fR: [0.02, 0.08], grip: 'hang', arc: 0.06 },
    prop: 'dbs',
    mus: [],
    az: 25,
  },
  tib_raise: {
    a: { ft: [1, 0] },
    b: { ft: [1, 0.6] },
    all: { h: [-0.12, 0.86], t: -8, f: [0.16, 0.08], grip: 'hang', fz: 0.11 },
    up: 1,
    box: [[-0.34, 1, 0, 0.06, 2, 1.1]],
    mus: [],
    az: 40,
  },
  nordic: {
    a: { h: [-0.06, 0.49], t: 0, w: [0.14, 0.62] },
    b: { h: [0.27, 0.34], t: 52, w: [0.72, 0.16] },
    all: { f: [-0.47, 0.1], ft: [-1, -0.25], k: [0.6, -1], hz: 0.2, e: [-0.3, -1], fz: 0.1, head: 35 },
    box: [[-0.5, 0.2, 0, 0.12, 0.06, 0.5]],
    mus: [],
    az: 25,
  },
  erg: {
    a: { h: [0.18, 0.47], t: 28, rd: 0.535 },
    b: { h: [-0.2, 0.47], t: -16, rd: 0.3 },
    all: { f: [0.62, 0.38], ft: [0.45, 0.9], k: [0, 1], hz: 0.16, e: [-1, -0.25, 0.35], grip: 'row', fz: 0.1 },
    seq: { h: [0, 0.55], t: [0.4, 0.8], rd: [0.68, 1] },
    prop: 'erg',
    up: 1,
    row: 1,
    mus: [],
    az: 18,
  },
  stand: { a: {}, b: {}, all: { h: [0, 0.92], t: 0, w: [0.03, 0.9], hz: 0.34, fz: 0.16 }, hold: 1, mus: [], az: 25 },
};
/* Common slips, drawn as variations of the lifts above for side-by-side comparison. Each changes one thing. */
const slip = (id, change) => ({ ...POSES[id], ...change, all: { ...POSES[id].all, ...change.all } });
Object.assign(POSES, {
  rdl_x: slip('rdl', { b: { h: [-0.2, 0.56], t: 48, w: [0.3, 0.4] }, all: { k: [1, 0] } }),
  deadlift_x: slip('deadlift', { seq: { h: [0, 0.55], t: [0.5, 1] } }),
  bb_row_x: slip('bb_row', {
    a: { h: [-0.3, 0.8], t: 62, w: [0.13, 0.52] },
    b: { h: [-0.14, 0.88], t: 24, w: [0, 0.98] },
  }),
  plank_x: slip('plank', { all: { h: [0.02, 0.14], t: 68 } }),
  pushup_x: slip('pushup', { a: { h: [0.02, 0.32], t: 65 }, b: { h: [0.07, 0.11], t: 78 } }),
  db_press_x: slip('db_press', {
    a: { w: [0.02, 1.1], hz: 0.31, t: -10 },
    b: { w: [-0.12, 1.58], hz: 0.2, t: -27, h: [0.08, 0.54] },
  }),
  erg_x: slip('erg', { seq: { h: [0.1, 0.8], t: [0.3, 0.8], rd: [0, 0.35] } }),
});
/* The figure is an anatomical illustration: a smooth off-white body with a dark contour, and fifteen muscle groups drawn on its surface.
   Ink shows roles: black for the main muscles, hatched grey for the supporting ones. Red marks a fault. Yellow and blue keep their meanings in the app. */
const INK = '#0a0a0a',
  PAPER = '#f4f1e8',
  MID = '#68645b',
  RED = '#e0262b',
  LW = 9;
export const MUSCLES = [
    'quads',
    'hams',
    'glutes',
    'calves',
    'tibs',
    'low',
    'abs',
    'obl',
    'lats',
    'upb',
    'chest',
    'sho',
    'bi',
    'tri',
    'fore',
  ],
  opt = { hatch: true };
/* torso regions: du is the distance round the body from the centre line (as a fraction of the way round), y the height above the hip joints in metres */
const FRONT = [
  [
    'chest',
    2,
    [
      [0.008, 0.455],
      [0.06, 0.475],
      [0.122, 0.445],
      [0.14, 0.39],
      [0.112, 0.32],
      [0.05, 0.3],
      [0.008, 0.325],
    ],
  ],
  [
    'obl',
    2,
    [
      [0.068, 0.275],
      [0.13, 0.3],
      [0.19, 0.2],
      [0.186, 0.06],
      [0.12, 0.015],
      [0.068, 0.04],
    ],
  ],
  [
    'abs',
    1,
    [
      [-0.056, 0.29],
      [0.056, 0.29],
      [0.052, 0.03],
      [0.03, -0.025],
      [-0.03, -0.025],
      [-0.052, 0.03],
    ],
  ],
];
const BACK = [
  [
    'upb',
    1,
    [
      [0, 0.61],
      [0.05, 0.565],
      [0.175, 0.5],
      [0.125, 0.42],
      [0.03, 0.265],
      [-0.03, 0.265],
      [-0.125, 0.42],
      [-0.175, 0.5],
      [-0.05, 0.565],
    ],
  ],
  [
    'lats',
    2,
    [
      [0.036, 0.3],
      [0.13, 0.405],
      [0.228, 0.4],
      [0.218, 0.26],
      [0.13, 0.13],
      [0.036, 0.085],
    ],
  ],
  [
    'low',
    2,
    [
      [0.008, 0.24],
      [0.05, 0.25],
      [0.06, 0.1],
      [0.046, -0.012],
      [0.008, -0.012],
    ],
  ],
  [
    'glutes',
    2,
    [
      [0.01, 0.065],
      [0.1, 0.08],
      [0.2, 0.02],
      [0.215, -0.06],
      [0.14, -0.125],
      [0.02, -0.125],
    ],
  ],
];
/* limb regions: a is the angle round the limb from its front (positive is the outer side), t the distance along it from the top */
const LIMB = {
  thigh: [
    [
      'glutes',
      [
        [112, -0.06],
        [180, -0.06],
        [262, -0.06],
        [258, 0.13],
        [215, 0.23],
        [180, 0.19],
        [140, 0.23],
        [108, 0.13],
      ],
    ],
    [
      'quads',
      [
        [-50, 0.1],
        [0, 0.06],
        [60, 0.1],
        [74, 0.45],
        [42, 0.86],
        [0, 0.93],
        [-30, 0.84],
        [-58, 0.45],
      ],
    ],
    [
      'hams',
      [
        [125, 0.29],
        [180, 0.26],
        [235, 0.29],
        [242, 0.56],
        [215, 0.86],
        [180, 0.91],
        [145, 0.86],
        [118, 0.56],
      ],
    ],
  ],
  shank: [
    [
      'calves',
      [
        [122, 0.06],
        [180, 0.03],
        [238, 0.06],
        [248, 0.28],
        [216, 0.55],
        [180, 0.63],
        [144, 0.55],
        [112, 0.28],
      ],
    ],
    [
      'tibs',
      [
        [0, 0.08],
        [46, 0.07],
        [62, 0.35],
        [46, 0.68],
        [18, 0.72],
        [-6, 0.35],
      ],
    ],
  ],
  uarm: [
    [
      'sho',
      [
        [-180, -0.05],
        [180, -0.05],
        [180, 0.14],
        [140, 0.25],
        [90, 0.4],
        [40, 0.25],
        [0, 0.15],
        [-90, 0.1],
        [-180, 0.14],
      ],
    ],
    [
      'bi',
      [
        [-46, 0.38],
        [0, 0.33],
        [50, 0.38],
        [58, 0.62],
        [35, 0.88],
        [0, 0.93],
        [-30, 0.88],
        [-50, 0.62],
      ],
    ],
    [
      'tri',
      [
        [125, 0.32],
        [180, 0.26],
        [235, 0.32],
        [240, 0.62],
        [215, 0.88],
        [180, 0.93],
        [145, 0.88],
        [120, 0.62],
      ],
    ],
  ],
  farm: [
    [
      'fore',
      [
        [-70, 0.05],
        [0, 0.02],
        [80, 0.05],
        [86, 0.4],
        [50, 0.72],
        [0, 0.77],
        [-45, 0.72],
        [-76, 0.4],
      ],
    ],
    [
      'fore',
      [
        [108, 0.05],
        [180, 0.02],
        [252, 0.05],
        [256, 0.4],
        [224, 0.72],
        [180, 0.77],
        [140, 0.72],
        [104, 0.4],
      ],
    ],
  ],
};
/* bone, part, length, radius along it, texture size, joint size. Lengths and offsets are the rig's own, in its units. */
const LB = {
  arm: [
    'uarm',
    0.29,
    [
      [0.054, 0],
      [0.057, 0.3],
      [0.049, 0.7],
      [0.042, 1],
    ],
    330,
    300,
    0.066,
  ],
  elbow: [
    'farm',
    0.25,
    [
      [0.043, 0],
      [0.047, 0.25],
      [0.038, 0.65],
      [0.029, 1],
    ],
    270,
    260,
    0.044,
  ],
  leg: [
    'thigh',
    0.42,
    [
      [0.084, 0],
      [0.094, 0.2],
      [0.089, 0.45],
      [0.074, 0.75],
      [0.06, 1],
    ],
    530,
    440,
    0.076,
  ],
  knee: [
    'shank',
    0.4,
    [
      [0.057, 0],
      [0.066, 0.23],
      [0.06, 0.42],
      [0.045, 0.72],
      [0.036, 1],
    ],
    360,
    420,
    0.06,
  ],
};
const TORSO = [
    [0, -0.125],
    [0.07, -0.112],
    [0.13, -0.07],
    [0.162, -0.02],
    [0.166, 0.02],
    [0.154, 0.09],
    [0.135, 0.17],
    [0.14, 0.25],
    [0.158, 0.34],
    [0.172, 0.43],
    [0.16, 0.49],
    [0.1, 0.535],
    [0.058, 0.56],
    [0.05, 0.6],
  ],
  WAIST = 0.154;
/* a closed, softly rounded outline through the given points */
const blob = (pts) => {
  const p = new Path2D(),
    n = pts.length,
    m = (i) => [(pts[i][0] + pts[(i + 1) % n][0]) / 2, (pts[i][1] + pts[(i + 1) % n][1]) / 2];
  p.moveTo(...m(n - 1));
  for (let i = 0; i < n; i++) p.quadraticCurveTo(...pts[i], ...m(i));
  p.closePath();
  return p;
};
/* a surface of revolution with evenly spaced rings, so its picture is not stretched. Front is +z and the picture starts at the right side. */
const lathe = (p, n, seg = 40) => {
  const y0 = p[0][1],
    y1 = p.at(-1)[1],
    q = [];
  for (let i = 0; i <= n; i++) {
    const y = y0 + ((y1 - y0) * i) / n;
    let k = 0;
    while (k < p.length - 2 && p[k + 1][1] < y) k++;
    const f = (y - p[k][1]) / (p[k + 1][1] - p[k][1]);
    q.push(new T.Vector2(Math.max(0.0005, p[k][0] + (p[k + 1][0] - p[k][0]) * f), y));
  }
  return new T.LatheGeometry(q, seg).rotateY(-Math.PI / 2);
};
const part = (a, b) => {
  const at = (y) => {
    let k = 0;
    while (k < TORSO.length - 2 && TORSO[k + 1][1] < y) k++;
    const f = (y - TORSO[k][1]) / (TORSO[k + 1][1] - TORSO[k][1]);
    return TORSO[k][0] + (TORSO[k + 1][0] - TORSO[k][0]) * f;
  };
  return [[at(a), a], ...TORSO.filter((p) => p[1] > a && p[1] < b), [at(b), b]];
};
const GRAD = new T.DataTexture(new Uint8Array([176, 228, 255]), 3, 1, T.RedFormat);
GRAD.minFilter = GRAD.magFilter = T.NearestFilter;
GRAD.needsUpdate = true;
/* the dark contour: each shape is drawn again, slightly larger and inside out */
const outline = (th) =>
  new T.ShaderMaterial({
    side: T.BackSide,
    uniforms: { th: { value: th } },
    vertexShader:
      'uniform float th;void main(){vec4 p=modelViewMatrix*vec4(position,1.);p.xyz+=normalize(normalMatrix*normal)*th;gl_Position=projectionMatrix*p;}',
    fragmentShader: 'void main(){gl_FragColor=vec4(.04,.04,.04,1.);}',
  });
let HC, PC;
const hatch = () => {
    if (!HC) {
      HC = document.createElement('canvas');
      HC.width = HC.height = 20;
      const x = HC.getContext('2d');
      x.fillStyle = PAPER;
      x.fillRect(0, 0, 20, 20);
      x.strokeStyle = INK;
      x.lineWidth = 7;
      x.lineCap = 'square';
      for (const o of [-20, 0, 20]) {
        x.beginPath();
        x.moveTo(o - 4, 24);
        x.lineTo(o + 24, -4);
        x.stroke();
      }
    }
    return HC;
  },
  pick2d = () => (PC = PC || document.createElement('canvas').getContext('2d'));
const mix = (a, b, s) =>
  a === undefined
    ? b
    : b === undefined
      ? a
      : Array.isArray(a)
        ? a.map((x, i) => x + ((b[i] ?? x) - x) * s)
        : typeof a === 'number'
          ? a + (b - a) * s
          : a;
function ik(a, c, l1, l2, pole) {
  const d = c.clone().sub(a);
  let n = Math.min(d.length(), (l1 + l2) * 0.999);
  n = Math.max(n, Math.abs(l1 - l2) + 0.01);
  d.normalize();
  const x = (l1 * l1 - l2 * l2 + n * n) / (2 * n),
    h = Math.sqrt(Math.max(0, l1 * l1 - x * x)),
    p = pole.clone().addScaledVector(d, -pole.dot(d));
  if (p.length() < 1e-4) p.set(0, 0, 1);
  p.normalize();
  return [a.clone().addScaledVector(d, x).addScaledVector(p, h), a.clone().addScaledVector(d, n)];
}
/* joints for a lift at s from 0 (start) to 1 (far end) */
export function solve(id, s) {
  const P = POSES[id],
    q = { f: [0, 0.08], fz: 0.13, hz: 0.2, k: [1, 0.15], e: [-1, -0.3], ft: [1, 0], ...P.all };
  for (const k of new Set([...Object.keys(P.a), ...Object.keys(P.b)]))
    q[k] = mix(
      P.a[k] ?? P.all?.[k],
      P.b[k] ?? P.a[k],
      P.seq?.[k] ? Math.max(0, Math.min(1, (s - P.seq[k][0]) / (P.seq[k][1] - P.seq[k][0]))) : s,
    );
  const j = {},
    hip = v(...q.h),
    u = v(Math.sin(q.t * D), Math.cos(q.t * D)),
    fw = v(Math.cos(q.t * D), -Math.sin(q.t * D)),
    sh = hip.clone().addScaledVector(u, B.torso),
    ha = (q.head ?? q.t * 0.7) * D;
  const roll = (p) => {
    if (!q.roll) return p;
    const r = q.roll * D,
      y = p.y - 0.05;
    return v(p.x, 0.05 + y * Math.cos(r) - p.z * Math.sin(r) + 0.03, y * Math.sin(r) + p.z * Math.cos(r));
  };
  j.pel = roll(hip.clone());
  j.neck = roll(sh.clone());
  j.head = roll(sh.clone().add(v(Math.sin(ha) * 0.23 + 0.02, Math.cos(ha) * 0.23)));
  for (const [S, z] of [
    ['R', 1],
    ['L', -1],
  ]) {
    const f = q['f' + S] || q.f;
    let an = v(f[0], f[1] + (q.arc && S === 'L' ? Math.sin(s * Math.PI) * q.arc : 0), z * q.fz);
    const h = (j['hip' + S] = roll(hip.clone().add(v(0, 0, z * B.hip))));
    if (q.sa !== undefined && q.kn) {
      j['kn' + S] = v(q.kn[0], q.kn[1], z * 0.12);
      an = j['kn' + S].clone().add(v(Math.cos(q.sa * D), Math.sin(q.sa * D)).multiplyScalar(B.shank));
      j['an' + S] = an;
    } else [j['kn' + S], j['an' + S]] = ik(h, roll(an), B.thigh, B.shank, v(q.k[0], q.k[1], z * 0.25));
    const toe = q.sa !== undefined ? v(-Math.sin(q.sa * D), Math.cos(q.sa * D)) : v(...q.ft);
    j['toe' + S] = j['an' + S]
      .clone()
      .add(toe.normalize().multiplyScalar(0.17))
      .add(v(0, -0.0, z * 0.03));
    const g = (j['sh' + S] = roll(sh.clone().add(v(0, -0.0, z * B.sh)))),
      wo = q['w' + S] || q.w;
    let w;
    if (q.ra !== undefined) w = g.clone().add(v(0.07, -0.54 * Math.cos(q.ra * D), z * 0.54 * Math.sin(q.ra * D)));
    else if (q.grip === 'row') {
      const dy = g.y - 0.74;
      w = v(g.x + Math.sqrt(Math.max(0.01, q.rd * q.rd - dy * dy)), 0.74, z * q.hz);
    } else if (wo) w = v(wo[0], wo[1], wo[2] ?? z * q.hz);
    else if (q.grip === 'hang') w = g.clone().add(v(0.02, -0.54, z * 0.07));
    else if (q.grip === 'back')
      w = sh
        .clone()
        .addScaledVector(fw, -0.07)
        .addScaledVector(u, 0.02)
        .add(v(0, 0, z * q.hz));
    else if (q.grip === 'chest')
      w = sh
        .clone()
        .addScaledVector(fw, 0.24)
        .addScaledVector(u, -0.12)
        .add(v(0, 0, z * q.hz));
    else
      w = hip
        .clone()
        .addScaledVector(fw, 0.15)
        .add(v(0, 0, z * q.hz));
    [j['el' + S], j['wr' + S]] = ik(g, w, B.uarm, B.farm, v(q.e[0], q.e[1], z * (q.e[2] ?? 0.25)));
  }
  return j;
}
const PART = {
  thigh: ['quads', 'hams'],
  shank: ['calves'],
  uarm: ['bi', 'tri'],
  farm: ['fore'],
  chest: ['chest'],
  abs: ['abs', 'obl'],
  pelvis: ['glutes'],
  back: ['lats', 'upb'],
  sho: ['sho'],
};
const basis = (x, y, z) => new T.Quaternion().setFromRotationMatrix(new T.Matrix4().makeBasis(x, y, z));
/* the part of a that is square to n; fb when there is none */
const perp = (a, n, fb) => {
  const p = a.clone().addScaledVector(n, -a.dot(n));
  if (p.length() < 0.02) p.copy(fb).addScaledVector(n, -fb.dot(n));
  return p.normalize();
};
/* a knee or elbow axis that fades to the body's own left as the limb straightens, so nothing flips */
const hinge = (c, fb) => {
  const k = Math.min(1, c.length() / 0.2);
  return c
    .normalize()
    .multiplyScalar(k)
    .addScaledVector(fb, 1 - k);
};
export class Figure {
  /* flat: the atlas, a front and a back view side by side with no shading */
  constructor(canvas, o = {}) {
    this.c = canvas;
    this.flat = !!o.flat;
    this.r = new T.WebGLRenderer({ canvas, antialias: true, alpha: true });
    this.size = o.size; /* a fixed size in pixels, for a canvas that is not on the page */
    this.fps = o.fps; /* draw at most this many times a second */
    this.r.setPixelRatio(o.size ? 1 : Math.min(devicePixelRatio || 1, 2));
    this.r.shadowMap.enabled = !this.flat;
    this.r.shadowMap.type = T.PCFSoftShadowMap;
    this.s = new T.Scene();
    this.cam = new T.PerspectiveCamera(26, 1, 0.1, 30);
    this.oc = new T.OrthographicCamera(-1, 1, 1, -1, 0.1, 30);
    const k = (this.key = new T.DirectionalLight(0xffffff, 3.15));
    k.position.set(1.5, 4, 2.5);
    k.castShadow = true;
    k.shadow.mapSize.set(1024, 1024);
    Object.assign(k.shadow.camera, { left: -2.6, right: 2.6, top: 2.6, bottom: -1.6 });
    k.shadow.radius = 5;
    k.shadow.bias = -0.0005;
    this.s.add(k);
    if (!this.flat) {
      const fl = new T.Mesh(new T.PlaneGeometry(14, 14), new T.ShadowMaterial({ opacity: 0.2 }));
      fl.rotation.x = -Math.PI / 2;
      fl.receiveShadow = true;
      this.s.add(fl);
    }
    const m = (c) => new T.MeshToonMaterial({ color: c, gradientMap: GRAD });
    this.M = {
      kit: m(0x9a9aa0),
      alu: m(0xd0d2d8),
      steel: m(0x55555c),
      box: m(0x8a8a90),
      plate: m(0x1f4fe0),
      dark: m(0x18181b),
    };
    this.OUT = outline(0.0085);
    this.OUT2 = outline(0.005);
    this.g = new T.Group();
    this.s.add(this.g);
    this.p = new T.Group();
    this.s.add(this.p);
    this.az = 35 * D;
    this.el = 0.14;
    this.dist = 0;
    this.look = v(0, 0.9, 0);
    this.box = [1.2, 1.95, 1.2];
    this.st = { p: [], s: [] };
    this.tex = [];
    this.hit = [];
    this.sho = [];
    this.build();
    this.show();
    this.ready = Promise.resolve();
    if (o.still) return; /* no dragging to turn */
    let d;
    canvas.addEventListener('pointerdown', (e) => {
      d = e.clientX;
      canvas.setPointerCapture(e.pointerId);
    });
    canvas.addEventListener('pointermove', (e) => {
      if (d !== undefined) {
        this.az -= (e.clientX - d) * 0.01;
        d = e.clientX;
      }
    });
    for (const n of ['pointerup', 'pointercancel']) canvas.addEventListener(n, () => (d = undefined));
  }
  /* the body: fifteen bones, each carrying one rigid piece. x is the figure's left, y up and z its front; a limb at rest hangs straight down. */
  build() {
    const sc = (this.sc = new T.Group()),
      bn = (this.bn = {}),
      flat = this.flat;
    sc.scale.setScalar(SC);
    this.g.add(sc);
    const bone = (n, par, x, y, z) => {
      const b = new T.Object3D();
      b.position.set(x, y, z);
      (par ? bn[par] : sc).add(b);
      bn[n] = b;
    };
    bone('hips', null, 0, 0.95, 0);
    bone('spine', 'hips', 0, 0.11, 0);
    bone('neck', 'spine', 0, 0.41, 0);
    for (const [S, sx] of [
      ['L', 1],
      ['R', -1],
    ]) {
      bone('arm' + S, 'spine', sx * 0.205, 0.36, 0);
      bone('elbow' + S, 'arm' + S, 0, -0.29, 0);
      bone('hand' + S, 'elbow' + S, 0, -0.25, 0);
      bone('leg' + S, 'hips', sx * 0.09, -0.05, 0);
      bone('knee' + S, 'leg' + S, 0, -0.42, 0);
      bone('foot' + S, 'knee' + S, 0, -0.4, 0);
    }
    const mat = (o) => (flat ? new T.MeshBasicMaterial(o) : new T.MeshToonMaterial({ ...o, gradientMap: GRAD })),
      plain = () => mat({ color: PAPER }),
      ball = (r) => new T.SphereGeometry(r, 24, 16);
    const put = (b, geo, m, x = 0, y = 0, z = 0) => {
      const me = new T.Mesh(geo, m);
      me.position.set(x, y, z);
      me.castShadow = true;
      me.add(new T.Mesh(geo, this.OUT));
      bn[b].add(me);
      return me;
    };
    /* each textured piece keeps the outlines of its regions, so a tap can be matched to a muscle */
    const skin = (W, H, draw) => {
      const c = document.createElement('canvas');
      c.width = W;
      c.height = H;
      const t = new T.CanvasTexture(c);
      t.colorSpace = T.SRGBColorSpace;
      t.wrapS = T.RepeatWrapping;
      t.anisotropy = 4;
      const regs = [];
      this.tex.push(() => {
        const x = c.getContext('2d');
        x.fillStyle = PAPER;
        x.fillRect(0, 0, W, H);
        x.lineJoin = 'round';
        regs.length = 0;
        draw(x, (id, pts) => {
          const p = blob(pts);
          regs.push([id, p]);
          x.fillStyle = this.fill(id, x);
          x.fill(p);
          x.lineWidth = LW;
          x.strokeStyle = INK;
          x.stroke(p);
        });
        t.needsUpdate = true;
      });
      const m = mat({ map: t });
      m.userData = { regs, W, H };
      return m;
    };
    const TS = 1.04,
      trunk = (y0, y1) => (x, reg) => {
        const W = 960,
          H = Math.round((y1 - y0) * 1000),
          P = (c, sg, pts) => pts.map(([du, y]) => [(c + sg * du) * W, (1 - (y - y0) / (y1 - y0)) * H]);
        for (const [c, set] of [
          [0.25, FRONT],
          [0.75, BACK],
        ])
          for (const [id, n, pts] of set) {
            if (n === 2) reg(id, P(c, -1, pts));
            reg(id, P(c, 1, pts));
          }
        x.strokeStyle = this.tone('abs') === INK || this.tone('abs') === RED ? PAPER : INK;
        x.lineWidth = LW * 0.6;
        x.beginPath();
        for (const y of [0.21, 0.13, 0.055]) {
          const [a, b] = P(0.25, 1, [
            [-0.046, y],
            [0.046, y],
          ]);
          x.moveTo(...a);
          x.lineTo(...b);
        }
        const [a, b] = P(0.25, 1, [
          [0, 0.275],
          [0, -0.01],
        ]);
        x.moveTo(...a);
        x.lineTo(...b);
        x.stroke();
      };
    const piece = (b, y0, y1, off) => {
      const g = lathe(
        part(y0, y1).map(([r, y]) => [r, y * TS - off]),
        y1 - y0 > 0.3 ? 36 : 24,
        48,
      );
      g.scale(1.06, 1, 0.63);
      this.hit.push(put(b, g, skin(960, Math.round((y1 - y0) * 1000), trunk(y0, y1))));
    };
    piece('hips', -0.125, WAIST, 0.05);
    piece('spine', WAIST, 0.6, 0.16);
    put('spine', ball(0.08), plain()).scale.set(1.45, 1, 1);
    put('neck', new T.CylinderGeometry(0.046, 0.054, 0.15, 18), plain(), 0, 0.03, 0);
    const sk = ball(0.098);
    sk.scale(0.9, 1.2, 1.04);
    put('neck', sk, plain(), 0, 0.172, 0.012);
    for (const [S, sg] of [
      ['L', 1],
      ['R', -1],
    ]) {
      for (const b in LB) {
        const [k, len, pr, W, H, jr] = LB[b];
        this.hit.push(
          put(
            b + S,
            lathe(pr.map(([r, t]) => [r, -t * len]).reverse(), 24, 32),
            skin(W, H, (x, reg) => {
              for (const [id, pts] of LIMB[k])
                for (const o of [-W, 0, W])
                  reg(
                    id,
                    pts.map(([an, tt]) => [((((0.25 + (sg * an) / 360) % 1) + 1) % 1) * W + o, tt * H]),
                  );
            }),
          ),
        );
        const jb = put(b + S, ball(jr), plain());
        if (b === 'arm') {
          jb.userData.mu = 'sho';
          this.sho.push(jb);
          this.hit.push(jb);
        }
      }
      put('hand' + S, ball(0.03), plain());
      put('hand' + S, new T.CapsuleGeometry(0.031, 0.045, 8, 14), plain(), 0, -0.07, 0);
      put('foot' + S, ball(0.038), plain());
      const ft = new T.CapsuleGeometry(0.04, 0.135, 8, 16).rotateX(Math.PI / 2);
      ft.scale(1.08, 0.85, 1);
      put('foot' + S, ft, plain(), 0, -0.04, 0.07);
    }
  }
  rod(x, a, b) {
    const d = b.clone().sub(a),
      n = d.length() || 1e-4;
    x.position.copy(a).addScaledVector(d, 0.5);
    x.scale.set(1, n, 1);
    x.quaternion.setFromUnitVectors(v(0, 1, 0), d.divideScalar(n));
  }
  /* turn joint positions into bone rotations. In the model x is its left, y up and z its front; a limb at rest hangs straight down. */
  pose(j) {
    this.last = j;
    const b = this.bn;
    if (!b) return;
    this.sc.rotation.y = 0;
    const up = j.neck.clone().sub(j.pel).normalize(),
      side = perp(j.shR.clone().sub(j.shL), up, v(0, 0, 1)),
      left = side.clone().negate(),
      fw = up.clone().cross(side),
      W = {},
      set = (n, par, q) => {
        W[n] = q;
        b[n].quaternion.copy(par ? W[par].clone().invert().multiply(q) : q);
      },
      limb = (d, h) => {
        const y = d.clone().negate(),
          x = perp(h, y, left);
        return basis(x, y, x.clone().cross(y));
      };
    set('hips', null, basis(left, up, fw));
    b.hips.position
      .copy(j.pel)
      .addScaledVector(up, 0.05 * SC)
      .divideScalar(SC);
    set('spine', 'hips', W.hips.clone());
    const nd = j.head.clone().sub(j.neck).normalize(),
      nz = perp(fw, nd, up);
    set('neck', 'spine', basis(nd.clone().cross(nz), nd, nz));
    for (const S of 'RL') {
      const t = j['kn' + S]
          .clone()
          .sub(j['hip' + S])
          .normalize(),
        c = j['an' + S]
          .clone()
          .sub(j['kn' + S])
          .normalize(),
        hk = hinge(t.clone().cross(c), left);
      set('leg' + S, 'hips', limb(t, hk));
      set('knee' + S, 'leg' + S, limb(c, hk));
      const fz = j['toe' + S]
          .clone()
          .sub(j['an' + S])
          .normalize(),
        fy = perp(c.clone().negate(), fz, up);
      set('foot' + S, 'knee' + S, basis(fy.clone().cross(fz), fy, fz));
      const u = j['el' + S]
          .clone()
          .sub(j['sh' + S])
          .normalize(),
        f = j['wr' + S]
          .clone()
          .sub(j['el' + S])
          .normalize(),
        he = hinge(f.clone().cross(u), left);
      set('arm' + S, 'spine', limb(u, he));
      set('elbow' + S, 'arm' + S, limb(f, he));
      set('hand' + S, 'elbow' + S, W['elbow' + S].clone());
    }
  }
  tone(id) {
    const s = this.st;
    return s.p.includes(id) ? (s.bad ? RED : INK) : s.s.includes(id) ? MID : PAPER;
  }
  fill(id, x) {
    const t = this.tone(id);
    return t === MID && opt.hatch ? x.createPattern(hatch(), 'repeat') : t;
  }
  /* main muscles in solid ink, helpers hatched. mat 'bad' paints the main ones red. Redraws only when something changed. */
  show(main = [], help = [], mat = 'on') {
    const k = main + '|' + help + '|' + mat;
    if (k === this.shown) return;
    this.shown = k;
    this.st = { p: main, s: help, bad: mat === 'bad' };
    this.tex.forEach((f) => f());
    for (const b of this.sho) b.material.color.set(this.tone('sho'));
  }
  /* the rep counter marks body parts by name */
  light(list, mat = 'bad') {
    this.show(
      list.flatMap((n) => PART[n] || []),
      [],
      mat,
    );
  }
  ortho(i, a) {
    const c = this.oc,
      s = Math.max(1.98, 1.02 / a),
      cy = 0.94;
    c.left = (-s * a) / 2;
    c.right = (s * a) / 2;
    c.top = s / 2;
    c.bottom = -s / 2;
    c.updateProjectionMatrix();
    c.position.set(i ? -6 : 6, cy, 0);
    c.lookAt(0, cy, 0);
    c.updateMatrixWorld();
    return c;
  }
  /* which muscle is under a tap. A near miss counts, so small muscles are easier to hit. */
  pick(e) {
    const r = this.c.getBoundingClientRect(),
      ray = new T.Raycaster();
    let x = (e.clientX - r.left) / r.width,
      cam = this.cam;
    if (this.flat) {
      const i = x < 0.5 ? 0 : 1;
      x = (x - i * 0.5) * 2;
      cam = this.ortho(i, r.width / 2 / r.height);
    }
    ray.setFromCamera(new T.Vector2(x * 2 - 1, 1 - ((e.clientY - r.top) / r.height) * 2), cam);
    const h = ray.intersectObjects(this.hit, false)[0];
    if (!h) return;
    if (h.object.userData.mu) return h.object.userData.mu;
    const { regs, W, H } = h.object.material.userData,
      px = h.uv.x * W,
      py = (1 - h.uv.y) * H,
      c = pick2d();
    for (const [id, p] of regs) if (c.isPointInPath(p, px, py)) return id;
    c.lineWidth = 70;
    for (const [id, p] of regs) if (c.isPointInStroke(p, px, py)) return id;
  }
  /* play a recorded move. c holds 16-bit numbers: rest (a quaternion for each bone), pos (hips, in mm) and q (the bones that move, frame by frame).
     The recording faces the model's own front, so the whole model is turned to face this scene's +x. */
  clip(c) {
    this.cl = c;
    this.P = {};
    this.id = null;
    this.last = null;
    this.p.clear();
    this.show();
    const b = c.box,
      hy = (c.pos[1] / 1000) * SC,
      lo = c.view === 'head' ? hy + 0.3 : c.view === 'upper' ? hy - 0.15 : 0,
      lie = b[5] - b[2] > 1.1 && b[4] < 1.1;
    this.look = v(((b[2] + b[5]) / 2) * SC, (b[4] * SC + 0.1 + lo) / 2, (-(b[0] + b[3]) / 2) * SC);
    this.box = [(b[5] - b[2]) * SC + 0.25, b[4] * SC + 0.12 - lo, (b[3] - b[0]) * SC + 0.25];
    this.dist = 0;
    this.az = (lie ? 24 : 50) * D;
    if (c.seat) {
      const top = hy - 0.105,
        x = (c.pos[2] / 1000) * SC - 0.04,
        z = (-c.pos[0] / 1000) * SC,
        ad = (w, h, d, px, py, pz) => {
          const m = new T.Mesh(new T.BoxGeometry(w, h, d), this.M.box);
          m.position.set(px, py, pz);
          m.castShadow = true;
          m.add(new T.Mesh(m.geometry, this.OUT2));
          this.p.add(m);
        };
      ad(0.44, 0.05, 0.44, x, top - 0.025, z);
      for (const [i, k] of [
        [1, 1],
        [1, -1],
        [-1, 1],
        [-1, -1],
      ])
        ad(0.04, top - 0.05, 0.04, x + i * 0.19, (top - 0.05) / 2, z + k * 0.19);
    }
    this.frame(0);
  }
  frame(ms) {
    const c = this.cl,
      b = this.bn;
    if (!c || !b) return;
    this.sc.rotation.y = Math.PI / 2;
    const f = Math.min(c.n - 1.001, (((ms / 1000) % c.dur) / c.dur) * (c.n - 1)),
      i = Math.floor(f),
      a = f - i,
      k = c.names.length,
      q0 = new T.Quaternion(),
      q1 = new T.Quaternion(),
      Q = (s, o) => s.set(c.q[o], c.q[o + 1], c.q[o + 2], c.q[o + 3]).normalize();
    c.bones.forEach((n, x) => {
      const m = c.names.indexOf(n);
      if (m < 0)
        b[n].quaternion.set(c.rest[x * 4], c.rest[x * 4 + 1], c.rest[x * 4 + 2], c.rest[x * 4 + 3]).normalize();
      else b[n].quaternion.copy(Q(q0, (i * k + m) * 4)).slerp(Q(q1, ((i + 1) * k + m) * 4), a);
    });
    const o = i * 3,
      p = c.pos;
    b.hips.position
      .set(p[o] + (p[o + 3] - p[o]) * a, p[o + 1] + (p[o + 4] - p[o + 1]) * a, p[o + 2] + (p[o + 5] - p[o + 2]) * a)
      .divideScalar(1000);
  }
  lift(id, mu) {
    this.cl = null;
    const P = POSES[id],
      M = this.M;
    this.p.clear();
    this.P = P;
    this.id = id;
    this.az = P.az * D;
    if (
      mu?.m?.length &&
      !mu.all &&
      mu.m.every((x) => ['hams', 'glutes', 'low', 'lats', 'upb', 'tri', 'calves'].includes(x))
    )
      this.az *= -1;
    this.show(mu?.m, mu?.h);
    const add = (geo, mat) => {
      const x = new T.Mesh(geo, mat);
      x.castShadow = true;
      x.add(new T.Mesh(geo, this.OUT2));
      this.p.add(x);
      return x;
    };
    for (const [x, y, z, w, h, d, rot] of P.box || []) {
      const b = add(new T.BoxGeometry(w, h, d), M.box);
      b.position.set(x, y, z);
      if (rot) b.rotation.z = rot * D;
    }
    const cyl = (r, l, m) => {
      const x = add(new T.CylinderGeometry(r, r, l, 28), m);
      x.rotation.x = Math.PI / 2;
      return x;
    };
    const bar = (l, pl) => {
      const g = new T.Group();
      this.p.add(g);
      const put = (x, z) => {
        x.position.z = z;
        g.add(x);
      };
      put(cyl(0.014, l, M.kit), 0);
      if (pl)
        for (const s of [-1, 1]) {
          put(cyl(pl, 0.045, M.plate), s * l * 0.41);
          put(cyl(0.04, 0.05, M.kit), s * l * 0.375);
        }
      return g;
    };
    const db = () => {
      const g = new T.Group();
      this.p.add(g);
      const put = (x, z) => {
        x.position.z = z;
        g.add(x);
      };
      put(cyl(0.015, 0.16, M.kit), 0);
      for (const s of [-1, 1]) put(cyl(0.062, 0.08, M.plate), s * 0.1);
      return g;
    };
    const hand = (j, S) =>
        j['wr' + S].clone().addScaledVector(
          j['wr' + S]
            .clone()
            .sub(j['el' + S])
            .normalize(),
          0.075,
        ),
      mean = (j) => hand(j, 'R').add(hand(j, 'L')).multiplyScalar(0.5),
      rod = (r = 0.006) => add(new T.CylinderGeometry(r, r, 1, 8), M.dark);
    const k = P.prop;
    this.up = () => {};
    if (k === 'bar') {
      const b = bar(1.9, P.big ? 0.225 : 0.17);
      this.up = (j) => {
        b.position.copy(mean(j));
      };
    }
    if (k === 'latbar') {
      const b = bar(1),
        c = rod();
      this.up = (j) => {
        const m = mean(j);
        b.position.copy(m);
        this.rod(c, m, v(0.08, 2.15));
      };
    }
    if (k === 'dbs' || k === 'dbz' || k === 'db1') {
      const n = (k === 'db1' ? ['R'] : ['R', 'L']).map((S) => [S, db()]);
      if (k !== 'dbz') n.forEach((x) => (x[1].rotation.y = Math.PI / 2));
      this.up = (j) => n.forEach(([S, x]) => x.position.copy(hand(j, S)));
    }
    if (k === 'kb') {
      const g = new T.Group();
      this.p.add(g);
      const b = add(new T.SphereGeometry(0.09, 24, 16), M.plate),
        h = add(new T.TorusGeometry(0.05, 0.013, 10, 24), M.kit);
      h.position.y = 0.08;
      g.add(b, h);
      this.up = (j) => {
        const m = mean(j),
          d = m.clone().sub(j.neck).normalize();
        g.position.copy(m).addScaledVector(d, 0.09);
        g.quaternion.setFromUnitVectors(v(0, -1, 0), d);
      };
    }
    if (k === 'erg') {
      const bx = (w, h, d, x, y, z, mt, rz) => {
          const b = add(new T.BoxGeometry(w, h, d), mt);
          b.position.set(x, y, z);
          if (rz) b.rotation.z = rz * D;
          return b;
        },
        wh = (r, l, mt, x, y, z = 0) => {
          const c = cyl(r, l, mt);
          c.position.set(x, y, z);
          return c;
        };
      bx(1.7, 0.07, 0.085, -0.16, 0.3, 0, M.alu);
      bx(1.66, 0.008, 0.05, -0.16, 0.339, 0, M.steel);
      bx(0.05, 0.27, 0.05, -0.96, 0.15, 0, M.dark);
      bx(0.07, 0.03, 0.36, -0.96, 0.015, 0, M.dark);
      bx(0.62, 0.08, 0.09, 0.98, 0.3, 0, M.dark);
      bx(0.07, 0.2, 0.07, 1.3, 0.1, 0, M.dark);
      bx(0.08, 0.035, 0.6, 1.32, 0.018, 0, M.dark);
      for (const z of [-0.27, 0.27]) wh(0.04, 0.03, M.steel, 1.37, 0.04, z);
      for (const z of [-0.1, 0.1]) {
        bx(0.016, 0.31, 0.115, 0.728, 0.426, z, M.steel, -26.6);
        bx(0.06, 0.03, 0.115, 0.675, 0.3, z, M.steel, -26.6);
      }
      wh(0.26, 0.12, M.dark, 1.22, 0.42);
      for (const z of [-0.062, 0.062]) {
        const t = add(new T.TorusGeometry(0.2, 0.012, 10, 40), M.steel);
        t.position.set(1.22, 0.42, z);
        wh(0.1, 0.006, M.steel, 1.22, 0.42, z * 1.02);
        wh(0.035, 0.02, M.alu, 1.22, 0.42, z * 1.05);
      }
      bx(0.05, 0.02, 0.03, 1.39, 0.59, 0.07, M.plate, 45);
      this.rod(rod(0.012), v(1.1, 0.64), v(0.99, 1));
      bx(0.03, 0.14, 0.18, 0.975, 1.04, 0, M.dark, 20);
      bx(0.006, 0.1, 0.14, 0.957, 1.035, 0, M.alu, 20);
      const h = cyl(0.016, 0.46, M.dark),
        c = rod(0.004),
        seat = add(new T.SphereGeometry(1, 24, 16), M.dark),
        car = bx(0.2, 0.03, 0.13, 0, 0.355, 0, M.steel);
      seat.scale.set(0.15, 0.035, 0.16);
      c.material = M.alu;
      this.up = (j) => {
        const m = mean(j);
        h.position.copy(m);
        this.rod(c, m, v(1.12, 0.69));
        seat.position.set(j.pel.x - 0.02, 0.385, 0);
        car.position.x = j.pel.x - 0.02;
      };
    }
    if (k === 'hex') {
      const g = new T.Group();
      this.p.add(g);
      const m = (a, b, r, mt) => {
          const x = new T.Mesh(new T.CylinderGeometry(r, r, 1, 12), mt);
          x.castShadow = true;
          x.add(new T.Mesh(x.geometry, this.OUT2));
          g.add(x);
          this.rod(x, a, b);
        },
        H = [
          [0, -0.45],
          [0.28, -0.24],
          [0.28, 0.24],
          [0, 0.45],
          [-0.28, 0.24],
          [-0.28, -0.24],
        ].map((p) => v(p[0], 0, p[1]));
      H.forEach((p, i) => m(p, H[(i + 1) % 6], 0.014, M.kit));
      for (const z of [-0.31, 0.31]) m(v(-0.22, 0, z), v(0.22, 0, z), 0.016, M.dark);
      for (const s of [-1, 1]) {
        m(v(0, 0, s * 0.45), v(0, 0, s * 0.88), 0.022, M.kit);
        const pl = new T.Mesh(new T.CylinderGeometry(0.225, 0.225, 0.05, 28), M.plate);
        pl.rotation.x = Math.PI / 2;
        pl.position.z = s * 0.62;
        pl.castShadow = true;
        pl.add(new T.Mesh(pl.geometry, this.OUT2));
        g.add(pl);
      }
      this.up = (j) => g.position.copy(mean(j));
    }
    if (k === 'pbar') cyl(0.018, 1.66, M.kit).position.set(0.05, 2.2, 0);
    if (k === 'goblet') {
      const x = db();
      x.rotation.x = Math.PI / 2;
      this.up = (j) => x.position.copy(mean(j));
    }
    if (k === 'cable' || k === 'rope') {
      const c = rod(),
        r = k === 'rope' ? [rod(0.012), rod(0.012)] : [],
        h = k === 'cable' ? bar(0.2) : null,
        a = v(...P.anchor);
      this.up = (j) => {
        const m = mean(j);
        if (h) {
          h.position.copy(m);
          this.rod(c, m, a);
        } else {
          const n = m.clone().add(v(0.12, 0));
          this.rod(c, n, a);
          this.rod(r[0], n, hand(j, 'R'));
          this.rod(r[1], n, hand(j, 'L'));
        }
      };
    }
    if (k === 'roller') {
      const x = cyl(0.05, 0.42, M.kit);
      this.up = (j) => {
        x.position.copy(j.anR).add(j.anL).multiplyScalar(0.5);
        const d = j.anR.clone().sub(j.knR).normalize();
        x.position.addScaledVector(v(d.y, -d.x), 0.09);
      };
    }
    if (k === 'sled') {
      const x = add(new T.BoxGeometry(0.06, 0.6, 0.62), M.kit);
      x.rotation.z = 45 * D;
      this.up = (j) => x.position.copy(j.anR).add(j.anL).multiplyScalar(0.5).add(v(0.0, 0.12));
    }
    if (k === 'levers') {
      const h = ['R', 'L'].map((S) => [S, rod(0.016), rod(0.016)]);
      this.up = (j) =>
        h.forEach(([S, a, b]) => {
          const p = hand(j, S);
          this.rod(a, p.clone().add(v(0, -0.07)), p.clone().add(v(0, 0.07)));
          this.rod(b, p.clone().add(v(0, 0.07)), v(-0.25, 1.35, p.z * 1.2));
        });
    }
    /* frame the whole movement */
    let lo = v(9, 9, 9),
      hi = v(-9, -9, -9);
    for (const s of [0, 0.5, 1]) {
      const j = solve(id, s);
      for (const n in j) {
        lo.min(j[n]);
        hi.max(j[n]);
      }
    }
    lo.y = 0;
    if (k === 'bar' || k === 'latbar') hi.y += 0.12;
    if (k === 'erg') {
      hi.x = 1.5;
      lo.x = -1;
      hi.y = 1.02;
    }
    this.look = v((lo.x + hi.x) / 2, (lo.y + hi.y) / 2 + 0.02, (lo.z + hi.z) / 2);
    this.box = [hi.x - lo.x + 0.35, hi.y + 0.28, hi.z - lo.z + 0.3];
    this.dist = 0;
    this.at(0);
  }
  at(s) {
    const j = solve(this.id, s);
    this.pose(j);
    this.up(j);
    return j;
  }
  /* phase within a rep, slower on the lowering half */
  phase(t) {
    const P = this.P;
    if (P.hold) return 0;
    if (P.walk) return (1 - Math.cos((t / 550) * Math.PI)) / 2;
    const e = (x) => x * x * (3 - 2 * x),
      go = P.row ? 800 : P.quick ? 620 : P.up ? 1050 : 1900,
      back = P.row ? 1600 : P.quick ? 760 : P.up ? 1900 : 1050,
      h = P.row || P.quick ? 60 : 450,
      T_ = go + back + 2 * h;
    t %= T_;
    return t < h ? 0 : t < h + go ? e((t - h) / go) : t < 2 * h + go ? 1 : 1 - e((t - 2 * h - go) / back);
  }
  draw() {
    const w = this.size?.[0] || this.c.clientWidth || 300,
      h = this.size?.[1] || this.c.clientHeight || 300;
    if (w !== this.w || h !== this.h) {
      this.w = w;
      this.h = h;
      this.r.setSize(w, h, false);
      this.cam.aspect = w / h;
      this.cam.updateProjectionMatrix();
    }
    if (this.flat) {
      this.r.setScissorTest(true);
      for (const i of [0, 1]) {
        this.r.setViewport((i * w) / 2, 0, w / 2, h);
        this.r.setScissor((i * w) / 2, 0, w / 2, h);
        this.r.render(this.s, this.ortho(i, w / 2 / h));
      }
      return;
    }
    let d = this.dist;
    const L = this.look;
    if (!d) {
      const c = Math.abs(Math.cos(this.az)),
        s = Math.abs(Math.sin(this.az)),
        W = this.box[0] * c + this.box[2] * s,
        f = Math.tan(13 * D);
      d = Math.max(this.box[1] / 2 / f, W / 2 / f / this.cam.aspect) + 0.5;
    }
    this.cam.position.set(
      L.x + Math.sin(this.az) * Math.cos(this.el) * d,
      L.y + Math.sin(this.el) * d,
      L.z + Math.cos(this.az) * Math.cos(this.el) * d,
    );
    this.cam.lookAt(L);
    /* a red ring that points at one joint, for comparisons */
    if (this.ring) {
      const j = this.mark && this.last?.[this.mark];
      this.ring.visible = !!j;
      if (j) {
        this.ring.position.copy(j);
        this.ring.quaternion.copy(this.cam.quaternion);
      }
    }
    this.key.position.set(L.x + Math.sin(this.az + 0.6) * 3, 4, L.z + Math.cos(this.az + 0.6) * 3);
    this.r.render(this.s, this.cam);
  }
  /* draw a ring round a joint, such as 'pel' or 'elR' */
  point(joint) {
    this.mark = joint;
    if (this.ring || !joint) return;
    this.ring = new T.Mesh(
      new T.RingGeometry(0.115, 0.14, 40),
      new T.MeshBasicMaterial({ color: RED, depthTest: false, transparent: true }),
    );
    this.ring.renderOrder = 9;
    this.s.add(this.ring);
  }
  /* give two figures one camera, so only the movement differs */
  match(other) {
    const lo = (i) =>
        Math.min(this.look.getComponent(i) - this.box[i] / 2, other.look.getComponent(i) - other.box[i] / 2),
      hi = (i) => Math.max(this.look.getComponent(i) + this.box[i] / 2, other.look.getComponent(i) + other.box[i] / 2);
    const a = [0, 1, 2].map(lo),
      b = [0, 1, 2].map(hi);
    for (const f of [this, other]) {
      f.look = v((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2);
      f.look.y += 0.04;
      f.box = [b[0] - a[0], b[1] - a[1] + 0.18, b[2] - a[2]];
    }
    other.az = this.az;
  }
  /* t0: a shared start time keeps two figures in step */
  play(t0 = performance.now()) {
    const still = matchMedia(
      '(prefers-reduced-motion:reduce)',
    ).matches; /* a figure hidden behind the full-screen page (#page) keeps its place but stops drawing, to save the battery */
    const pg = document.getElementById('page'),
      f = () => {
        if (!this.c.isConnected || this.off) return this.stop();
        if (pg && !pg.hidden && !pg.contains(this.c) && !this.c.closest('dialog[open],#coach,#run'))
          return (this.raf = requestAnimationFrame(f));
        /* nothing to draw while its screen is hidden, and a small figure does not need every frame */
        if (this.c.offsetParent === null) return (this.raf = requestAnimationFrame(f));
        if (this.fps) {
          const now = performance.now();
          if (now - (this.drawn || 0) < 1000 / this.fps) return (this.raf = requestAnimationFrame(f));
          this.drawn = now;
        }
        if (this.speed !== 0) {
          const t = (performance.now() - t0) * (this.speed || 1);
          if (this.cl) this.frame(t);
          else if (this.id) this.at(this.phase(t));
        }
        this.draw();
        this.raf = requestAnimationFrame(f);
      };
    if (still) {
      this.speed = 0;
      if (this.id) this.at(this.stillAt ?? 1);
    }
    f();
  }
  stop() {
    cancelAnimationFrame(this.raf);
    this.off = 1;
    this.r.dispose();
    this.r.forceContextLoss?.();
  }
}

/* Small still pictures of lifts for lists. One hidden figure draws them all, and each is drawn only once. */
let easel;
const stills = new Map();
export function thumb(id, mu) {
  if (stills.has(id)) return stills.get(id);
  if (!POSES[id]) return '';
  try {
    easel ||= new Figure(document.createElement('canvas'), { size: [168, 168], still: true });
    easel.lift(id, mu);
    easel.at(POSES[id].hold ? 0 : id === 'erg' ? 0.55 : 1);
    easel.draw();
    const url = easel.c.toDataURL();
    stills.set(id, url);
    return url;
  } catch (e) {
    return '';
  }
}
