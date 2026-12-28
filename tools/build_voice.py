"""Records every phrase the app speaks with an open text-to-speech model, so the voice sounds natural and works offline.

Run:  python3 tools/build_voice.py <kokoro-v1.0.onnx> <voices-v1.0.bin> <kokoro voice> <name>
e.g.  python3 tools/build_voice.py kokoro-v1.0.onnx voices-v1.0.bin af_heart heart

Needs:  pip install kokoro-onnx numpy, and ffmpeg with libmp3lame.
Model:  Kokoro-82M (Apache 2.0), files from https://github.com/thewh1teagle/kokoro-onnx/releases

Writes voice/<name>.pack (the clips as MP3, one after another) and voice/<name>.json (where each clip starts and how long it is).
Clip keys: n<number>, ready, switch, c:<cue>, m:<move id>, a:<amount>. Cues and amounts are keyed by their text in lower case with
every run of other characters turned into a hyphen, which js/voice.js does the same way."""
import sys, json, re, subprocess, os
import numpy as np
from kokoro_onnx import Kokoro

model, voices, kokoro_voice, name = sys.argv[1:5]
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
slug = lambda t: re.sub(r'[^a-z0-9]+', '-', t.lower()).strip('-')

# what the camera coach can say (js/coach.js); a test checks this list against the code
CUES = ['Chest up a little more', 'Slow the way down', 'That one was shallower than your first two', 'Less knee bend. Send the hips back',
        'Finish standing tall', 'Hold the hinge. Let the arms do it', 'Lower it slower', 'Ribs down, less lean back',
        'Keep hips level with shoulders', 'Slowing down. Maybe one or two left', 'Hips back in line']

phrases = {f'n{i}': str(i) for i in range(1, 51)}
phrases.update({'ready': 'Ready.', 'switch': 'Switch sides.'})
phrases.update({'c:' + slug(c): c + '.' for c in CUES})
moves = json.load(open(os.path.join(ROOT, 'moves', 'moves.json'), encoding='utf-8'))['moves']
for m in moves:
    phrases['m:' + m['id']] = m['n'] + '.'
    if m['a']: phrases['a:' + slug(m['a'])] = m['a'] + '.'

tts = Kokoro(model, voices)
pack = bytearray(); index = {}
for i, (key, text) in enumerate(phrases.items()):
    audio, rate = tts.create(text, voice=kokoro_voice, speed=1.0, lang='en-us')
    loud = np.flatnonzero(np.abs(audio) > 0.01)              # trim the silence, leaving a breath at each end
    if len(loud): audio = audio[max(0, loud[0] - int(.03 * rate)): loud[-1] + int(.14 * rate)]
    mp3 = subprocess.run(['ffmpeg', '-v', 'error', '-f', 'f32le', '-ar', str(rate), '-ac', '1', '-i', 'pipe:0', '-c:a', 'libmp3lame', '-b:a', '40k', '-f', 'mp3', 'pipe:1'],
                         input=audio.astype('<f4').tobytes(), capture_output=True, check=True).stdout
    index[key] = [len(pack), len(mp3)]
    pack += mp3
    if i % 100 == 0: print(i, 'of', len(phrases), flush=True)
os.makedirs(os.path.join(ROOT, 'voice'), exist_ok=True)
open(os.path.join(ROOT, 'voice', name + '.pack'), 'wb').write(pack)
json.dump({'voice': kokoro_voice, 'clips': index}, open(os.path.join(ROOT, 'voice', name + '.json'), 'w'), separators=(',', ':'))
print(name, len(index), 'clips', round(len(pack) / 1e6, 2), 'MB')
