# Claude skills for small digital-product businesses

Two [Claude](https://claude.ai) skills from Tanatswa Inc's workflow: building a digital product, launching it, and promoting it with short code-made video reels. They're written for Claude's agent mode, with file, shell and browser tools.

| Skill | What it does |
|---|---|
| [`tanatswa-product-launch`](skills/tanatswa-product-launch/SKILL.md) | The whole launch pipeline: build the kit, scrub private info (`scripts/scrub_check.py`), test it like a buyer, make the listing and images, write and voice a two-character explainer reel, mix the sound, and polish it against a scoring rubric. Includes a worked example (the Digital Shop Starter Kit reel). |
| [`tanatswa-promo-reel`](skills/tanatswa-promo-reel/SKILL.md) | A 20–25 s voiced Instagram reel for a product: a soft-colour house style, captions timed to the voice, three layout variants to compare, SFX, and a broadcast-loudness mix. |

## Install

Zip a skill's folder, keeping `SKILL.md` at its top level, then add it in Claude under **Settings → Capabilities → Skills**. In Claude Code, copy the folder into `.claude/skills/` instead.

Before you rely on `scrub_check.py`, put your own private details (email, name, usernames, paths) into its `PRIVATE` list.

## Skills used alongside these (not included; get them from their authors)

- [pixelfx](https://github.com/patch-gg/pixelfx): pixel-art effects as code (MIT)
- [lemo-opuscar](https://github.com/lemomo-ai/lemo-opuscar): code-made explainer films in many styles (code MIT, docs CC BY-NC 4.0)
- [video-shotcraft](https://github.com/Vincentwei1021/video-shotcraft): shot design for video (Apache-2.0)
- [blender-skills](https://github.com/arjun988/blender-skills): 94 Blender technical-art guides (MIT)
- [dream-loop](https://github.com/achimala/dream-loop): build until a screenshot matches a target image (MIT)

## Licence

MIT (see `LICENSE`).
