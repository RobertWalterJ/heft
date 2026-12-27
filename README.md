# Heft

A strength training notebook, planner and gym partner that installs on a phone and works offline. It is built around training for rowing.

- **Today:** the next session, the weights to use and one Start button.
- **In the gym:** one lift per screen, the plates to load, last time's result, quick logging and a rest timer. Partners take turns on one phone.
- **Show me how:** a 3D figure demonstrates every movement. Drag to turn it.
- **Learn:** a body map, 35 movements to flip through, a workout builder that explains its choices, short lessons and a quiz.
- **Warm-ups and mobility:** eight guided routines and 361 animated moves for warming up, stretching, balance and yoga.
- **Camera coach:** counts reps and gives short cues on nine lifts. Tracking runs on the phone and no video is stored or sent.
- **Progress:** estimated one-rep max, weekly hard sets, body weight trend and erg tests.

## Run locally

`python -m http.server 8000`, then open http://localhost:8000. There is no build step. The camera needs localhost or https.

## Libraries

Self-hosted in `vendor/`: the wooden mannequin from [Desk Break](https://github.com/shlomorsh/desk-break) by Shlomy Reshef (MIT), whose animation library also supplies `moves/` (rebuilt with `tools/build_moves.py`), three.js 0.170.0 with its GLTFLoader (MIT) and MediaPipe Tasks Vision 0.10.21 with the Pose Landmarker Lite model (Apache 2.0).
