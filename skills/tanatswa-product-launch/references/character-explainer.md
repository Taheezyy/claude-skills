# The character explainer reel (Alejandro & Susan)

A 9:16 reel under 1 minute. **Susan asks** what a curious viewer would ask, and **Alejandro explains**. Both sit in video-call windows under a main panel that shows the *real* product. It is built on motion-reel's harness, so `window.seek(t)` is a pure function of time.

## Characters (approved; don't redesign unless asked)
`scripts/rig.js` exports `drawChar(ctx, who, S)`, `EXPR` and `CAST`. The style is flat vector, head and torso only, round faces, small oval eyes and a D-shaped mouth.
- **Alejandro:**
  - Skin #C68A5F.
  - Dark hair in a neat ponytail, with a jawline.
  - Thick black rectangular glasses.
  - Charcoal quarter-zip (#3B3F47).
- **Susan:**
  - Skin #F1C7A3.
  - Brown hair in a centred bun with a band.
  - Rose lipstick #C23F5C.
  - Thin rose-gold cat-eye glasses.
  - Small turtle pendant (neutral, non-religious).
  - Teal top (#3FA69E).
- **What worked:** procedural "realistic" attempts looked bad. Rebuilding from the owner's flat-vector inspo image is what got approval. For a new character, ask for an inspo image first.
- **Show a model sheet first** (poses and expressions as a PNG) and get "perfect" before animating. Check that the bun, band and glasses are centred.

## Script and voices
- **Sub-60 s, 12 short lines** alternating S/A.
  - Open with Susan's paradox question (that's the hook).
  - Close with Alejandro naming the product, then "Link in bio."
  - No price in the reel.
- **Grammar-check the lines,** then give them as two blocks: all of Alejandro's lines, then all of Susan's. the owner records each block as one ElevenLabs take.
- **ElevenLabs ignores `<break>` tags.** Cut the takes with `scripts/cut_voice.py`.
  - Automatic mode is only a first guess. It split a line at a mid-sentence breath and merged two short ones.
  - Confirm the cut points, then run `--cuts` with explicit start:end pairs. Every edge must be silent.
  - Send one stitched `voice_check.mp3` and get an OK before building.

## Layout (1080×1920)
| Element | Placement |
|---|---|
| Main panel | `{x:150, y:140, w:780, h:960, r:36}` |
| Caption pill | Centred under the panel at y ≈ 1196. 40 px bold UI font, two lines max, speaker-coloured bar (gold for Alejandro, teal for Susan) |
| Call windows | Side by side: Alejandro `{x:150, y:1290, w:310, h:330}`, Susan `{x:480, …}`, mirrored |
| Speaking | The speaker's window gets a gold border and a level meter in the name tag |
| Instagram safe zones | Keep x ≥ 940 for y ≥ 960 clear, and y ≥ 1640 clear (Instagram UI) |

## Timing and picture
- **Measure the music's beat grid** and start each line on a beat (`timeline.json`: `[name, start, end, beat]`).
- **One scene per idea.** Change scenes with a whip (both shots on screen for about 0.32 s, old sliding out as new slides in) or a hard cut for the reveal and end card.
- **Every noun in a line gets its real image** at the moment it's spoken:
  - config file → typed values
  - build → terminal
  - site → phone pages
  - legal → terms page full panel
  - pay → buy button with tap
  - stores → live listing plus chips
  - free hosting → address bar plus a "$ per month?" tag that becomes "Free hosting"
  - kit → file tree, skills lighting up, playbook, prompt card
  - reveal → product cover
  - end card
- **Lip sync:** `scripts/make_lipsync.py <project>` writes `lipsync.json` (mouth = envelope × 0.9). Add seeded blinks and a per-line mood (listener reacts).
- **Frame 0 is the thumbnail.** It shows the hook caption and the full hero.
- **Worked example:** `examples/film_starter_kit.js`, `examples/timeline_starter_kit.json`, `examples/shotlist_starter_kit.md`.

## Sound
`scripts/mix.py <project> <music> [--start s]`:
- Voices are levelled to one speech level and the music is ducked ≈10 dB under speech.
- SFX are real Kenney CC0 recordings placed on the film's hit list (`render.mjs --hits`), so sound can't drift from picture.
- Master to −14 LUFS, ≤ −1.5 dBTP. The music runs to the last frame.
- Credit the artist in the caption. Copyrighted songs risk a mute, which the owner accepts; he will swap the song if muted. Swapping is cheap: re-run `mix.py` and remux, with no re-render.

## Render
- `render.mjs --film kit --format 9x16 --video-only --fps 30` takes about 5 min for 43 s.
- Mux with `-c:v copy` and **without** `-shortest`.
- Check with ffprobe (duration, 1080×1920, audio present) and ebur128, and look at the frames.
- Start the http server inside the same command as the render; background servers die between turns. Serve only the film folder (127.0.0.1); never serve `/`.
