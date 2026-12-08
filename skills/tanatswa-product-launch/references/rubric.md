# RUBRIC (blank): score a PRODUCT promo reel (9:16) against a reference
Adapted from make-short's critic rubric for real-product reels. An independent critic (a fresh agent that did NOT build the reel) fills Score and Evidence. Builders never score their own reel (they rate ~2 points high). Every score comes from this round's frames and numbers.

Method: extract frames at 4 fps (360x640) from the reference and from the render; make matched 1 fps sheets (reference on top, ours below); compute lapvar (Laplacian variance) and frame-to-frame step with numpy; ffmpeg signalstats for SAT/YAVG; ebur128 for loudness; audio onset peaks vs the stated punch times. Items marked "eye" are judged by LOOKING at strips at full resolution. Verify each claim at full resolution before reporting it.

| # | Criterion | 10/10 means | Test | Score /10 | Evidence (frames, numbers) |
|---|---|---|---|---|---|
| 1 | Hook | Line 1 states a paradox/surprise AND the product world is on screen by 0.5 s; readable without sound | Frames 0-1.5 s (eye): is the surprise legible by 1.5 s? product visible by 0.5 s? | | |
| 2 | Beat on screen | Each caption line's noun is shown big (>= 25% frame area) at its word +-0.25 s | Per line: frame at the key word; object visible and area fraction; hits/lines | | |
| 3 | Readability at phone size | Captions cap-height >= 40 px at 1080 wide, high contrast; text on product cards legible at 360 px wide | Measure cap height; eye at 360x640 | | |
| 4 | Real product, whole | Real pages/cards only, shown whole, nothing cropped at edges, no overlaps covering the product | Eye on every beat frame; bbox inside frame | | |
| 5 | Timing & holds | Punchline gets a 0.4-0.8 s hold; something new every 1.5-3 s; no dead air; no rushed beats < 1.2 s | Cut/step spikes; durations per beat | | |
| 6 | Sharpness | Beat frames sharp; blur only in short (<= 8 frame) moves | lapvar median, fraction < 0.35 x median, near cue words? | | |
| 7 | Look / brand | One dominant colour per scene, palette consistent, no clipped whites/garish saturation, festive mood clear | signalstats per beat + eye | | |
| 8 | CTA & loop | "Link in bio" visible >= 1 s, product named, no price; last frame flows into first for a loop | Eye on last 2 s + first frame | | |
| 9 | Sound | Music clean (no clipping/abrupt cut), punches within +-2 frames of visual pops, master ~ -14 LUFS / <= -1 dBTP | ebur128, onset peaks vs stated punch times | | |
| 10 | Caption sync & motion | Words land on the beat, motion eased not jittery, transitions read as one move | Eye on 4 fps strips around each line start | | |

Overall = unweighted mean. Pass bar: criteria 1-4 each >= 7 AND mean >= 8.

## Report format (critique-rNN.md, under 400 words)
Score table, then "Top 3 fixes", each naming a FRAME RANGE (never a scene name), the criterion, the evidence (file path + number), and a concrete fix.
