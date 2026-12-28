/* Speech. The recorded voices are packs of short MP3 clips made with an open text-to-speech model (tools/build_voice.py).
   If the pack or a clip is missing, the phone's own voice says the words instead. */
const slug = (t) =>
  t
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');

/* what the Voice setting offers; '' means quiet */
export const VOICES = { heart: 'Woman', michael: 'Man', phone: 'Phone' };
/* the name to speak with for a saved setting: false is quiet, nothing saved means the first recorded voice */
export const chosen = (setting) => (setting === false ? '' : VOICES[setting] ? setting : 'heart');
/* clip names, matching tools/build_voice.py */
export const clip = {
  number: (n) => 'n' + n,
  cue: (t) => 'c:' + slug(t),
  move: (id) => 'm:' + id,
  amount: (t) => 'a:' + slug(t),
};

let ac,
  turn = 0,
  playing = [];
const packs = {};
const context = () => {
  try {
    ac = ac || new AudioContext();
    if (ac.state === 'suspended') ac.resume();
  } catch (e) {}
  return ac;
};
/* browsers only let sound start after a tap, so every tap makes sure the sound is ready */
addEventListener('pointerdown', context, { capture: true, passive: true });

const get = (file) =>
  fetch(new URL('../voice/' + file, import.meta.url)).then((r) => (r.ok ? r : Promise.reject(new Error(file))));
const load = (name) =>
  (packs[name] ||= Promise.all([
    get(name + '.json').then((r) => r.json()),
    get(name + '.pack').then((r) => r.arrayBuffer()),
  ])
    .then(([index, data]) => ({ clips: index.clips, data, sounds: {} }))
    .catch((e) => {
      delete packs[name];
      throw e;
    }));

/* fetch a recorded voice ahead of time, so it is there offline */
export const warm = (name) => {
  if (name && name !== 'phone' && VOICES[name]) load(name).catch(() => {});
};

export const hush = () => {
  turn++;
  for (const s of playing)
    try {
      s.stop();
    } catch (e) {}
  playing = [];
  try {
    speechSynthesis.cancel();
  } catch (e) {}
};

const phone = (text) => {
  try {
    const u = new SpeechSynthesisUtterance(text);
    u.rate = 1.05;
    speechSynthesis.speak(u);
  } catch (e) {}
};

/* Say some clips one after another, cutting off whatever was being said.
   name: a key of VOICES, or '' for quiet. clips: clip names. text: the same words, for the phone's voice. */
export async function speak(name, clips, text) {
  hush();
  if (!name) return;
  if (name === 'phone' || !VOICES[name]) return phone(text);
  const mine = turn;
  try {
    const pack = await load(name),
      audio = context();
    if (!audio || clips.some((k) => !pack.clips[k])) throw new Error('no clip');
    const sounds = await Promise.all(
      clips.map(
        (k) =>
          (pack.sounds[k] ||= audio.decodeAudioData(
            pack.data.slice(pack.clips[k][0], pack.clips[k][0] + pack.clips[k][1]),
          )),
      ),
    );
    if (mine !== turn) return;
    let at = audio.currentTime + 0.03;
    for (const sound of sounds) {
      const source = audio.createBufferSource();
      source.buffer = sound;
      source.connect(audio.destination);
      source.start(at);
      at += sound.duration + 0.05;
      playing.push(source);
    }
  } catch (e) {
    if (mine === turn) phone(text);
  }
}
