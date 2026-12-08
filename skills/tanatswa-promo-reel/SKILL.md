---
name: "tanatswa-promo-reel"
description: "Make a Tanatswa Inc Instagram promo reel for a product from a voiceover: soft baby-blue house style, real product screenshots, ducked music, synced SFX, 3 approach variants."
---

# Tanatswa Inc promo reel

the owner's workflow for every product is: create the product → refine it → list it on Payhip → post a voiced promo reel on Instagram (@tanatswa.inc). This skill is the reel step.

All business files live in `your work folder\` (products and the site repo in `Main Op\projects\`, reels in `Main Op\Video products\`). The reusable code lives in `your work folder\Video products\_format\`:
- `reelkit.py`: house style, drawing helpers, caption timing, render, mix, SFX, mux.
- `reel_interview_example.py`: a full worked example with three variants.

Stage both into the workspace and build each new reel on top of them. Also stage `your work folder\Video products\Dec7_tests\RUBRIC-product-reel.md` (the critic rubric) and `reel_lessons.md` (binding lessons: read before building and before every fix round; append after every round).

## Story first: the paradox hook (GATE: the owner approves)
Adapted from make-short. Before any timing or drawing, write the story and show it:
- **Line 1 = a paradox or surprise** with the product world on screen from frame 0 ("Dubai in December: 26°C, zero snow."). The whole hook line is readable by 1.2 s.
- **Middle = one gag or benefit per line**, each one a real product card or page.
- **Payoff** resolves the hook with the product, then the end card. The last ~0.2 s dissolves back into frame 0 so the reel loops.
- Fact-check any claim (temperatures, counts) and list the sources.
- **Quick run:** 15 s = 450 frames, 7–8 lines, about 40 words.
- Show the numbered lines and sources, then ask "Approve or change?". Build only after approval.

## Beat list
One caption line = one beat = one big real card on its word. The card must be at least 25% of the frame at the key word ±0.25 s, and each line's key word gets a pop (anticipation dip, then a squash). A punchline gets its own beat, so it holds for 0.5–1.2 s. Start lines on the music's beats (for example "Christmas Spirit" is about 72 bpm, a beat every 0.832 s).

## Inputs
- **Voiceover:** the owner records it in ElevenLabs (Mark or Adam voice) from a script you write. The script is about 22–26 s, has no price in it, and ends with "Link in bio." Commercial use needs a paid ElevenLabs plan.
- **Product:** real screenshots or pages, e.g. rendered with `pdftoppm -r 160` from the product PDF, or LibreOffice → PDF for xlsx. Never invent UI.
- **Music:** a licensed track (CC or royalty-free) the owner supplies; credit the artist in the caption.

## House style (non-negotiable; the owner's feedback)
- **Soft colours only.**
  - Backgrounds: baby blue (170,214,243) and cream (246,243,237).
  - Text: dark blue (40,70,112).
  - Pills: soft blue (86,132,186). Warnings: muted coral.
  - Sticky notes: pale cream (255,244,214).
  - No harsh red and no full-screen saturated navy.
- **Instagram favours blue-dominant, single-colour scenes.** Blue images got about 24% more likes and single-colour images about 17% more (Curalate, 8M posts). Contrast beats colour choice. Store listing images are the exception: they use WARM colours (warm covers get more Etsy views, AMCIS 2025).
- **Screenshots:** shown in FULL, centred, with even margins inside a matching gold border and a soft shadow (`card(path, width, mat=…)`). Never cropped at the edges. Add a white `mat` if the image's own content touches its edge.
- **On-screen text:** at most about 6 words at a time, each phrase appearing on its spoken word.
- **End card:** "Walk in ready"-style line, a "Link in bio" pill, the product cover, and the tanatswa • inc wordmark. No price.

## Timing to the voice
1. Find the pauses with `ffmpeg -i vo.mp3 -af silencedetect=noise=-35dB:d=0.18 -f null -`, then again with -42 dB / 0.12 s to catch short ones.
2. Map the script phrases onto the speech segments by syllable count. The narrator runs at about 5 syllables/s. A volume dip (RMS per 50 ms) inside a long segment marks a phrase boundary.
3. Put the timeline in `PH = [(start, end, text), …]`. `word_times(PH)` gives per-word times for captions.

## Three approaches (always make all three so the owner can compare)
- **A, house style:** scenes alternate baby blue and cream.
  - Hook with sticky notes → question rows → ticks → product cover with pills → workbook/pages → CTA.
  - Wipes between scenes.
- **B, kinetic captions:** one baby-blue background with drifting soft blobs.
  - Big word-by-word captions; key words get a soft-blue highlight.
  - Small product cards appear under the captions.
  - Best for people watching on mute.
- **C, product-first:** real pages fill the screen (fully visible), with question pills on top and a white caption bar at the bottom.

## Sound
- **SFX:** synthesize from a hit list with motion-reel's `sfx.mjs` (copy it as `sfx_local.mjs` without the render spawn).
  - Pops for notes, blips for chips, ticks for checkmarks, whooshes for wipes and swaps.
  - A thud for the product landing, a bell for the offer or logo, an impact on the CTA.
  - The `real-sfx` library is not available.
- **Mix (`reelkit.mix`):**
  - Voice cleaned with highpass, afftdn, EQ, gate, compressor and de-esser, then loudnorm to -15 LUFS.
  - Music EQ'd (-6 dB at 2.5 kHz), normalised, set to -20 dB, sidechain-ducked under the voice, faded out.
  - SFX at +6 dB with a light duck.
  - Limiter, then master to -14 LUFS / -1 dBTP.
  - Check that the gaps between phrases have music about 17 dB under the voice. the owner has said "music too loud" before.

## Render and check
1. `python3 reel_X.py stills A 1.8,5.0,…` gives a contact sheet. Look at it before any full render. Check for edges cut off, overlaps (pills on cards), square blob edges and unreadable text. Include stills at every card change, both mid-change and on the caption-swap frame: card swaps must start on the caption-swap frame, never leave an empty frame, and never cross-fade two different shapes (fade the old one out in 3 frames, then bring the new one in).
2. `python3 reel_X.py render A|B|C`: 1080×1920, 30 fps, libx264 veryfast CRF 18, one file per scene, then concat, mix and mux.
3. Check each final file: ffprobe duration, ebur128 loudness, and a frame strip (`fps=1,tile`).
4. Save to `your work folder\Video products\` under NEW file names. After copying to the PC, compare checksums or frames: an old cached copy once overwrote a fix.

## Independent critic (never self-score)
Builders rate their own reel about 2 points too high. After each render:
1. Launch a **fresh** subagent that didn't build the reel. Give it the final mp4, a reference reel, `RUBRIC-product-reel.md`, the caption lines with their times, the punch times, and your own suspicions to verify.
2. It fills the 10-criterion rubric (hook, beat on screen, readability, real product whole, timing, sharpness, look, CTA and loop, sound, caption sync) and lists 3 fixes by FRAME RANGE.
3. **Verify each claim at full resolution** before fixing.
4. Use a new critic every round, and don't let it read earlier critiques.
5. Pass = criteria 1–4 each ≥7 and mean ≥8. Stop at the pass bar or when the owner says stop.
6. Append what each round taught to `reel_lessons.md`.

The first run (Dubai Christmas Tags & Cards, 15 s) took 5 rounds: 7.4 → 7.0 → 7.6 → 7.9 → 8.0.

## Loop-safe audio
Start the music a whole number of beats into the track at full level. Use only 30 ms anti-click fades, with no song fade-in or mix fade-out, so the loop seam doesn't dip. Limit the mix to about −1.4 dBTP before muxing, because AAC encoding raises the true peak. Never use `-shortest` when muxing: it dropped 3 frames once.

## Site brag video (optional)
For a whole-shop video, use the brag skill (brag-slim on Opus/Sonnet 5.5). It drives the REAL site in headless Chrome (390×693 viewport at DPR 1080/390, scaled to 1080×1920 on encode). A caption plate sits in the Reels safe band (y 250–1536). Each product card gets simulated taps on its gallery thumbs, on the beat. The music is a bundled CC BY track, credited in the caption. Bake the best settled frame in as frame 0.

## Posting (only after the owner approves the caption)
1. Stage the mp4 and cover from the PC into uploads. The file must be under 3.8 MB for the Chrome upload; re-encode if it's bigger.
2. In Claude in Chrome, go to Instagram → Create → Post.
3. Use `file_upload` on the hidden file input, set the crop to 9:16 (`find` → "9:16" button), then Next.
4. Upload the cover to the cover-photo file input and keep sound on, then Next.
5. Type the caption, close the hashtag suggestion list, and check the text with JS.
6. Share, wait for "Your reel has been shared.", then check the profile's Reels tab.
7. If screenshots fail because another extension is on the page, use `find`, `read_page` and JS instead.