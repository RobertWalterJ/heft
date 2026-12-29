# Heft

A strength training notebook, planner and gym partner, built around training for rowing. It installs on a phone like an app and works offline.

**Use it:** https://robertwalterj.github.io/heft/ (open in Chrome on Android, then tap Install).

| Today | In the gym | Learn |
|---|---|---|
| ![Today screen](docs/img/today.png) | ![Logging a set](docs/img/gym.png) | ![Muscle atlas](docs/img/learn.png) |

## What it does

- **Today:** the next session, the weights to use and one Start button.
- **In the gym:** one lift per screen, with the lift shown moving beside the plates to load, last time's result, quick logging and a rest timer. Partners take turns on one phone.
- **Swaps:** each lift lists others grouped as the same movement, a similar purpose or a different emphasis, with what changes.
- **Plan:** two or three sessions a week that you can edit, plus a lighter week when you need one. A calendar, by month or week, shows the exercises on each day, and lets you move a session once or every week. A session you missed stays on offer for the rest of that week, and a different workout can count for the day. The button beside Start fits today's session to the equipment you have, down to a resistance band or body weight only. Each day shows whether it covers what a leg, chest, back, core or whole-body day needs.
- **Learn:** a front page that changes each day, with side-by-side comparisons of common slips, short questions and answers, eight finished workouts, 42 movements, a front-and-back muscle atlas and longer reads. One cue from any card can be saved to show up at the gym.
- **Sound:** a set of sounds you can follow a workout by. Heavier is deeper, the notes walk down to the last set, and a finished workout plays back as a short tune.
- **Warm-ups and mobility:** eight guided routines and 361 animated moves for warming up, stretching, balance and yoga, spoken in a natural recorded voice.
- **Rep counter (experimental):** counts reps through the camera on twelve lifts. Tracking runs on the phone and no video is stored or sent. It is not a safety check.
- **Progress:** estimated maximums with the sets behind them, sets logged each week, optional body weight, erg tests and history.

Your log is stored only in the browser on your device. Settings has a backup you can copy, and a restored backup is compared with your log before it replaces anything.

## How the repository is laid out

| Path | What is in it |
|---|---|
| `index.html` | The page: markup only |
| `css/app.css` | All styles |
| `js/app.js` | State, screens and actions |
| `js/back.js` | What the phone's back button does on each screen |
| `js/schedule.js` | Which session is on which day |
| `js/log.js` | What Heft suggests from your log, and how it explains it |
| `js/lifts.js` | The lift library and the default plan |
| `js/cards.js` | Everything Learn says: cards, workouts, longer reads and their sources |
| `js/figure.js` | The anatomical figure, its poses and the gym equipment |
| `js/learn.js` | The Learn tab |
| `js/moves.js` | Warm-up and mobility routines |
| `js/coach.js` | The experimental rep counter |
| `js/sound.js` | Every sound, made in the browser with no recordings |
| `js/voice.js` | Speech: recorded voices, with the phone's voice as a fallback |
| `sw.js`, `manifest.webmanifest`, `icons/` | Offline support and install details |
| `moves/` | The 361 recorded moves (data) |
| `voice/` | The recorded voices (data) |
| `vendor/` | Third-party libraries, each with its licence |
| `tools/` | The scripts that build `moves/` and `voice/` |
| `tests/` | Browser tests |
| `docs/` | Design principles and screenshots |
| `_obsolete/` | Superseded files, kept for reference and not loaded |

There is no build step. The files in this repository are the app.

## Run it on your computer

```
python -m http.server 8000
```

Then open http://localhost:8000. On localhost the app loads sample training so the screens are not empty. The rep counter needs localhost or https.

## Test it

```
npm install --no-save playwright && npx playwright install chromium
node tests/run.js
```

The tests drive the app in a phone-sized browser. They check that every screen fits without scrolling, that logging and saving work, that the atlas selects all fifteen muscles, and that the rep counter works on simulated movement, that suggestions match the log they came from, and that nothing is invented or lost when a log is saved, restored or upgraded.

## What to know before relying on it

- The muscle shapes and exercise cues are simplified and have not been reviewed by a trainer, physiotherapist or anatomist.
- The rep counter has been tested on simulated movement and one animated clip, not on a person doing these exercises.
- Longer reads link to the research they draw on. They were written from summaries of that research.
- This is a training aid. It is not medical advice.

## Credits and licences

Third-party work is listed in [CREDITS.md](CREDITS.md), with each licence. The design principles are in [docs/DESIGN.md](docs/DESIGN.md).

A licence for Heft's own code has not been chosen yet.
