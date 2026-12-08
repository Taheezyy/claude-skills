"""Payhip listing images for the Digital Shop Starter Kit, 1280x960, from real screenshots."""
from PIL import Image, ImageDraw, ImageFont, ImageFilter
import glob

W, H = 1280, 960
BG, BG2, GOLD, TEXT, MUTED, CARD = (11, 11, 16), (34, 24, 14), (242, 194, 126), (238, 236, 241), (176, 172, 186), (22, 22, 30)
INT = '/usr/share/fonts/opentype/inter/Inter-'
GEL = '/usr/share/fonts/truetype/google-fonts/ofl/gelasio/Gelasio[wght].ttf'
MONO = (glob.glob('/usr/share/fonts/**/DejaVuSansMono.ttf', recursive=True) or glob.glob('/usr/share/fonts/**/*Mono*.ttf', recursive=True))[0]
def inter(s, w='Bold'): return ImageFont.truetype(INT + w + '.otf', s)
def gel(s):
    f = ImageFont.truetype(GEL, s); f.set_variation_by_name('Bold'); return f

def base():
    im = Image.new('RGB', (W, H), BG)
    glow = Image.new('L', (W, H), 0); ImageDraw.Draw(glow).ellipse((-300, 380, 900, 1400), fill=255)
    glow = glow.filter(ImageFilter.GaussianBlur(160))
    im = Image.composite(Image.new('RGB', (W, H), BG2), im, glow)
    return im

def phone(path, h, crop_h=None):
    s = Image.open(path).convert('RGB')
    if crop_h: s = s.crop((0, 0, s.width, min(s.height, crop_h)))
    w = round(s.width * (h - 28) / s.height); s = s.resize((w, h - 28), Image.LANCZOS)
    fr = Image.new('RGBA', (w + 28, h), (0, 0, 0, 0)); d = ImageDraw.Draw(fr)
    d.rounded_rectangle((0, 0, w + 27, h - 1), 38, fill=(40, 40, 48), outline=(90, 86, 96), width=2)
    m = Image.new('L', s.size, 0); ImageDraw.Draw(m).rounded_rectangle((0, 0, s.width - 1, s.height - 1), 26, fill=255)
    fr.paste(s, (14, 14), m)
    return fr

def shadow_paste(im, fr, x, y):
    sh = Image.new('RGBA', (fr.width + 80, fr.height + 80), (0, 0, 0, 0))
    a = fr.split()[3].point(lambda v: 150 if v else 0)
    sh.paste((0, 0, 0, 255), (40, 50), a); sh = sh.filter(ImageFilter.GaussianBlur(22))
    im.paste(sh, (x - 40, y - 40), sh); im.paste(fr, (x, y), fr)

def pill(d, x, y, text, size=24, fill=GOLD, fg=BG):
    f = inter(size); w = d.textlength(text, font=f)
    d.rounded_rectangle((x, y, x + w + 36, y + size + 24), (size + 24) // 2, fill=fill)
    d.text((x + 18, y + 10), text, font=f, fill=fg); return x + w + 36

def wordmark(d):
    d.text((W - 60, H - 52), 'tanatswa • inc', font=inter(22, 'SemiBold'), fill=MUTED, anchor='rs')

# 1 cover
im = base(); d = ImageDraw.Draw(im)
d.text((70, 92), 'DIGITAL SHOP', font=inter(30, 'Bold'), fill=GOLD)
d.text((66, 134), 'Starter Kit', font=gel(104), fill=TEXT)
d.text((70, 278), 'Build your own shop website', font=inter(38, 'SemiBold'), fill=TEXT)
d.text((70, 326), 'with Claude + Claude Code', font=inter(38, 'SemiBold'), fill=TEXT)
for k, line in enumerate(['Fill one file, run one command', 'Sell on any store you like', 'Free hosting on GitHub Pages', '6 Claude skills + copy-paste prompts']):
    y = 430 + k * 64; d.ellipse((72, y + 10, 88, y + 26), fill=GOLD); d.text((104, y), line, font=inter(29, 'Medium'), fill=TEXT)
pill(d, 70, 720, 'For intermediate Claude users', 24, (52, 40, 24), GOLD)
shadow_paste(im, phone('ph_products.png', 640), 880, 210)
shadow_paste(im, phone('ph_home.png', 700), 700, 150)
wordmark(d); im.save('K1_cover.png')

# 2 what's inside
im = base(); d = ImageDraw.Draw(im)
d.text((70, 70), "What's inside", font=gel(70), fill=TEXT)
d.text((72, 160), 'Everything you need to go from idea to a live shop site', font=inter(28, 'Medium'), fill=MUTED)
tiles = [('6', 'step-by-step guides', 'Setup, your inputs, the playbook, Claude × Claude Code, troubleshooting, rules'),
         ('6', 'Claude skills', 'Site builder, store listing, listing images, publishing, handoff, promo reels'),
         ('1', 'file to fill in', 'site.yml: name, colours, products, links. The build checks it for you'),
         ('2', 'page website + legal', 'Home, products with galleries, privacy, terms and refund pages'),
         ('1', 'worked example', 'A real six-product shop, rebuilt from its site.yml'),
         ('1', 'project map', 'An interactive graph of how every file connects')]
for k, (n, t, s) in enumerate(tiles):
    x, y = 70 + (k % 3) * 390, 240 + (k // 3) * 320
    d.rounded_rectangle((x, y, x + 360, y + 290), 22, fill=CARD, outline=(60, 54, 44), width=2)
    d.text((x + 28, y + 18), n, font=gel(84), fill=GOLD)
    d.text((x + 30, y + 128), t, font=inter(28, 'Bold'), fill=TEXT)
    words, line, yy = s.split(), '', y + 178
    for w in words:
        if d.textlength(line + w, font=inter(21, 'Regular')) > 300: d.text((x + 30, yy), line, font=inter(21, 'Regular'), fill=MUTED); yy += 30; line = ''
        line += w + ' '
    d.text((x + 30, yy), line, font=inter(21, 'Regular'), fill=MUTED)
wordmark(d); im.save('K2_inside.png')

# 3 the site it builds
im = base(); d = ImageDraw.Draw(im)
d.text((70, 60), 'The site it builds', font=gel(70), fill=TEXT)
d.text((72, 150), 'Your brand, your products, your store links. Fast and mobile-first.', font=inter(28, 'Medium'), fill=MUTED)
for k, (f, cap) in enumerate([('ph_home.png', 'Home'), ('ph_card.png', 'Products + galleries'), ('ph_terms.png', 'Legal pages')]):
    fr = phone(f, 620); x = 110 + k * 380
    shadow_paste(im, fr, x, 230)
    d.text((x + fr.width // 2, 875), cap, font=inter(28, 'SemiBold'), fill=GOLD, anchor='ma')
d.text((W - 60, 92), 'tanatswa • inc', font=inter(22, 'SemiBold'), fill=MUTED, anchor='rs'); im.save('K3_site.png')

# 4 how it works
im = base(); d = ImageDraw.Draw(im)
d.text((70, 60), 'How it works', font=gel(70), fill=TEXT)
steps = [('1', 'Fill in site.yml', None), ('2', 'Run the build', 'python tools/build_site.py'), ('3', 'Publish free', 'GitHub Pages, or any static host')]
yml = ['site:', '  name: "Your Brand"', '  tagline: "What you sell"', '  hero: logo', 'store:', '  name: "Payhip"', '  url: "https://payhip.com/…"', 'theme:', '  accent: "#f2c27e"', 'products:', '  - name: "First Product"', '    price: "AED 30"', '    buy_url: "https://…"']
d.rounded_rectangle((70, 170, 700, 780), 20, fill=(16, 16, 22), outline=(60, 54, 44), width=2)
d.text((96, 190), 'inputs/site.yml', font=inter(22, 'SemiBold'), fill=MUTED)
for k, l in enumerate(yml):
    l = l[:44]
    d.text((96, 236 + k * 40), l, font=ImageFont.truetype(MONO, 25), fill=GOLD if not l.startswith(' ') else TEXT)
for k, (n, t, s) in enumerate(steps):
    y = 190 + k * 190
    d.ellipse((760, y, 836, y + 76), fill=GOLD); d.text((798, y + 38), n, font=inter(40, 'Bold'), fill=BG, anchor='mm')
    d.text((862, y + 2), t, font=inter(34, 'Bold'), fill=TEXT)
    if s: d.text((862, y + 50), s, font=ImageFont.truetype(MONO, 21) if 'python' in s else inter(22, 'Regular'), fill=MUTED)
d.text((70, 820), 'Works with Payhip · Gumroad · Lemon Squeezy · Etsy · Shopify · Ko-fi', font=inter(26, 'SemiBold'), fill=TEXT)
wordmark(d); im.save('K4_how.png')

S = Image.new('RGB', (W, H), (60, 60, 60))
for k, f in enumerate(['K1_cover.png', 'K2_inside.png', 'K3_site.png', 'K4_how.png']):
    S.paste(Image.open(f).resize((W // 2, H // 2)), ((k % 2) * W // 2, (k // 2) * H // 2))
S.save('sheet.png'); print('ok')
