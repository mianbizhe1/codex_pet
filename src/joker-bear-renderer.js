/**
 * Joker Bear (自嘲熊 / 自分ツッコミくま / ナガノのくま) — Codex Desktop Pet v2 Renderer (v2.1)
 *
 * Anatomically accurate Nagano Joke Bear proportions:
 *   - BIG, plush, near-circular round head (~109 px wide) curving generously inward under the cheeks
 *   - Noticeably NARROWER, compact tapered lower torso (~75 px wide, ~69% of head width)
 *   - Tiny perched round ears on the lush circle crown, compact close-set stubby feet, small pom-pom tail
 *   - Tiny clustered dot-eyes + small nose + compact ω mouth placed in the upper-middle of the big round face
 *   - Deterministic hand-drawn felt-tip brush-pen ink strokes with intentional Nagano open line-breaks
 *
 * Codex Pet v2 Atlas Specification:
 *   - Cell size: 192 × 208 px
 *   - Grid:      8 columns × 11 rows (88 cells total)
 *   - Canvas:    1536 × 2288 px (RGBA transparent)
 *   - Active:    73 frames + 15 strictly transparent unused cells
 */

export const CELL_W = 192;
export const CELL_H = 208;
export const COLS = 8;
export const ROWS = 11;
export const SHEET_W = CELL_W * COLS; // 1536
export const SHEET_H = CELL_H * ROWS; // 2288

export const ROW_SPEC = [
  { row: 0,  name: 'idle',          frames: 6, fps: 6,  loop: true,  label: 'Idle (Wiggle)' },
  { row: 1,  name: 'running-right', frames: 8, fps: 12, loop: true,  label: 'Running Right (Shades)' },
  { row: 2,  name: 'running-left',  frames: 8, fps: 12, loop: true,  label: 'Running Left (Shades)' },
  { row: 3,  name: 'waving',        frames: 4, fps: 8,  loop: true,  label: 'Waving (Happy)' },
  { row: 4,  name: 'jumping',       frames: 5, fps: 9,  loop: false, label: 'Jumping (Flower)' },
  { row: 5,  name: 'failed',        frames: 8, fps: 7,  loop: true,  label: 'Failed (Crying)' },
  { row: 6,  name: 'waiting',       frames: 6, fps: 5,  loop: true,  label: 'Waiting (Sit Blob)' },
  { row: 7,  name: 'running',       frames: 6, fps: 10, loop: true,  label: 'Working (Coding)' },
  { row: 8,  name: 'review',        frames: 6, fps: 6,  loop: true,  label: 'Review (Thumbs Up)' },
  { row: 9,  name: 'look-1',        frames: 8, fps: 4,  loop: true,  label: 'Look 0°–157.5°' },
  { row: 10, name: 'look-2',        frames: 8, fps: 4,  loop: true,  label: 'Look 180°–337.5°' },
];

const INK = '#111111';
const WHITE = '#FFFFFF';
const PEACH_BLUSH = 'rgba(255, 158, 128, 0.58)';
const TEAR_CYAN = '#8AD8FF';
const GLOOM_BLUE = 'rgba(118, 165, 224, 0.42)';
const FLOWER_YELLOW = '#FFE055';
const LEAF_GREEN = '#73C96E';
const GOLD = '#FFD65A';
const PINK_STAR = '#FF9BC4';
const SCREEN_GLOW = '#6CF0AE';
const MOTION_GRAY = '#6E7A8F';

// Unified anchor inside every 192×208 cell
const ANCHOR_X = 96;
const BASELINE_Y = 186;

// ─────────────────────────────────────────────────────────────────────────────
// Organic Nagano Hand-Drawn Brush-Pen Engine
// ─────────────────────────────────────────────────────────────────────────────

function configureInk(ctx, width = 5.4, color = INK) {
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
}

function sampleCubic(p0, p1, p2, p3, steps = 16) {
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

function sampleQuad(p0, p1, p2, steps = 14) {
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
  width = 5.4,
  color = INK,
  wobble = 0.48,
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
    let pressure = 1.0 + Math.sin(u * 7.2 + seed) * 0.07;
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

/**
 * Draw a cute short Nagano stubby limb (white fill + open-base hand-drawn ink outline).
 */
function drawNaganoLimb(ctx, x0, y0, cx, cy, x1, y1, {
  radius = 7.2,
  inkWidth = 5.1,
  seed = 1,
  openBase = true,
} = {}) {
  const steps = 14;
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
  const arcSteps = 8;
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
  strokeHandInk(ctx, outlinePts, { width: inkWidth, wobble: 0.36, seed, taperStart: 0.74, taperEnd: 0.74 });
  ctx.restore();
}

/**
 * Tiny round white pom-pom tail nestled snugly on the narrower lower hip.
 */
function drawPomTail(ctx, x, y, r = 7.4, side = 1, seed = 7) {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = WHITE;
  ctx.beginPath();
  ctx.ellipse(0, 0, r * 1.04, r * 0.94, 0, 0, Math.PI * 2);
  ctx.fill();

  const pts = [];
  const startA = side > 0 ? -Math.PI * 0.65 : Math.PI * 0.35;
  const endA = side > 0 ? Math.PI * 0.65 : Math.PI * 1.65;
  for (let i = 0; i <= 14; i++) {
    const a = startA + (i / 14) * (endA - startA);
    pts.push([Math.cos(a) * r * 1.04, Math.sin(a) * r * 0.94]);
  }
  strokeHandInk(ctx, pts, { width: 4.9, wobble: 0.3, seed });
  ctx.restore();
}

/**
 * Small adorable rounded Nagano ear perched neatly on the giant circular head dome.
 */
function drawEar(ctx, x, y, tiltRad, rx = 8.0, ry = 9.0, seed = 2) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(tiltRad);

  ctx.fillStyle = WHITE;
  ctx.beginPath();
  ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();

  const pts = [];
  for (let i = 0; i <= 14; i++) {
    const a = Math.PI * 0.86 + (i / 14) * (Math.PI * 1.28);
    pts.push([Math.cos(a) * rx, Math.sin(a) * ry]);
  }
  strokeHandInk(ctx, pts, { width: 5.1, wobble: 0.28, seed, taperStart: 0.75, taperEnd: 0.75 });
  ctx.restore();
}

/**
 * ACCURATE NAGANO JOKE BEAR SILHOUETTE!
 * Directly modeled on the shopping-cart & sunglasses reference photos:
 *   - UPPER PART: Huge, lush, near-circular round head (~109 px wide, swelling generously
 *     outward around the cheeks and curving clearly INWARD underneath the cheeks!)
 *   - LOWER PART: Noticeably narrower, compact softly tapered torso (~74 px wide, ~68% of
 *     head width), rounding smoothly into a petite bottom with close-set little stubby feet!
 */
function drawStandingNaganoBody(ctx, {
  leanX = 0,
  slump = 0,
  leftGap = true,
  rightGap = true,
  seed = 1,
} = {}) {
  const topY = -134 + slump * 10;       // high round crown
  const cheekY = -84 + slump * 6;       // widest center of the giant circular head!
  const pinchY = -51 + slump * 3.5;     // unmistakable inward tuck under the puffy cheeks!
  const bellyY = -32 + slump * 1.5;
  const botY = -15;

  // TOP-HEAVY PROPORTIONS: Giant round head (109px) -> Narrow compact torso (74px)!
  const headR = 54.5;     // huge round balloon head!
  const pinchW = 39.5;    // curves cleanly inward below the big round cheeks!
  const bellyW = 36.5;    // noticeably narrower compact lower body!
  const botW = 24.0;      // soft rounded compact bottom!

  const lx = (t) => leanX * t;

  ctx.save();
  // 1. Continuous opaque white fill
  ctx.fillStyle = WHITE;
  ctx.beginPath();
  ctx.moveTo(lx(1.0), topY);
  // Right upper quarter of giant circular head (true plush circle arc!)
  ctx.bezierCurveTo(
    33 + lx(0.98), topY + 0.5,
    headR + lx(0.84), topY + 21,
    headR + lx(0.72), cheekY
  );
  // Right lower cheek curving CLEARLY INWARD to narrow shoulder pinch!
  ctx.bezierCurveTo(
    headR - 0.5 + lx(0.56), cheekY + 18,
    pinchW + 7 + lx(0.40), pinchY - 5,
    pinchW + lx(0.30), pinchY
  );
  // Narrower lower torso tapering gently to compact soft rounded bottom
  ctx.bezierCurveTo(
    bellyW + 1 + lx(0.18), bellyY - 4,
    bellyW - 1 + lx(0.08), bellyY + 8,
    botW, botY - 2
  );
  // Smooth rounded compact bottom bowl
  ctx.bezierCurveTo(
    13, botY + 2.5,
    -13, botY + 2.5,
    -botW, botY - 2
  );
  // Narrower left lower torso up to shoulder pinch
  ctx.bezierCurveTo(
    -bellyW + 1 + lx(0.08), bellyY + 8,
    -bellyW - 1 + lx(0.18), bellyY - 4,
    -pinchW + lx(0.30), pinchY
  );
  // Left lower cheek curving generously OUTWARD to giant circular head!
  ctx.bezierCurveTo(
    -pinchW - 7 + lx(0.40), pinchY - 5,
    -headR + 0.5 + lx(0.56), cheekY + 18,
    -headR + lx(0.72), cheekY
  );
  // Left upper quarter curving smoothly over the round crown!
  ctx.bezierCurveTo(
    -headR + lx(0.84), topY + 21,
    -33 + lx(0.98), topY + 0.5,
    lx(1.0), topY
  );
  ctx.closePath();
  ctx.fill();

  // 2. Hand-inked GIANT ROUND HEAD contour (sweeping smoothly from left cheek-tuck over crown to right cheek-tuck!)
  const leftHeadEnd = leftGap
    ? [-pinchW - 4.5 + lx(0.38), pinchY - 4]
    : [-pinchW + lx(0.30), pinchY + 3];
  const rightHeadEnd = rightGap
    ? [pinchW + 4.5 + lx(0.38), pinchY - 4]
    : [pinchW + lx(0.30), pinchY + 3];

  const headOutline = [
    // Left lower cheek curve swelling outward to widest cheek
    ...sampleCubic(
      leftHeadEnd,
      [-headR + 2 + lx(0.56), cheekY + 18],
      [-headR - 0.5 + lx(0.68), cheekY + 8],
      [-headR + lx(0.72), cheekY],
      10
    ),
    // Left upper quadrant of circle up to top crown
    ...sampleCubic(
      [-headR + lx(0.72), cheekY],
      [-headR + lx(0.84), topY + 21],
      [-33 + lx(0.98), topY + 0.5],
      [lx(1.0), topY],
      14
    ).slice(1),
    // Right upper quadrant of circle down to widest cheek
    ...sampleCubic(
      [lx(1.0), topY],
      [33 + lx(0.98), topY + 0.5],
      [headR + lx(0.84), topY + 21],
      [headR + lx(0.72), cheekY],
      14
    ).slice(1),
    // Right lower cheek curving unmistakably INWARD to shoulder pinch!
    ...sampleCubic(
      [headR + lx(0.72), cheekY],
      [headR + 0.5 + lx(0.68), cheekY + 8],
      [headR - 2 + lx(0.56), cheekY + 18],
      rightHeadEnd,
      10
    ).slice(1),
  ];
  strokeHandInk(ctx, headOutline, { width: 5.7, wobble: 0.45, seed });

  // 3. Hand-inked NARROWER LOWER TORSO & SOFT ROUNDED BOTTOM (exact shopping-cart lower bowl!)
  const leftTorsoStartY = leftGap ? pinchY + 8 : pinchY + 2;
  const rightTorsoStartY = rightGap ? pinchY + 8 : pinchY + 2;

  const lowerArc = [
    ...sampleCubic(
      [-bellyW - 1 + lx(0.22), leftTorsoStartY],
      [-bellyW + lx(0.10), bellyY + 6],
      [-botW - 4, botY - 2],
      [-15, botY + 1.2],
      12
    ),
    ...sampleQuad(
      [-15, botY + 1.2],
      [0, botY + 3.0],
      [15, botY + 1.2],
      8
    ).slice(1),
    ...sampleCubic(
      [15, botY + 1.2],
      [botW + 4, botY - 2],
      [bellyW + lx(0.10), bellyY + 6],
      [bellyW + 1 + lx(0.22), rightTorsoStartY],
      12
    ).slice(1),
  ];
  strokeHandInk(ctx, lowerArc, { width: 5.5, wobble: 0.42, seed: seed + 1.9 });

  ctx.restore();
}

/**
 * Authentic Nagano SITTING BLOB body (Row 6 Waiting — User Upload 3)
 * Updated so the upper head is equally huge, lush, and circular, perched atop
 * a cozy, slightly trimmer seated belly so the character identity matches 100%!
 */
function drawSittingBlobBody(ctx, {
  breath = 0,
  seed = 1,
} = {}) {
  const topY = -125 - breath * 2.5;
  const botY = -4;

  ctx.save();
  ctx.fillStyle = WHITE;
  ctx.beginPath();
  ctx.moveTo(-2, topY);
  // Huge lush circular head dome curving generously right and tucking inward!
  ctx.bezierCurveTo(30, topY + 1, 51, topY + 24, 49, -70);
  ctx.bezierCurveTo(47, -58, 41, -51, 37, -48);
  // Soft compact seated pear belly pooching forward gently
  ctx.bezierCurveTo(47, -35, 47, -14, 32, botY);
  // Flat squishy seated bottom
  ctx.bezierCurveTo(14, botY + 2, -22, botY + 2, -34, -8);
  // Back hip rising smoothly into big round left cheek
  ctx.bezierCurveTo(-42, -22, -41, -40, -37, -49);
  ctx.bezierCurveTo(-53, -66, -52, topY + 24, -32, topY + 6);
  ctx.bezierCurveTo(-20, topY + 1, -10, topY, -2, topY);
  ctx.closePath();
  ctx.fill();

  // Giant circular upper head outline
  const headArc = [
    ...sampleCubic([-40, -53], [-54, -72], [-48, topY + 21], [-2, topY], 16),
    ...sampleCubic([-2, topY], [30, topY + 1], [52, topY + 24], [48, -68], 14).slice(1),
    ...sampleQuad([48, -68], [45, -55], [37, -49], 6).slice(1),
  ];
  strokeHandInk(ctx, headArc, { width: 5.6, wobble: 0.45, seed });

  // Soft seated belly curve on right
  const bellyCurve = sampleCubic([37, -46], [49, -33], [48, -14], [32, botY - 1], 14);
  strokeHandInk(ctx, bellyCurve, { width: 5.5, wobble: 0.42, seed: seed + 1.5 });

  // Left back + seated bottom curve
  const backBottom = sampleCubic([-36, -46], [-43, -26], [-39, -8], [-2, botY + 0.5], 16);
  strokeHandInk(ctx, backBottom, { width: 5.5, wobble: 0.42, seed: seed + 2.9 });

  ctx.restore();
}

// ─────────────────────────────────────────────────────────────────────────────
// Authentic Nagano Facial Features (Tiny Dot Eyes + Compact ω + Blush + Shades)
// ─────────────────────────────────────────────────────────────────────────────

function drawNaganoBlush(ctx, cx, cy, spread = 24) {
  ctx.save();
  for (const side of [-1, 1]) {
    const bx = cx + side * spread;
    ctx.fillStyle = PEACH_BLUSH;
    ctx.beginPath();
    ctx.ellipse(bx, cy, 8.2, 4.6, 0, 0, Math.PI * 2);
    ctx.fill();

    configureInk(ctx, 2.0, '#2B2322');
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

/**
 * Tiny clustered deadpan Nagano face nestled inside the huge circular balloon head!
 */
function drawNaganoFace(ctx, {
  fx = 0,
  fy = -101,
  yaw = 0,
  eyeMode = 'dot',
  mouth = 'w',
  blush = false,
  tearPhase = 0,
} = {}) {
  ctx.save();
  ctx.translate(fx, fy);

  const eyeSpacing = 11.4 * (1 - Math.abs(yaw) * 0.16);
  const lx = -eyeSpacing;
  const rx = +eyeSpacing;

  if (blush) {
    drawNaganoBlush(ctx, yaw * 1.5, 11.5, 24);
  }

  // Eyes
  if (eyeMode === 'dot') {
    ctx.fillStyle = INK;
    ctx.beginPath();
    ctx.ellipse(lx, 0, 3.2, 2.9, -0.1, 0, Math.PI * 2);
    ctx.ellipse(rx, 0, 3.2, 2.9, 0.1, 0, Math.PI * 2);
    ctx.fill();
  } else if (eyeMode === 'blink') {
    configureInk(ctx, 3.0);
    ctx.beginPath();
    ctx.moveTo(lx - 3.2, 0.5); ctx.quadraticCurveTo(lx, 2.0, lx + 3.2, 0.5);
    ctx.moveTo(rx - 3.2, 0.5); ctx.quadraticCurveTo(rx, 2.0, rx + 3.2, 0.5);
    ctx.stroke();
  } else if (eyeMode === 'happy') {
    configureInk(ctx, 3.2);
    ctx.beginPath();
    ctx.moveTo(lx - 3.6, 1.5); ctx.quadraticCurveTo(lx, -3.5, lx + 3.6, 1.5);
    ctx.moveTo(rx - 3.6, 1.5); ctx.quadraticCurveTo(rx, -3.5, rx + 3.6, 1.5);
    ctx.stroke();
  } else if (eyeMode === 'wink') {
    ctx.fillStyle = INK;
    ctx.beginPath();
    ctx.ellipse(lx, 0, 3.2, 2.9, 0, 0, Math.PI * 2);
    ctx.fill();
    configureInk(ctx, 3.0);
    ctx.beginPath();
    ctx.moveTo(rx - 3.8, 0.8); ctx.quadraticCurveTo(rx, -3.2, rx + 3.8, 0.8);
    ctx.stroke();
  } else if (eyeMode === 'focused') {
    ctx.fillStyle = INK;
    ctx.beginPath();
    ctx.arc(lx, 1, 3.0, 0, Math.PI * 2);
    ctx.arc(rx, 1, 3.0, 0, Math.PI * 2);
    ctx.fill();
    configureInk(ctx, 2.6);
    ctx.beginPath();
    ctx.moveTo(lx - 4, -5); ctx.lineTo(lx + 3, -2.5);
    ctx.moveTo(rx + 4, -5); ctx.lineTo(rx - 3, -2.5);
    ctx.stroke();
  } else if (eyeMode === 'shock') {
    ctx.fillStyle = WHITE;
    configureInk(ctx, 2.6);
    ctx.beginPath();
    ctx.arc(lx, 0, 4.4, 0, Math.PI * 2);
    ctx.arc(rx, 0, 4.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = INK;
    ctx.beginPath();
    ctx.arc(lx, 0, 1.8, 0, Math.PI * 2);
    ctx.arc(rx, 0, 1.8, 0, Math.PI * 2);
    ctx.fill();
  } else if (eyeMode === 'cry') {
    ctx.fillStyle = WHITE;
    configureInk(ctx, 2.8);
    ctx.beginPath();
    ctx.ellipse(lx, 0.5, 4.4, 3.6, -0.15, 0, Math.PI * 2);
    ctx.ellipse(rx, 0.5, 4.4, 3.6, 0.15, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = TEAR_CYAN;
    ctx.beginPath();
    ctx.ellipse(lx - 2.2, 4.5 + Math.sin(tearPhase) * 1.2, 2.8, 3.8, 0.2, 0, Math.PI * 2);
    ctx.ellipse(rx + 2.2, 4.5 + Math.cos(tearPhase) * 1.2, 2.8, 3.8, -0.2, 0, Math.PI * 2);
    ctx.fill();
    configureInk(ctx, 1.8);
    ctx.stroke();

    configureInk(ctx, 2.4);
    ctx.beginPath();
    ctx.moveTo(lx - 5, -4); ctx.lineTo(lx + 2, -6.5);
    ctx.moveTo(rx + 5, -4); ctx.lineTo(rx - 2, -6.5);
    ctx.stroke();
  }

  // Snout (tightly tucked below eyes, matching shopping-cart image!)
  const sx = yaw * 2.8;
  const sy = 10.2;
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

  configureInk(ctx, 3.9);

  if (mouth === 'w' || mouth === 'focused') {
    const sp = mouth === 'focused' ? 8.0 : 9.4;
    const dip = mouth === 'focused' ? 7.5 : 8.6;
    ctx.beginPath();
    ctx.moveTo(0, 2.0);
    ctx.lineTo(0, 4.7);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(-sp, 4.8);
    ctx.bezierCurveTo(-sp * 0.72, dip + 1.2, -sp * 0.18, dip + 0.4, 0, 4.6);
    ctx.bezierCurveTo(sp * 0.18, dip + 0.4, sp * 0.72, dip + 1.2, sp, 4.8);
    ctx.stroke();
  } else if (mouth === 'open_u' || mouth === 'laugh') {
    ctx.beginPath();
    ctx.moveTo(0, 2.0);
    ctx.lineTo(0, 4.4);
    ctx.stroke();

    ctx.fillStyle = mouth === 'laugh' ? '#FFA5B2' : WHITE;
    ctx.beginPath();
    ctx.moveTo(-4.6, 6.2);
    ctx.bezierCurveTo(-4.8, 17.0, 4.8, 17.0, 4.6, 6.2);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(-9.6, 4.6);
    ctx.bezierCurveTo(-6.2, 8.6, -1.6, 8.0, 0, 4.4);
    ctx.bezierCurveTo(1.6, 8.0, 6.2, 8.6, 9.6, 4.6);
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
    ctx.moveTo(-9.0, 8.0);
    ctx.quadraticCurveTo(-5.8, 4.8, -3.0, 8.0);
    ctx.quadraticCurveTo(0, 10.6, 3.0, 8.0);
    ctx.quadraticCurveTo(5.8, 4.8, 9.0, 8.0);
    ctx.stroke();
  } else if (mouth === 'o') {
    ctx.fillStyle = '#FFA5B2';
    ctx.beginPath();
    ctx.ellipse(0, 9.8, 4.0, 5.2, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }

  ctx.restore();
  ctx.restore();
}

/**
 * Iconic chunky black sunglasses for the User Upload 1 swagger-strut rows!
 */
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

  if (Math.abs(yaw) > 0.22) {
    configureInk(ctx, 4.2, INK);
    if (yaw > 0.22) {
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

  configureInk(ctx, 4.4, INK);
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
    ctx.fillStyle = '#0F0F0F';
    ctx.fill();

    if (glint >= 0 && glint <= 1) {
      ctx.save();
      ctx.clip();
      const gx = -18 + glint * 36;
      ctx.strokeStyle = 'rgba(255,255,255,0.62)';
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
// Props & Comic VFX
// ─────────────────────────────────────────────────────────────────────────────

function drawShadow(ctx, rx = 31, ry = 5.8, alpha = 0.14, offsetX = 0) {
  ctx.save();
  ctx.fillStyle = `rgba(18, 22, 30, ${alpha})`;
  ctx.beginPath();
  ctx.ellipse(offsetX, 3.5, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawWiggleArcs(ctx, x, y, side = -1, scale = 1.0) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(side * scale, scale);
  configureInk(ctx, 3.3, MOTION_GRAY);
  ctx.beginPath();
  ctx.arc(10, 0, 11, Math.PI * 0.72, Math.PI * 1.28);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(12, 0, 19, Math.PI * 0.74, Math.PI * 1.26);
  ctx.stroke();
  ctx.restore();
}

function drawHeadFlower(ctx, x, y, sway = 0, scale = 1.0) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(sway);
  ctx.scale(scale, scale);

  configureInk(ctx, 3.2, INK);
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.quadraticCurveTo(1.5, -6.5, 0, -13);
  ctx.stroke();

  ctx.fillStyle = LEAF_GREEN;
  configureInk(ctx, 2.6, INK);
  for (const s of [-1, 1]) {
    ctx.beginPath();
    ctx.ellipse(s * 7.0, -4, 5.8, 3.1, s * -0.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }

  ctx.save();
  ctx.translate(0, -16.5);
  ctx.fillStyle = FLOWER_YELLOW;
  configureInk(ctx, 2.6, INK);
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2 - Math.PI / 2;
    ctx.beginPath();
    ctx.ellipse(Math.cos(a) * 6.5, Math.sin(a) * 6.5, 4.8, 4.1, a, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }
  ctx.fillStyle = '#FF9F43';
  ctx.beginPath();
  ctx.arc(0, 0, 3.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.restore();
  ctx.restore();
}

function drawNaganoThumbsUp(ctx, x, y, rot = 0, scale = 1.0) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot);
  ctx.scale(scale, scale);

  ctx.fillStyle = WHITE;
  configureInk(ctx, 4.6, INK);

  ctx.beginPath();
  ctx.moveTo(-11, 11);
  ctx.bezierCurveTo(-15, 4, -14, -7, -6, -9);
  ctx.bezierCurveTo(-7, -23, 5, -24, 5, -9);
  ctx.bezierCurveTo(15, -9, 15, 11, 5, 12);
  ctx.quadraticCurveTo(-3, 14, -11, 11);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  configureInk(ctx, 3.2, INK);
  ctx.beginPath();
  ctx.moveTo(4, -2); ctx.lineTo(11, -2);
  ctx.moveTo(4, 4);  ctx.lineTo(11, 4);
  ctx.stroke();
  ctx.restore();
}

function drawSparkle(ctx, x, y, size = 7, color = GOLD) {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = color;
  configureInk(ctx, 2.2, INK);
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
  configureInk(ctx, 2.6, INK);
  ctx.beginPath();
  ctx.moveTo(0, -9.5);
  ctx.bezierCurveTo(5.8, -1.5, 7.0, 5.0, 0, 8.2);
  ctx.bezierCurveTo(-7.0, 5.0, -5.8, -1.5, 0, -9.5);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = WHITE;
  ctx.beginPath();
  ctx.arc(-1.8, 2.0, 1.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawDustPuff(ctx, x, y, r = 5.0, alpha = 0.85) {
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.fillStyle = WHITE;
  configureInk(ctx, 2.5, MOTION_GRAY);
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.restore();
}

function drawLaptop(ctx, x, y, bounce = 0, glowPhase = 0) {
  ctx.save();
  ctx.translate(x, y + bounce);

  const glowR = 23 + Math.sin(glowPhase * Math.PI * 2) * 3;
  const grad = ctx.createRadialGradient(0, -18, 2, 0, -18, glowR);
  grad.addColorStop(0, 'rgba(108, 240, 174, 0.44)');
  grad.addColorStop(1, 'rgba(108, 240, 174, 0)');
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.arc(0, -18, glowR, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#F5F7FA';
  configureInk(ctx, 4.4, INK);
  ctx.beginPath();
  ctx.roundRect(-27, -27, 54, 30, 5.5);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#242933';
  ctx.beginPath();
  ctx.arc(0, -11, 5.2, 0, Math.PI * 2);
  ctx.arc(-4.0, -16.2, 2.1, 0, Math.PI * 2);
  ctx.arc(4.0, -16.2, 2.1, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#DFE5EE';
  ctx.beginPath();
  ctx.roundRect(-33, 1.5, 66, 8.2, 4);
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
// Core Standing Joke Bear Composer (Big Round Head + Narrow Compact Torso)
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
    shadowAlpha = 0.14,

    leanX = 0,
    slump = 0,
    leftGap = true,
    rightGap = true,
    seed = 1,

    // Tiny pom-pom tail nestled snugly on the narrower lower hip!
    showTail = true,
    tailSide = 1,
    tailY = -26,
    tailWag = 0,

    // Small cute ears perched on the lush round circle dome!
    earLX = -27.5, earLY = -128, earLRot = -0.38,
    earRX = 27.5,  earRY = -128, earRRot = 0.38,

    // Face clustered nicely in the upper-middle of the HUGE round balloon head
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

    // Compact close-set stubby feet matching the narrower lower torso!
    legL = [-15, -18, -20, -11, -17, -5, 7.2],
    legR = [15, -18, 20, -11, 17, -5, 7.2],
    legLFront = true,
    legRFront = true,

    // Cute short nimble arms attached at the inward cheek-to-torso pinch!
    armL = [-37, -50, -47, -42, -31, -40, 7.1],
    armR = [37, -50, 47, -42, 31, -40, 7.1],
    armLBehind = false,
    armRBehind = false,

    afterBear = null,
  } = opts;

  if (shadowAlpha > 0) {
    drawShadow(ctx, 31 * shadowScale, 5.8 * shadowScale, shadowAlpha, offsetX);
  }

  ctx.save();
  ctx.translate(offsetX, offsetY);
  if (flipX) ctx.scale(-1, 1);
  ctx.rotate(rot);
  ctx.scale(scaleX, scaleY);

  // Back limbs
  if (!legLFront && legL) drawNaganoLimb(ctx, legL[0], legL[1], legL[2], legL[3], legL[4], legL[5], { radius: legL[6], seed: seed + 10 });
  if (!legRFront && legR) drawNaganoLimb(ctx, legR[0], legR[1], legR[2], legR[3], legR[4], legR[5], { radius: legR[6], seed: seed + 11 });
  if (armLBehind && armL) drawNaganoLimb(ctx, armL[0], armL[1], armL[2], armL[3], armL[4], armL[5], { radius: armL[6], seed: seed + 12 });
  if (armRBehind && armR) drawNaganoLimb(ctx, armR[0], armR[1], armR[2], armR[3], armR[4], armR[5], { radius: armR[6], seed: seed + 13 });

  // Tiny pom-pom tail tucked onto the narrower lower hip!
  if (showTail) {
    drawPomTail(ctx, tailSide * 38, tailY + tailWag, 7.4, tailSide, seed + 5);
  }

  // Ears perched on top of giant circular dome
  drawEar(ctx, earLX + leanX * 0.96, earLY + slump * 10, earLRot, 8.0, 9.0, seed + 2);
  drawEar(ctx, earRX + leanX * 0.96, earRY + slump * 10, earRRot, 8.0, 9.0, seed + 3);

  // Accurate top-heavy round-head + narrower-torso body
  drawStandingNaganoBody(ctx, { leanX, slump, leftGap, rightGap, seed });

  // Front legs
  if (legLFront && legL) drawNaganoLimb(ctx, legL[0], legL[1], legL[2], legL[3], legL[4], legL[5], { radius: legL[6], seed: seed + 10 });
  if (legRFront && legR) drawNaganoLimb(ctx, legR[0], legR[1], legR[2], legR[3], legR[4], legR[5], { radius: legR[6], seed: seed + 11 });

  // Face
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

  // Front arms
  if (!armLBehind && armL) drawNaganoLimb(ctx, armL[0], armL[1], armL[2], armL[3], armL[4], armL[5], { radius: armL[6], seed: seed + 12 });
  if (!armRBehind && armR) drawNaganoLimb(ctx, armR[0], armR[1], armR[2], armR[3], armR[4], armR[5], { radius: armR[6], seed: seed + 13 });

  if (afterBear) afterBear(ctx);

  ctx.restore();
}

// ─────────────────────────────────────────────────────────────────────────────
// Row-by-Row Choreography (73 Active Frames across 11 Codex v2 Rows)
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Row 0: IDLE (6 frames — plush round-head Joke Bear breathing, tail wag, `(( ))` wiggle & blink)
 */
function renderIdle(ctx, col) {
  const t = (col / 6) * Math.PI * 2;
  const breath = Math.sin(t);
  const wiggle = col === 2 ? -0.052 : col === 3 ? 0.052 : 0;
  const leanX = col === 2 ? -2.8 : col === 3 ? 2.8 : 0;
  const showWiggle = col === 2 || col === 3;

  drawStandingBear(ctx, {
    rot: wiggle,
    leanX,
    scaleX: 1 - breath * 0.020,
    scaleY: 1 + breath * 0.024,
    shadowScale: 1 - breath * 0.025,
    tailWag: Math.sin(t * 2) * 2.2,
    earLRot: -0.38 + wiggle * 0.8,
    earRRot: 0.38 + wiggle * 0.8,
    eyeMode: col === 5 ? 'blink' : 'dot',
    mouth: 'w',
    seed: 10 + col * 0.1,
    armL: [-37, -50, -47, -42 + breath * 1.8, -28, -40 + breath * 1.8, 7.1],
    armR: [37, -50, 47, -42 - breath * 1.8, 28, -40 - breath * 1.8, 7.1],
    legL: [-15, -18, -20, -11, -17, -5, 7.2],
    legR: [15, -18, 20, -11, 17, -5, 7.2],
    afterBear: (c) => {
      if (showWiggle) {
        drawWiggleArcs(c, -66, -84, -1, 0.90);
        drawWiggleArcs(c, 66, -84, 1, 0.90);
      }
    },
  });
}

/**
 * Row 1 & Row 2: RUNNING-RIGHT & RUNNING-LEFT (8 frames each — Upload 1 iconic sunglasses strut!)
 */
function renderRunningStride(ctx, col, facingLeft = false) {
  const phase = (col / 8) * Math.PI * 2;
  const stride = Math.sin(phase);
  const strideCos = Math.cos(phase);
  const air = Math.abs(Math.sin(phase));
  const bounce = -air * 11.0 - 2.0;
  const bodyTilt = 0.13 + air * 0.042;

  const armLTipX = -18 + stride * 12;
  const armLTipY = -42 - strideCos * 4.2;
  const armLCtrlX = -46 + stride * 5;
  const armLCtrlY = -43 + strideCos * 2.8;

  const armRTipX = 43 - stride * 9;
  const armRTipY = -39 + strideCos * 6.0;
  const armRCtrlX = 52 - stride * 5;
  const armRCtrlY = -48 + strideCos * 2.8;

  const legLSwing = stride * 16;
  const legLLift = Math.max(0, -strideCos) * 9.0 + (stride < 0 ? 2 : 0);
  const legRSwing = -stride * 16;
  const legRLift = Math.max(0, strideCos) * 9.0 + (stride > 0 ? 2 : 0);

  const showDust = col === 1 || col === 2 || col === 5 || col === 6;
  const dustAge = (col === 2 || col === 6) ? 1 : 0;

  if (showDust) {
    const dir = facingLeft ? 1 : -1;
    drawDustPuff(ctx, dir * (35 + dustAge * 13), -8 - dustAge * 6, 5.2 - dustAge * 1.4, 0.85 - dustAge * 0.32);
    if (dustAge === 1) drawDustPuff(ctx, dir * 26, -4, 3.3, 0.58);
  }

  drawStandingBear(ctx, {
    flipX: facingLeft,
    offsetY: bounce,
    rot: bodyTilt,
    scaleX: 1.03 - air * 0.055,
    scaleY: 0.97 + air * 0.055,
    shadowScale: 0.96 - air * 0.16,
    shadowAlpha: 0.15 - air * 0.04,
    leanX: 4.5,
    tailSide: -1,
    tailY: -28,
    tailWag: -stride * 2.8,
    faceX: 8,
    faceY: -96,
    yaw: 0.44,
    sunglasses: true,
    shadesTilt: -0.04,
    shadesGlint: col === 3 ? 0.48 : -1,
    earLX: -24.5, earLY: -127, earLRot: -0.44 - air * 0.08,
    earRX: 28.5,  earRY: -128, earRRot: 0.36 + air * 0.08,
    mouth: 'w',
    seed: 20 + col * 0.1,
    armL: [-36, -50, armLCtrlX, armLCtrlY, armLTipX, armLTipY, 7.2],
    armR: [36, -49, armRCtrlX, armRCtrlY, armRTipX, armRTipY, 7.2],
    legL: [-10, -18, -14 + legLSwing * 0.6, -11 - legLLift * 0.4, -10 + legLSwing, -6.5 - legLLift, 7.3],
    legR: [12, -18, 16 + legRSwing * 0.6, -11 - legRLift * 0.4, 17 + legRSwing, -6.5 - legRLift, 7.3],
    legLFront: stride > 0,
    legRFront: stride <= 0,
  });
}

/**
 * Row 3: WAVING (4 frames — joyful blushing wave + open U-laugh + sparkles)
 */
function renderWaving(ctx, col) {
  const waveAngles = [-0.52, 0.22, 0.72, 0.06];
  const w = waveAngles[col];
  const tilt = w * 0.095;
  const bob = col % 2 === 1 ? -3.8 : 0;

  const tipX = 56 + Math.sin(w) * 13;
  const tipY = -98 - Math.cos(w) * 10;
  const ctrlX = 52 + Math.sin(w) * 4;
  const ctrlY = -68;

  drawStandingBear(ctx, {
    offsetY: bob,
    rot: tilt * 0.55,
    scaleX: col % 2 === 1 ? 0.98 : 1.02,
    scaleY: col % 2 === 1 ? 1.03 : 0.98,
    tailSide: -1,
    tailWag: w * 3.5,
    earLRot: -0.40 + tilt,
    earRRot: 0.40 + tilt,
    eyeMode: col === 1 || col === 2 ? 'happy' : 'dot',
    mouth: col === 1 || col === 2 ? 'open_u' : 'w',
    blush: true,
    seed: 30 + col * 0.1,
    armL: [-37, -50, -46, -42, -23, -41, 7.1],
    armR: [36, -53, ctrlX, ctrlY, tipX, tipY, 7.3],
    legL: [-15, -18, -20, -11, -17, -5, 7.2],
    legR: [15, -18, 20, -11, 17, -5, 7.2],
    afterBear: (c) => {
      configureInk(c, 3.0, MOTION_GRAY);
      if (col === 0 || col === 2) {
        c.beginPath();
        c.arc(tipX + 10, tipY + 2, 9.0, -0.7, 0.7);
        c.stroke();
      } else {
        c.beginPath();
        c.arc(tipX - 9, tipY - 4, 9.0, Math.PI - 0.8, Math.PI + 0.4);
        c.stroke();
      }
      if (col === 1 || col === 2) {
        drawSparkle(c, -56, -126, 7.0, GOLD);
        drawSparkle(c, -66, -94, 4.8, PINK_STAR);
      }
    },
  });
}

/**
 * Row 4: JUMPING (5 frames — joyful head-flower celebration jump with clean headroom!)
 */
function renderJumping(ctx, col) {
  const frames = [
    {
      offsetY: 0, scaleX: 1.12, scaleY: 0.86, shadowScale: 1.12, shadowAlpha: 0.17,
      armL: [-37, -49, -50, -40, -45, -29, 7.1],
      armR: [37, -49, 50, -40, 45, -29, 7.1],
      legL: [-16, -17, -23, -10, -21, -5, 7.2],
      legR: [16, -17, 23, -10, 21, -5, 7.2],
      eyeMode: 'dot', mouth: 'w', blush: false, flower: 0.0,
    },
    {
      offsetY: -12, scaleX: 0.92, scaleY: 1.08, shadowScale: 0.80, shadowAlpha: 0.11,
      armL: [-36, -54, -52, -74, -55, -94, 7.2],
      armR: [36, -54, 52, -74, 55, -94, 7.2],
      legL: [-14, -18, -16, -7, -14, 1, 7.1],
      legR: [14, -18, 16, -7, 14, 1, 7.1],
      eyeMode: 'dot', mouth: 'open_u', blush: true, flower: 0.62, launchDust: true,
    },
    {
      offsetY: -19, scaleX: 1.02, scaleY: 0.98, shadowScale: 0.64, shadowAlpha: 0.08,
      armL: [-36, -56, -56, -74, -64, -91, 7.4],
      armR: [36, -56, 56, -74, 64, -91, 7.4],
      legL: [-16, -18, -28, -12, -34, -6, 7.2],
      legR: [16, -18, 28, -12, 34, -6, 7.2],
      eyeMode: 'happy', mouth: 'open_u', blush: true, flower: 0.92, sparkles: true,
    },
    {
      offsetY: -12, scaleX: 0.94, scaleY: 1.06, shadowScale: 0.84, shadowAlpha: 0.12,
      armL: [-37, -52, -54, -60, -56, -70, 7.2],
      armR: [37, -52, 54, -60, 56, -70, 7.2],
      legL: [-14, -18, -17, -7, -15, 0, 7.1],
      legR: [14, -18, 17, -7, 15, 0, 7.1],
      eyeMode: 'dot', mouth: 'open_u', blush: true, flower: 0.76,
    },
    {
      offsetY: 0, scaleX: 1.09, scaleY: 0.90, shadowScale: 1.08, shadowAlpha: 0.16,
      armL: [-37, -49, -49, -42, -36, -35, 7.1],
      armR: [37, -49, 49, -42, 36, -35, 7.1],
      legL: [-16, -17, -22, -10, -19, -5, 7.2],
      legR: [16, -17, 22, -10, 19, -5, 7.2],
      eyeMode: 'dot', mouth: 'w', blush: true, flower: 0.45, landDust: true,
    },
  ];

  const f = frames[col];
  if (f.landDust) {
    drawDustPuff(ctx, -38, -5, 4.4, 0.72);
    drawDustPuff(ctx, 38, -5, 4.4, 0.72);
  }
  if (f.launchDust) {
    drawDustPuff(ctx, -18, -4, 4.0, 0.62);
    drawDustPuff(ctx, 18, -4, 4.0, 0.62);
  }

  drawStandingBear(ctx, {
    ...f,
    seed: 40 + col * 0.1,
    afterBear: (c) => {
      if (f.flower > 0) {
        drawHeadFlower(c, 0, -133, col === 2 ? 0.06 : -0.05, f.flower);
      }
      if (f.sparkles) {
        drawSparkle(c, -62, -126, 7.0, GOLD);
        drawSparkle(c, 62, -122, 6.0, PINK_STAR);
        drawSparkle(c, 48, -144, 4.6, GOLD);
      }
    },
  });
}

/**
 * Row 5: FAILED (8 frames — shocked blue dread -> iconic Nagano crying bear in dark puddle!)
 */
function renderFailed(ctx, col) {
  if (col <= 1) {
    const jolt = col === 0 ? -7 : -1;
    drawStandingBear(ctx, {
      offsetY: jolt,
      rot: col === 0 ? -0.04 : 0.04,
      scaleX: col === 0 ? 0.95 : 1.05,
      scaleY: col === 0 ? 1.06 : 0.94,
      eyeMode: 'shock',
      mouth: col === 0 ? 'o' : 'wobbly',
      seed: 50 + col,
      armL: [-37, -53, -54, -64, -55, -78, 7.2],
      armR: [37, -53, 54, -64, 55, -78, 7.2],
      afterBear: (c) => {
        c.fillStyle = GLOOM_BLUE;
        c.beginPath();
        c.ellipse(6, -110, 22, 16, 0, 0, Math.PI * 2);
        c.fill();
        configureInk(c, 2.8, '#5E7AA3');
        for (let i = 0; i < 4; i++) {
          c_line(c, -4 + i * 7, -125, -4 + i * 7, -104);
        }
        drawSweatdrop(c, -57, -106 + col * 8, 0.92);
        if (col === 0) {
          configureInk(c, 3.4, '#EA5455');
          c_line(c, -50, -133, -58, -143);
          c_line(c, 50, -133, 58, -143);
        }
      },
    });
    return;
  }

  // Frames 2–7: Iconic sitting crying Joke Bear (big round head + narrower tucked body in dark puddle!)
  const cIdx = col - 2;
  const shiverX = cIdx % 2 === 0 ? -1.4 : 1.4;
  const sobBob = Math.sin((cIdx / 6) * Math.PI * 2) * 2.0;
  const wipeOffset = Math.sin((cIdx / 6) * Math.PI * 2) * 5.2;

  ctx.save();
  ctx.fillStyle = '#0D1016';
  ctx.strokeStyle = 'rgba(122, 147, 184, 0.36)';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.ellipse(-12, -2, 50, 13, -0.06, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.translate(shiverX, sobBob * 0.5);
  ctx.scale(1.02 + sobBob * 0.01, 0.97 - sobBob * 0.014);

  drawPomTail(ctx, -38, -22, 7.2, -1, 55);
  drawEar(ctx, -27, -119, -0.46, 7.8, 8.8, 52);
  drawEar(ctx, 27, -119, 0.46, 7.8, 8.8, 53);

  // Big plush circular crying head curving inward into compact tucked-up seated lower body!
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
    ...sampleCubic([-42, -49], [-53, -61], [-53, -104], [-29, -120], 14),
    ...sampleCubic([-29, -120], [-12, -127], [12, -127], [29, -120], 10).slice(1),
    ...sampleCubic([29, -120], [53, -104], [53, -61], [41, -48], 14).slice(1),
  ];
  strokeHandInk(ctx, outer, { width: 5.6, wobble: 0.45, seed: 56 });

  const lower = sampleCubic([38, -41], [37, -15], [18, -4], [-25, -8], 14);
  strokeHandInk(ctx, lower, { width: 5.4, wobble: 0.40, seed: 57 });

  const leftHip = sampleQuad([-37, -42], [-40, -24], [-29, -9], 10);
  strokeHandInk(ctx, leftHip, { width: 5.4, wobble: 0.40, seed: 58 });

  // Tucked knees
  strokeHandInk(ctx, sampleQuad([-22, -32], [-10, -36], [-9, -13], 10), { width: 4.6, wobble: 0.3, seed: 59 });
  strokeHandInk(ctx, sampleQuad([2, -32], [11, -34], [11, -13], 10), { width: 4.6, wobble: 0.3, seed: 60 });

  drawNaganoFace(ctx, {
    fx: 0,
    fy: -90,
    eyeMode: 'cry',
    mouth: cIdx % 2 === 0 ? 'wobbly' : 'sad',
    tearPhase: (cIdx / 6) * Math.PI * 2,
  });

  drawNaganoLimb(ctx, -35, -48, -34, -30, -16, -30, { radius: 6.9, seed: 61 });
  drawNaganoLimb(ctx, 35, -48, 34, -67, 18, -83 + wipeOffset, { radius: 7.1, seed: 62 });

  const dropProgress = (cIdx % 3) / 2;
  drawSweatdrop(ctx, -18, -76 + dropProgress * 18, 0.44, 0.08);

  configureInk(ctx, 2.8, '#7A93B8');
  for (let i = 0; i < 3; i++) {
    c_line(ctx, 48 + i * 7, -120 + (i % 2) * 4, 48 + i * 7, -100 + (i % 2) * 4);
  }

  ctx.restore();
}

/**
 * Row 6: WAITING (6 frames — Sitting Joke Bear with big round head + cozy seated blob bottom)
 */
function renderWaiting(ctx, col) {
  const t = (col / 6) * Math.PI * 2;
  const breath = Math.sin(t);
  const tailWag = Math.sin(t * 2) * 2.0;

  drawShadow(ctx, 43, 7.0, 0.14, 3);

  ctx.save();
  ctx.scale(1 + breath * 0.016, 1 - breath * 0.018);

  drawPomTail(ctx, -40, -15 + tailWag, 7.4, -1, 66);
  drawEar(ctx, -27, -119 - breath * 2, -0.38, 8.0, 8.8, 67);
  drawEar(ctx, 23, -118 - breath * 2, 0.36, 8.0, 8.8, 68);

  drawSittingBlobBody(ctx, { breath, seed: 65 });

  drawNaganoLimb(ctx, 16, -11, 25, -10, 32, -6, { radius: 6.5, seed: 69 });
  drawNaganoLimb(ctx, 32, -11, 40, -10, 46, -6, { radius: 6.2, seed: 70 });
  drawNaganoLimb(ctx, -29, -46, -30, -31, -24, -23, { radius: 6.8, seed: 71 });

  drawNaganoFace(ctx, {
    fx: 2,
    fy: -92 - breath * 2,
    yaw: 0.15,
    eyeMode: col === 3 ? 'blink' : 'dot',
    mouth: 'w',
  });

  for (let i = 0; i < 3; i++) {
    const active = (col % 3) === i;
    const bx = 48 + i * 11;
    const by = -126 - (active ? 4.5 : 0);
    ctx.fillStyle = active ? INK : WHITE;
    configureInk(ctx, 2.5, INK);
    ctx.beginPath();
    ctx.arc(bx, by, active ? 3.8 : 3.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }

  ctx.restore();
}

/**
 * Row 7: RUNNING / WORKING (6 frames — big round head focused intently over bear-logo laptop!)
 */
function renderWorking(ctx, col) {
  const t = (col / 6) * Math.PI * 2;
  const bob = Math.abs(Math.sin(t * 2)) * 2.4;
  const leftType = col % 2 === 0 ? -5.0 : 1.5;
  const rightType = col % 2 === 1 ? -5.0 : 1.5;
  const nod = Math.sin(t) * 0.038;

  drawStandingBear(ctx, {
    offsetY: bob * 0.4,
    rot: nod,
    scaleX: 1.02,
    scaleY: 0.98,
    leanX: Math.sin(t) * 1.8,
    tailSide: -1,
    tailWag: Math.sin(t * 2) * 2.8,
    faceY: -99,
    eyeMode: 'focused',
    mouth: col % 3 === 0 ? 'o' : 'focused',
    seed: 75 + col * 0.1,
    legL: [-19, -17, -27, -10, -28, -5, 7.2],
    legR: [19, -17, 27, -10, 28, -5, 7.2],
    armL: [-37, -50, -45, -38, -20, -28 + leftType, 7.2],
    armR: [37, -50, 45, -38, 20, -28 + rightType, 7.2],
    afterBear: (c) => {
      drawLaptop(c, 0, -12, bob * 0.3, col / 6);

      configureInk(c, 2.8, MOTION_GRAY);
      if (col % 2 === 0) {
        c_line(c, -42, -37, -50, -42);
        c_line(c, -41, -28, -49, -28);
      } else {
        c_line(c, 42, -37, 50, -42);
        c_line(c, 41, -28, 49, -28);
      }

      if (col === 1 || col === 4) {
        drawSweatdrop(c, -58, -110, 0.78, -0.35);
        drawSparkle(c, 56, -128, 6.0, SCREEN_GLOW);
      } else if (col === 2 || col === 5) {
        drawSparkle(c, -56, -130, 5.2, GOLD);
      }
    },
  });
}

/**
 * Row 8: REVIEW (6 frames — Big round head + Nagano giant Thumbs-Up!)
 */
function renderReview(ctx, col) {
  const t = (col / 6) * Math.PI * 2;
  const pop = col >= 2 && col <= 4 ? -3.8 : 0;
  const thumbScale = col === 0 ? 0.85 : col === 1 ? 0.96 : col === 2 ? 1.10 : col === 3 ? 1.05 : 1.0;
  const thumbTilt = Math.sin(t) * 0.08;

  drawStandingBear(ctx, {
    offsetY: pop * 0.6,
    rot: col >= 2 && col <= 4 ? -0.036 : 0.018,
    scaleX: 1 - Math.sin(t) * 0.018,
    scaleY: 1 + Math.sin(t) * 0.022,
    tailSide: -1,
    tailWag: Math.sin(t * 2) * 2.8,
    eyeMode: col === 3 || col === 4 ? 'wink' : 'dot',
    mouth: col >= 2 && col <= 4 ? 'open_u' : 'w',
    blush: true,
    seed: 85 + col * 0.1,
    armL: [-37, -50, -48, -42, -29, -40, 7.1],
    armR: [36, -50, 48, -52, 50, -58, 7.1],
    legL: [-15, -18, -20, -11, -17, -5, 7.2],
    legR: [15, -18, 20, -11, 17, -5, 7.2],
    afterBear: (c) => {
      drawNaganoThumbsUp(c, 58, -62 + pop, -0.08 + thumbTilt, thumbScale);

      if (col >= 2 && col <= 5) {
        drawSparkle(c, 64, -98, col === 2 || col === 3 ? 7.6 : 5.6, GOLD);
        drawSparkle(c, -56, -126, col === 3 || col === 4 ? 6.4 : 4.8, PINK_STAR);
      }
    },
  });
}

/**
 * Row 9 & Row 10: 16-DIRECTION CURSOR LOOK (Codex v2 — 0° UP clockwise every 22.5°)
 */
function renderLookDirection(ctx, deg) {
  const rad = (deg * Math.PI) / 180;
  const dx = Math.sin(rad);
  const dy = -Math.cos(rad);

  const leanX = dx * 4.0;
  const faceX = dx * 20.0;
  const faceY = -100 + dy * 12.5;
  const yaw = dx * 0.78;

  const earShiftX = -dx * 4.6;
  const earShiftY = -dy * 4.4;
  const armShiftX = dx * 3.6;
  const armShiftY = dy * 2.2;

  const showTail = dx < 0.72;

  drawStandingBear(ctx, {
    leanX,
    rot: dx * 0.034,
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
    earLRot: -0.38 + dx * 0.09,
    earRX: 27.5 + earShiftX,
    earRY: -128 + earShiftY,
    earRRot: 0.38 + dx * 0.09,
    seed: 95,
    armL: [-37, -50, -47 + armShiftX * 0.6, -42 + armShiftY, -28 + armShiftX, -40 + armShiftY, 7.1],
    armR: [37, -50, 47 + armShiftX * 0.6, -42 + armShiftY, 28 + armShiftX, -40 + armShiftY, 7.1],
    legL: [-15, -18, -20, -11, -17, -5, 7.2],
    legR: [15, -18, 20, -11, 17, -5, 7.2],
  });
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

export function renderSpritesheet(targetCanvas, { supersample = 2 } = {}) {
  targetCanvas.width = SHEET_W;
  targetCanvas.height = SHEET_H;
  const outCtx = targetCanvas.getContext('2d', { alpha: true });
  outCtx.clearRect(0, 0, SHEET_W, SHEET_H);

  if (supersample > 1) {
    const hiCanvas = document.createElement('canvas');
    hiCanvas.width = CELL_W * supersample;
    hiCanvas.height = CELL_H * supersample;
    const hiCtx = hiCanvas.getContext('2d', { alpha: true });

    outCtx.imageSmoothingEnabled = true;
    outCtx.imageSmoothingQuality = 'high';

    for (let r = 0; r < ROWS; r++) {
      const frames = ROW_SPEC[r].frames;
      for (let c = 0; c < frames; c++) {
        hiCtx.clearRect(0, 0, hiCanvas.width, hiCanvas.height);
        hiCtx.save();
        hiCtx.scale(supersample, supersample);
        drawCell(hiCtx, r, c);
        hiCtx.restore();
        outCtx.drawImage(hiCanvas, 0, 0, hiCanvas.width, hiCanvas.height, c * CELL_W, r * CELL_H, CELL_W, CELL_H);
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
