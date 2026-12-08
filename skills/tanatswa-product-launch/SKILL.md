---
name: tanatswa-product-launch
description: Tanatswa Inc's full launch pipeline for a digital product. Build the kit, scrub private info, test it like a buyer, make listing images, list on Payhip, then make the Alejandro & Susan animated character explainer reel, polish it through fresh-critic and UX review rounds, and post it to Instagram. Use for any new product launch, a character/explainer reel, or polishing a reel.
---

# tanatswa • inc product launch

The pipeline is: **product → test → list → character reel → polish → post.** Each stage has a gate. Don't start a stage until the one before it passes.

Read the reference for the stage you're on:

| Stage | Read |
|---|---|
| Build, test, listing images, Payhip | `references/product-build.md` |
| Character explainer reel | `references/character-explainer.md` |
| Polish (critic loop) | `references/rubric.md` + `references/lessons.md` (read before every build, append after every round) |

Other skills used along the way:
- **motion-reel:** the film harness (`render.mjs`, `lib/motion.js`).
- **brag:** its bundled Kenney SFX and CC-BY music.
- **graphify:** maps the kit.
- **squad:ux:** buyer-side review.
- **motion-design:** a short 8–20 s 3D product teaser, if one is wanted alongside the explainer.
- **tanatswa-promo-reel:** quick voiced single-narrator reels.

## Standing rules (from the owner)
- **Never type his passwords.** He signs in himself.
- **Don't run installers** without asking, and **don't touch his games.**
- **Products never ship private details** (email, real name, store IDs, GitHub username, Windows paths). `scripts/scrub_check.py` must print `clean` before zipping.
- **Real product only in reels.** Crop and frame real screenshots; never invent UI.
- **No price in reels.** The end card says "Link in bio".
- **Posting as him:** the caption must be one he has seen. Credit the music artist in the caption. He accepts the copyright risk of commercial songs and swaps the song if Instagram mutes it.
- **Deliver** to `your work folder\Video products\` under new file names, then verify the copy on the PC (frames or checksum). An old cached copy once overwrote a fix.

## Stage gates
1. **Product.** The scrub check passes. A clean-copy build works for the example and a fresh input. Page screenshots at 390/768/1280 are checked. Every buy link opens.
2. **Listing.** K1–K4 images are made from real screenshots. the owner says "go", then publish and record the live link.
3. **Reel script.** 12 grammar-checked lines, given as an Alejandro block then a Susan block. the owner records them in ElevenLabs.
4. **Voices.** Cut with `scripts/cut_voice.py --cuts`, with silent edges. He approves `voice_check.mp3`.
5. **Look.** A model sheet, and the layout as PNG mocks, before animating.
6. **Shot list.** One row per line: the beat, the real asset, the motion, the sound. He approves it.
7. **Build.** Contact sheet plus full-res stills at every scene change, checked by you first.
8. **Polish loop.** Repeat each round until it passes the rubric (criteria 1–4 each ≥ 7 and mean ≥ 8), or the owner calls it:
   1. Run a **fresh** general-purpose critic with the rubric, the lessons and 1 fps frames. List the fixed client decisions in its prompt.
   2. Run **squad:ux** as the buyer.
   3. **Verify every claim at full resolution and in the code** before fixing.
   4. Fix, re-render, and append the lessons.
9. **Render and deliver.**
   - Make the full-quality master, plus a 720p two-pass copy under 3.8 MB for Chrome's uploader (`-b:v 560k -maxrate 700k`, AAC 96k).
   - Save both to the PC and verify them.
   - Send the user the reel, the cover (frame 0) and the caption.
10. **Post.**
    - Copy the upload files into the session folder; Chrome's uploader can't read `/mnt/user-data/outputs`.
    - In Instagram: Create → Post, then `file_upload` on the hidden file input. Set the crop to 9:16 and leave sound on. Frame 0 is the cover.
    - Type the caption and check that **Schedule content** is off.
    - Press Share, then confirm the reel shows on the profile.
    - If another extension blocks Chrome clicks or scripts ("Cannot access a chrome-extension:// URL of different extension"), stop after 2–3 tries. Hand off with the dialog open and the caption ready to paste.

## Gotchas
- **Fake breaks:** ElevenLabs ignores `<break>` tags; cut by pauses.
- **Background servers** die between turns. Start the server in the same command as the render, and serve only the film folder on 127.0.0.1.
- **The auto-mode check blocks `rm` on globs** like `dir/*`. Write to a new folder instead.
- **Muxing:** mux without `-shortest`. AAC lifts true peak, so limit the mix to about −1.5 dBTP before muxing.

## Map
`map/GRAPH_REPORT.md` (communities, key nodes, open questions) and `map/graph.json` are a graphify map of this skill. Read the report first when you need to know which lesson, gate or script governs something.
