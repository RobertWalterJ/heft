# Credits

Heft includes or builds on the work below. Each keeps its own licence.

| Work | Used for | Licence | Where it is here | Source |
|---|---|---|---|---|
| Desk Break animation library, by Shlomy Reshef | The 361 warm-up and mobility moves, with their names and instructions. The figure's skeleton uses the same bone names and lengths so those moves play on it. | MIT, text in `moves/LICENSE.txt` | `moves/` (converted by `tools/build_moves.py`) | https://github.com/shlomorsh/desk-break |
| three.js 0.170.0 | Drawing the figure and equipment | MIT, text in `vendor/three-LICENSE.txt` | `vendor/three.module.min.js` | https://github.com/mrdoob/three.js |
| MediaPipe Tasks Vision 0.10.21, by Google | Body tracking for the experimental rep counter | Apache 2.0, text in `vendor/pose/LICENSE.txt` | `vendor/pose/` | https://github.com/google-ai-edge/mediapipe |
| Pose Landmarker Lite model, by Google | The tracking model the library loads | Published with MediaPipe. Its own model card should be checked for terms. | `vendor/pose/pose_landmarker_lite.task` | https://storage.googleapis.com/mediapipe-models/pose_landmarker/pose_landmarker_lite/float16/latest/pose_landmarker_lite.task |
| Kokoro-82M text-to-speech model, voices `af_heart` and `am_michael` | Recording every phrase the app speaks. Only the recordings are stored here, not the model. | Apache 2.0 | `voice/` (made by `tools/build_voice.py`) | https://github.com/thewh1teagle/kokoro-onnx |
| Archivo typeface | All text | SIL Open Font Licence. Loaded from Google Fonts, not stored here. | none | https://fonts.google.com/specimen/Archivo |

## Made for Heft

The anatomical figure, its muscle regions, the lift demonstrations, the gym equipment and the app itself were written for this project.

## Research and guidance the cards cite

Listed with links in `SRC` at the top of `js/cards.js`, and shown under each card that uses them. They were read as abstracts and summaries, not full papers.

## Kept for reference

`_obsolete/` holds the Desk Break wooden mannequin model (MIT) and two three.js loader files (MIT) that the app used before the anatomical figure replaced them.
