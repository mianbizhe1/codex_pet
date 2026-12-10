/**
 * Joker Bear (自嘲熊 / 自分ツッコミくま / ナガノのくま) — Codex Desktop Pet v2 Renderer (v3.0 HD)
 *
 * High-Definition Crisp-Ink Upgrade within the strict Codex Pet v2 Atlas Spec (1536 × 2288):
 *   - Maximized character fill (~1.22× larger inside every 192×208 cell = ~50% more effective pixels!)
 *   - 4× supersampled rendering (768×832 per cell) with high-density 28-step Bezier splines
 *   - Custom sharp-edge alpha/luminance downsampler: silky smooth curves with zero muddy gray blur
 *   - Accurate top-heavy Nagano proportions: plush giant circular head + narrower compact lower torso
 *   - Overhauled lively choreography with anticipation, follow-through, ear drag, cascading tears,
 *     pounding keyboard paws, double-beat giant thumbs-up, and true 3D-ellipsoid 16-angle gaze!
 *
 * Codex Pet v2 Atlas Specification:
 *   - Cell size: 192 × 208 px
 *   - Grid:      8 columns × 11 rows (88 cells total)
 *   - Canvas:    1536 × 2288 px (RGBA lossless VP8L WebP)
 *   - Active:    73 frames + 15 strictly transparent unused cells
 */

export const CELL_W = 192;
export const CELL_H = 208;
export const COLS = 8;
export const ROWS = 11;
export const SHEET_W = CELL_W * COLS; // 1536
export const SHEET_H = CELL_H * ROWS; // 2288

export const ROW_SPEC = [
  { row: 0,  name: 'idle',          frames: 6, fps: 7,  loop: true,  label: 'Idle (Wiggle)' },
  { row: 1,  name: 'running-right', frames: 8, fps: 12, loop: true,  label: 'Running Right (Shades)' },
  { row: 2,  name: 'running-left',  frames: 8, fps: 12, loop: true,  label: 'Running Left (Shades)' },
  { row: 3,  name: 'waving',        frames: 4, fps: 8,  loop: true,  label: 'Waving (Happy)' },
  { row: 4,  name: 'jumping',       frames: 5, fps: 9,  loop: false, label: 'Jumping (Flower)' },
  { row: 5,  name: 'failed',        frames: 8, fps: 7,  loop: true,  label: 'Failed (Crying)' },
  { row: 6,  name: 'waiting',       frames: 6, fps: 6,  loop: true,  label: 'Waiting (Sit Blob)' },
  { row: 7,  name: 'running',       frames: 6, fps: 11, loop: true,  label: 'Working (Coding)' },
  { row: 8,  name: 'review',        frames: 6, fps: 7,  loop: true,  label: 'Review (Thumbs Up)' },
  { row: 9,  name: 'look-1',        frames: 8, fps: 4,  loop: true,  label: 'Look 0°–157.5°' },
  { row: 10, name: 'look-2',        frames: 8, fps: 4,  loop: true,  label: 'Look 180°–337.5°' },
];

const INK = '#0D0D0D';
const WHITE = '#FFFFFF';
const PEACH_BLUSH = 'rgba(255, 154, 122, 0.62)';
const TEAR_CYAN = '#7AD3FF';
const GLOOM_BLUE = 'rgba(110, 160, 224, 0.44)';
const FLOWER_YELLOW = '#FFE14D';
const LEAF_GREEN = '#6EC968';
const GOLD = '#FFD449';
const PINK_STAR = '#FF96C2';
const SCREEN_GLOW = '#62F0A8';
const MOTION_GRAY = '#67748A';

// Maximized HD framing inside every 192×208 cell (~1.20× scale => +44% effective pixel area!)
const ANCHOR_X = 96;
const BASELINE_Y = 193;
const CHARACTER_SCALE = 1.17;

// ─────────────────────────────────────────────────────────────────────────────
// High-Precision Nagano Hand-Drawn Brush-Pen Engine
// ─────────────────────────────────────────────────────────────────────────────

function configureInk(ctx, width = 5.2, color = INK) {
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
}

function sampleCubic(p0, p1, p2, p3, steps = 26) {
  const pts = [];
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const mt = 1 - t;
    const x = mt * mt * mt * p0[0] + 3 * mt * mt * t * p1[0] + 3 * mt * t * t * p2[0] + t * t * t * p3[0];
    const y = mt * mt * mt * p0[1] + 3 * mt * mt * t * p1[1] + 3 * mt * t * t * p2[1] + t * t * t * p3[1];
    pts.push([x, y]);
  }
  return pts;
}

function sampleQuad(p0, p1, p2, steps = 20) {
  const pts = [];
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const mt = 1 - t;
    const x = mt * mt * p0[0] + 2 * mt * t * p1[0] + t * t * p2[0];
    const y = mt * mt * p0[1] + 2 * mt * t * p1[1] + t * t * p2[1];
    pts.push([x, y]);
  }
  return pts;
}

function strokeHandInk(ctx, pts, {
  width = 5.2,
  color = INK,
  wobble = 0.40,
  taperStart = 0.80,
  taperEnd = 0.80,
  seed = 1,
} = {}) {
  if (pts.length < 2) return;

  const organic = pts.map((p, i) => {
    const u = i / (pts.length - 1);
    const w = Math.sin(u * Math.PI);
    const dx = Math.sin(u * 10.7 + seed * 2.1) * wobble * w;
    const dy = Math.cos(u * 9.3 + seed * 3.7) * wobble * w;
    return [p[0] + dx, p[1] + dy];
  });

  const left = [];
  const right = [];
  const n = organic.length;

  for (let i = 0; i < n; i++) {
    const prev = organic[Math.max(0, i - 1)];
    const next = organic[Math.min(n - 1, i + 1)];
    let tx = next[0] - prev[0];
    let ty = next[1] - prev[1];
    const len = Math.hypot(tx, ty) || 1;
    tx /= len;
    ty /= len;
    const nx = -ty;
    const ny = tx;

    const u = i / (n - 1);
    let pressure = 1.0 + Math.sin(u * 7.2 + seed) * 0.065;
    if (u < 0.12) pressure *= taperStart + (1 - taperStart) * (u / 0.12);
    if (u > 0.88) pressure *= taperEnd + (1 - taperEnd) * ((1 - u) / 0.12);

    const r = (width * 0.5) * pressure;
    left.push([organic[i][0] + nx * r, organic[i][1] + ny * r]);
    right.push([organic[i][0] - nx * r, organic[i][1] - ny * r]);
  }

  ctx.save();
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(left[0][0], left[0][1]);
  for (let i = 1; i < n; i++) ctx.lineTo(left[i][0], left[i][1]);
  for (let i = n - 1; i >= 0; i--) ctx.lineTo(right[i][0], right[i][1]);
  ctx.closePath();
  ctx.fill();

  const rStart = (width * 0.5) * taperStart;
  const rEnd = (width * 0.5) * taperEnd;
  ctx.beginPath();
  ctx.arc(organic[0][0], organic[0][1], rStart, 0, Math.PI * 2);
  ctx.arc(organic[n - 1][0], organic[n - 1][1], rEnd, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawNaganoLimb(ctx, x0, y0, cx, cy, x1, y1, {
  radius = 7.0,
  inkWidth = 4.9,
  seed = 1,
  openBase = true,
} = {}) {
  const steps = 20;
  const leftPts = [];
  const rightPts = [];

  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const mt = 1 - t;
    const px = mt * mt * x0 + 2 * mt * t * cx + t * t * x1;
    const py = mt * mt * y0 + 2 * mt * t * cy + t * t * y1;

    let tx = 2 * mt * (cx - x0) + 2 * t * (x1 - cx);
    let ty = 2 * mt * (cy - y0) + 2 * t * (y1 - cy);
    const len = Math.hypot(tx, ty) || 1;
    tx /= len;
    ty /= len;

    const r = radius * (1.02 - 0.16 * t);
    const nx = -ty;
    const ny = tx;
    leftPts.push([px + nx * r, py + ny * r]);
    rightPts.push([px - nx * r, py - ny * r]);
  }

  let ttx = x1 - cx;
  let tty = y1 - cy;
  const tlen = Math.hypot(ttx, tty) || 1;
  ttx /= tlen;
  tty /= tlen;
  const tipR = radius * 0.86;
  const tipAngle = Math.atan2(tty, ttx);

  const tipArc = [];
  const arcSteps = 12;
  for (let i = 0; i <= arcSteps; i++) {
    const a = (tipAngle + Math.PI / 2) - (i / arcSteps) * Math.PI;
    tipArc.push([x1 + Math.cos(a) * tipR, y1 + Math.sin(a) * tipR]);
  }

  ctx.save();
  ctx.fillStyle = WHITE;
  ctx.beginPath();
  ctx.moveTo(leftPts[0][0], leftPts[0][1]);
  for (let i = 1; i <= steps; i++) ctx.lineTo(leftPts[i][0], leftPts[i][1]);
  for (const pt of tipArc) ctx.lineTo(pt[0], pt[1]);
  for (let i = steps; i >= 0; i--) ctx.lineTo(rightPts[i][0], rightPts[i][1]);
  ctx.closePath();
  ctx.fill();

  const startIdx = openBase ? 1 : 0;
  const outlinePts = [
    ...leftPts.slice(startIdx),
    ...tipArc.slice(1, -1),
    ...rightPts.slice(startIdx).reverse(),
  ];
  strokeHandInk(ctx, outlinePts, { width: inkWidth, wobble: 0.30, seed, taperStart: 0.74, taperEnd: 0.74 });
  ctx.restore();
}

function drawPomTail(ctx, x, y, r = 7.2, side = 1, seed = 7) {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = WHITE;
  ctx.beginPath();
  ctx.ellipse(0, 0, r * 1.04, r * 0.94, 0, 0, Math.PI * 2);
  ctx.fill();

  const pts = [];
  const startA = side > 0 ? -Math.PI * 0.65 : Math.PI * 0.35;
  const endA = side > 0 ? Math.PI * 0.65 : Math.PI * 1.65;
  for (let i = 0; i <= 18; i++) {
    const a = startA + (i / 18) * (endA - startA);
    pts.push([Math.cos(a) * r * 1.04, Math.sin(a) * r * 0.94]);
  }
  strokeHandInk(ctx, pts, { width: 4.7, wobble: 0.26, seed });
  ctx.restore();
}

function drawEar(ctx, x, y, tiltRad, rx = 7.8, ry = 8.8, seed = 2) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(tiltRad);

  ctx.fillStyle = WHITE;
  ctx.beginPath();
  ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();

  const pts = [];
  for (let i = 0; i <= 20; i++) {
    const a = Math.PI * 0.86 + (i / 20) * (Math.PI * 1.28);
    pts.push([Math.cos(a) * rx, Math.sin(a) * ry]);
  }
  strokeHandInk(ctx, pts, { width: 4.9, wobble: 0.24, seed, taperStart: 0.76, taperEnd: 0.76 });
  ctx.restore();
}

/**
 * Accurate Top-Heavy Nagano Joke Bear Body:
 * Giant lush circular head (~109 local px -> ~130 px rendered!) curving clearly inward
 * under puffy cheeks into a noticeably narrower, compact rounded lower torso (~68% width).
 */
function drawStandingNaganoBody(ctx, {
  leanX = 0,
  slump = 0,
  leftGap = true,
  rightGap = true,
  seed = 1,
} = {}) {
  const topY = -134 + slump * 10;
  const cheekY = -84 + slump * 6;
  const pinchY = -51 + slump * 3.5;
  const bellyY = -32 + slump * 1.5;
  const botY = -15;

  const headR = 54.5;
  const pinchW = 39.5;
  const bellyW = 36.5;
  const botW = 24.0;

  const lx = (t) => leanX * t;

  ctx.save();
  // Pure opaque white body fill
  ctx.fillStyle = WHITE;
  ctx.beginPath();
  ctx.moveTo(lx(1.0), topY);
  ctx.bezierCurveTo(33 + lx(0.98), topY + 0.5, headR + lx(0.84), topY + 21, headR + lx(0.72), cheekY);
  ctx.bezierCurveTo(headR - 0.5 + lx(0.56), cheekY + 18, pinchW + 7 + lx(0.40), pinchY - 5, pinchW + lx(0.30), pinchY);
  ctx.bezierCurveTo(bellyW + 1 + lx(0.18), bellyY - 4, bellyW - 1 + lx(0.08), bellyY + 8, botW, botY - 2);
  ctx.bezierCurveTo(13, botY + 2.5, -13, botY + 2.5, -botW, botY - 2);
  ctx.bezierCurveTo(-bellyW + 1 + lx(0.08), bellyY + 8, -bellyW - 1 + lx(0.18), bellyY - 4, -pinchW + lx(0.30), pinchY);
  ctx.bezierCurveTo(-pinchW - 7 + lx(0.40), pinchY - 5, -headR + 0.5 + lx(0.56), cheekY + 18, -headR + lx(0.72), cheekY);
  ctx.bezierCurveTo(-headR + lx(0.84), topY + 21, -33 + lx(0.98), topY + 0.5, lx(1.0), topY);
  ctx.closePath();
  ctx.fill();

  // Giant circular head contour
  const leftHeadEnd = leftGap
    ? [-pinchW - 4.5 + lx(0.38), pinchY - 4]
    : [-pinchW + lx(0.30), pinchY + 3];
  const rightHeadEnd = rightGap
    ? [pinchW + 4.5 + lx(0.38), pinchY - 4]
    : [pinchW + lx(0.30), pinchY + 3];

  const headOutline = [
    ...sampleCubic(leftHeadEnd, [-headR + 2 + lx(0.56), cheekY + 18], [-headR - 0.5 + lx(0.68), cheekY + 8], [-headR + lx(0.72), cheekY], 14),
    ...sampleCubic([-headR + lx(0.72), cheekY], [-headR + lx(0.84), topY + 21], [-33 + lx(0.98), topY + 0.5], [lx(1.0), topY], 22).slice(1),
    ...sampleCubic([lx(1.0), topY], [33 + lx(0.98), topY + 0.5], [headR + lx(0.84), topY + 21], [headR + lx(0.72), cheekY], 22).slice(1),
    ...sampleCubic([headR + lx(0.72), cheekY], [headR + 0.5 + lx(0.68), cheekY + 8], [headR - 2 + lx(0.56), cheekY + 18], rightHeadEnd, 14).slice(1),
  ];
  strokeHandInk(ctx, headOutline, { width: 5.4, wobble: 0.38, seed });

  // Narrower lower torso & compact rounded bowl
  const leftTorsoStartY = leftGap ? pinchY + 8 : pinchY + 2;
  const rightTorsoStartY = rightGap ? pinchY + 8 : pinchY + 2;

  const lowerArc = [
    ...sampleCubic([-bellyW - 1 + lx(0.22), leftTorsoStartY], [-bellyW + lx(0.10), bellyY + 6], [-botW - 4, botY - 2], [-15, botY + 1.2], 18),
    ...sampleQuad([-15, botY + 1.2], [0, botY + 3.0], [15, botY + 1.2], 12).slice(1),
    ...sampleCubic([15, botY + 1.2], [botW + 4, botY - 2], [bellyW + lx(0.10), bellyY + 6], [bellyW + 1 + lx(0.22), rightTorsoStartY], 18).slice(1),
  ];
  strokeHandInk(ctx, lowerArc, { width: 5.2, wobble: 0.35, seed: seed + 1.9 });

  ctx.restore();
}

function drawSittingBlobBody(ctx, { breath = 0, seed = 1 } = {}) {
  const topY = -126 - breath * 3.0;
  const botY = -4;
  const bellyBulge = breath * 2.4;

  ctx.save();
  ctx.fillStyle = WHITE;
  ctx.beginPath();
  ctx.moveTo(-2, topY);
  ctx.bezierCurveTo(30, topY + 1, 51, topY + 24, 49, -70);
  ctx.bezierCurveTo(47, -58, 41, -51, 37, -48);
  ctx.bezierCurveTo(47 + bellyBulge, -35, 47 + bellyBulge, -14, 32, botY);
  ctx.bezierCurveTo(14, botY + 2, -22, botY + 2, -34, -8);
  ctx.bezierCurveTo(-42, -22, -41, -40, -37, -49);
  ctx.bezierCurveTo(-53, -66, -52, topY + 24, -32, topY + 6);
  ctx.bezierCurveTo(-20, topY + 1, -10, topY, -2, topY);
  ctx.closePath();
  ctx.fill();

  const headArc = [
    ...sampleCubic([-40, -53], [-54, -72], [-48, topY + 21], [-2, topY], 24),
    ...sampleCubic([-2, topY], [30, topY + 1], [52, topY + 24], [48, -68], 22).slice(1),
    ...sampleQuad([48, -68], [45, -55], [37, -49], 10).slice(1),
  ];
  strokeHandInk(ctx, headArc, { width: 5.3, wobble: 0.36, seed });

  const bellyCurve = sampleCubic([37, -46], [49 + bellyBulge, -33], [48 + bellyBulge, -14], [32, botY - 1], 20);
  strokeHandInk(ctx, bellyCurve, { width: 5.2, wobble: 0.34, seed: seed + 1.5 });

  const backBottom = sampleCubic([-36, -46], [-43, -26], [-39, -8], [-2, botY + 0.5], 22);
  strokeHandInk(ctx, backBottom, { width: 5.2, wobble: 0.34, seed: seed + 2.9 });

  ctx.restore();
}

// ─────────────────────────────────────────────────────────────────────────────
// Facial Features & Expressive Details
// ─────────────────────────────────────────────────────────────────────────────

function drawNaganoBlush(ctx, cx, cy, spread = 24) {
  ctx.save();
  for (const side of [-1, 1]) {
    const bx = cx + side * spread;
    ctx.fillStyle = PEACH_BLUSH;
    ctx.beginPath();
    ctx.ellipse(bx, cy, 8.4, 4.7, 0, 0, Math.PI * 2);
    ctx.fill();

    configureInk(ctx, 1.9, '#2B2120');
    for (let i = -1; i <= 1; i++) {
      const hx = bx + i * 3.1;
      ctx.beginPath();
      ctx.moveTo(hx + 1.0, cy - 3.0);
      ctx.lineTo(hx - 1.0, cy + 3.0);
      ctx.stroke();
    }
  }
  ctx.restore();
}

function drawNaganoFace(ctx, {
  fx = 0,
  fy = -101,
  yaw = 0,
  eyeMode = 'dot', // 'dot' | 'blink' | 'happy' | 'wink' | 'focused' | 'intense' | 'shock' | 'cry'
  mouth = 'w',     // 'w' | 'open_u' | 'laugh' | 'sad' | 'wobbly' | 'o' | 'tongue' | 'focused'
  blush = false,
  tearPhase = 0,
} = {}) {
  ctx.save();
  ctx.translate(fx, fy);

  const eyeSpacing = 11.4 * (1 - Math.abs(yaw) * 0.17);
  const lx = -eyeSpacing;
  const rx = +eyeSpacing;

  if (blush) {
    drawNaganoBlush(ctx, yaw * 1.5, 11.5, 24);
  }

  // Eyes
  if (eyeMode === 'dot') {
    ctx.fillStyle = INK;
    ctx.beginPath();
    ctx.ellipse(lx, 0, 3.2, 2.9, -0.08, 0, Math.PI * 2);
    ctx.ellipse(rx, 0, 3.2, 2.9, 0.08, 0, Math.PI * 2);
    ctx.fill();
  } else if (eyeMode === 'blink') {
    configureInk(ctx, 2.9);
    ctx.beginPath();
    ctx.moveTo(lx - 3.4, 0.4); ctx.quadraticCurveTo(lx, 2.2, lx + 3.4, 0.4);
    ctx.moveTo(rx - 3.4, 0.4); ctx.quadraticCurveTo(rx, 2.2, rx + 3.4, 0.4);
    ctx.stroke();
  } else if (eyeMode === 'happy') {
    configureInk(ctx, 3.1);
    ctx.beginPath();
    ctx.moveTo(lx - 3.8, 1.5); ctx.quadraticCurveTo(lx, -3.6, lx + 3.8, 1.5);
    ctx.moveTo(rx - 3.8, 1.5); ctx.quadraticCurveTo(rx, -3.6, rx + 3.8, 1.5);
    ctx.stroke();
  } else if (eyeMode === 'wink') {
    ctx.fillStyle = INK;
    ctx.beginPath();
    ctx.ellipse(lx, 0, 3.2, 2.9, 0, 0, Math.PI * 2);
    ctx.fill();
    configureInk(ctx, 3.0);
    ctx.beginPath();
    ctx.moveTo(rx - 3.9, 0.9); ctx.quadraticCurveTo(rx, -3.4, rx + 3.9, 0.9);
    ctx.stroke();
  } else if (eyeMode === 'focused') {
    ctx.fillStyle = INK;
    ctx.beginPath();
    ctx.arc(lx, 1.0, 3.0, 0, Math.PI * 2);
    ctx.arc(rx, 1.0, 3.0, 0, Math.PI * 2);
    ctx.fill();
    configureInk(ctx, 2.6);
    ctx.beginPath();
    ctx.moveTo(lx - 4.4, -5.2); ctx.lineTo(lx + 3.2, -2.2);
    ctx.moveTo(rx + 4.4, -5.2); ctx.lineTo(rx - 3.2, -2.2);
    ctx.stroke();
  } else if (eyeMode === 'intense') {
    // Classic `> <` passionate coding squint!
    configureInk(ctx, 2.9);
    ctx.beginPath();
    ctx.moveTo(lx - 3.8, -2.6); ctx.lineTo(lx + 2.8, 0.2); ctx.lineTo(lx - 3.8, 3.0);
    ctx.moveTo(rx + 3.8, -2.6); ctx.lineTo(rx - 2.8, 0.2); ctx.lineTo(rx + 3.8, 3.0);
    ctx.stroke();
  } else if (eyeMode === 'shock') {
    ctx.fillStyle = WHITE;
    configureInk(ctx, 2.6);
    ctx.beginPath();
    ctx.arc(lx, 0, 4.5, 0, Math.PI * 2);
    ctx.arc(rx, 0, 4.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = INK;
    ctx.beginPath();
    ctx.arc(lx, 0, 1.8, 0, Math.PI * 2);
    ctx.arc(rx, 0, 1.8, 0, Math.PI * 2);
    ctx.fill();
  } else if (eyeMode === 'cry') {
    // Glistening oversized watery Nagano eyes with shiny specular white glints!
    ctx.fillStyle = WHITE;
    configureInk(ctx, 2.7);
    ctx.beginPath();
    ctx.ellipse(lx, 0.5, 4.7, 3.9, -0.14, 0, Math.PI * 2);
    ctx.ellipse(rx, 0.5, 4.7, 3.9, 0.14, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Watery cyan tear rim + pooling tear beads
    ctx.fillStyle = TEAR_CYAN;
    ctx.beginPath();
    ctx.ellipse(lx - 2.0, 4.2 + Math.sin(tearPhase) * 1.1, 3.0, 3.9, 0.2, 0, Math.PI * 2);
    ctx.ellipse(rx + 2.0, 4.2 + Math.cos(tearPhase) * 1.1, 3.0, 3.9, -0.2, 0, Math.PI * 2);
    ctx.fill();
    configureInk(ctx, 1.7);
    ctx.stroke();

    // Bright white tear sparkles
    ctx.fillStyle = WHITE;
    ctx.beginPath();
    ctx.arc(lx - 2.7, 3.4, 1.0, 0, Math.PI * 2);
    ctx.arc(rx + 1.3, 3.4, 1.0, 0, Math.PI * 2);
    ctx.fill();

    // Droopy sad eyebrows
    configureInk(ctx, 2.4);
    ctx.beginPath();
    ctx.moveTo(lx - 5.2, -3.8); ctx.lineTo(lx + 2.0, -6.8);
    ctx.moveTo(rx + 5.2, -3.8); ctx.lineTo(rx - 2.0, -6.8);
    ctx.stroke();
  }

  // Snout (tightly tucked below eyes)
  const sx = yaw * 2.9;
  const sy = 10.0;
  ctx.save();
  ctx.translate(sx, sy);

  ctx.fillStyle = INK;
  ctx.beginPath();
  ctx.moveTo(-3.9, -2.6);
  ctx.quadraticCurveTo(0, -3.5, 3.9, -2.6);
  ctx.quadraticCurveTo(4.1, -0.2, 1.9, 2.7);
  ctx.quadraticCurveTo(0, 3.9, -1.9, 2.7);
  ctx.quadraticCurveTo(-4.1, -0.2, -3.9, -2.6);
  ctx.closePath();
  ctx.fill();

  configureInk(ctx, 3.7);

  if (mouth === 'w' || mouth === 'focused') {
    const sp = mouth === 'focused' ? 8.0 : 9.4;
    const dip = mouth === 'focused' ? 7.4 : 8.6;
    ctx.beginPath();
    ctx.moveTo(0, 2.0);
    ctx.lineTo(0, 4.7);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(-sp, 4.8);
    ctx.bezierCurveTo(-sp * 0.72, dip + 1.2, -sp * 0.18, dip + 0.4, 0, 4.6);
    ctx.bezierCurveTo(sp * 0.18, dip + 0.4, sp * 0.72, dip + 1.2, sp, 4.8);
    ctx.stroke();
  } else if (mouth === 'tongue') {
    // Cute concentration `:p` tongue peeking out!
    ctx.beginPath();
    ctx.moveTo(0, 2.0);
    ctx.lineTo(0, 4.5);
    ctx.stroke();

    ctx.fillStyle = '#FF94A8';
    ctx.beginPath();
    ctx.ellipse(3.6, 8.6, 3.4, 4.3, 0.18, 0, Math.PI * 2);
    ctx.fill();
    configureInk(ctx, 2.5);
    ctx.stroke();

    configureInk(ctx, 3.6);
    ctx.beginPath();
    ctx.moveTo(-8.8, 4.8);
    ctx.bezierCurveTo(-6.0, 8.6, -1.5, 8.0, 0, 4.5);
    ctx.bezierCurveTo(1.5, 8.0, 6.0, 8.6, 8.8, 4.8);
    ctx.stroke();
  } else if (mouth === 'open_u' || mouth === 'laugh') {
    ctx.beginPath();
    ctx.moveTo(0, 2.0);
    ctx.lineTo(0, 4.4);
    ctx.stroke();

    ctx.fillStyle = '#FF9DAE';
    ctx.beginPath();
    ctx.moveTo(-4.8, 6.0);
    ctx.bezierCurveTo(-5.0, 17.2, 5.0, 17.2, 4.8, 6.0);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(-9.8, 4.6);
    ctx.bezierCurveTo(-6.2, 8.6, -1.6, 8.0, 0, 4.4);
    ctx.bezierCurveTo(1.6, 8.0, 6.2, 8.6, 9.8, 4.6);
    ctx.stroke();
  } else if (mouth === 'sad') {
    ctx.beginPath();
    ctx.moveTo(0, 2.0);
    ctx.lineTo(0, 4.5);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(-8.2, 9.8);
    ctx.quadraticCurveTo(0, 3.8, 8.2, 9.8);
    ctx.stroke();
  } else if (mouth === 'wobbly') {
    ctx.beginPath();
    ctx.moveTo(-9.2, 8.0);
    ctx.quadraticCurveTo(-6.0, 4.6, -3.0, 8.0);
    ctx.quadraticCurveTo(0, 10.8, 3.0, 8.0);
    ctx.quadraticCurveTo(6.0, 4.6, 9.2, 8.0);
    ctx.stroke();
  } else if (mouth === 'o') {
    ctx.fillStyle = '#FF9DAE';
    ctx.beginPath();
    ctx.ellipse(0, 9.8, 4.0, 5.2, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }

  ctx.restore();
  ctx.restore();
}

function drawCoolSunglasses(ctx, {
  fx = 0,
  fy = -96,
  yaw = 0,
  tilt = 0,
  glint = -1,
} = {}) {
  ctx.save();
  ctx.translate(fx, fy);
  ctx.rotate(tilt);

  const leftSX = 1 + yaw * 0.10 - Math.max(0, -yaw) * 0.28;
  const rightSX = 1 - yaw * 0.10 - Math.max(0, yaw) * 0.28;
  const spacing = 17.5 * (1 - Math.abs(yaw) * 0.18);
  const lx = -spacing + yaw * 1.6;
  const rx = +spacing + yaw * 1.6;
  const w = 27.5;
  const h = 22.0;

  if (Math.abs(yaw) > 0.20) {
    configureInk(ctx, 4.1, INK);
    if (yaw > 0.20) {
      const sx = lx - (w * leftSX) * 0.44;
      ctx.beginPath();
      ctx.moveTo(sx, -5.5);
      ctx.quadraticCurveTo(sx - 9 * yaw, -6.5, sx - 17 * yaw, -3.0);
      ctx.stroke();
    } else {
      const sx = rx + (w * rightSX) * 0.44;
      ctx.beginPath();
      ctx.moveTo(sx, -5.5);
      ctx.quadraticCurveTo(sx - 9 * yaw, -6.5, sx - 17 * yaw, -3.0);
      ctx.stroke();
    }
  }

  configureInk(ctx, 4.3, INK);
  ctx.beginPath();
  ctx.moveTo(lx + w * leftSX * 0.34, -5.4);
  ctx.quadraticCurveTo((lx + rx) * 0.5, -7.6, rx - w * rightSX * 0.34, -5.4);
  ctx.stroke();

  const drawLens = (x, sx, side) => {
    ctx.save();
    ctx.translate(x, 0);
    ctx.scale(sx, 1);
    const hw = w / 2;
    const hh = h / 2;
    ctx.beginPath();
    ctx.moveTo(-hw * 0.70, -hh);
    ctx.quadraticCurveTo(0, -hh - 2.4, hw * 0.70, -hh);
    ctx.quadraticCurveTo(hw * 1.07, -hh + 1.5, hw * 0.98, hh * 0.14);
    ctx.bezierCurveTo(hw * (side > 0 ? 0.84 : 0.94), hh + 1.6, -hw * (side < 0 ? 0.84 : 0.94), hh + 1.6, -hw * 0.98, hh * 0.14);
    ctx.quadraticCurveTo(-hw * 1.07, -hh + 1.5, -hw * 0.70, -hh);
    ctx.closePath();
    ctx.fillStyle = '#0C0C0C';
    ctx.fill();

    if (glint >= 0 && glint <= 1) {
      ctx.save();
      ctx.clip();
      const gx = -18 + glint * 36;
      ctx.strokeStyle = 'rgba(255,255,255,0.68)';
      ctx.lineWidth = 2.8;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(gx + 5, -13);
      ctx.lineTo(gx - 10, 13);
      ctx.stroke();
      ctx.restore();
    }
    ctx.restore();
  };

  drawLens(lx, leftSX, -1);
  drawLens(rx, rightSX, +1);
  ctx.restore();
}

// ─────────────────────────────────────────────────────────────────────────────
// Crisp Props & Comic VFX
// ─────────────────────────────────────────────────────────────────────────────

function drawShadow(ctx, rx = 31, ry = 5.4, alpha = 0.15, offsetX = 0) {
  ctx.save();
  ctx.fillStyle = `rgba(18, 22, 30, ${alpha})`;
  ctx.beginPath();
  ctx.ellipse(offsetX, 3.0, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawWiggleArcs(ctx, x, y, side = -1, scale = 1.0) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(side * scale, scale);
  configureInk(ctx, 3.1, MOTION_GRAY);
  ctx.beginPath();
  ctx.arc(10, 0, 10, Math.PI * 0.72, Math.PI * 1.28);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(12, 0, 17, Math.PI * 0.74, Math.PI * 1.26);
  ctx.stroke();
  ctx.restore();
}

function drawHeadFlower(ctx, x, y, sway = 0, scale = 1.0) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(sway);
  ctx.scale(scale, scale);

  configureInk(ctx, 3.0, INK);
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.quadraticCurveTo(1.5, -5.5, 0, -11);
  ctx.stroke();

  ctx.fillStyle = LEAF_GREEN;
  configureInk(ctx, 2.4, INK);
  for (const s of [-1, 1]) {
    ctx.beginPath();
    ctx.ellipse(s * 6.4, -3.5, 5.2, 2.8, s * -0.38, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }

  ctx.save();
  ctx.translate(0, -14.5);
  ctx.fillStyle = FLOWER_YELLOW;
  configureInk(ctx, 2.4, INK);
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2 - Math.PI / 2;
    ctx.beginPath();
    ctx.ellipse(Math.cos(a) * 5.8, Math.sin(a) * 5.8, 4.3, 3.7, a, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }
  ctx.fillStyle = '#FF9636';
  ctx.beginPath();
  ctx.arc(0, 0, 3.1, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.restore();
  ctx.restore();
}

function drawNaganoThumbsUp(ctx, x, y, rot = 0, scale = 1.0, burst = false) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot);
  ctx.scale(scale, scale);

  if (burst) {
    configureInk(ctx, 2.4, '#FFAA33');
    for (const [x1, y1, x2, y2] of [
      [-10, -24, -15, -31],
      [2, -26, 3, -34],
      [14, -20, 21, -26],
    ]) {
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.lineTo(x2, y2);
      ctx.stroke();
    }
  }

  ctx.fillStyle = WHITE;
  configureInk(ctx, 4.4, INK);
  ctx.beginPath();
  ctx.moveTo(-10, 10);
  ctx.bezierCurveTo(-14, 4, -13, -7, -5.5, -8.5);
  ctx.bezierCurveTo(-6.5, -22, 4.8, -23, 4.8, -8.5);
  ctx.bezierCurveTo(14.5, -8.5, 14.5, 10.5, 4.8, 11.5);
  ctx.quadraticCurveTo(-3, 13.5, -10, 10);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  configureInk(ctx, 3.0, INK);
  ctx.beginPath();
  ctx.moveTo(3.8, -2); ctx.lineTo(10.5, -2);
  ctx.moveTo(3.8, 4);  ctx.lineTo(10.5, 4);
  ctx.stroke();
  ctx.restore();
}

function drawSparkle(ctx, x, y, size = 6.5, color = GOLD) {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = color;
  configureInk(ctx, 2.0, INK);
  ctx.beginPath();
  for (let i = 0; i < 4; i++) {
    const a = (i * Math.PI) / 2;
    const ox = Math.cos(a) * size;
    const oy = Math.sin(a) * size;
    const na = a + Math.PI / 4;
    const ix = Math.cos(na) * size * 0.28;
    const iy = Math.sin(na) * size * 0.28;
    if (i === 0) ctx.moveTo(ox, oy);
    else ctx.lineTo(ox, oy);
    ctx.lineTo(ix, iy);
  }
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.restore();
}

function drawSweatdrop(ctx, x, y, scale = 1, rot = 0) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot);
  ctx.scale(scale, scale);
  ctx.fillStyle = TEAR_CYAN;
  configureInk(ctx, 2.5, INK);
  ctx.beginPath();
  ctx.moveTo(0, -9.2);
  ctx.bezierCurveTo(5.6, -1.5, 6.8, 4.8, 0, 8.0);
  ctx.bezierCurveTo(-6.8, 4.8, -5.6, -1.5, 0, -9.2);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = WHITE;
  ctx.beginPath();
  ctx.arc(-1.8, 2.0, 1.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawDustPuff(ctx, x, y, r = 4.8, alpha = 0.88) {
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.fillStyle = WHITE;
  configureInk(ctx, 2.4, MOTION_GRAY);
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.restore();
}

function drawLaptop(ctx, x, y, bounce = 0, glowPhase = 0) {
  ctx.save();
  ctx.translate(x, y + bounce);

  // Soft mint-green screen glow illuminating upward
  const glowR = 26 + Math.sin(glowPhase * Math.PI * 2) * 3.5;
  const grad = ctx.createRadialGradient(0, -20, 2, 0, -20, glowR);
  grad.addColorStop(0, 'rgba(98, 240, 168, 0.50)');
  grad.addColorStop(1, 'rgba(98, 240, 168, 0)');
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.arc(0, -20, glowR, 0, Math.PI * 2);
  ctx.fill();

  // Hand-drawn chunky silver-white laptop lid
  ctx.fillStyle = '#F2F5FA';
  configureInk(ctx, 4.2, INK);
  ctx.beginPath();
  ctx.roundRect(-27, -27, 54, 29, 5.5);
  ctx.fill();
  ctx.stroke();

  // Subtle top bevel highlight
  ctx.strokeStyle = 'rgba(255,255,255,0.9)';
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.moveTo(-21, -23.5);
  ctx.lineTo(21, -23.5);
  ctx.stroke();

  // Cute Joke Bear silhouette emblem on lid!
  ctx.fillStyle = '#202631';
  ctx.beginPath();
  ctx.arc(0, -11.5, 5.2, 0, Math.PI * 2);
  ctx.arc(-4.0, -16.5, 2.1, 0, Math.PI * 2);
  ctx.arc(4.0, -16.5, 2.1, 0, Math.PI * 2);
  ctx.fill();

  // Keyboard base
  ctx.fillStyle = '#DCE3EE';
  configureInk(ctx, 4.2, INK);
  ctx.beginPath();
  ctx.roundRect(-33, 1.0, 66, 8.0, 4);
  ctx.fill();
  ctx.stroke();

  ctx.restore();
}

function c_line(ctx, x1, y1, x2, y2) {
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.stroke();
}

// ─────────────────────────────────────────────────────────────────────────────
// Core Standing Joke Bear Composer
// ─────────────────────────────────────────────────────────────────────────────

function drawStandingBear(ctx, opts = {}) {
  const {
    offsetX = 0,
    offsetY = 0,
    rot = 0,
    scaleX = 1,
    scaleY = 1,
    flipX = false,

    shadowScale = 1,
    shadowAlpha = 0.15,

    leanX = 0,
    slump = 0,
    leftGap = true,
    rightGap = true,
    seed = 1,

    showTail = true,
    tailSide = 1,
    tailY = -26,
    tailWag = 0,

    earLX = -27.5, earLY = -128, earLRot = -0.38,
    earRX = 27.5,  earRY = -128, earRRot = 0.38,
    earLBehind = false,
    earRBehind = false,

    faceX = 0,
    faceY = -100,
    yaw = 0,
    eyeMode = 'dot',
    mouth = 'w',
    blush = false,
    tearPhase = 0,

    sunglasses = false,
    shadesTilt = 0,
    shadesGlint = -1,

    legL = [-15, -18, -20, -11, -17, -5, 7.1],
    legR = [15, -18, 20, -11, 17, -5, 7.1],
    legLFront = true,
    legRFront = true,

    armL = [-37, -50, -47, -42, -31, -40, 7.0],
    armR = [37, -50, 47, -42, 31, -40, 7.0],
    armLBehind = false,
    armRBehind = false,

    beforeFace = null,
    afterBear = null,
  } = opts;

  if (shadowAlpha > 0) {
    drawShadow(ctx, 31 * shadowScale, 5.4 * shadowScale, shadowAlpha, offsetX);
  }

  ctx.save();
  ctx.translate(offsetX, offsetY);
  if (flipX) ctx.scale(-1, 1);
  ctx.rotate(rot);
  ctx.scale(scaleX, scaleY);

  if (!legLFront && legL) drawNaganoLimb(ctx, legL[0], legL[1], legL[2], legL[3], legL[4], legL[5], { radius: legL[6], seed: seed + 10 });
  if (!legRFront && legR) drawNaganoLimb(ctx, legR[0], legR[1], legR[2], legR[3], legR[4], legR[5], { radius: legR[6], seed: seed + 11 });
  if (armLBehind && armL) drawNaganoLimb(ctx, armL[0], armL[1], armL[2], armL[3], armL[4], armL[5], { radius: armL[6], seed: seed + 12 });
  if (armRBehind && armR) drawNaganoLimb(ctx, armR[0], armR[1], armR[2], armR[3], armR[4], armR[5], { radius: armR[6], seed: seed + 13 });

  if (showTail) {
    drawPomTail(ctx, tailSide * 38, tailY + tailWag, 7.2, tailSide, seed + 5);
  }

  // Ears drawn behind body contour if tucked back in extreme 3D side gaze!
  if (earLBehind) drawEar(ctx, earLX + leanX * 0.96, earLY + slump * 10, earLRot, 7.6, 8.6, seed + 2);
  if (earRBehind) drawEar(ctx, earRX + leanX * 0.96, earRY + slump * 10, earRRot, 7.6, 8.6, seed + 3);
  if (!earLBehind) drawEar(ctx, earLX + leanX * 0.96, earLY + slump * 10, earLRot, 7.8, 8.8, seed + 2);
  if (!earRBehind) drawEar(ctx, earRX + leanX * 0.96, earRY + slump * 10, earRRot, 7.8, 8.8, seed + 3);

  drawStandingNaganoBody(ctx, { leanX, slump, leftGap, rightGap, seed });

  if (legLFront && legL) drawNaganoLimb(ctx, legL[0], legL[1], legL[2], legL[3], legL[4], legL[5], { radius: legL[6], seed: seed + 10 });
  if (legRFront && legR) drawNaganoLimb(ctx, legR[0], legR[1], legR[2], legR[3], legR[4], legR[5], { radius: legR[6], seed: seed + 11 });

  if (beforeFace) beforeFace(ctx);

  if (sunglasses) {
    drawNaganoFace(ctx, {
      fx: faceX + leanX * 0.78,
      fy: faceY + 7 + slump * 6,
      yaw,
      eyeMode: 'dot',
      mouth,
      blush,
    });
    drawCoolSunglasses(ctx, {
      fx: faceX + leanX * 0.78,
      fy: faceY + 2 + slump * 6,
      yaw,
      tilt: shadesTilt,
      glint: shadesGlint,
    });
  } else {
    drawNaganoFace(ctx, {
      fx: faceX + leanX * 0.78,
      fy: faceY + slump * 6,
      yaw,
      eyeMode,
      mouth,
      blush,
      tearPhase,
    });
  }

  if (!armLBehind && armL) drawNaganoLimb(ctx, armL[0], armL[1], armL[2], armL[3], armL[4], armL[5], { radius: armL[6], seed: seed + 12 });
  if (!armRBehind && armR) drawNaganoLimb(ctx, armR[0], armR[1], armR[2], armR[3], armR[4], armR[5], { radius: armR[6], seed: seed + 13 });

  if (afterBear) afterBear(ctx);

  ctx.restore();
}

// ─────────────────────────────────────────────────────────────────────────────
// Upgraded Lively Choreography across ALL 11 Codex v2 Rows
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Row 0: IDLE (6 frames) — Lively Nagano rhythmic mochi bounce, ear lag, alternating arm sway,
 * wagging tail, crisp `(( ))` wiggle arcs on peak sway, and calm blink!
 */
function renderIdle(ctx, col) {
  const t = (col / 6) * Math.PI * 2;
  const breath = Math.sin(t);
  const swayAngles = [0, -0.04, -0.068, 0.068, 0.032, 0];
  const leanVals = [0, -2.2, -4.0, 4.0, 2.0, 0];
  const hopVals = [0, -2.2, -3.6, -3.6, -1.8, 0];
  const rot = swayAngles[col];
  const leanX = leanVals[col];
  const hop = hopVals[col];
  const showWiggle = col === 2 || col === 3;
  const earLag = col === 2 ? 0.14 : col === 3 ? -0.14 : 0;

  const armLBounce = col === 2 ? -4.5 : col === 3 ? 3.5 : breath * 2.0;
  const armRBounce = col === 3 ? -4.5 : col === 2 ? 3.5 : -breath * 2.0;

  drawStandingBear(ctx, {
    offsetY: hop,
    rot,
    leanX,
    scaleX: 1 - breath * 0.025 + (hop < -2 ? -0.02 : 0.015),
    scaleY: 1 + breath * 0.028 + (hop < -2 ? 0.025 : -0.015),
    shadowScale: 1 - Math.abs(hop) * 0.025,
    tailWag: Math.sin(t * 2) * 3.5,
    earLRot: -0.38 + rot * 0.7 + earLag,
    earRRot: 0.38 + rot * 0.7 + earLag,
    eyeMode: col === 5 ? 'blink' : 'dot',
    mouth: 'w',
    seed: 10,
    armL: [-37, -50, -48, -42 + armLBounce, -28, -41 + armLBounce, 7.0],
    armR: [37, -50, 48, -42 + armRBounce, 28, -41 + armRBounce, 7.0],
    legL: [-15, -18, -20, -11, -17, -5, 7.1],
    legR: [15, -18, 20, -11, 17, -5, 7.1],
    afterBear: (c) => {
      if (showWiggle) {
        drawWiggleArcs(c, -63, -84, -1, 0.86);
        drawWiggleArcs(c, 63, -84, 1, 0.86);
      }
    },
  });
}

/**
 * Row 1 & Row 2: RUNNING-RIGHT & RUNNING-LEFT (8 frames each)
 * Full 8-frame cartoon squash-and-stretch sunglasses swagger run with sleek gleam & dust streaks!
 */
function renderRunningStride(ctx, col, facingLeft = false) {
  const phase = (col / 8) * Math.PI * 2;
  const stride = Math.sin(phase);
  const strideCos = Math.cos(phase);
  const air = Math.abs(Math.sin(phase));
  const bounce = -air * 11.5 - 2.0;
  const bodyTilt = 0.14 + air * 0.055;

  const armLTipX = -17 + stride * 14;
  const armLTipY = -43 - strideCos * 5.0;
  const armLCtrlX = -47 + stride * 6;
  const armLCtrlY = -43 + strideCos * 3.0;

  const armRTipX = 43 - stride * 11;
  const armRTipY = -39 + strideCos * 6.5;
  const armRCtrlX = 52 - stride * 5;
  const armRCtrlY = -49 + strideCos * 3.0;

  const legLSwing = stride * 17.5;
  const legLLift = Math.max(0, -strideCos) * 9.8 + (stride < 0 ? 2.2 : 0);
  const legRSwing = -stride * 17.5;
  const legRLift = Math.max(0, strideCos) * 9.8 + (stride > 0 ? 2.2 : 0);

  const showDust = col === 1 || col === 2 || col === 5 || col === 6;
  const dustAge = (col === 2 || col === 6) ? 1 : 0;

  if (showDust) {
    const dir = facingLeft ? 1 : -1;
    drawDustPuff(ctx, dir * (35 + dustAge * 13), -8 - dustAge * 6, 5.2 - dustAge * 1.4, 0.88 - dustAge * 0.30);
    if (dustAge === 1) {
      drawDustPuff(ctx, dir * 25, -4, 3.2, 0.62);
      configureInk(ctx, 2.2, MOTION_GRAY);
      c_line(ctx, dir * 48, -18, dir * 60, -18);
    }
  }

  drawStandingBear(ctx, {
    flipX: facingLeft,
    offsetY: bounce,
    rot: bodyTilt,
    scaleX: 1.05 - air * 0.09,
    scaleY: 0.95 + air * 0.09,
    shadowScale: 0.96 - air * 0.20,
    shadowAlpha: 0.16 - air * 0.05,
    leanX: 5.0,
    tailSide: -1,
    tailY: -28,
    tailWag: -stride * 3.8,
    faceX: 8.5,
    faceY: -96,
    yaw: 0.45,
    sunglasses: true,
    shadesTilt: -0.045,
    shadesGlint: col === 3 ? 0.34 : col === 4 ? 0.68 : -1,
    earLX: -24.5, earLY: -127, earLRot: -0.48 - air * 0.12,
    earRX: 28.5,  earRY: -128, earRRot: 0.34 + air * 0.12,
    mouth: air > 0.72 ? 'open_u' : 'w',
    seed: 20,
    armL: [-36, -50, armLCtrlX, armLCtrlY, armLTipX, armLTipY, 7.1],
    armR: [36, -49, armRCtrlX, armRCtrlY, armRTipX, armRTipY, 7.1],
    legL: [-10, -18, -14 + legLSwing * 0.6, -11 - legLLift * 0.4, -10 + legLSwing, -6.5 - legLLift, 7.2],
    legR: [12, -18, 16 + legRSwing * 0.6, -11 - legRLift * 0.4, 17 + legRSwing, -6.5 - legRLift, 7.2],
    legLFront: stride > 0,
    legRFront: stride <= 0,
  });
}

/**
 * Row 3: WAVING (4 frames) — Full-body ecstatic Nagano hop-and-wave with rosy blush & sparkles!
 */
function renderWaving(ctx, col) {
  const waveAngles = [-0.56, 0.28, 0.78, 0.02];
  const hops = [0, -5.5, -2.5, -4.5];
  const w = waveAngles[col];
  const tilt = w * 0.105;
  const bob = hops[col];

  const tipX = 52 + Math.sin(w) * 8;
  const tipY = -98 - Math.cos(w) * 10;
  const ctrlX = 50 + Math.sin(w) * 3;
  const ctrlY = -68;

  drawStandingBear(ctx, {
    offsetY: bob,
    rot: tilt * 0.6,
    scaleX: col % 2 === 1 ? 0.96 : 1.03,
    scaleY: col % 2 === 1 ? 1.04 : 0.97,
    shadowScale: 1 - Math.abs(bob) * 0.03,
    tailSide: -1,
    tailWag: w * 4.5,
    earLRot: -0.42 + tilt * 1.1,
    earRRot: 0.42 + tilt * 1.1,
    eyeMode: col === 1 || col === 2 ? 'happy' : 'dot',
    mouth: col === 1 || col === 2 ? 'open_u' : 'w',
    blush: true,
    seed: 30,
    armL: [-37, -50, -47, -41 + (col % 2 ? -3 : 1), -21, -42 + (col % 2 ? -4 : 1), 7.0],
    armR: [36, -53, ctrlX, ctrlY, tipX, tipY, 7.2],
    legL: [-15, -18, -20, -11, -17, -5, 7.1],
    legR: [15, -18, 20, -11, 17, -5, 7.1],
    afterBear: (c) => {
      configureInk(c, 2.8, MOTION_GRAY);
      if (col === 0 || col === 2) {
        c.beginPath();
        c.arc(tipX + 4, tipY + 2, 7.5, -0.7, 0.7);
        c.stroke();
      } else {
        c.beginPath();
        c.arc(tipX - 6, tipY - 4, 7.5, Math.PI - 0.8, Math.PI + 0.4);
        c.stroke();
      }
      if (col === 1 || col === 2) {
        drawSparkle(c, -54, -124, 6.6, GOLD);
        drawSparkle(c, -62, -92, 4.6, PINK_STAR);
      }
    },
  });
}

/**
 * Row 4: JUMPING (5 frames) — Elastic pancake crouch -> rocket stretch -> blooming yellow flower star-jump!
 * Strictly calibrated to fit inside 192×208 at 1.19× HD scale with zero edge bleed!
 */
function renderJumping(ctx, col) {
  const frames = [
    {
      offsetY: 0, scaleX: 1.14, scaleY: 0.83, shadowScale: 1.14, shadowAlpha: 0.18,
      armL: [-37, -49, -50, -40, -45, -29, 7.0],
      armR: [37, -49, 50, -40, 45, -29, 7.0],
      legL: [-16, -17, -23, -10, -21, -5, 7.1],
      legR: [16, -17, 23, -10, 21, -5, 7.1],
      earLRot: -0.50, earRRot: 0.50,
      eyeMode: 'dot', mouth: 'w', blush: false, flower: 0.25,
    },
    {
      offsetY: -5, scaleX: 0.92, scaleY: 1.04, shadowScale: 0.82, shadowAlpha: 0.12,
      armL: [-36, -54, -50, -72, -53, -92, 7.1],
      armR: [36, -54, 50, -72, 53, -92, 7.1],
      legL: [-14, -18, -16, -7, -14, 0, 7.0],
      legR: [14, -18, 16, -7, 14, 0, 7.0],
      earLRot: -0.25, earRRot: 0.25,
      eyeMode: 'dot', mouth: 'open_u', blush: true, flower: 0.62, launchDust: true,
    },
    {
      offsetY: -8, scaleX: 1.02, scaleY: 0.97, shadowScale: 0.64, shadowAlpha: 0.08,
      armL: [-36, -56, -55, -72, -62, -89, 7.2],
      armR: [36, -56, 55, -72, 62, -89, 7.2],
      legL: [-16, -18, -28, -12, -34, -6, 7.1],
      legR: [16, -18, 28, -12, 34, -6, 7.1],
      earLRot: -0.44, earRRot: 0.44,
      eyeMode: 'happy', mouth: 'open_u', blush: true, flower: 0.84, sparkles: true,
    },
    {
      offsetY: -5, scaleX: 0.94, scaleY: 1.03, shadowScale: 0.84, shadowAlpha: 0.12,
      armL: [-37, -52, -53, -60, -55, -70, 7.1],
      armR: [37, -52, 53, -60, 55, -70, 7.1],
      legL: [-14, -18, -17, -7, -15, -1, 7.0],
      legR: [14, -18, 17, -7, 15, -1, 7.0],
      earLRot: -0.22, earRRot: 0.22, // ears flop slightly upward from air drag!
      eyeMode: 'dot', mouth: 'open_u', blush: true, flower: 0.68,
    },
    {
      offsetY: 0, scaleX: 1.11, scaleY: 0.88, shadowScale: 1.10, shadowAlpha: 0.17,
      armL: [-37, -49, -49, -42, -36, -35, 7.0],
      armR: [37, -49, 49, -42, 36, -35, 7.0],
      legL: [-16, -17, -22, -10, -19, -5, 7.1],
      legR: [16, -17, 22, -10, 19, -5, 7.1],
      earLRot: -0.48, earRRot: 0.48,
      eyeMode: 'dot', mouth: 'w', blush: true, flower: 0.42, landDust: true,
    },
  ];

  const f = frames[col];
  if (f.landDust) {
    drawDustPuff(ctx, -38, -5, 4.4, 0.75);
    drawDustPuff(ctx, 38, -5, 4.4, 0.75);
  }
  if (f.launchDust) {
    drawDustPuff(ctx, -18, -4, 4.0, 0.65);
    drawDustPuff(ctx, 18, -4, 4.0, 0.65);
  }

  drawStandingBear(ctx, {
    ...f,
    seed: 40,
    afterBear: (c) => {
      if (f.flower > 0) {
        drawHeadFlower(c, 0, -133, col === 2 ? 0.08 : -0.06, f.flower);
      }
      if (f.sparkles) {
        drawSparkle(c, -60, -120, 6.6, GOLD);
        drawSparkle(c, 60, -118, 5.8, PINK_STAR);
        drawSparkle(c, 48, -136, 4.4, GOLD);
      }
    },
  });
}

/**
 * Row 5: FAILED (8 frames) — Comedic 8-frame Nagano meltdown:
 *   0: Shock jolt + blue dread wash + red `!`
 *   1: Collapse / melt transition as dark puddle spreads underneath
 *   2–7: Expressive crying-in-puddle sob loop with circular paw wipe, trembling body,
 *        cascading cyan teardrops splashing into puddle ripples, and drifting gloom lines!
 */
function renderFailed(ctx, col) {
  if (col === 0) {
    drawStandingBear(ctx, {
      offsetY: -7,
      rot: -0.045,
      scaleX: 0.94,
      scaleY: 1.06,
      eyeMode: 'shock',
      mouth: 'o',
      seed: 50,
      armL: [-37, -53, -53, -64, -55, -78, 7.1],
      armR: [37, -53, 53, -64, 55, -78, 7.1],
      afterBear: (c) => {
        c.fillStyle = GLOOM_BLUE;
        c.beginPath();
        c.ellipse(6, -110, 22, 16, 0, 0, Math.PI * 2);
        c.fill();
        configureInk(c, 2.7, '#5878A8');
        for (let i = 0; i < 4; i++) c_line(c, -4 + i * 7, -125, -4 + i * 7, -104);
        drawSweatdrop(c, -56, -106, 0.90);
        configureInk(c, 3.2, '#EE4E4E');
        c_line(c, -48, -131, -55, -140);
        c_line(c, 48, -131, 55, -140);
      },
    });
    return;
  }

  if (col === 1) {
    // Melt/collapse frame bridging standing shock -> sitting crying puddle!
    ctx.save();
    ctx.fillStyle = '#0D1016';
    ctx.strokeStyle = 'rgba(122, 147, 184, 0.36)';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.ellipse(-6, -1, 38, 9.5, -0.04, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();

    drawStandingBear(ctx, {
      offsetY: 3,
      rot: 0.04,
      scaleX: 1.09,
      scaleY: 0.87,
      slump: 0.45,
      shadowAlpha: 0,
      eyeMode: 'cry',
      mouth: 'wobbly',
      seed: 51,
      armL: [-37, -50, -50, -52, -38, -62, 7.1],
      armR: [37, -50, 50, -52, 38, -62, 7.1],
      afterBear: (c) => {
        c.fillStyle = GLOOM_BLUE;
        c.beginPath();
        c.ellipse(6, -104, 21, 14, 0, 0, Math.PI * 2);
        c.fill();
        configureInk(c, 2.7, '#5878A8');
        for (let i = 0; i < 4; i++) c_line(c, -4 + i * 7, -118, -4 + i * 7, -98);
        drawSweatdrop(c, -56, -96, 0.85);
      },
    });
    return;
  }

  // Frames 2–7: Expressive crying-in-puddle sob cycle!
  const cIdx = col - 2; // 0..5
  const phase = (cIdx / 6) * Math.PI * 2;
  const shiverX = (cIdx % 2 === 0 ? -1.8 : 1.8);
  const sobBob = Math.sin(phase) * 2.5;
  const wipeX = Math.cos(phase) * 3.2;
  const wipeY = Math.sin(phase) * 6.5;

  ctx.save();
  // Pulsing pitch-black Nagano despair puddle (neatly inside bottom cell margin!)
  const puddleRx = 49 + Math.sin(phase) * 2.2;
  ctx.fillStyle = '#0B0E14';
  ctx.strokeStyle = 'rgba(122, 147, 184, 0.40)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.ellipse(-10, -4.5, puddleRx, 10.5, -0.04, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Tiny cyan splash ripple in puddle when teardrop lands!
  if (cIdx === 2 || cIdx === 5) {
    ctx.strokeStyle = 'rgba(122, 211, 255, 0.72)';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.ellipse(-26, -6.5, 7.2, 2.4, 0, 0, Math.PI * 2);
    ctx.stroke();
  }

  ctx.translate(shiverX, sobBob * 0.6);
  ctx.scale(1.03 + sobBob * 0.012, 0.96 - sobBob * 0.016);

  drawPomTail(ctx, -38, -22, 7.0, -1, 55);
  drawEar(ctx, -27, -119, -0.48 - sobBob * 0.02, 7.6, 8.6, 52);
  drawEar(ctx, 27, -119, 0.48 + sobBob * 0.02, 7.6, 8.6, 53);

  // Big plush circular crying head curving inward into compact tucked-up lower body
  ctx.fillStyle = WHITE;
  ctx.beginPath();
  ctx.moveTo(0, -126);
  ctx.bezierCurveTo(31, -126, 53, -104, 52, -74);
  ctx.bezierCurveTo(51, -57, 42, -49, 38, -45);
  ctx.bezierCurveTo(40, -28, 36, -12, 20, -5);
  ctx.bezierCurveTo(6, -1, -16, -1, -29, -9);
  ctx.bezierCurveTo(-40, -18, -40, -34, -38, -45);
  ctx.bezierCurveTo(-42, -49, -51, -57, -52, -74);
  ctx.bezierCurveTo(-53, -104, -31, -126, 0, -126);
  ctx.closePath();
  ctx.fill();

  const outer = [
    ...sampleCubic([-42, -49], [-53, -61], [-53, -104], [-29, -120], 20),
    ...sampleCubic([-29, -120], [-12, -127], [12, -127], [29, -120], 14).slice(1),
    ...sampleCubic([29, -120], [53, -104], [53, -61], [41, -48], 20).slice(1),
  ];
  strokeHandInk(ctx, outer, { width: 5.3, wobble: 0.36, seed: 56 });

  const lower = sampleCubic([38, -41], [37, -15], [18, -4], [-25, -8], 20);
  strokeHandInk(ctx, lower, { width: 5.1, wobble: 0.34, seed: 57 });

  const leftHip = sampleQuad([-37, -42], [-40, -24], [-29, -9], 14);
  strokeHandInk(ctx, leftHip, { width: 5.1, wobble: 0.34, seed: 58 });

  // Tucked knees
  strokeHandInk(ctx, sampleQuad([-22, -32], [-10, -36], [-9, -13], 12), { width: 4.4, wobble: 0.25, seed: 59 });
  strokeHandInk(ctx, sampleQuad([2, -32], [11, -34], [11, -13], 12), { width: 4.4, wobble: 0.25, seed: 60 });

  drawNaganoFace(ctx, {
    fx: 0,
    fy: -90,
    eyeMode: 'cry',
    mouth: cIdx % 2 === 0 ? 'wobbly' : 'sad',
    tearPhase: phase,
  });

  drawNaganoLimb(ctx, -35, -48, -34, -30, -16, -30, { radius: 6.8, seed: 61 });
  // Animated circular tear-wiping paw!
  drawNaganoLimb(ctx, 35, -48, 35 + wipeX * 0.5, -67, 17 + wipeX, -83 + wipeY, { radius: 7.0, seed: 62 });

  // Cascading cyan teardrops arcing down left cheek!
  const dropProg = (cIdx % 3) / 2;
  drawSweatdrop(ctx, -18 - dropProg * 6, -77 + dropProg * 28, 0.46, 0.14);

  // Drifting vertical blue gloom lines
  const gloomDrift = (cIdx % 2) * 4;
  configureInk(ctx, 2.7, '#7A96BD');
  for (let i = 0; i < 3; i++) {
    c_line(ctx, 48 + i * 6.5, -120 + (i % 2) * 4 + gloomDrift, 48 + i * 6.5, -100 + (i % 2) * 4 + gloomDrift);
  }

  ctx.restore();
}

/**
 * Row 6: WAITING (6 frames) — Sitting Pear-Blob with cozy breathing squish,
 * alternating impatient little-foot toe-tap, wagging tail, sleepy blink, and crisp `• • •` dots!
 */
function renderWaiting(ctx, col) {
  const t = (col / 6) * Math.PI * 2;
  const breath = Math.sin(t);
  const tailWag = Math.sin(t * 2) * 3.0;
  const frontTap = col === 1 ? -4.5 : 0;
  const backTap = col === 4 ? -4.5 : 0;

  drawShadow(ctx, 44, 6.4, 0.15, 3);

  ctx.save();
  ctx.scale(1 + breath * 0.022, 1 - breath * 0.024);

  drawPomTail(ctx, -40, -15 + tailWag, 7.2, -1, 66);
  drawEar(ctx, -27, -120 - breath * 2.5, -0.38 - breath * 0.05, 7.8, 8.6, 67);
  drawEar(ctx, 23, -119 - breath * 2.5, 0.36 + breath * 0.05, 7.8, 8.6, 68);

  drawSittingBlobBody(ctx, { breath, seed: 65 });

  // Cute impatient alternating little-foot toe tap!
  drawNaganoLimb(ctx, 16, -11, 25, -10 + frontTap * 0.4, 32, -6 + frontTap, { radius: 6.4, seed: 69 });
  drawNaganoLimb(ctx, 32, -11, 40, -10 + backTap * 0.4, 46, -6 + backTap, { radius: 6.1, seed: 70 });
  drawNaganoLimb(ctx, -29, -46, -30, -31, -24, -23 + breath * 1.5, { radius: 6.7, seed: 71 });

  drawNaganoFace(ctx, {
    fx: 2 + Math.sin(t) * 1.5,
    fy: -92 - breath * 2.5,
    yaw: 0.15 + Math.sin(t) * 0.08,
    eyeMode: (col === 3 || col === 4) ? 'blink' : 'dot',
    mouth: 'w',
  });

  // Crisp bouncing "..." waiting dots
  for (let i = 0; i < 3; i++) {
    const active = (col % 3) === i;
    const bx = 46 + i * 10.5;
    const by = -126 - (active ? 5.0 : 0);
    ctx.fillStyle = active ? INK : WHITE;
    configureInk(ctx, 2.4, INK);
    ctx.beginPath();
    ctx.arc(bx, by, active ? 3.8 : 3.1, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }

  ctx.restore();
}

/**
 * Row 7: RUNNING / WORKING (6 frames) — Peak 打工人自嘲熊 furious coding frenzy!
 * Paws visibly pounding above laptop edge with speed ticks, mint screen glow on cheeks,
 * intense focus alternating with concentration tongue-out `:p`, flying sweatdrop & sparks!
 */
function renderWorking(ctx, col) {
  const t = (col / 6) * Math.PI * 2;
  const bob = (col % 2 === 0) ? -2.8 : 0.8;
  const leftPound = col % 2 === 0 ? -9.5 : 1.0;
  const rightPound = col % 2 === 1 ? -9.5 : 1.0;
  const nod = Math.sin(t) * 0.048;

  drawStandingBear(ctx, {
    offsetY: bob * 0.5,
    rot: nod,
    scaleX: 1.02 + (col % 2 ? 0.015 : -0.015),
    scaleY: 0.98 + (col % 2 ? -0.015 : 0.015),
    leanX: Math.sin(t) * 2.2,
    tailSide: -1,
    tailWag: Math.sin(t * 2) * 3.8,
    faceY: -99,
    eyeMode: (col === 2 || col === 5) ? 'intense' : 'focused',
    mouth: (col === 1 || col === 4) ? 'tongue' : 'focused',
    seed: 75,
    legL: [-19, -17, -27, -10, -28, -5, 7.1],
    legR: [19, -17, 27, -10, 28, -5, 7.1],
    // Draw arms AFTER laptop lid so paws visibly pound above the top rim / keyboard sides!
    armL: null,
    armR: null,
    beforeFace: (c) => {
      // Soft glowing mint reflection from laptop screen cast upward onto lower cheeks!
      const g = c.createRadialGradient(0, -68, 4, 0, -68, 36);
      g.addColorStop(0, 'rgba(98, 240, 168, 0.28)');
      g.addColorStop(1, 'rgba(98, 240, 168, 0)');
      c.fillStyle = g;
      c.beginPath();
      c.arc(0, -68, 36, 0, Math.PI * 2);
      c.fill();
    },
    afterBear: (c) => {
      drawLaptop(c, 0, -11, bob * 0.4, col / 6);

      // Stubby paws furiously pounding alternating sides of laptop keyboard!
      drawNaganoLimb(c, -37, -50, -45, -40 + leftPound * 0.4, -22, -31 + leftPound, { radius: 7.0, seed: 76 });
      drawNaganoLimb(c, 37, -50, 45, -40 + rightPound * 0.4, 22, -31 + rightPound, { radius: 7.0, seed: 77 });

      // Crisp cartoon impact motion ticks on the striking side!
      configureInk(c, 2.6, MOTION_GRAY);
      if (col % 2 === 0) {
        c_line(c, -44, -44, -52, -50);
        c_line(c, -45, -35, -53, -36);
      } else {
        c_line(c, 44, -44, 52, -50);
        c_line(c, 45, -35, 53, -36);
      }

      // Flying cyan concentration sweatdrop + sparkling productivity bursts!
      if (col === 1 || col === 4) {
        drawSweatdrop(c, -56, -112, 0.78, -0.35);
        drawSparkle(c, 54, -126, 6.0, SCREEN_GLOW);
      } else if (col === 2 || col === 5) {
        drawSparkle(c, -54, -126, 5.2, GOLD);
      }
    },
  });
}

/**
 * Row 8: REVIEW (6 frames) — Iconic Two-Beat Proud Nagano Giant Thumbs-Up (`👍`)!
 * Anticipation lean -> snappy POP with comic emphasis burst, wink & blush -> happy double nod!
 */
function renderReview(ctx, col) {
  const hops = [0, -1.5, -6.0, -3.5, -1.5, -3.5];
  const scales = [0.78, 0.94, 1.15, 1.06, 1.00, 1.05];
  const tilts = [0.16, 0.04, -0.14, -0.06, -0.02, -0.08];
  const pop = hops[col];
  const thumbScale = scales[col];
  const thumbTilt = tilts[col];
  const isPop = col === 2 || col === 3;

  drawStandingBear(ctx, {
    offsetY: pop,
    rot: isPop ? -0.045 : 0.015,
    scaleX: isPop ? 0.97 : 1.02,
    scaleY: isPop ? 1.04 : 0.98,
    shadowScale: 1 - Math.abs(pop) * 0.03,
    tailSide: -1,
    tailWag: Math.sin((col / 6) * Math.PI * 2) * 3.5,
    eyeMode: (col === 3 || col === 4) ? 'wink' : (col === 2 ? 'happy' : 'dot'),
    mouth: col >= 2 ? 'open_u' : 'w',
    blush: col >= 1,
    seed: 85,
    armL: [-37, -50, -48, -42, -28, -40, 7.0],
    armR: [36, -50, 47, -53, 49, -60, 7.0],
    legL: [-15, -18, -20, -11, -17, -5, 7.1],
    legR: [15, -18, 20, -11, 17, -5, 7.1],
    afterBear: (c) => {
      drawNaganoThumbsUp(c, 55, -63 + pop * 0.5, thumbTilt, thumbScale, isPop);

      if (col >= 2) {
        drawSparkle(c, 60, -98, isPop ? 7.2 : 5.4, GOLD);
        drawSparkle(c, -55, -124, col === 3 || col === 4 ? 6.2 : 4.6, PINK_STAR);
      }
    },
  });
}

/**
 * Row 9 & Row 10: 16-DIRECTION CURSOR LOOK (Codex v2 — 0° UP clockwise every 22.5°)
 * True 3D ellipsoid facial projection + far-ear occlusion at side angles + 100% locked feet!
 */
function renderLookDirection(ctx, deg) {
  const rad = (deg * Math.PI) / 180;
  const dx = Math.sin(rad);
  const dy = -Math.cos(rad);

  // Smooth non-linear 3D ellipsoid gaze projection
  const leanX = dx * 4.2;
  const faceX = Math.sin(dx * 1.15) * 21.5;
  const faceY = -100 + Math.sin(dy * 1.10) * 13.5;
  const yaw = dx * 0.80;

  const earShiftX = -dx * 5.0;
  const earShiftY = -dy * 4.5;
  const armShiftX = dx * 3.8;
  const armShiftY = dy * 2.4;

  const showTail = dx < 0.72;

  drawStandingBear(ctx, {
    leanX,
    rot: dx * 0.036,
    showTail,
    tailSide: 1,
    tailY: -26 + dy * 2,
    tailWag: -dx * 2,
    faceX,
    faceY,
    yaw,
    eyeMode: 'dot',
    mouth: 'w',
    earLX: -27.5 + earShiftX,
    earLY: -128 + earShiftY,
    earLRot: -0.38 + dx * 0.10,
    earRX: 27.5 + earShiftX,
    earRY: -128 + earShiftY,
    earRRot: 0.38 + dx * 0.10,
    earLBehind: dx < -0.75,
    earRBehind: dx > 0.75,
    seed: 95,
    armL: [-37, -50, -47 + armShiftX * 0.6, -42 + armShiftY, -28 + armShiftX, -40 + armShiftY, 7.0],
    armR: [37, -50, 47 + armShiftX * 0.6, -42 + armShiftY, 28 + armShiftX, -40 + armShiftY, 7.0],
    legL: [-15, -18, -20, -11, -17, -5, 7.1],
    legR: [15, -18, 20, -11, 17, -5, 7.1],
  });
}

// ─────────────────────────────────────────────────────────────────────────────
// Crisp-Ink 4× Supersampled Downsampler (Zero Muddy Gray Blur!)
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Downsample an `ss × ss` supersampled cell buffer into `CELL_W × CELL_H`
 * using exact premultiplied area averaging followed by a gentle crisp-edge
 * ink contrast lift so black marker lines stay razor-sharp without jagged aliasing!
 */
function downsampleCellCrisp(srcData, srcW, dstW, dstH, ss) {
  const out = new Uint8ClampedArray(dstW * dstH * 4);
  const invN = 1 / (ss * ss);

  // Pass 1: exact premultiplied box integration over ss×ss subpixels
  for (let y = 0; y < dstH; y++) {
    const sy0 = y * ss;
    for (let x = 0; x < dstW; x++) {
      const sx0 = x * ss;
      let rAcc = 0, gAcc = 0, bAcc = 0, aAcc = 0;

      for (let dy = 0; dy < ss; dy++) {
        let rowOff = ((sy0 + dy) * srcW + sx0) * 4;
        for (let dx = 0; dx < ss; dx++) {
          const a = srcData[rowOff + 3] / 255;
          rAcc += srcData[rowOff] * a;
          gAcc += srcData[rowOff + 1] * a;
          bAcc += srcData[rowOff + 2] * a;
          aAcc += a;
          rowOff += 4;
        }
      }

      const avgA = aAcc * invN;
      const idx = (y * dstW + x) * 4;
      if (avgA > 0.002) {
        let r = rAcc / aAcc;
        let g = gAcc / aAcc;
        let b = bAcc / aAcc;

        // Gentle alpha crispness curve (tightens faint halo fringes while preserving smooth 1px AA!)
        let crispA = avgA;
        if (crispA < 0.99 && crispA > 0.01) {
          // Mild S-curve around 0.5 (gamma 1.18) -> eliminates soft muddy 2px gray halo
          const t = crispA;
          crispA = t < 0.5
            ? 0.5 * Math.pow(2 * t, 1.18)
            : 1 - 0.5 * Math.pow(2 * (1 - t), 1.18);
        }

        // Crisp dark ink deepening (eliminates washed-out charcoal midtones on thin strokes)
        const lum = 0.299 * r + 0.587 * g + 0.114 * b;
        if (lum < 48 && Math.abs(r - g) < 12 && Math.abs(g - b) < 12) {
          r *= 0.85;
          g *= 0.85;
          b *= 0.85;
        }

        out[idx] = Math.max(0, Math.min(255, Math.round(r)));
        out[idx + 1] = Math.max(0, Math.min(255, Math.round(g)));
        out[idx + 2] = Math.max(0, Math.min(255, Math.round(b)));
        out[idx + 3] = Math.max(0, Math.min(255, Math.round(crispA * 255)));
      }
    }
  }

  return new ImageData(out, dstW, dstH);
}

// ─────────────────────────────────────────────────────────────────────────────
// Public Entry Points
// ─────────────────────────────────────────────────────────────────────────────

export function drawCell(ctx, row, col) {
  const spec = ROW_SPEC[row];
  if (!spec || col < 0 || col >= spec.frames) {
    return;
  }

  ctx.save();
  ctx.beginPath();
  ctx.rect(0, 0, CELL_W, CELL_H);
  ctx.clip();
  ctx.translate(ANCHOR_X, BASELINE_Y);
  ctx.scale(CHARACTER_SCALE, CHARACTER_SCALE);

  switch (row) {
    case 0: renderIdle(ctx, col); break;
    case 1: renderRunningStride(ctx, col, false); break;
    case 2: renderRunningStride(ctx, col, true); break;
    case 3: renderWaving(ctx, col); break;
    case 4: renderJumping(ctx, col); break;
    case 5: renderFailed(ctx, col); break;
    case 6: renderWaiting(ctx, col); break;
    case 7: renderWorking(ctx, col); break;
    case 8: renderReview(ctx, col); break;
    case 9: renderLookDirection(ctx, col * 22.5); break;
    case 10: renderLookDirection(ctx, 180 + col * 22.5); break;
  }

  ctx.restore();
}

export function renderSpritesheet(targetCanvas, { supersample = 4 } = {}) {
  targetCanvas.width = SHEET_W;
  targetCanvas.height = SHEET_H;
  const outCtx = targetCanvas.getContext('2d', { alpha: true, willReadFrequently: true });
  outCtx.clearRect(0, 0, SHEET_W, SHEET_H);

  if (supersample > 1) {
    const hiW = CELL_W * supersample;
    const hiH = CELL_H * supersample;
    const hiCanvas = document.createElement('canvas');
    hiCanvas.width = hiW;
    hiCanvas.height = hiH;
    const hiCtx = hiCanvas.getContext('2d', { alpha: true, willReadFrequently: true });

    for (let r = 0; r < ROWS; r++) {
      const frames = ROW_SPEC[r].frames;
      for (let c = 0; c < frames; c++) {
        hiCtx.clearRect(0, 0, hiW, hiH);
        hiCtx.save();
        hiCtx.scale(supersample, supersample);
        drawCell(hiCtx, r, c);
        hiCtx.restore();

        const hiData = hiCtx.getImageData(0, 0, hiW, hiH).data;
        const crispImg = downsampleCellCrisp(hiData, hiW, CELL_W, CELL_H, supersample);
        outCtx.putImageData(crispImg, c * CELL_W, r * CELL_H);
      }
    }
  } else {
    for (let r = 0; r < ROWS; r++) {
      const frames = ROW_SPEC[r].frames;
      for (let c = 0; c < frames; c++) {
        outCtx.save();
        outCtx.translate(c * CELL_W, r * CELL_H);
        drawCell(outCtx, r, c);
        outCtx.restore();
      }
    }
  }

  return targetCanvas;
}
