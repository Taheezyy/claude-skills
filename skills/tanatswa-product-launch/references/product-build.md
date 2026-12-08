# Building, testing and listing a product

Worked example: the **Digital Shop Starter Kit** (AED 30, Payhip). It is a template plus six Claude skills plus a playbook, and it builds a small shop website from one config file.

## 1. Make the product
- **Start from what already works in the owner's own operation.** Generalise it into a template, never sell a one-off.
- **Folder shape that sold well:**
  - `00_SETUP.md`, `01_YOUR_INPUTS.md`, `02_PLAYBOOK.md` (numbered steps 0–7), `03_CLAUDE_x_CLAUDE_CODE.md`, `04_TROUBLESHOOTING.md`, `05_RULES_SAFETY_LICENCES.md`, `README.md`
  - `inputs/` (the one file the buyer edits, e.g. `site.yml`, with clear placeholders)
  - `tools/` (one-command build, e.g. `python tools/build_site.py`)
  - `skills/` (Claude skills that do the steps)
  - `example/` (a filled-in demo)
  - `map/` (a graphify map of the kit)
- **Placeholders must look like placeholders:** `"Your Brand"`, `payhip.com/b/XXXXX`, `example1…`, `TEMP1`. The scrub check accepts these and nothing else.
- **Never ship private details.** That means his email, his real name, his store/product IDs, his GitHub username, his `C:\Users\…` paths, any API keys, and OS junk. Run `scripts/scrub_check.py <folder|zip>` and don't zip until it prints `clean`.

## 2. Test it like a buyer
1. **Build from a clean copy.** Unzip the release into an empty folder and follow `00_SETUP.md` word for word. Anything you had to know that isn't written down is a doc bug.
2. **Run the build twice.**
   - Once on `example/`.
   - Once on a fresh `inputs/` with a different logo (e.g. a wide logo and a square one). Both must build with no errors.
3. **Screenshot every page at 390, 768 and 1280 px wide.** Use Playwright with `wait_until='domcontentloaded'` and a timeout; waiting on image loads can hang.
   - Put the shots on one sheet and look at it.
   - Check for overflow, broken images, the logo crop, tap-target size, and that legal pages (privacy, terms, refunds) exist.
4. **Click-check every buy button.** Each one opens the store link from `site.yml` in a new tab.
5. **Graphify the kit** (`map/`) so buyers and future Claude sessions can navigate it.
6. **Zip.** Run `scrub_check.py` on the zip itself, then re-open the zip and check that the file count matches.

## 3. Listing images (Payhip / Etsy)
- Run `scripts/make_listing.py` for four 1280×960 images:
  - K1 cover
  - K2 what's inside
  - K3 the real built site in phone frames
  - K4 how it works
- They are built from real screenshots only. Listing images use **warm** colours; warm covers get more views. Reels stay blue/dark.
- Check K1 at thumbnail size (about 300 px wide). The title must still read.

## 4. List it
1. **the owner signs in himself.** Never type his passwords.
2. Fill in the title, description, price and tags, and attach the zip plus the K1–K4 images.
3. **Publish only on his "go".**
4. Record the live link in `listing.md` next to the images in `your work folder\projects\<product>-listing\`.
