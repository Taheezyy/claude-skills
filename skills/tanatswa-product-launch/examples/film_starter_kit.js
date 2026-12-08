// Digital Shop Starter Kit: "What's the catch?" (9:16, 44.4 s). Pure function of time: window.seek(t).
// Plan: docs/shotlist.md. Lines are placed on the music's beat grid (timeline.json); every screen is real
// (built site screenshots, the real site.yml/build output/kit tree text, the live Payhip page, the listing cover).
import * as M from './lib/motion.js';
import { drawChar, EXPR } from './rig.js';

const { W, H, E, prog, lerp, clamp, font, text, fill, cover, rrect, hash01, noise1 } = M;
const GOLD = '#f2c27e', BG = '#0b0b10', CARD = '#111118', TXT = '#ececf1', MUTED = '#a9a9b6';
const DISPLAY = 'Display', UI = 'UI', MONO = 'DejaVu Sans Mono, Menlo, monospace';
const G0 = 0.025, BEAT = 60 / 114.84;
const tb = (t) => (t - G0) / BEAT;     // seconds -> beats

// ---------------------------------------------------------------- the edit (seconds, from timeline.json)
const LINES = [
  ['S1', 0.55, 5.04, 'susan', 'Wait. You built a whole shop website… and never wrote the code?'],
  ['A1', 5.77, 8.79, 'alejandro', 'Claude wrote it. I just filled in one file.'],
  ['S2', 9.43, 10.41, 'susan', 'One file?'],
  ['A2', 11.00, 17.18, 'alejandro', 'Your name, your logo, your products. Run the build and you get a full shop site, legal pages included.'],
  ['S3', 17.79, 19.28, 'susan', 'And where do people pay?'],
  ['A3', 19.88, 25.39, 'alejandro', 'Any store you like: Payhip, Gumroad, Etsy. The buy buttons link straight there.'],
  ['S4', 25.63, 27.38, 'susan', 'Hosting must cost something.'],
  ['A4', 27.72, 29.58, 'alejandro', "It's free on GitHub Pages."],
  ['S5', 29.81, 31.82, 'susan', "Okay… what's the catch?"],
  ['A5', 32.42, 39.33, 'alejandro', "No catch. Six Claude skills, a step-by-step playbook and copy-paste prompts. It's the Digital Shop Starter Kit."],
  ['S6', 39.73, 40.69, 'susan', 'Where do I get it?'],
  ['A6', 41.30, 42.22, 'alejandro', 'Link in bio.'],
];
// spoken-word moments inside the lines (measured from the clips' internal pauses)
const T = {
  scroll: [1.6, 4.6], whip1: 5.77, zoomIn: 9.43,
  name: 11.30, logo: 11.95, products: 12.62, build: 13.62, built: 14.30, site: 14.85, legal: 15.85,
  card: 17.79, ring: 18.45, tap: 20.40, payhip: 20.925, chipP: 21.18, chipG: 21.98, chipE: 22.68,
  home: 25.63, addr: 28.08, free: 28.62, dim: [29.81, 32.30],
  tree: 32.42, six: 33.40, playbook: 35.30, prompts: 36.40, reveal: 37.645, end: 41.30, bio: 41.30,
};
const DUR = 43.2;

// sounds on picture events (beats). The mixer voices these with real recordings (brag/Kenney packs, CC0).
const HITS = [
  [tb(T.whip1), 'whip phone -> site.yml', 'slide'],
  [tb(T.name), 'highlight name', 'tick1'], [tb(T.logo), 'highlight logo', 'tick2'], [tb(T.products), 'highlight products', 'tick3'],
  [tb(T.built), 'build done', 'tick3'],
  [tb(T.site), 'page card 1', 'pop1'], [tb(T.site + 0.35), 'page card 2', 'pop2'], [tb(T.legal), 'legal page card', 'pop3'],
  [tb(T.card), 'products card slides in', 'slide'],
  [tb(T.tap), 'tap Buy', 'click'], [tb(T.payhip), 'Payhip page slides in', 'slide'],
  [tb(T.chipP), 'chip Payhip', 'pop1'], [tb(T.chipG), 'chip Gumroad', 'pop2'], [tb(T.chipE), 'chip Etsy', 'pop3'],
  [tb(T.home), 'site back', 'slide'], [tb(T.addr), 'address bar', 'tick2'], [tb(T.free), 'free chip', 'pop2'],
  [tb(T.tree), 'kit tree', 'slide'], ...[0, 1, 2, 3, 4, 5].map((i) => [tb(T.six + i * 0.16), `skill ${i + 1}`, 'tick' + (1 + (i % 3))]),
  [tb(T.playbook), 'playbook card', 'slide'], [tb(T.prompts), 'prompt card', 'pop2'],
  [tb(T.reveal), 'COVER REVEAL', 'impact'], [tb(T.bio), 'Link in bio pill', 'bong'],
];

// ---------------------------------------------------------------- layout (1080x1920; IG zones kept clear)
const P = { x: 150, y: 140, w: 780, h: 960, r: 36 };              // main panel
const WIN = { alejandro: { x: 150, y: 1290, w: 310, h: 330 }, susan: { x: 480, y: 1290, w: 310, h: 330 } };
const CAP_Y = 1196;

// ---------------------------------------------------------------- lip sync + performance
let LIP = null;
const env = (who, t) => {
  if (!LIP) return 0;
  const a = LIP[who], f = t * LIP.fps, i = Math.floor(f);
  if (i < 0 || i + 1 >= a.length) return 0;
  return lerp(a[i], a[i + 1], f - i);
};
const lineAt = (t) => LINES.find((L) => (t >= L[1] - 0.05 || (L[0] === 'S1' && t >= 0)) && t <= L[2] + 0.12);
const lastLine = (t) => [...LINES].reverse().find((L) => t >= L[1] - 0.05) || LINES[0];

// listener / speaker mood per line
const MOOD = {
  S1: { susan: 'surprised', alejandro: 'happy' }, A1: { alejandro: 'talking', susan: 'curious' },
  S2: { susan: 'surprised', alejandro: 'happy' }, A2: { alejandro: 'talking', susan: 'neutral' },
  S3: { susan: 'curious', alejandro: 'neutral' }, A3: { alejandro: 'talking', susan: 'neutral' },
  S4: { susan: 'sceptic', alejandro: 'happy' }, A4: { alejandro: 'happyTalk', susan: 'surprised' },
  S5: { susan: 'squint', alejandro: 'happy' }, A5: { alejandro: 'talking', susan: 'happy' },
  S6: { susan: 'happyTalk', alejandro: 'happy' }, A6: { alejandro: 'happyTalk', susan: 'happy' },
};
const XTRA = {
  sceptic: { mouth: { open: 0, smile: -0.1 }, browL: -0.2, browR: 0.9, lookX: -0.4 },
  squint: { mouth: { open: 0, smile: 0.1 }, browL: -0.5, browR: -0.5, blink: 0.45 },
  happyTalk: { happy: 1, mouth: { open: 0.4, smile: 0.9 }, browL: 0.3, browR: 0.3 },
};
function pose(who, t) {
  const L = lastLine(t), speaking = lineAt(t) && lineAt(t)[3] === who;
  const m = (MOOD[L[0]] || {})[who] || 'neutral';
  const base = structuredClone(XTRA[m] || EXPR[m] || EXPR.neutral);
  const e = env(who, t);
  if (speaking) {
    base.mouth = { ...(base.mouth || {}), open: clamp(e * 0.9), wide: 0.25 * noise1(t * 3, who === 'susan' ? 7 : 3), smile: base.happy ? 0.8 : 0.35 };
    if (base.happy && e > 0.15) base.happy = 0;          // eyes open while actually speaking
    base.bob = e * 1.2;
  }
  // blinks: seeded, ~every 3 s, 0.14 s long; never while squinting/happy-closed
  const seed = who === 'susan' ? 11 : 5;
  for (let k = 0; k < 18; k++) {
    const bt = 1.1 + k * 2.6 + hash01(k, seed) * 1.4;
    if (t > bt && t < bt + 0.14) base.blink = Math.max(base.blink || 0, Math.sin(((t - bt) / 0.14) * Math.PI));
  }
  base.breathe = 2 * Math.sin(t * 1.7 + (who === 'susan' ? 1 : 0));
  base.sway = 0.03 * Math.sin(t * 1.3 + (who === 'susan' ? 2 : 0));
  base.tilt = (base.tilt || 0) + 0.02 * Math.sin(t * 0.9 + seed);
  return { S: base, speaking, e };
}

// ---------------------------------------------------------------- drawing helpers
function card(ctx, x, y, w, h, r = 28, col = CARD, stroke = 'rgba(242,194,126,.35)') {
  ctx.save(); ctx.shadowColor = 'rgba(0,0,0,.55)'; ctx.shadowBlur = 30; ctx.shadowOffsetY = 10;
  rrect(ctx, x, y, w, h, r); ctx.fillStyle = col; ctx.fill(); ctx.restore();
  if (stroke) { rrect(ctx, x, y, w, h, r); ctx.strokeStyle = stroke; ctx.lineWidth = 2; ctx.stroke(); }
}
function chip(ctx, str, cx, cy, p, size = 30, fillC = GOLD, txtC = BG) {
  if (p <= 0) return;
  ctx.save(); ctx.translate(cx, cy); const s = lerp(0.6, 1, E.outBack(clamp(p), 2)); ctx.scale(s, s); ctx.globalAlpha = clamp(p * 2);
  ctx.font = font(size, 700, UI); const w = ctx.measureText(str).width + size * 1.3;
  rrect(ctx, -w / 2, -size * 0.85, w, size * 1.7, size * 0.85); ctx.fillStyle = fillC; ctx.fill();
  text(ctx, str, 0, size * 0.36, font(size, 700, UI), txtC, 'center'); ctx.restore();
}
const pIn = (t, a, d = 0.35) => E.outCubic(prog(t, a, a + d));
const zoomLog = (a, b, p) => a * (b / a) ** p;

// ---------------------------------------------------------------- the main panel: real screens only
const YML = [
  ['site:', 0], ['  name: "Your Brand"', 1], ['  tagline: "One sentence on…"', 0], ['  hero: logo', 0],
  ['store:', 0], ['  name: "Payhip"', 0], ['  url: "https://payhip.com/…"', 0],
  ['products:', 3], ['  - id: first-product', 3], ['    name: "First Product"', 3], ['    price: "USD 12"', 3], ['    buy_url: "https://…"', 3],
];
const TREE = ['digital-shop-starter-kit/', '  00_SETUP.md', '  01_YOUR_INPUTS.md', '  02_PLAYBOOK.md', '  03_CLAUDE_x_CLAUDE_CODE.md',
  '  inputs/site.yml', '  tools/build_site.py', '  skills/'];
const SKILLS = ['site-builder', 'store-listing', 'listing-images', 'publish-github-pages', 'claude-code-handoff', 'promo-reel'];
const STEPS = ['0 · Pick what to sell', '1 · Plan the brand', '2 · Make the products', '3 · Build the website', '4 · List on your store', '5 · Publish', '6 · Promote', '7 · Maintain'];

const HERO_FY = 0.14;
const QIDX = {}; YML.forEach(([ln], i) => { if (ln.includes('"')) QIDX[i] = Object.keys(QIDX).length; });
const TYPE0 = 5.95, TYPE_STEP = 0.34;   // A1 "I just filled in one file" (5.77-8.79): 8 values, one every 0.34 s
function scrPhone(ctx, img, fy, zoom = 1, fx = 0.5) { cover(ctx, img, P.x, P.y, P.w, P.h, { fx, fy, zoom }); }

function codeView(ctx, t, zoom) {
  ctx.fillStyle = '#0f0f15'; ctx.fillRect(P.x, P.y, P.w, P.h);
  ctx.save(); M.zoomAbout(ctx, zoom, P.x + 260, P.y + 240);
  // file tab
  rrect(ctx, P.x + 36, P.y + 36, 330, 58, 14); ctx.fillStyle = '#1b1b24'; ctx.fill();
  text(ctx, 'inputs/site.yml', P.x + 60, P.y + 75, font(28, 600, UI), MUTED);
  const hl = { 1: pIn(t, T.name, 0.25), 3: pIn(t, T.products, 0.25) };
  YML.forEach(([ln, g], i) => {
    const y = P.y + 165 + i * 58;
    const h = hl[g] || 0;
    if (h > 0) { ctx.globalAlpha = 0.9 * h; rrect(ctx, P.x + 28, y - 40, P.w - 56, 54, 10); ctx.fillStyle = 'rgba(242,194,126,.16)'; ctx.fill(); ctx.globalAlpha = 1; }
    let shown = ln, cur = false;
    const q = QIDX[i];
    if (q !== undefined) {               // quoted value: typed in on A1, one line after another
      const a = TYPE0 + q * TYPE_STEP, k = ln.indexOf('"'), val = ln.slice(k + 1, ln.lastIndexOf('"'));
      const n = Math.floor(clamp((t - a) / (TYPE_STEP * 0.85)) * val.length);
      shown = ln.slice(0, k + 1) + val.slice(0, n) + '"'; cur = t >= a && t < a + TYPE_STEP;
      if (cur) { ctx.font = font(33, 400, MONO); const cx = P.x + 48 + ctx.measureText(ln.slice(0, k + 1) + val.slice(0, n)).width;
        if (Math.floor(t * 6) % 2 === 0 || n < val.length) { ctx.fillStyle = GOLD; ctx.fillRect(cx + 1, y - 30, 4, 38); } }
    }
    text(ctx, shown, P.x + 48, y, font(33, 400, MONO), ln.trim().endsWith(':') && !ln.includes('"') ? GOLD : (h > 0 || cur ? '#fff' : '#d0d0d8'));
  });
  // the logo is a file, not a line: inputs/assets/brand/logo.png
  const lp = pIn(t, T.logo, 0.3) * (1 - prog(t, T.build - 0.1, T.build + 0.2));
  if (lp > 0) {
    ctx.save(); ctx.globalAlpha = lp; const y = P.y + 840 + (1 - lp) * 30;
    rrect(ctx, P.x + 40, y, 600, 80, 16); ctx.fillStyle = '#1b1b24'; ctx.fill(); ctx.strokeStyle = GOLD; ctx.lineWidth = 2; ctx.stroke();
    ctx.fillStyle = '#000'; ctx.beginPath(); ctx.arc(P.x + 84, y + 38, 22, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = GOLD; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(P.x + 84, y + 38, 16, 0, Math.PI * 2); ctx.stroke();
    text(ctx, 'inputs/assets/brand/logo.png', P.x + 122, y + 50, font(29, 500, MONO), '#fff'); ctx.restore();
  }
  ctx.restore();
}

function terminal(ctx, t) {
  const p = pIn(t, T.build, 0.4); if (p <= 0) return;
  const y = lerp(P.y + P.h + 20, P.y + P.h - 300, p);
  card(ctx, P.x + 24, y, P.w - 48, 276, 22, '#07070a');
  const cmd = '$ python tools/build_site.py';
  const n = Math.floor(clamp((t - T.build - 0.15) / 0.5) * cmd.length);
  text(ctx, cmd.slice(0, n), P.x + 52, y + 72, font(31, 400, MONO), '#e6e6ea');
  if (t > T.built) text(ctx, 'Built 6 products into site', P.x + 52, y + 136, font(31, 400, MONO), '#8fd19e');
  if (t > T.built + 0.25) text(ctx, 'Preview: python -m http.server 8000', P.x + 52, y + 196, font(27, 400, MONO), MUTED);
}

function pages(ctx, t, IMG) {
  const items = [[IMG.home, T.site, -1, 'Home'], [IMG.products, T.site + 0.35, 0, 'Products'], [IMG.terms, T.legal, 1, 'Terms']];
  items.forEach(([img, a, k, lab]) => {
    const p = E.outBack(clamp((t - a) / 0.4), 1.6); if (p <= 0) return;
    const w = 232, h = 502, cx = P.x + P.w / 2 + k * 240, cy = P.y + 450 + Math.abs(k) * 30;
    ctx.save(); ctx.translate(cx, cy + (1 - p) * 120); ctx.rotate(k * 0.06); ctx.scale(lerp(0.7, 1, p), lerp(0.7, 1, p)); ctx.globalAlpha = clamp(p * 2);
    card(ctx, -w / 2 - 8, -h / 2 - 8, w + 16, h + 16, 30, '#26262e', null);
    cover(ctx, img, -w / 2, -h / 2, w, h, { fy: 0, radius: 22 });
    ctx.restore();
  });
  const big = E.inOutCubic(prog(t, T.legal + 0.45, T.legal + 0.85));
  if (big > 0) { ctx.save(); ctx.globalAlpha = big; ctx.fillStyle = '#0f0f15'; ctx.fillRect(P.x, P.y, P.w, P.h);
    const w = lerp(300, P.w - 120, big), h = w * 1688 / 780, y = P.y + 40;
    ctx.save(); rrect(ctx, P.x + (P.w - w) / 2, y, w, P.h - 150, 26); ctx.clip();
    ctx.drawImage(IMG.terms, P.x + (P.w - w) / 2, y, w, h); ctx.restore(); ctx.restore(); }
  if (t > T.legal) chip(ctx, 'Privacy · Terms · Refunds', P.x + P.w / 2, P.y + P.h - 56 - 14 * (1 - big), pIn(t, T.legal + 0.15, 0.3), 26);
}

function buyCard(ctx, t, IMG) {
  // products page with the real "Buy on Payhip" button; camera pushes onto it
  const z = zoomLog(1, 1.05, E.inOutCubic(prog(t, T.card + 0.2, T.tap - 0.2)));
  const fy = lerp(0.55, 0.62, prog(t, T.card, T.tap));
  scrPhone(ctx, IMG.card, fy, z);
  // where the button lands on screen (image 780x1688, button rows 1012-1115)
  const s = Math.max(P.w / 780, P.h / 1688) * z, dh = 1688 * s, dw = 780 * s;
  const bx = P.x + (P.w - dw) * 0.5 + 390 * s, by = P.y + (P.h - dh) * fy + 1063 * s;
  const rp = prog(t, T.ring, T.ring + 0.5);
  if (rp > 0 && t < T.payhip) {
    ctx.save(); ctx.globalAlpha = 0.9 * (1 - rp * 0.4); rrect(ctx, bx - 170 * s - 10, by - 52 * s - 10, 340 * s + 20, 104 * s + 20, 18);
    ctx.strokeStyle = GOLD; ctx.lineWidth = 5; ctx.stroke(); ctx.restore();
  }
  // finger: travels in, presses on the beat (T.tap), releases
  const fp = E.outCubic(prog(t, T.tap - 0.55, T.tap - 0.1));
  if (fp > 0 && t < T.payhip + 0.1) {
    const off = E.inOutCubic(prog(t, T.tap + 0.15, T.tap + 0.45));      // lifts away after the press so the button reads
    const fx = lerp(bx + 220, bx + 40, fp) + 200 * off, fyy = lerp(by + 260, by + 18, fp) + 170 * off;
    const press = t > T.tap - 0.04 && t < T.tap + 0.12 ? 0.82 : 1;
    if (t > T.tap) { const q = prog(t, T.tap, T.tap + 0.45); ctx.globalAlpha = 1 - q; ctx.strokeStyle = '#fff'; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(fx, fyy, 26 + 60 * q, 0, Math.PI * 2); ctx.stroke(); ctx.globalAlpha = 1; }
    ctx.save(); ctx.globalAlpha = 1 - off; ctx.translate(fx, fyy); ctx.scale(press, press);
    ctx.fillStyle = 'rgba(255,255,255,.35)'; ctx.strokeStyle = '#fff'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.arc(0, 0, 30, 0, Math.PI * 2); ctx.fill(); ctx.stroke(); ctx.restore();
  }
}

const crop = M.crop;
function payhip(ctx, t, IMG, z = 1) {
  const BAND = 150;                      // the chips get their own strip; the live page sits fully below it
  ctx.fillStyle = '#121218'; ctx.fillRect(P.x, P.y, P.w, P.h);
  ctx.save(); ctx.beginPath(); ctx.rect(P.x, P.y + BAND, P.w, P.h - BAND); ctx.clip();
  ctx.fillStyle = '#fff'; ctx.fillRect(P.x, P.y + BAND, P.w, P.h - BAND);
  { // whole title block -> price -> button, fitted (white page margins either side), never stretched
    const sy = 728, sh = 1530 - sy, h = P.h - BAND - 20, s = h / sh * z, w = 750 * s;
    crop(ctx, IMG.payhip, [0, sy, 750, sh], P.x + (P.w - w) / 2, P.y + BAND + 10, w, h); }
  ctx.restore();
  [['Payhip', T.chipP, -240], ['Gumroad', T.chipG, 0], ['Etsy', T.chipE, 220]].forEach(([s, a, dx]) =>
    chip(ctx, s, P.x + P.w / 2 + dx, P.y + BAND / 2, pIn(t, a, 0.3), 36));
}

function homeWithBar(ctx, t, IMG) {
  scrPhone(ctx, IMG.home, 0.02, 1);
  const p = pIn(t, T.addr, 0.35);
  if (p > 0) {
    const y = lerp(P.y - 90, P.y + 22, p);
    ctx.save(); ctx.globalAlpha = clamp(p * 1.5);
    rrect(ctx, P.x + 24, y, P.w - 48, 72, 36); ctx.fillStyle = '#f1f1f4'; ctx.fill();
    ctx.fillStyle = '#4a4a55'; rrect(ctx, P.x + 56, y + 26, 18, 16, 4); ctx.fill(); ctx.strokeStyle = '#4a4a55'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(P.x + 65, y + 27, 7, Math.PI, 0); ctx.stroke();
    text(ctx, 'yourname.github.io', P.x + 92, y + 47, font(30, 600, UI), '#1a1a22'); ctx.restore();
  }
  const q = Math.min(pIn(t, T.home + 0.45, 0.25), 1 - prog(t, T.free - 0.15, T.free));
  if (q > 0) chip(ctx, '$ per month?', P.x + P.w / 2, P.y + 150, q, 36);
  chip(ctx, 'Free hosting', P.x + P.w / 2, P.y + 150, pIn(t, T.free, 0.3), 36);
}

function kitView(ctx, t, IMG) {
  ctx.fillStyle = '#0f0f15'; ctx.fillRect(P.x, P.y, P.w, P.h);
  // real top level of the kit, then its six real skills lighting up on "six"
  TREE.forEach((ln, i) => {
    const p = pIn(t, T.tree + i * 0.06, 0.25);
    ctx.globalAlpha = p; text(ctx, ln, P.x + 48 + (1 - p) * 20, P.y + 80 + i * 46, font(30, 400, MONO), i === 0 ? GOLD : '#d0d0d8');
  });
  ctx.globalAlpha = 1;
  SKILLS.forEach((s, i) => {
    const p = pIn(t, T.six + i * 0.16, 0.25), y = P.y + 480 + i * 72;
    ctx.globalAlpha = 0.25 + 0.75 * p;
    rrect(ctx, P.x + 60, y - 46, 500, 62, 14); ctx.fillStyle = p > 0.5 ? 'rgba(242,194,126,.18)' : '#16161e'; ctx.fill();
    text(ctx, `${i + 1}`, P.x + 88, y - 2, font(32, 800, UI), GOLD);
    text(ctx, s, P.x + 130, y - 2, font(31, 600, MONO), '#fff');
  });
  ctx.globalAlpha = 1;
  chip(ctx, '6 Claude skills', P.x + 650, P.y + 560, pIn(t, T.six + 1.0, 0.3), 26);
  // playbook card slides over, then a copy-paste prompt
  const pb = pIn(t, T.playbook, 0.4);
  if (pb > 0) {
    ctx.fillStyle = `rgba(15,15,21,${clamp(pb * 1.4)})`; ctx.fillRect(P.x, P.y, P.w, P.h);   // tree steps back so nothing half-covered peeks out
    const x = lerp(P.x + P.w + 40, P.x + 60, pb);
    card(ctx, x, P.y + 120, P.w - 120, 640, 26, '#15151d');
    text(ctx, '02_PLAYBOOK.md', x + 36, P.y + 185, font(30, 700, UI), GOLD);
    STEPS.forEach((s, i) => text(ctx, s, x + 36, P.y + 250 + i * 60, font(30, 500, UI), '#fff'));
  }
  const pr = E.outBack(prog(t, T.prompts, T.prompts + 0.45), 1.4);
  if (pr > 0) {
    ctx.save(); ctx.translate(P.x + P.w / 2, P.y + 790); ctx.scale(lerp(0.7, 1, pr), lerp(0.7, 1, pr)); ctx.globalAlpha = clamp(pr * 2);
    card(ctx, -330, -110, 660, 220, 24, '#1f1a12', GOLD);
    text(ctx, 'COPY-PASTE PROMPT', -296, -56, font(22, 700, UI), GOLD, 'left', 2);
    text(ctx, '“Use the site-builder skill. Help me', -296, 0, font(28, 500, UI), '#fff');
    text(ctx, 'fill inputs/site.yml, then run the build.”', -296, 44, font(28, 500, UI), '#fff');
    ctx.restore();
  }
}

function coverView(ctx, t, IMG) {
  ctx.fillStyle = BG; ctx.fillRect(P.x, P.y, P.w, P.h);
  const p = clamp((t - T.reveal) / 0.5), s = lerp(1.18, 1, E.outBack(p, 1.3)) + 0.012 * M.wobble(t - T.reveal, 2.4, 5);
  const w = P.w - 40, h = w * IMG.cover.height / IMG.cover.width;
  ctx.save(); ctx.translate(P.x + P.w / 2, P.y + 380); ctx.scale(s, s); ctx.globalAlpha = clamp(p * 3);
  card(ctx, -w / 2, -h / 2, w, h, 22, '#000', GOLD); cover(ctx, IMG.cover, -w / 2, -h / 2, w, h, { radius: 22 }); ctx.restore();
  ctx.globalAlpha = clamp((t - T.reveal - 0.3) * 3);
  text(ctx, 'Digital Shop', P.x + P.w / 2, P.y + 760, font(64, 700, DISPLAY), TXT, 'center');
  text(ctx, 'Starter Kit', P.x + P.w / 2, P.y + 840, font(64, 700, DISPLAY), GOLD, 'center');
  ctx.globalAlpha = 1;
}

function endView(ctx, t, IMG) {
  ctx.fillStyle = BG; ctx.fillRect(P.x, P.y, P.w, P.h);
  const w = P.w - 200, h = w * IMG.cover.height / IMG.cover.width, cx0 = P.x + (P.w - w) / 2;
  card(ctx, cx0, P.y + 60, w, h, 22, '#000', GOLD); cover(ctx, IMG.cover, cx0, P.y + 60, w, h, { radius: 22 });
  text(ctx, 'Digital Shop Starter Kit', P.x + P.w / 2, P.y + h + 150, font(54, 700, DISPLAY), TXT, 'center');
  text(ctx, 'Build your shop site with Claude + Claude Code', P.x + P.w / 2, P.y + h + 206, font(32, 500, UI), TXT, 'center');
  text(ctx, 'For intermediate Claude users', P.x + P.w / 2, P.y + h + 254, font(30, 600, UI), GOLD, 'center');
  chip(ctx, 'Link in bio', P.x + P.w / 2, P.y + h + 336, E.outBack(prog(t, T.bio, T.bio + 0.35), 2.2), 44);
  ctx.globalAlpha = pIn(t, T.bio + 0.3, 0.5);
  text(ctx, 'tanatswa • inc', P.x + P.w / 2, P.y + P.h - 50, font(28, 600, UI), MUTED, 'center'); ctx.globalAlpha = 1;
}

// one scene at a time; a swap is a whip (old slides out while new slides in, both on screen)
const SCENES = [
  [0, 'home'], [T.whip1, 'code'], [T.site - 0.05, 'pages'], [T.card, 'buy'], [T.payhip, 'payhip'],
  [T.home, 'homebar'], [T.tree, 'kit'], [T.reveal, 'cover'], [T.end, 'end'],
];
function drawScene(ctx, name, t, IMG) {
  if (name === 'home') scrPhone(ctx, IMG.home, lerp(HERO_FY, 0.55, E.inOutCubic(prog(t, T.scroll[0], T.scroll[1]))));
  if (name === 'code') { codeView(ctx, t, zoomLog(1, 1.22, E.inOutCubic(prog(t, T.zoomIn, T.zoomIn + 0.7)))); terminal(ctx, t); }
  if (name === 'pages') { ctx.fillStyle = '#0f0f15'; ctx.fillRect(P.x, P.y, P.w, P.h); pages(ctx, t, IMG); }
  if (name === 'buy') buyCard(ctx, t, IMG);
  if (name === 'payhip') payhip(ctx, t, IMG, zoomLog(1, 1.08, prog(t, 25.63, 27.6)));
  if (name === 'homebar') homeWithBar(ctx, t, IMG);
  if (name === 'kit') kitView(ctx, t, IMG);
  if (name === 'cover') coverView(ctx, t, IMG);
  if (name === 'end') endView(ctx, t, IMG);
}
function panel(ctx, t, IMG) {
  card(ctx, P.x, P.y, P.w, P.h, P.r, '#000', null);
  ctx.save(); rrect(ctx, P.x, P.y, P.w, P.h, P.r); ctx.clip();
  let i = SCENES.findLastIndex((s) => t >= s[0]);
  const [t0, cur] = SCENES[i];
  const swap = 0.32, wp = E.inOutCubic(prog(t, t0, t0 + swap));
  if (i > 0 && wp < 1 && cur !== 'cover' && cur !== 'end') {
    ctx.save(); ctx.translate(-wp * (P.w + 40), 0); drawScene(ctx, SCENES[i - 1][1], t, IMG); ctx.restore();
    ctx.save(); ctx.translate((1 - wp) * (P.w + 40), 0); drawScene(ctx, cur, t, IMG); ctx.restore();
  } else if ((cur === 'cover' || cur === 'end') && i > 0 && t < t0 + 0.2) {
    drawScene(ctx, SCENES[i - 1][1], t, IMG);                         // reveal is a hard cut on the downbeat
    drawScene(ctx, cur, t, IMG);
  } else drawScene(ctx, cur, t, IMG);
  // the held beat: everything dims while both lean in
  const d = Math.min(prog(t, T.dim[0], T.dim[0] + 0.3), 1 - prog(t, T.dim[1] - 0.25, T.dim[1]));
  if (d > 0) { ctx.fillStyle = `rgba(0,0,0,${0.45 * d})`; ctx.fillRect(P.x, P.y, P.w, P.h); }
  ctx.restore();
  rrect(ctx, P.x, P.y, P.w, P.h, P.r); ctx.strokeStyle = 'rgba(242,194,126,.45)'; ctx.lineWidth = 3; ctx.stroke();
}

// ---------------------------------------------------------------- captions + call windows
function caption(ctx, t) {
  const L0 = lastLine(t); if (!L0 || L0[0] === 'A6') return;
  let L = L0;
  if (L0[4].length > 70) {          // long line -> sentence cards, each held in proportion to its length
    const parts = L0[4].match(/[^.?!]+[.?!]+/g).map((x) => x.trim()), tot = parts.reduce((a, x) => a + x.length, 0);
    const cards = []; let cur = '';
    for (const x of parts) { if (cur && (cur + ' ' + x).length > 72) { cards.push(cur); cur = x; } else cur = (cur + ' ' + x).trim(); }
    cards.push(cur);
    let st = L0[1]; const span = L0[2] - L0[1];
    for (let i = 0; i < cards.length; i++) { const en = i === cards.length - 1 ? L0[2] : st + span * cards[i].length / tot;
      if (t < en || i === cards.length - 1) { L = [L0[0], i ? st : L0[1], i === cards.length - 1 ? L0[2] : en - 0.02, L0[3], cards[i]]; if (i) L.sub = true; break; } st = en; }
  }
  const nx = LINES[LINES.indexOf(L0) + 1], hold = L[2] < L0[2] ? L[2] - 0.02 : (nx && nx[1] - L0[2] < 1.2 ? nx[1] - 0.12 : L0[2] + 0.02);
  const a = Math.min(L[0] === 'S1' ? 1 : pIn(t, L[1] - 0.05, 0.12), 1 - prog(t, hold, hold + 0.08));
  if (a <= 0) return;
  const f = font(40, 700, UI); ctx.font = f;
  // wrap to two lines max inside 860 px
  const words = L[4].split(' '), lines = ['']; for (const w of words) { const tryL = (lines.at(-1) + ' ' + w).trim(); if (ctx.measureText(tryL).width > 820 && lines.at(-1)) lines.push(w); else lines[lines.length - 1] = tryL; }
  const lh = 52, bh = lines.length * lh + 26, wmax = Math.max(...lines.map((l) => ctx.measureText(l).width)) + 56;
  const cx = P.x + P.w / 2;                 // centred under the panel, clear of the IG button column
  ctx.save(); ctx.globalAlpha = a; const y = CAP_Y - bh / 2 + (1 - a) * 10;
  rrect(ctx, cx - wmax / 2, y, wmax, bh, 22); ctx.fillStyle = 'rgba(5,5,7,.9)'; ctx.fill();
  ctx.fillStyle = L[3] === 'susan' ? '#3FA69E' : GOLD; rrect(ctx, cx - wmax / 2 + 14, y + 14, 8, bh - 28, 4); ctx.fill();
  lines.forEach((l, i) => text(ctx, l, cx + 8, y + 50 + i * lh, f, '#fff', 'center'));
  ctx.restore();
}
function callWindow(ctx, who, t) {
  const R = WIN[who], { S, speaking, e } = pose(who, t);
  const lean = 1 + 0.04 * Math.min(prog(t, T.dim[0], T.dim[0] + 0.3), 1 - prog(t, T.dim[1] - 0.25, T.dim[1]));
  const sp = speaking ? 1 : 0;
  ctx.save(); ctx.translate(R.x + R.w / 2, R.y + R.h / 2); ctx.scale(lean, lean); ctx.translate(-R.w / 2, -R.h / 2);
  ctx.save(); ctx.shadowColor = 'rgba(0,0,0,.6)'; ctx.shadowBlur = 30;
  const g = ctx.createLinearGradient(0, 0, 0, R.h); g.addColorStop(0, who === 'susan' ? '#1d3b3a' : '#2a2630'); g.addColorStop(1, '#141419');
  rrect(ctx, 0, 0, R.w, R.h, 28); ctx.fillStyle = g; ctx.fill(); ctx.restore();
  ctx.save(); rrect(ctx, 0, 0, R.w, R.h, 28); ctx.clip();
  ctx.translate(R.w / 2, R.h * 0.47); const s = R.w / 330; ctx.scale(who === 'susan' ? -s : s, s); drawChar(ctx, who, S); ctx.restore();
  // speaking: gold border + a small level meter in the name tag
  rrect(ctx, 0, 0, R.w, R.h, 28); ctx.strokeStyle = sp ? GOLD : 'rgba(255,255,255,.18)'; ctx.lineWidth = sp ? 6 : 3; ctx.stroke();
  const name = who === 'susan' ? 'Susan' : 'Alejandro'; ctx.font = font(26, 600, UI); const tw = ctx.measureText(name).width + 30 + (sp ? 34 : 0);
  rrect(ctx, 14, R.h - 52, tw, 38, 19); ctx.fillStyle = 'rgba(5,5,7,.82)'; ctx.fill();
  text(ctx, name, 29, R.h - 24, font(26, 600, UI), '#fff');
  if (sp) for (let k = 0; k < 3; k++) { const hh = 6 + 16 * clamp(e * (0.6 + 0.4 * noise1(t * 9 + k, 5))); ctx.fillStyle = GOLD; rrect(ctx, 29 + ctx.measureText(name).width + 12 + k * 9, R.h - 33 - hh / 2, 5, hh, 2); ctx.fill(); }
  ctx.restore();
}

M.film({
  fonts: [font(60, 700, DISPLAY), font(30, 600, UI)],
  images: { home: 'assets/ph_home.png', products: 'assets/ph_products.png', card: 'assets/ph_card.png', terms: 'assets/ph_terms.png',
            payhip: 'assets/ph_payhip.jpg', cover: 'assets/k1_cover.png' },
  hits: HITS,
  samples: 3,
  async init() { LIP = await fetch('lipsync.json').then((r) => r.json()); },
  draw(ctx, u, t, IMG) {
    fill(ctx, BG);
    const g = ctx.createRadialGradient(W / 2, 700, 100, W / 2, 700, 1100); g.addColorStop(0, 'rgba(242,194,126,.09)'); g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    panel(ctx, t, IMG);
    const lp = E.inOutCubic(prog(t, DUR - 0.35, DUR - 1 / 30));
    if (lp > 0) { ctx.save(); ctx.globalAlpha = lp; rrect(ctx, P.x, P.y, P.w, P.h, P.r); ctx.clip(); drawScene(ctx, 'home', 0, IMG); ctx.restore(); }
    caption(ctx, t);
    callWindow(ctx, 'alejandro', t);
    callWindow(ctx, 'susan', t);
    // fade in from black on frame 0? no: frame 0 is the thumbnail, fully drawn. Gentle fade out at the end.
    // no fade out: the end card stays bright to the last frame so the reel loops straight back into the hero
  },
});
