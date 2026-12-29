# Design principles

## What Heft is for

One person, one hand, mid-workout, with tired hands. The screen should answer "what do I do now?" before anything else.

## How the interface works

- **One screen, no scrolling.** Every tab shows all its controls and key information at once, down to a 360 x 740 phone. Only long lists and reading text scroll, and their controls stay pinned.
- **The thing you need now comes first:** today's session and one Start button, then one lift per screen with its weight, reps and a Log button.
- **Colour carries state.** A yellow screen means lift. A blue screen means rest. Red is for faults and cautions.
- **Graphics do real work:** the plates to load on each side of the bar, a row of squares for the week, simple line charts.
- **Movement is quiet.** Screens cross-fade, pages and sheets slide up, and number taps are instant.

## Aesthetic north star

Athletic minimal: a bold printed training poster that happens to be interactive.

- Flat fields of saturated colour that run edge to edge. Yellow `#FFD21F` leads, with blue `#1F4FE0`, red `#E0262B`, near-black `#0A0A0A` and white.
- Archivo type, condensed and very heavy for headlines and numbers. Numbers are the largest thing on screen.
- No gradients, glassy effects, decorative lines, icons or emoji.
- Plain words a lifter or rower would use, in sentence case.

## The figure

The figure is an anatomical illustration brought into three dimensions: the plate from a physical education textbook, printed like a poster.

- A smooth, matte, off-white body (`#F4F1E8`) with a featureless head, simple hands and feet, and a deliberate dark contour.
- Fifteen muscle groups are drawn on its surface as outlined shapes, recognisable by shape and place.
- **Ink shows roles, not measurements.** Solid black marks the main muscles. Diagonal hatching marks the supporting ones. Off-white is everything else.
- Red marks something the experimental rep counter noticed. Yellow and blue never appear on the figure, because they already mean lift and rest.
- There are no percentages and no intensity gradients. The app has no measured activation data, so it does not pretend to.
- **Two views of one figure.** The moving 3D figure demonstrates lifts, plays recorded moves and mirrors the camera. The atlas is the same figure flattened into front and back, so every muscle can be seen and tapped without turning anything.
- Small muscles accept a near miss, and a row of named buttons selects the same muscles.

## Learn

- The front page is for someone with ten idle minutes and no goal: one big moving feature, one workout, two short reads. The library sits behind Browse.
- It is finite. A small set of good cards rotates, a new page each day, and each place goes through the others before it repeats; there is no feed, no score and no streak.
- Comparisons show the same figure twice from the same angle with one thing changed, and a red ring on the place to look.
- Say what differs, not that someone is wrong. Some differences are slips, and some are just another way to do it.
- Something learned on the sofa can follow you to the gym as one short cue.

## Sound

Sound in Heft carries information, in the same way the plates and the two colours do. It should let you follow a workout with the phone on the floor.

- **Three materials.** Metal is weight, and heavier is deeper and rings longer. Wood is counting, and more is higher. Breath is rest.
- **One home note, D.** Each logged set plays a note above home, one step for each set still to do. The last set lands on it. Nothing else should sound finished.
- **Loudness follows importance.** The end of a rest is the loudest cue. Touch sounds are barely there, and can be turned off separately.
- **The bed under a rest is a clock.** It swells slowly and grows brighter as the time runs out, so the end can be heard coming.
- **A finished workout is a tune.** Each of your sets is one note: legs low, pulling high, and heavier sets land harder.
- **Calm, never an alarm.** A knee report or a choice gets two level notes.
- **Never the only sign.** Everything heard is also shown, and the end of a rest also vibrates.
- **Made for a phone.** Small speakers play almost nothing below about 300 Hz, so depth comes from overtones and ring. Nothing is recorded: every sound is made in `js/sound.js`.

## Words

Two voices, one writer.

**Where someone is reading** (Learn, longer reads, exercise pages), write like the author of an excellent textbook who respects the reader and wants the idea to be understood. Explain why before you give the instruction. Introduce a term and say what it means. Use an everyday comparison when it helps. Say what is uncertain.

**Where someone is training** (targets, prompts, instructions), write like an experienced, thoughtful coach talking to an intelligent adult who is fairly new to this. One or two complete sentences: what to do, and the reason if it is not obvious.

In both:

- Write complete, natural sentences. Being concise comes from knowing what you mean, not from leaving words out. Avoid strings of fragments such as "Hips back. Bar close."
- Do not be clever at the reader's expense. If a line has to be read twice, rewrite it.
- Prefer the ordinary word. Say equipment rather than kit, repeat rather than run back.
- Titles are real questions or plain descriptions, and the text answers them. The articles are called Longer reads everywhere.
- Buttons and labels may be short, but they must say what happens.
- Give the observation first, with its date. Offer an explanation only as a possibility.
- Show an em dash for something that was not recorded. This is the only place one is used.
- Never sound more certain than the evidence. Keep findings, coaching habits and Heft's own rules apart.
- Coaching lines on the gym screen must fit in two lines on a 360 pixel phone.
