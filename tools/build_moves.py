"""Builds moves/moves.json and moves/<category>.bin from the Desk Break animation library (MIT, Shlomy Reshef).
Run:  python3 -I tools/build_moves.py <exercises.glb> <exercises.json> moves
Each clip is resampled to 12 frames a second. Only bones that move are stored, as 16-bit quaternions.
Per clip in the .bin: 15 rest quaternions, then hips positions (mm), then the moving bones' quaternions, frame by frame."""
import sys, json, struct, math
import numpy as np
glb, meta, out = sys.argv[1:4]
FPS = 12
SKIP = {'funny', 'dance'}
BONES = ['hips', 'spine', 'neck', 'armL', 'elbowL', 'handL', 'armR', 'elbowR', 'handR', 'legL', 'kneeL', 'footL', 'legR', 'kneeR', 'footR']
PARENT = {'spine': 'hips', 'neck': 'spine', 'armL': 'spine', 'elbowL': 'armL', 'handL': 'elbowL', 'armR': 'spine', 'elbowR': 'armR', 'handR': 'elbowR',
          'legL': 'hips', 'kneeL': 'legL', 'footL': 'kneeL', 'legR': 'hips', 'kneeR': 'legR', 'footR': 'kneeR'}
TIPS = {'neck': [(0, .28, 0), (0, .2, .1)], 'handL': [(0, -.16, 0)], 'handR': [(0, -.16, 0)], 'footL': [(0, -.08, .18), (0, -.08, -.05)], 'footR': [(0, -.08, .18), (0, -.08, -.05)],
        'hips': [(.14, 0, .1), (-.14, 0, -.1)], 'spine': [(.18, .3, .11), (-.18, .3, -.11)]}
b = open(glb, 'rb').read(); n = struct.unpack('<I', b[12:16])[0]; J = json.loads(b[20:20 + n]); BIN = b[20 + n + 8:]
def acc(i):
    a = J['accessors'][i]; v = J['bufferViews'][a['bufferView']]; k = {'SCALAR': 1, 'VEC3': 3, 'VEC4': 4}[a['type']]
    o = v.get('byteOffset', 0) + a.get('byteOffset', 0)
    return np.frombuffer(BIN, np.float32, a['count'] * k, o).reshape(a['count'], k).astype(np.float64)
node = {x['name']: x for x in J['nodes'] if 'name' in x}; name = [x.get('name') for x in J['nodes']]
OFF = {k: np.array(node[k].get('translation', [0, 0, 0])) for k in BONES}
def qmul(a, c):
    x1, y1, z1, w1 = a.T; x2, y2, z2, w2 = c.T
    return np.stack([w1*x2 + x1*w2 + y1*z2 - z1*y2, w1*y2 - x1*z2 + y1*w2 + z1*x2, w1*z2 + x1*y2 - y1*x2 + z1*w2, w1*w2 - x1*x2 - y1*y2 - z1*z2], 1)
def qrot(q, p):
    u = q[:, :3]; w = q[:, 3:]; p = np.broadcast_to(p, u.shape); t = 2 * np.cross(u, p)
    return p + w * t + np.cross(u, t)
def clean(s):
    s = s.replace('\u2014', ',').replace('\u2013', '-').replace('\u2019', "'").strip()
    assert '<' not in s and 'http' not in s.lower() and len(s) < 220, s
    return s
M = json.load(open(meta, encoding='utf-8')); info = {e['id']: e for e in M['exercises']}
anims = {a['name']: a for a in J['animations']}
index = []; bins = {}
for e in M['exercises']:
    if e['category'] in SKIP: continue
    a = anims[e['id']]; tr = {}
    for c in a['channels']:
        s = a['samplers'][c['sampler']]; tr[(name[c['target']['node']], c['target']['path'])] = (acc(s['input'])[:, 0], acc(s['output']))
    t0 = min(t[0] for t, _ in tr.values()); dur = max(t[-1] for t, _ in tr.values()) - t0
    N = max(2, math.ceil(dur * FPS) + 1); ts = t0 + np.linspace(0, dur, N)
    Q = {}
    for k in BONES:
        t, q = tr.get((k, 'rotation'), (np.array([t0]), np.array([[0, 0, 0, 1.]])))
        q = q.copy()
        for i in range(1, len(q)):
            if np.dot(q[i], q[i - 1]) < 0: q[i] = -q[i]
        r = np.stack([np.interp(ts, t, q[:, c]) for c in range(4)], 1); Q[k] = r / np.linalg.norm(r, axis=1, keepdims=True)
    t, p = tr.get(('hips', 'translation'), (np.array([t0]), OFF['hips'][None]))
    pos = np.stack([np.interp(ts, t, p[:, c]) for c in range(3)], 1)
    WQ = {}; WP = {}; lo = np.full(3, 9.); hi = np.full(3, -9.)
    for k in BONES:
        if k == 'hips': WQ[k] = Q[k]; WP[k] = pos
        else: par = PARENT[k]; WQ[k] = qmul(WQ[par], Q[k]); WP[k] = WP[par] + qrot(WQ[par], OFF[k])
        for pt in [WP[k]] + [WP[k] + qrot(WQ[k], np.array(o)) for o in TIPS.get(k, [])]: lo = np.minimum(lo, pt.min(0)); hi = np.maximum(hi, pt.max(0))
    mov = [k for k in BONES if np.abs(Q[k] - Q[k][0]).max() > 2e-4]
    blob = np.concatenate([np.round(np.concatenate([Q[k][0] for k in BONES]) * 32767), np.round(pos.ravel() * 1000),
                           np.round(np.stack([Q[k] for k in mov], 1).ravel() * 32767) if mov else np.zeros(0)]).astype('<i2').tobytes()
    cat = e['category']; buf = bins.setdefault(cat, bytearray())
    steps = [clean(x) for x in e.get('steps_en', [])]
    index.append({'id': e['id'], 'n': clean(e['en']), 'c': cat, 'a': clean(e.get('amount_en', '')), 's': [x for x in steps if not x.startswith('!')], 'w': [x[1:].strip() for x in steps if x.startswith('!')],
                  'd': round(dur, 2), 'f': N, 'm': sum(1 << BONES.index(k) for k in mov), 'o': len(buf), 'v': e.get('view', ''), **({'once': 1} if e.get('once') else {}), **({'seat': 1} if e.get('seated') else {}),
                  'b': [round(float(x), 2) for x in (*lo, *hi)]})
    buf += blob
json.dump({'fps': FPS, 'bones': BONES, 'moves': index}, open(out + '/moves.json', 'w'), separators=(',', ':'), ensure_ascii=False)
for c, buf in bins.items(): open(f'{out}/{c}.bin', 'wb').write(buf)
print(len(index), 'moves', {c: len(v) for c, v in bins.items()}, 'views', sorted({m['v'] for m in index}), 'once', sum('once' in m for m in index), 'seat', sum('seat' in m for m in index))
