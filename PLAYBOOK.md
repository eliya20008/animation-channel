# yonidim: how an episode is made

Channel: @yonidim (YouTube only). English animated stories, vertical, 50-75 seconds. Everything must stay free.
Schedule: Sunday, Tuesday, Thursday at 20:00 Asia/Jerusalem. Nothing is built or published on Friday or Saturday.

## Hard rules
1. **Original only.** Own title, plot, names, character looks, props, places and music. Never use, imitate or retell an existing film, show, game, book, song, brand, mascot or creator, not even with small changes. No Roblox, Minecraft or other game names, logos or hashtags. No real people. Melodies are newly composed; never quote a known tune. If something feels like "that one from...", change it.
2. **No two episodes alike.** Before writing, read `episodes.json`. A new episode needs a different premise, setting, main characters, twist type and ending from every earlier one. Never swap nouns in an old plot. YouTube does not pay for templated or mass-produced videos.
3. **Suitable for a general teen audience.** No gore, self-harm, sexual content, hate, politics, or medical, legal or money advice. No shock for its own sake.
4. **Honest texts.** The title and description describe what really happens. No fake claims, no promises that depend on the owner.
5. **If it is not good, do not queue it.** A missed day is better than a weak or repetitive video.

## Story shape
- First line (0-3 s): an impossible rule or a problem, spoken and shown. The hero is readable within 1.5 s.
- It becomes personal by 10 s. Something changes every few seconds. New shot about every 2-4 s.
- A twist near 70% and an ending that echoes the first line. About 90-130 spoken words.
- Vary the tone: mystery, comedy, adventure, wonder, suspense. Not always sad.

## Ideas waiting (use one, or a better original one)
A town where every lie erases an object at home; a boy whose shadow ages instead of him; a lift with a button for yesterday; a shop that buys fears; a man who gets letters from himself; a school where asking "why" is forbidden; a robot guarding an empty house for 100 years; a bridge that opens only to those who forgive; a girl who hears what objects remember; a village whose sun runs on coins; two friends and one wish; a clockmaker who stopped time for his mother.

## Build
```
cd engine && ./setup.sh
cp -r ep/the-last-memory-3 ep/<slug>     # layout example only: replace story, cast, sets and music
```
Slug: lowercase letters, digits and dashes. In `ep/<slug>/`:
- `voice.py`: lines and voices (Kokoro). Prints each line's length; plan the timing from it.
- `timing.py`: start time, speaker and caption of each line ( | splits captions). Add new speakers to `env`.
- `audio.py`: synthesized effects and music, voices ducked over them. Update cue times to the new story.
- `main.js`: scenes as functions of time `t`. Must export `W,H,DUR,CAP,init,renderAt`. Set `DUR` and keep the audio the same length.
- Shared: `src/rig.js` (blocky character rig with faces and arm IK), `src/worlds.js` (two sets, particles, shader helpers). Build new sets and new character designs for each story. Do not change shared files in a way that breaks earlier episodes. `examples/` holds two more films.

Steps: `./make.sh <slug> voice`, `timing`, `audio`, `listen` (transcribes the mix), `stills 1 4 9 ...` (view `sheet.jpg`), `pack`.

## Check before queueing
- Stills from every shot: nobody blocked, cropped or floating; faces lit; hands meet props; captions readable, left-to-right, inside y 250-1550.
- `listen` output matches the script. No page errors. First frame is strong. No strobing: at most 3 flashes in any second.
- Compare with `episodes.json` again.

## Queue
1. `./make.sh <slug> pack` writes `queue/<slug>.html`.
2. Write `queue/<slug>.json`: `{"slug","title","description","tags":[],"publish_at":"YYYY-MM-DDT20:00:00","timezone":"Asia/Jerusalem","render":true}`. Title up to 90 characters, ends with #shorts. Description: 2-4 honest lines and 3-5 hashtags.
3. Add slug, title, one-line plot, setting, twist and status "queued" to `episodes.json`.
4. Commit to `main` and push. GitHub renders, checks and stores the video as release `<slug>`: about an hour.

Video link: `https://github.com/eliya20008/animation-channel/releases/download/<slug>/<slug>.mp4`
