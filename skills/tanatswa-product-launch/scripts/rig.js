// Flat-vector character rig (style baseline: flat colour, one shade tone, no outlines, small features).
// drawChar(ctx, who, S) paints a head-and-torso bust in MODEL units: face centre (0,0), face ~ 150 wide,
// torso down to y≈330. Caller translates/scales first. Pure: same S → same pixels.
// S: { tilt, bob, lookX, lookY, blink (0..1), mouth: {open 0..1, wide -1..1, round 0..1, smile -1..1},
//      browL, browR (-1 frown .. 1 raised), happy 0..1, sway (hair, radians), breathe, rim (0..1) }

export const CAST = {
  alejandro: {
    skin: '#C68A5F', skinShade: '#A97249', hair: '#1D1A1C', hairShade: '#0F0D0E', hairHi: '#34302F',
    top: '#3B3F47', topShade: '#2E3138', zip: '#C5C9D0', brow: '#1D1A1C', eye: '#1E1612',
    mouth: '#5A2620', teeth: '#FFFFFF', lip: null,
    hairStyle: 'ponytail', jaw: true, glasses: { color: '#111114', w: 6.5, shape: 'rect' }, neck: 'quarterzip',
  },
  susan: {
    skin: '#F1C7A3', skinShade: '#DDAA84', hair: '#6B3F25', hairShade: '#4E2C19', hairHi: '#8A5636',
    top: '#3FA69E', topShade: '#33877F', brow: '#5A321E', eye: '#2B1A10',
    mouth: '#7A2236', teeth: '#FFFFFF', lip: '#C23F5C',
    hairStyle: 'bun', jaw: false, glasses: { color: '#D9939F', w: 2.6, shape: 'cat' }, neck: 'crew', pendant: 'turtle',
  },
};
const TAU = Math.PI * 2;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
function ell(ctx, x, y, rx, ry, r = 0) { ctx.beginPath(); ctx.ellipse(x, y, rx, ry, r, 0, TAU); }

// face outline: soft oval; with jaw = slightly squarer lower half
function faceShape(ctx, C, k = 1) {
  const rx = 76 * k, top = -92 * k, bot = 96 * k;
  ctx.beginPath();
  ctx.moveTo(0, top);
  ctx.bezierCurveTo(rx * .72, top, rx, -40 * k, rx, 6 * k);
  if (C.jaw) { ctx.bezierCurveTo(rx, 48 * k, rx * .78, 80 * k, rx * .42, bot * .96); ctx.quadraticCurveTo(0, bot * 1.04, -rx * .42, bot * .96); ctx.bezierCurveTo(-rx * .78, 80 * k, -rx, 48 * k, -rx, 6 * k); }
  else { ctx.bezierCurveTo(rx, 56 * k, rx * .55, bot, 0, bot); ctx.bezierCurveTo(-rx * .55, bot, -rx, 56 * k, -rx, 6 * k); }
  ctx.bezierCurveTo(-rx, -40 * k, -rx * .72, top, 0, top);
  ctx.closePath();
}

function torso(ctx, C, S) {
  const b = S.breathe || 0, wide = C.jaw ? 14 : 0;
  // neck + its shade (the only tone on skin besides the ears)
  ctx.fillStyle = C.skin; ctx.beginPath(); ctx.roundRect(-26, 70, 52, 70, 14); ctx.fill();
  ctx.fillStyle = C.skinShade; ctx.beginPath(); ctx.moveTo(-26, 82); ctx.quadraticCurveTo(0, 112, 26, 82); ctx.lineTo(26, 70); ctx.lineTo(-26, 70); ctx.fill();
  // body
  ctx.fillStyle = C.top;
  ctx.beginPath();
  ctx.moveTo(-34, 118);
  ctx.bezierCurveTo(-90, 122, -140 - wide - b, 140, -150 - wide - b, 210);
  ctx.lineTo(-156 - wide, 340); ctx.lineTo(156 + wide, 340); ctx.lineTo(150 + wide + b, 210);
  ctx.bezierCurveTo(140 + wide + b, 140, 90, 122, 34, 118);
  ctx.closePath(); ctx.fill();
  // one shade tone: far side + arm line
  ctx.fillStyle = C.topShade;
  ctx.beginPath(); ctx.moveTo(100 + wide, 150); ctx.bezierCurveTo(140 + wide, 160, 150 + wide, 220, 156 + wide, 340); ctx.lineTo(118 + wide, 340); ctx.bezierCurveTo(116 + wide, 260, 112 + wide, 200, 100 + wide, 150); ctx.fill();
  ctx.beginPath(); ctx.moveTo(-104 - wide, 200); ctx.lineTo(-108 - wide, 340); ctx.lineTo(-114 - wide, 340); ctx.lineTo(-110 - wide, 200); ctx.fill();
  if (C.neck === 'quarterzip') {
    ctx.fillStyle = C.topShade;
    ctx.beginPath(); ctx.moveTo(-40, 96); ctx.lineTo(-44, 138); ctx.lineTo(-2, 166); ctx.lineTo(-4, 128); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.moveTo(40, 96); ctx.lineTo(44, 138); ctx.lineTo(2, 166); ctx.lineTo(4, 128); ctx.closePath(); ctx.fill();
    ctx.fillStyle = C.top; ctx.beginPath(); ctx.moveTo(-34, 100); ctx.lineTo(-37, 132); ctx.lineTo(-4, 152); ctx.lineTo(-6, 126); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.moveTo(34, 100); ctx.lineTo(37, 132); ctx.lineTo(4, 152); ctx.lineTo(6, 126); ctx.closePath(); ctx.fill();
    ctx.fillStyle = C.zip; ctx.fillRect(-1.5, 160, 3, 90); ctx.beginPath(); ctx.roundRect(-5, 158, 10, 20, 3); ctx.fill();
  } else {
    ctx.fillStyle = C.skin; ctx.beginPath(); ctx.moveTo(-34, 118); ctx.quadraticCurveTo(0, 150, 34, 118); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = C.topShade; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(-36, 118); ctx.quadraticCurveTo(0, 152, 36, 118); ctx.stroke();
  }
  if (C.pendant === 'turtle') {
    ctx.strokeStyle = '#D8B46A'; ctx.lineWidth = 1.8; ctx.beginPath(); ctx.moveTo(-24, 104); ctx.quadraticCurveTo(0, 140, 24, 104); ctx.stroke();
    ctx.save(); ctx.translate(0, 134); ctx.fillStyle = '#3F9C6B';
    for (const [fx, fy] of [[-7, -5], [7, -5], [-7, 6], [7, 6]]) { ell(ctx, fx, fy, 4.2, 2.6, fx * fy > 0 ? .6 : -.6); ctx.fill(); }
    ctx.beginPath(); ctx.arc(0, 9.5, 3, 0, TAU); ctx.fill();
    ctx.fillStyle = '#2E7A51'; ell(ctx, 0, 0, 7.5, 8.5); ctx.fill();
    ctx.strokeStyle = '#D8B46A'; ctx.lineWidth = 1.4; ctx.stroke();
    ctx.restore();
  }
}

function hairBack(ctx, C, S) {
  const sw = S.sway || 0;
  ctx.fillStyle = C.hairShade;
  if (C.hairStyle === 'ponytail') {
    // low ponytail: a tail hanging behind the neck/shoulder, swinging slightly
    ctx.save(); ctx.translate(30, 40); ctx.rotate(.18 + sw * .8);
    ctx.beginPath(); ctx.moveTo(-18, 0); ctx.bezierCurveTo(-26, 60, -18, 120, 0, 150); ctx.bezierCurveTo(16, 120, 24, 60, 18, 0); ctx.closePath(); ctx.fill();
    ctx.restore();
  }
  if (C.hairStyle === 'bun') {
    ctx.fillStyle = C.hair; ell(ctx, 0, -112, 34, 30); ctx.fill();
    ctx.fillStyle = C.hairShade; ell(ctx, 4, -104, 22, 16); ctx.fill();
  }
}

function hairFront(ctx, C, S) {
  if (C.hairStyle === 'ponytail') {
    // neat, pulled back: smooth cap with a soft side part and a clean hairline at the temples
    ctx.fillStyle = C.hair;
    ctx.beginPath(); ctx.moveTo(-80, 10);
    ctx.bezierCurveTo(-90, -70, -50, -112, 4, -110); ctx.bezierCurveTo(60, -110, 92, -70, 80, 10);
    ctx.bezierCurveTo(76, -20, 70, -40, 58, -52);
    ctx.bezierCurveTo(30, -66, -10, -70, -34, -62);
    ctx.bezierCurveTo(-56, -54, -72, -32, -80, 10); ctx.closePath(); ctx.fill();
    ctx.fillStyle = C.hairHi; ctx.beginPath(); ctx.moveTo(-30, -64); ctx.bezierCurveTo(-10, -96, 30, -104, 60, -88); ctx.bezierCurveTo(30, -94, 0, -86, -22, -62); ctx.closePath(); ctx.fill();
    return;
  }
  if (C.hairStyle === 'bun') {
    ctx.fillStyle = C.hair;
    ctx.beginPath(); ctx.moveTo(-80, 14);
    ctx.bezierCurveTo(-92, -72, -54, -104, 0, -104); ctx.bezierCurveTo(54, -104, 92, -72, 80, 14);
    ctx.bezierCurveTo(74, -22, 64, -44, 44, -56);
    ctx.bezierCurveTo(14, -70, -30, -64, -54, -44);
    ctx.bezierCurveTo(-70, -30, -78, -10, -80, 14); ctx.closePath(); ctx.fill();
    ctx.fillStyle = C.hairShade; ctx.beginPath(); ctx.moveTo(-20, -66); ctx.bezierCurveTo(-8, -86, 8, -98, 24, -104); ctx.bezierCurveTo(10, -92, -2, -80, -12, -64); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#C23F5C'; ctx.beginPath(); ctx.roundRect(-23, -94, 46, 8, 4); ctx.fill();
    // two loose strands
    ctx.strokeStyle = C.hair; ctx.lineWidth = 4; ctx.lineCap = 'round'; const sw = S.sway || 0;
    ctx.beginPath(); ctx.moveTo(-72, -16); ctx.bezierCurveTo(-80, 10, -74 + sw * 8, 36, -78 + sw * 10, 54); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(72, -16); ctx.bezierCurveTo(80, 10, 74 + sw * 8, 36, 78 + sw * 10, 54); ctx.stroke();
  }
}

function face(ctx, C, S) {
  // ears
  ctx.fillStyle = C.skinShade; ell(ctx, -76, 12, 11, 17); ctx.fill(); ell(ctx, 76, 12, 11, 17); ctx.fill();
  ctx.fillStyle = C.skin; faceShape(ctx, C); ctx.fill();
  const lx = (S.lookX || 0) * 5, ly = (S.lookY || 0) * 4;
  // eyes: small dark ovals (flat style), blink = short line, happy = arc
  const blink = clamp(S.blink || 0, 0, 1), happy = clamp(S.happy || 0, 0, 1);
  for (const side of [-1, 1]) {
    const ex = side * 28 + lx, ey = 4 + ly;
    ctx.fillStyle = C.eye; ctx.strokeStyle = C.eye; ctx.lineCap = 'round';
    if (happy > .5) { ctx.lineWidth = 4.5; ctx.beginPath(); ctx.arc(ex, ey + 5, 8, Math.PI * 1.15, Math.PI * 1.85); ctx.stroke(); }
    else if (blink > .8) { ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(ex - 7, ey + 1); ctx.lineTo(ex + 7, ey + 1); ctx.stroke(); }
    else { ell(ctx, ex, ey, 5.5, 7.5 * (1 - blink * .9)); ctx.fill(); }
  }
  // brows: short, clean strokes
  ctx.strokeStyle = C.brow; ctx.lineWidth = C.jaw ? 6 : 4; ctx.lineCap = 'round';
  for (const [side, v] of [[-1, S.browL || 0], [1, S.browR || 0]]) {
    const y = -18 - v * 8;
    ctx.beginPath(); ctx.moveTo(side * 16, y + 2 + v * side * 0); ctx.quadraticCurveTo(side * 28, y - 5, side * 42, y + 1 - v * 2); ctx.stroke();
  }
  // glasses
  const G = C.glasses;
  if (G) {
    ctx.strokeStyle = G.color; ctx.lineWidth = G.w; ctx.lineJoin = 'round';
    for (const side of [-1, 1]) {
      const cx = side * 28; ctx.beginPath();
      if (G.shape === 'cat') {
        ctx.moveTo(cx - 17 * side, -4); ctx.quadraticCurveTo(cx, -9, cx + 17 * side, -10);
        ctx.quadraticCurveTo(cx + 23 * side, -12, cx + 21 * side, -3);
        ctx.quadraticCurveTo(cx + 19 * side, 17, cx, 17); ctx.quadraticCurveTo(cx - 17 * side, 17, cx - 17 * side, -4); ctx.closePath();
      } else ctx.roundRect(cx - 19, -9, 38, 27, 6);
      ctx.fillStyle = 'rgba(210,225,255,.12)'; ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(side * 47, 0); ctx.lineTo(side * 74, -3); ctx.stroke();
    }
    ctx.beginPath(); ctx.moveTo(-9, 1); ctx.quadraticCurveTo(0, -4, 9, 1); ctx.stroke();
  }
  // nose: a tiny shade
  ctx.fillStyle = C.skinShade; ell(ctx, 1, 30, 5, 3.5); ctx.fill();
  // mouth (flat style): closed = smile curve; open = D-shape with teeth strip
  const M = S.mouth || {}; const open = clamp(M.open || 0, 0, 1), wide = M.wide || 0, round = M.round || 0, smile = M.smile ?? .45;
  const w = 17 * (1 + .3 * wide - .35 * round), y0 = 52;
  if (open < .06) {
    if (C.lip) {
      ctx.fillStyle = C.lip;
      ctx.beginPath(); ctx.moveTo(-w, y0 - smile * 3); ctx.quadraticCurveTo(-w * .5, y0 - 7, 0, y0 - 4); ctx.quadraticCurveTo(w * .5, y0 - 7, w, y0 - smile * 3);
      ctx.quadraticCurveTo(0, y0 + 10 + smile * 4, -w, y0 - smile * 3); ctx.closePath(); ctx.fill();
    } else {
      ctx.strokeStyle = C.mouth; ctx.lineWidth = 4; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(-w, y0 - smile * 3); ctx.quadraticCurveTo(0, y0 + smile * 9, w, y0 - smile * 3); ctx.stroke();
    }
  } else {
    const h = 4 + open * 20;
    const mp = () => { ctx.beginPath(); ctx.moveTo(-w, y0 - smile * 2); ctx.quadraticCurveTo(0, y0 - 2, w, y0 - smile * 2); ctx.quadraticCurveTo(w * .85, y0 + h, 0, y0 + h + 3); ctx.quadraticCurveTo(-w * .85, y0 + h, -w, y0 - smile * 2); ctx.closePath(); };
    ctx.fillStyle = C.mouth; mp(); ctx.fill();
    ctx.save(); mp(); ctx.clip(); ctx.fillStyle = C.teeth; ctx.fillRect(-w, y0 - 6, w * 2, 6 + open * 3); ctx.restore();
    if (C.lip) { ctx.strokeStyle = C.lip; ctx.lineWidth = 4; mp(); ctx.stroke(); }
  }
}

export function drawChar(ctx, who, S = {}) {
  const C = CAST[who];
  ctx.save();
  ctx.translate(0, (S.bob || 0) * 4);
  if (S.rim) { ctx.shadowColor = `rgba(242,194,126,${.45 * S.rim})`; ctx.shadowBlur = 24; }
  hairBack(ctx, C, S);
  torso(ctx, C, S);
  ctx.shadowBlur = 0;
  ctx.save(); ctx.translate(0, -18); ctx.rotate(S.tilt || 0);
  if (C.hairStyle === 'bun') hairBack(ctx, C, S);
  face(ctx, C, S); hairFront(ctx, C, S);
  ctx.restore();
  ctx.restore();
}

export const EXPR = {
  neutral: { mouth: { open: 0, smile: .45 } },
  talking: { mouth: { open: .6, wide: .1, smile: .3 }, browL: .2, browR: .2 },
  happy: { happy: 1, mouth: { open: .45, wide: .4, smile: .9 }, browL: .3, browR: .3 },
  curious: { mouth: { open: .12, round: .5, smile: .1 }, browL: 0, browR: .9, lookX: .5, tilt: .07 },
  surprised: { mouth: { open: .7, round: 1, smile: 0 }, browL: 1, browR: 1 },
  blink: { blink: 1, mouth: { open: 0, smile: .45 } },
};
