# Heft

Strength log, planner and gym partner. Static files, no build step.

## Files

- `index.html`: markup only. `css/app.css`: all styles.
- `js/app.js`: state, screens and actions. `target()` asks `log.js` for a suggestion. Saved data lives under `heft:state`.
- `js/back.js`: the phone's back button. Anything that opens over Today must appear in the list given to `backs()` in `app.js` (full pages call `opened()`), and `settle()` must run after it opens or closes. Without that, back closes the app.
- `js/schedule.js`: which session is on which day, with no screen code.
- `js/log.js`: the training rules and the shared history renderer, with no screen code. `decide()` returns a reason code, the sets it used and the target; `explain()` writes the gym line and the Why text from that same decision. Never write a target or its reason anywhere else.
- `js/lifts.js`: the lift library `L`, the default plan, and `NEEDS` and `DAYS`: what each kind of day should cover. `covers()` powers the checklist in Plan and the builder; `alternatives()` powers Swap and Vary it. A new lift must be added to the `NEEDS` it meets. Every lift needs a matching entry in `POSES` in `js/figure.js`.
- `js/figure.js`: the figure, an anatomical illustration drawn in 3D. A smooth off-white body with a dark contour carries fifteen muscle regions painted on its surface (`FRONT`, `BACK`, `LIMB`). Ink shows roles: black for the main muscles, hatched grey for the supporting ones, off-white for the rest, red marks a fault. Never use yellow or blue on the figure. `new Figure(canvas, { flat: true })` is the atlas: the same figure flattened into front and back views. The rig has the Desk Break mannequin's bone names and lengths so the recorded moves play on it. `pose()` turns joint positions into bone rotations; each entry in `POSES` gives the two ends of a rep and inverse kinematics does the rest. Equipment is built in `lift()`. The muscle shapes are simplified and have not been reviewed against anatomy references.
- `js/cards.js`: what Learn says. Each card states its kind in `by`: research (needs `src`), coaching, heft (a rule this app chose) or log. Never present a coaching habit or an app rule as a finding, never claim a lift prevents injury or makes a boat faster without a study, and describe log patterns without guessing the cause.
- `js/learn.js`: the Learn tab. The front page keeps its choice in `S.cover` until the day changes, you ask for something else or a card stops applying, and each place goes through everything else before repeating; comparisons draw two figures with one camera (`pair()`), using the slip poses (`*_x`) in `js/figure.js`.
- `js/moves.js`: warm-up and mobility routines and browser. The 361 moves in `moves/` are converted from the Desk Break animation library by `tools/build_moves.py`; their names and instructions are that library's own English text.
- `js/voice.js`: speech. Recorded voices are packs of MP3 clips in `voice/`, made by `tools/build_voice.py` with the Kokoro model (Apache 2.0); a missing clip falls back to the phone's voice. Any new spoken phrase (a rep counter cue, a move, an amount) needs the packs rebuilt and `VOICE` bumped in `sw.js`; a test checks every phrase has a clip. Nobody has listened to the clips for mispronunciations.
- `js/sound.js`: every sound, made from oscillators and noise. `CUES` is the vocabulary and its meanings are in `docs/DESIGN.md` under Sound; `play()` plays one, and `rest()` puts a whole rest on the audio clock so it stays on time when the page is slowed. The one audio context is `context()`, which the voice shares. A new cue needs a meaning, not only a sound.
- `js/coach.js`: the experimental rep counter. `Judge` turns joint positions into reps and cues and is tested without a camera. `WATCH` lists the lifts it knows; keep it in step with `COACHED` in `js/app.js`.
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
- Unknown is a value. A missing or malformed rating stays unknown through saving, export and restore, and is never described as a good or bad answer.
- Mixed weights, unfinished exercises, a change partway through or the same exercise twice in a session mean no suggestion: show the history and let the person choose. A lighter week or an unclear session between two misses breaks the run.
- A knee report (`S.reports`) belongs to a person, an exercise and a date. It comes before any target and only an explicit update closes it.
- The calendar in Plan: every rule about which session is on which day is in `js/schedule.js`, which also documents `S.week`, `S.dates`, `S.hours` and `S.times`. Change those only through `setDate()`, `setWeekday()` and `dropOneOff()`. `nextUp()` decides what Today shows. `standsFor()` decides whether a different workout counts for the day, `missed()` lists what is still to do this week, and in the log `counts` and `extra` record the answer. `fitTo()` in `js/lifts.js` fits a session to today's equipment (`S.kit`, forgotten the next day) without changing the plan. It leaves a lift out rather than give a poor match. In `app.js`, `dayOn()` gives the month, the week and the day's details the same facts.
- A one-off workout becomes the next session only through `useNext()`. A log is replaced only through `ACT.replaceLog`, which keeps a copy under `heft:before` and confirms the write before using it.
- Nothing the rep counter says is saved. Only its count is offered, for checking.
- Say main and supporting muscles, not works hardest: nothing is measured.
- The rep counter is experimental and stays out of the main buttons. It only says what one camera can judge. It cannot see a rounded back, so never claim it. No video is saved or sent.
- Saved data lives under `heft:state`. Old saves must keep loading.
- A knee report that has been closed makes the next session lighter (`return` in `decide()`). Dumbbells go up only after two sessions at the top of the range (`again`).
- Anything that removes training asks first, and a workout stays open until `save()` says it was stored.
- No em dashes in code, UI or docs, except `NONE` in `js/log.js`, which marks something that was not recorded.
- Follow the writing guide in `docs/DESIGN.md` under Words. Full sentences, textbook author in Learn, thoughtful coach in the gym. Never compress into fragments. The camera cue phrases in `js/coach.js` are recorded, so changing one means rebuilding `voice/`.
- Demonstrations are drawn by `figure.js`. Do not add photos or clips without a clear licence.
- Superseded files go in `_obsolete/`, not the bin. Nothing there is loaded by the app.

## PWA identity (origin shared with other apps)

- Manifest `id`, `scope` and `start_url` stay `/heft/`. Caches start with `heft-`, storage keys with `heft:`.
- The service worker deletes only its own old caches, never calls global `caches.match()`, and never serves the manifest from cache.
- Changing the id or scope makes Chrome treat this as a new app.

## GitHub Actions

Use as few minutes as possible. Pages serves the branch directly, so no workflow is needed.
