# Heft

Strength log, planner and gym partner. Static files, no build step.

## Files

- `index.html`: markup only. `css/app.css`: all styles.
- `js/app.js`: state, training rules (`target()` is the progression), screens and actions. Saved data lives under `heft:state`.
- `js/lifts.js`: the lift library `L`, the default plan, and `NEEDS` and `DAYS`: what each kind of day should cover. `covers()` powers the checklist in Plan and the builder; `alternatives()` powers Swap and Vary it. A new lift must be added to the `NEEDS` it meets. Every lift needs a matching entry in `POSES` in `js/figure.js`.
- `js/figure.js`: the figure, an anatomical illustration drawn in 3D. A smooth off-white body with a dark contour carries fifteen muscle regions painted on its surface (`FRONT`, `BACK`, `LIMB`). Ink shows effort: black works hardest, hatched grey helps, off-white rests, red marks a fault. Never use yellow or blue on the figure. `new Figure(canvas, { flat: true })` is the atlas: the same figure flattened into front and back views. The rig has the Desk Break mannequin's bone names and lengths so the recorded moves play on it. `pose()` turns joint positions into bone rotations; each entry in `POSES` gives the two ends of a rep and inverse kinematics does the rest. Equipment is built in `lift()`. The muscle shapes are simplified and have not been reviewed against anatomy references.
- `js/cards.js`: what Learn says. Each card states its kind in `by`: research (needs `src`), coaching, heft (a rule this app chose) or log. Never present a coaching habit or an app rule as a finding, never claim a lift prevents injury or makes a boat faster without a study, and describe log patterns without guessing the cause.
- `js/learn.js`: the Learn tab. The front page picks from the cards by least recently seen; comparisons draw two figures with one camera (`pair()`), using the slip poses (`*_x`) in `js/figure.js`.
- `js/moves.js`: warm-up and mobility routines and browser. The 361 moves in `moves/` are converted from the Desk Break animation library by `tools/build_moves.py`; their names and instructions are that library's own English text.
- `js/voice.js`: speech. Recorded voices are packs of MP3 clips in `voice/`, made by `tools/build_voice.py` with the Kokoro model (Apache 2.0); a missing clip falls back to the phone's voice. Any new spoken phrase (a coach cue, a move, an amount) needs the packs rebuilt and `VOICE` bumped in `sw.js`; a test checks every phrase has a clip. Nobody has listened to the clips for mispronunciations.
- `js/coach.js`: camera coach. `Judge` turns joint positions into reps and cues and is tested without a camera. `WATCH` lists the lifts it knows; keep it in step with `COACHED` in `js/app.js`.
- `sw.js`: offline cache. Bump `VERSION` whenever a shell file changes, and keep `FILES` in step with the files above.
- `tests/run.js`: browser tests. Run `node tests/run.js` before every release; it includes the one-screen fit check.
- `docs/DESIGN.md`: the design principles. `CREDITS.md`: third-party work and licences.
- Code is formatted with Prettier (`prettier --write "js/*.js" sw.js css/app.css "tests/*.js"`).

## Rules

- Loads are often written as plates a side, so weights and reps can be typed (tap the number) and the plate picture matters. `L[id].bar` sets a bar weight other than 45 lb (the hex bar is 55).
- The first thing on screen is what the lifter needs now. Yellow means lift, blue means rest.
- One screen, no scrolling: every tab and the in-gym screen must show all their controls and key info without scrolling at 360 x 740 and up. Split content into sections (segmented tabs, sheets, full-screen pages) instead of stacking it. Only long lists and reading text may scroll, with their controls pinned. Check with a fit test (scrollHeight within clientHeight) before releasing.
- Screen and state changes go through `vt()` (a short cross-fade); taps that only change a number redraw directly.
- Weights are stored in kilograms and shown in the chosen unit.
- Reps left is asked during the rest and stays empty unless entered. Never pre-fill anything the log treats as recorded.
- Say main and supporting muscles, not works hardest: nothing is measured.
- The rep counter is experimental and stays out of the main buttons. It only says what one camera can judge. It cannot see a rounded back, so never claim it. No video is saved or sent.
- Saved data lives under `heft:state`. Old saves must keep loading.
- No em dashes in code, UI or docs.
- Follow the writing guide in `docs/DESIGN.md` under Words. Full sentences, textbook author in Learn, thoughtful coach in the gym. Never compress into fragments. The camera cue phrases in `js/coach.js` are recorded, so changing one means rebuilding `voice/`.
- Demonstrations are drawn by `figure.js`. Do not add photos or clips without a clear licence.
- Superseded files go in `_obsolete/`, not the bin. Nothing there is loaded by the app.

## PWA identity (origin shared with other apps)

- Manifest `id`, `scope` and `start_url` stay `/heft/`. Caches start with `heft-`, storage keys with `heft:`.
- The service worker deletes only its own old caches, never calls global `caches.match()`, and never serves the manifest from cache.
- Changing the id or scope makes Chrome treat this as a new app.

## GitHub Actions

Use as few minutes as possible. Pages serves the branch directly, so no workflow is needed.
