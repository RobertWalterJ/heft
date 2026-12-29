/* Heft service worker. Bump VERSION whenever a shell file changes.
   This origin is shared with other apps: only caches that start with "heft-" are ever touched. */
const VERSION = '0.14.6';
const SHELL = 'heft-shell-' + VERSION,
  FONTS = 'heft-fonts',
  POSE = 'heft-pose-0.10.21',
  VOICE = 'heft-voice-1'; // bump when the recordings in voice/ change
const FILES = [
  './',
  'index.html',
  'css/app.css',
  'js/app.js',
  'js/lifts.js',
  'js/back.js',
  'js/log.js',
  'js/schedule.js',
  'js/cards.js',
  'js/figure.js',
  'js/coach.js',
  'js/learn.js',
  'js/moves.js',
  'js/voice.js',
  'js/sound.js',
  'vendor/three.module.min.js',
  'moves/moves.json',
  ...[
    'hips-legs',
    'back-spine',
    'neck-shoulders-arms',
    'cardio-low-impact',
    'balance',
    'floor-lying',
    'floor-seated',
    'yoga',
    'chair',
  ].map((c) => 'moves/' + c + '.bin'),
  'icons/icon.svg',
  'icons/icon-192.png',
  'icons/icon-512.png',
  'icons/icon-maskable-512.png',
];
const FONT_CSS = 'https://fonts.googleapis.com/css2?family=Archivo:wdth,wght@62..125,400..900&display=swap';
self.addEventListener('install', (e) => {
  e.waitUntil(
    Promise.all([
      caches.open(SHELL).then((c) => c.addAll(FILES.map((f) => new Request(f, { cache: 'no-cache' })))),
      caches
        .open(FONTS)
        .then((c) => c.add(new Request(FONT_CSS, { mode: 'cors' })))
        .catch(() => {}),
    ]),
  );
});
self.addEventListener('activate', (e) => {
  let old;
  e.waitUntil(
    caches
      .keys()
      .then((ks) => {
        old = ks.some((k) => k.startsWith('heft-shell-') && k !== SHELL);
        return Promise.all(
          ks
            .filter(
              (k) =>
                (k.startsWith('heft-shell-') && k !== SHELL) ||
                (k.startsWith('heft-pose-') && k !== POSE) ||
                (k.startsWith('heft-voice-') && k !== VOICE),
            )
            .map((k) => caches.delete(k)),
        );
      })
      .then(() => self.clients.claim())
      /* after an update, every open tab moves to the new version together. An older tab left running would load
         newer files into older code, and could save over records it does not understand. */
      .then(() => old && self.clients.matchAll({ type: 'window' }))
      /* started but not waited for: a page cannot load until this step has finished */
      .then((tabs) => {
        for (const t of tabs || []) t.navigate(t.url).catch(() => {});
      }),
  );
});
self.addEventListener('message', (e) => {
  if (e.data === 'skipWaiting') self.skipWaiting();
});
const keep = (name, req) =>
  caches.open(name).then((c) =>
    c.match(req).then(
      (hit) =>
        hit ||
        fetch(req).then((r) => {
          if (r.ok) c.put(req, r.clone());
          return r;
        }),
    ),
  );
self.addEventListener('fetch', (e) => {
  const req = e.request,
    url = new URL(req.url),
    root = new URL('./', location.href).pathname;
  if (req.method !== 'GET') return;
  if (url.hostname === 'fonts.googleapis.com' || url.hostname === 'fonts.gstatic.com')
    return e.respondWith(keep(FONTS, req));
  if (url.origin !== location.origin || !url.pathname.startsWith(root)) return;
  if (url.pathname.endsWith('/manifest.webmanifest')) return e.respondWith(fetch(req, { cache: 'no-cache' }));
  if (url.pathname.startsWith(root + 'voice/')) return e.respondWith(keep(VOICE, req)); // a recorded voice, fetched the first time it is chosen
  if (url.pathname.startsWith(root + 'vendor/pose/')) return e.respondWith(keep(POSE, req)); // about 16 MB, fetched the first time the rep counter opens
  e.respondWith(
    caches
      .open(SHELL)
      .then((c) =>
        c
          .match(req, { ignoreSearch: true })
          .then(
            (hit) =>
              hit || fetch(req).catch(() => (req.mode === 'navigate' ? c.match('index.html') : Response.error())),
          ),
      ),
  );
});
