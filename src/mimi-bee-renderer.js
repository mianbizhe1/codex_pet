/**
 * 小蜜蜂蜜蜜 (Mimi Bee / 奇迹蜜蜜) — Codex Desktop Pet v2 HD Renderer
 *
 * Authentically inspired by the beloved honey-bee IP (小蜜蜂蜜蜜):
 *   - Wide, squishy butter-yellow dumpling head with puffy chubby cheek bulges
 *   - Signature puffy scalloped cream-white cloud neck ruff / collar
 *   - Compact horizontally striped cocoa-brown & honey-yellow lower bee abdomen
 *   - Two tiny stubby outward-curving antennae + big soft coral-pink cheek blushes
 *   - Airy rounded double-loop white wings + tiny dark-brown stick legs & stubby paws
 *   - Warm cocoa-brown hand-drawn crayon-textured outlines (never harsh sterile black)
 *   - 4× supersampled crisp rendering inside strict Codex Pet v2 Atlas (1536 × 2288)
 *
 * Row Layout (73 active frames + 15 strictly transparent unused cells):
 *   Row 0  (6 frames):  idle            — squishy bounce, rapid micro wing flutter & blink
 *   Row 1  (8 frames):  running-right   — buzzing forward flight-dash right + pollen puffs
 *   Row 2  (8 frames):  running-left    — mirrored buzzing flight-dash left
 *   Row 3  (4 frames):  waving          — joyful "Yes!!" double-paw wave + sparkles
 *   Row 4  (5 frames):  jumping         — pancake crouch -> buzzing hover leap + 3 floating crayon hearts
 *   Row 5  (8 frames):  failed          — "!!" frazzled shock -> iconic watery-eyed sobbing Mimi
 *   Row 6  (6 frames):  waiting         — cozy burger-munching Mimi (nom-nom!) + floating red hearts
 *   Row 7  (6 frames):  running         — frantic worker-bee pounding honey-laptop + buzzing wings
 *   Row 8  (6 frames):  review          — beaming `> <` Mimi lifting a gleaming golden star!
 *   Row 9  (8 frames):  look-1          — 0°..157.5° clockwise 3D cursor gaze
 *   Row 10 (8 frames):  look-2          — 180°..337.5° clockwise 3D cursor gaze
 */

export const CELL_W = 192;
export const CELL_H = 208;
export const COLS = 8;
export const ROWS = 11;
export const SHEET_W = CELL_W * COLS; // 1536
export const SHEET_H = CELL_H * ROWS; // 2288

export const ROW_SPEC = [
  { row: 0,  name: 'idle',          frames: 6, fps: 7,  loop: true,  label: 'Idle (Flutter)' },
  { row: 1,  name: 'running-right', frames: 8, fps: 12, loop: true,  label: 'Buzz Right' },
  { row: 2,  name: 'running-left',  frames: 8, fps: 12, loop: true,  label: 'Buzz Left' },
  { row: 3,  name: 'waving',        frames: 4, fps: 8,  loop: true,  label: 'Waving (Yes!!)' },
  { row: 4,  name: 'jumping',       frames: 5, fps: 9,  loop: false, label: 'Jump (Hearts)' },
  { row: 5,  name: 'failed',        frames: 8, fps: 7,  loop: true,  label: 'Failed (Crying)' },
  { row: 6,  name: 'waiting',       frames: 6, fps: 6,  loop: true,  label: 'Waiting (Burger)' },
  { row: 7,  name: 'running',       frames: 6, fps: 11, loop: true,  label: 'Working (Coding)' },
  { row: 8,  name: 'review',        frames: 6, fps: 7,  loop: true,  label: 'Review (Star)' },
  { row: 9,  name: 'look-1',        frames: 8, fps: 4,  loop: true,  label: 'Look 0°–157.5°' },
  { row: 10, name: 'look-2',        frames: 8, fps: 4,  loop: true,  label: 'Look 180°–337.5°' },
];

// Authentic warm pastel & crayon-cocoa palette of 小蜜蜂蜜蜜
const OUTLINE = '#4B3423';
const OUTLINE_SOFT = '#6B4F3B';
const STRIPE_DARK = '#362317';
const YELLOW_TOP = '#FFE58A';
const YELLOW_MID = '#FFD56A';
const YELLOW_LOW = '#F5BA4E';
const CREAM_WHITE = '#FFFDF7';
const CREAM_SHADE = '#F2E5CE';
const WING_FILL = 'rgba(255, 253, 248, 0.90)';
const WING_STROKE = '#7A6352';
const BLUSH_INNER = 'rgba(255, 118, 102, 0.78)';
const BLUSH_MID = 'rgba(255, 146, 124, 0.42)';
const HEART_RED = '#E2554C';
const TEAR_CYAN = '#8AD6FF';
const STAR_GOLD = '#FFD84D';
const SPARKLE_PINK = '#FFA0C8';
const MOTION_WARM = '#8C7563';

const ANCHOR_X = 96;
const BASELINE_Y = 192;
const CHARACTER_SCALE = 1.15;

// ─────────────────────────────────────────────────────────────────────────────
// Deterministic Warm Crayon / Pastel-Pencil Brush Engine
// ─────────────────────────────────────────────────────────────────────────────

function hash01(n) {
  const s = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return s - Math.floor(s);
}

function configureBrown(ctx, width = 4.6, color = OUTLINE) {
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

/**
 * Draw a warm cocoa-brown crayon stroke:
 *   1. Solid organic-width core ribbon (stays super crisp at small desktop pet size!)
 *   2. Fine deterministic chalk-tooth speckles tightly hugging the ribbon edge
 *      so it unmistakably captures 小蜜蜂蜜蜜's cozy crayon-book art style!
 */
function strokeCrayon(ctx, pts, {
  width = 5.0,
  color = OUTLINE,
  wobble = 0.42,
  grain = 0.85,
  seed = 1,
  closed = false,
} = {}) {
  if (pts.length < 2) return;

  const n = pts.length;
  const organic = pts.map((p, i) => {
    const u = i / (n - 1);
    const w = closed ? 1.0 : Math.sin(u * Math.PI);
    const dx = Math.sin(u * 13.1 + seed * 2.3) * wobble * w;
    const dy = Math.cos(u * 11.7 + seed * 3.1) * wobble * w;
    return [p[0] + dx, p[1] + dy];
  });

  // 1. Crisp core crayon ribbon
  ctx.save();
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.beginPath();
  ctx.moveTo(organic[0][0], organic[0][1]);
  for (let i = 1; i < n; i++) ctx.lineTo(organic[i][0], organic[i][1]);
  if (closed) ctx.closePath();
  ctx.stroke();

  // 2. Subtle warm crayon dry-brush tooth along path edges
  if (grain > 0) {
    ctx.fillStyle = color;
    for (let i = 0; i < n - 1; i++) {
      const p0 = organic[i];
      const p1 = organic[i + 1];
      const segLen = Math.hypot(p1[0] - p0[0], p1[1] - p0[1]);
      const dabs = Math.max(1, Math.round(segLen / 2.2));
      for (let d = 0; d < dabs; d++) {
        const f = d / dabs;
        const bx = p0[0] + (p1[0] - p0[0]) * f;
        const by = p0[1] + (p1[1] - p0[1]) * f;
        const k = i * 31 + d * 13 + seed * 97;
        const ox = (hash01(k) - 0.5) * width * 0.62 * grain;
        const oy = (hash01(k + 7) - 0.5) * width * 0.62 * grain;
        const r = (0.75 + hash01(k + 19) * 0.95) * (width / 5.0);
        ctx.globalAlpha = 0.52 + hash01(k + 29) * 0.36;
        ctx.beginPath();
        ctx.arc(bx + ox, by + oy, r, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }
  ctx.restore();
}

// ─────────────────────────────────────────────────────────────────────────────
// 小蜜蜂蜜蜜 Core Anatomy Components
// ─────────────────────────────────────────────────────────────────────────────

function drawShadow(ctx, rx = 38, ry = 5.6, alpha = 0.14, offsetX = 0) {
  ctx.save();
  ctx.fillStyle = `rgba(54, 35, 23, ${alpha})`;
  ctx.beginPath();
  ctx.ellipse(offsetX, 2.5, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

/**
 * Tiny dark-brown stick legs with adorable small rounded feet!
 */
function drawStickLeg(ctx, x0, y0, x1, y1, footDir = 1, seed = 1) {
  const mx = (x0 + x1) * 0.5;
  const my = (y0 + y1) * 0.5;
  const pts = sampleQuad([x0, y0], [mx, my + 1], [x1, y1], 8);
  strokeCrayon(ctx, pts, { width: 4.5, color: OUTLINE, wobble: 0.25, grain: 0.65, seed });
  // Tiny outward stubby foot toe
  const toe = [[x1, y1], [x1 + footDir * 4.5, y1 + 0.5]];
  strokeCrayon(ctx, toe, { width: 4.4, color: OUTLINE, wobble: 0.1, grain: 0.5, seed: seed + 3 });
}

/**
 * Cute tiny rounded translucent white double-loop bee wing (`B`-lobe silhouette!)
 */
function drawBeeWing(ctx, x, y, side = 1, flapRad = 0, scale = 1.0, blur = false) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(side * scale, scale);
  ctx.rotate(flapRad);

  if (blur) {
    // High-speed buzz motion ghost wing!
    ctx.save();
    ctx.rotate(-0.32);
    ctx.globalAlpha = 0.38;
    ctx.fillStyle = CREAM_WHITE;
    ctx.beginPath();
    ctx.ellipse(12, -3, 13, 8.5, -0.22, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // Upper larger teardrop lobe + lower small lobe (iconic Mimi wing!)
  ctx.fillStyle = WING_FILL;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.bezierCurveTo(6, -15, 25, -15, 26, -2);
  ctx.bezierCurveTo(26, 4, 20, 6, 17, 6);
  ctx.bezierCurveTo(23, 11, 18, 20, 9, 17);
  ctx.bezierCurveTo(3, 15, 0, 9, 0, 0);
  ctx.closePath();
  ctx.fill();

  // Sketchy soft brown wing outline
  const pts = [
    ...sampleCubic([0, -1], [6, -15], [25, -15], [26, -2], 14),
    ...sampleQuad([26, -2], [25, 5], [16, 6], 6).slice(1),
    ...sampleCubic([16, 6], [23, 11], [18, 20], [9, 17], 10).slice(1),
    ...sampleQuad([9, 17], [3, 14], [0, 6], 6).slice(1),
  ];
  strokeCrayon(ctx, pts, { width: 3.4, color: WING_STROKE, wobble: 0.25, grain: 0.55, seed: side > 0 ? 11 : 12 });
  ctx.restore();
}

/**
 * Tiny sharp-cute dark-brown bee stinger peeking at rear during flight/side runs!
 */
function drawTinyStinger(ctx, x, y, rot = 0) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot);
  ctx.fillStyle = STRIPE_DARK;
  ctx.beginPath();
  ctx.moveTo(0, -4);
  ctx.lineTo(-9, 1);
  ctx.lineTo(0, 5);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

/**
 * Compact rounded horizontally-striped bee abdomen below the white cloud collar!
 * Classic 2 bold dark-cocoa bands alternating with warm honey yellow.
 */
function drawStripedAbdomen(ctx, {
  cx = 0,
  topY = -48,
  botY = -12,
  rx = 46,
  seed = 20,
} = {}) {
  ctx.save();
  ctx.translate(cx, 0);

  // Rounded squat bowl path
  const makePath = () => {
    ctx.beginPath();
    ctx.moveTo(-rx, topY);
    ctx.bezierCurveTo(-rx - 1, botY - 8, -rx * 0.65, botY + 1, 0, botY + 1);
    ctx.bezierCurveTo(rx * 0.65, botY + 1, rx + 1, botY - 8, rx, topY);
    ctx.closePath();
  };

  // Fill honey-yellow base and clip horizontal dark-brown bee stripes inside!
  ctx.save();
  makePath();
  ctx.fillStyle = YELLOW_MID;
  ctx.fill();
  ctx.clip();

  // Stripe 1: bold dark cocoa band right beneath the white cloud collar
  ctx.fillStyle = STRIPE_DARK;
  ctx.beginPath();
  ctx.moveTo(-rx - 6, topY - 4);
  ctx.lineTo(rx + 6, topY - 4);
  ctx.lineTo(rx + 6, topY + 14.5);
  ctx.quadraticCurveTo(0, topY + 18.5, -rx - 6, topY + 14.5);
  ctx.closePath();
  ctx.fill();

  // Stripe 2: bold dark cocoa band curving along the lower belly
  ctx.beginPath();
  ctx.moveTo(-rx - 6, botY - 10);
  ctx.quadraticCurveTo(0, botY - 5.5, rx + 6, botY - 10);
  ctx.lineTo(rx + 6, botY + 8);
  ctx.lineTo(-rx - 6, botY + 8);
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  // Crayon-brown outer bowl contour
  const bowlPts = [
    ...sampleCubic([-rx, topY], [-rx - 1, botY - 8], [-rx * 0.65, botY + 1], [0, botY + 1], 16),
    ...sampleCubic([0, botY + 1], [rx * 0.65, botY + 1], [rx + 1, botY - 8], [rx, topY], 16).slice(1),
  ];
  strokeCrayon(ctx, bowlPts, { width: 4.9, color: OUTLINE, wobble: 0.38, grain: 0.78, seed });

  ctx.restore();
}

/**
 * Signature puffy scalloped cream-white cloud neck ruff / collar (`☁`)!
 * Wraps seamlessly between the giant butter-yellow dumpling head and striped abdomen.
 */
function drawCloudCollar(ctx, {
  cx = 0,
  y = -48,
  halfW = 50,
  puffH = 12,
  seed = 30,
} = {}) {
  ctx.save();
  ctx.translate(cx, y);

  // Build scalloped 4-puff cloud silhouette
  const buildCloud = () => {
    ctx.beginPath();
    ctx.moveTo(-halfW, -3);
    ctx.quadraticCurveTo(-halfW * 0.5, -8, 0, -7);
    ctx.quadraticCurveTo(halfW * 0.5, -8, halfW, -3);
    // Right rounded edge puff
    ctx.bezierCurveTo(halfW + 6, 1, halfW + 4, puffH + 1, halfW * 0.62, puffH + 1);
    // Bottom scalloped puffs (right-mid -> center -> left-mid -> left)
    ctx.quadraticCurveTo(halfW * 0.34, puffH + 6, halfW * 0.14, puffH + 1);
    ctx.quadraticCurveTo(0, puffH + 6.5, -halfW * 0.16, puffH + 1);
    ctx.quadraticCurveTo(-halfW * 0.38, puffH + 6, -halfW * 0.64, puffH + 1);
    ctx.bezierCurveTo(-halfW - 4, puffH + 1, -halfW - 6, 1, -halfW, -3);
    ctx.closePath();
  };

  buildCloud();
  ctx.fillStyle = CREAM_WHITE;
  ctx.fill();

  // Subtle cozy warm-cream underside shading along bottom scallops
  ctx.save();
  buildCloud();
  ctx.clip();
  ctx.fillStyle = CREAM_SHADE;
  ctx.fillRect(-halfW - 10, puffH - 3.5, (halfW + 10) * 2, 14);
  ctx.restore();

  // Crayon-textured outline along the scalloped bottom & sides (top covered by plump yellow head!)
  const collarPts = [
    ...sampleCubic([-halfW, -2], [-halfW - 6, 1], [-halfW - 4, puffH + 1], [-halfW * 0.64, puffH + 1], 10),
    ...sampleQuad([-halfW * 0.64, puffH + 1], [-halfW * 0.38, puffH + 6], [-halfW * 0.16, puffH + 1], 8).slice(1),
    ...sampleQuad([-halfW * 0.16, puffH + 1], [0, puffH + 6.5], [halfW * 0.14, puffH + 1], 8).slice(1),
    ...sampleQuad([halfW * 0.14, puffH + 1], [halfW * 0.34, puffH + 6], [halfW * 0.62, puffH + 1], 8).slice(1),
    ...sampleCubic([halfW * 0.62, puffH + 1], [halfW + 4, puffH + 1], [halfW + 6, 1], [halfW, -2], 10).slice(1),
  ];
  strokeCrayon(ctx, collarPts, { width: 4.5, color: OUTLINE, wobble: 0.32, grain: 0.75, seed });

  ctx.restore();
}

/**
 * Signature HUGE wide butter-yellow mochi dumpling head with puffy chubby cheek bulges!
 * Directly matches User Upload 1, User Upload 2, `step_6_shot_1.png`, and `step_8.png`!
 */
function drawMimiHead(ctx, {
  cx = 0,
  topY = -126,
  botY = -48,
  cheekW = 62,      // super wide, squishy chubby mochi cheeks!
  cheekBulgeL = 0,  // extra cheek puff (e.g. when chewing burger!)
  cheekBulgeR = 0,
  antennaL = 0,     // antenna wiggle offset
  antennaR = 0,
  frazzled = false, // spiky shocked hair in Row 5 col 0!
  seed = 10,
} = {}) {
  const midY = (topY + botY) * 0.5 + 8;
  const wL = cheekW + cheekBulgeL;
  const wR = cheekW + cheekBulgeR;

  ctx.save();
  ctx.translate(cx, 0);

  // Two super-short, stubby adorable brown antennae sitting on top of the golden crown!
  const antLBase = [-16, topY + 2.5];
  const antRBase = [16, topY + 2.5];
  if (!frazzled) {
    strokeCrayon(ctx, sampleQuad(antLBase, [-18 + antennaL * 0.7, topY - 3.5], [-21 + antennaL * 0.7, topY - 6.5], 8), {
      width: 4.8, color: OUTLINE, wobble: 0.18, grain: 0.65, seed: seed + 1,
    });
    strokeCrayon(ctx, sampleQuad(antRBase, [18 + antennaR * 0.7, topY - 3.5], [21 + antennaR * 0.7, topY - 6.5], 8), {
      width: 4.8, color: OUTLINE, wobble: 0.18, grain: 0.65, seed: seed + 2,
    });
  } else {
    // Frazzled spiky panic tufts!
    for (const [x0, y0, x1, y1] of [
      [-18, topY + 2, -26, topY - 8],
      [-5, topY, -8, topY - 10],
      [7, topY, 10, topY - 10],
      [19, topY + 2, 27, topY - 8],
    ]) {
      strokeCrayon(ctx, [[x0, y0], [x1, y1]], { width: 4.3, color: OUTLINE, wobble: 0.2, grain: 0.5, seed });
    }
  }

  // Plump golden dumpling head with iconic soft chubby-cheek silhouette!
  const makeHead = () => {
    ctx.beginPath();
    ctx.moveTo(0, topY);
    // Soft rounded bun forehead curving down to upper temple, then swelling into puffy cheek!
    ctx.bezierCurveTo(32, topY, wR - 2, topY + 15, wR - 1, midY - 11);
    ctx.bezierCurveTo(wR + 4, midY - 1, wR + 3, botY - 5, wR * 0.70, botY + 3.5);
    ctx.quadraticCurveTo(wR * 0.35, botY + 6, 0, botY + 4.5);
    ctx.quadraticCurveTo(-wL * 0.35, botY + 6, -wL * 0.70, botY + 3.5);
    ctx.bezierCurveTo(-wL - 3, botY - 5, -wL - 4, midY - 1, -wL + 1, midY - 11);
    ctx.bezierCurveTo(-wL + 2, topY + 15, -32, topY, 0, topY);
    ctx.closePath();
  };

  // Warm honey-butter vertical gradient fill (bright buttery crown -> warm honey underside)
  const grad = ctx.createLinearGradient(0, topY, 0, botY + 6);
  grad.addColorStop(0.0, YELLOW_TOP);
  grad.addColorStop(0.62, YELLOW_MID);
  grad.addColorStop(1.0, YELLOW_LOW);

  makeHead();
  ctx.fillStyle = grad;
  ctx.fill();

  // Warm crayon-textured outline around the entire golden dumpling head
  const headPts = [
    ...sampleCubic([0, topY], [32, topY], [wR - 2, topY + 15], [wR - 1, midY - 11], 18),
    ...sampleCubic([wR - 1, midY - 11], [wR + 4, midY - 1], [wR + 3, botY - 5], [wR * 0.70, botY + 3.5], 16).slice(1),
    ...sampleQuad([wR * 0.70, botY + 3.5], [wR * 0.35, botY + 6], [0, botY + 4.5], 10).slice(1),
    ...sampleQuad([0, botY + 4.5], [-wL * 0.35, botY + 6], [-wL * 0.70, botY + 3.5], 10).slice(1),
    ...sampleCubic([-wL * 0.70, botY + 3.5], [-wL - 3, botY - 5], [-wL - 4, midY - 1], [-wL + 1, midY - 11], 16).slice(1),
    ...sampleCubic([-wL + 1, midY - 11], [-wL + 2, topY + 15], [-32, topY], [0, topY], 18).slice(1),
  ];
  strokeCrayon(ctx, headPts, { width: 5.2, color: OUTLINE, wobble: 0.38, grain: 0.88, seed, closed: true });

  ctx.restore();
}

/**
 * Big glowing soft coral-pink circular blushes + wide-set cute eyes & expressive mouth!
 */
function drawMimiFace(ctx, {
  fx = 0,
  fy = -88,
  yaw = 0,          // -1 (left) .. +1 (right)
  eyeMode = 'dot',  // 'dot' | 'blink' | 'happy' | 'squeeze' | 'cry' | 'shock' | 'focused' | 'wink'
  mouth = 'w',      // 'w' | 'laugh' | 'cry' | 'o' | 'pout' | 'focused' | 'munch' | 'none'
  blushIntensity = 1.0,
  tearPhase = 0,
} = {}) {
  ctx.save();
  ctx.translate(fx, fy);

  // 1. Giant soft radial-gradient coral-pink blushes (permanent signature of 小蜜蜂蜜蜜!)
  const blushSpread = 34 * (1 - Math.abs(yaw) * 0.14);
  for (const side of [-1, 1]) {
    const bx = side * blushSpread + yaw * 2;
    const by = 11.5;
    const brx = 17.5 * (side * yaw < 0 ? 0.82 : 1.04);
    const bry = 14.0;
    ctx.save();
    ctx.translate(bx, by);
    ctx.scale(1, bry / brx);
    const g = ctx.createRadialGradient(0, 0, 1, 0, 0, brx);
    g.addColorStop(0.0, `rgba(255, 114, 98, ${0.76 * blushIntensity})`);
    g.addColorStop(0.55, `rgba(255, 146, 122, ${0.42 * blushIntensity})`);
    g.addColorStop(1.0, 'rgba(255, 165, 140, 0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(0, 0, brx, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // 2. Wide-set expressive eyes
  const eyeSp = 19.5 * (1 - Math.abs(yaw) * 0.18);
  const lx = -eyeSp;
  const rx = +eyeSp;

  if (eyeMode === 'dot') {
    ctx.fillStyle = OUTLINE;
    ctx.beginPath();
    ctx.ellipse(lx, 0, 3.6, 3.3, -0.1, 0, Math.PI * 2);
    ctx.ellipse(rx, 0, 3.6, 3.3, 0.1, 0, Math.PI * 2);
    ctx.fill();
    // Tiny lively specular catchlight
    ctx.fillStyle = 'rgba(255,255,255,0.75)';
    ctx.beginPath();
    ctx.arc(lx - 1.0, -1.0, 1.0, 0, Math.PI * 2);
    ctx.arc(rx - 1.0, -1.0, 1.0, 0, Math.PI * 2);
    ctx.fill();
  } else if (eyeMode === 'blink') {
    configureBrown(ctx, 3.6);
    ctx.beginPath();
    ctx.moveTo(lx - 4.5, 0.5); ctx.quadraticCurveTo(lx, 2.6, lx + 4.5, 0.5);
    ctx.moveTo(rx - 4.5, 0.5); ctx.quadraticCurveTo(rx, 2.6, rx + 4.5, 0.5);
    ctx.stroke();
  } else if (eyeMode === 'happy') {
    // Classic sweet `^ ^` curved happy arcs (User Upload 2!)
    configureBrown(ctx, 4.0);
    ctx.beginPath();
    ctx.moveTo(lx - 5.2, 2.5); ctx.quadraticCurveTo(lx, -4.8, lx + 5.2, 2.5);
    ctx.moveTo(rx - 5.2, 2.5); ctx.quadraticCurveTo(rx, -4.8, rx + 5.2, 2.5);
    ctx.stroke();
  } else if (eyeMode === 'squeeze') {
    // Iconic `> <` ecstatic happy squint (exact match to User Upload 1!!)
    configureBrown(ctx, 4.2);
    ctx.beginPath();
    ctx.moveTo(lx - 5.2, -4.6); ctx.lineTo(lx + 4.2, 0.2); ctx.lineTo(lx - 5.2, 5.0);
    ctx.moveTo(rx + 5.2, -4.6); ctx.lineTo(rx - 4.2, 0.2); ctx.lineTo(rx + 5.2, 5.0);
    ctx.stroke();
  } else if (eyeMode === 'wink') {
    ctx.fillStyle = OUTLINE;
    ctx.beginPath();
    ctx.ellipse(lx, 0, 3.6, 3.3, 0, 0, Math.PI * 2);
    ctx.fill();
    configureBrown(ctx, 4.0);
    ctx.beginPath();
    ctx.moveTo(rx + 5.0, -4.2); ctx.lineTo(rx - 4.0, 0.2); ctx.lineTo(rx + 5.0, 4.6);
    ctx.stroke();
  } else if (eyeMode === 'focused') {
    ctx.fillStyle = OUTLINE;
    ctx.beginPath();
    ctx.arc(lx, 1.0, 3.5, 0, Math.PI * 2);
    ctx.arc(rx, 1.0, 3.5, 0, Math.PI * 2);
    ctx.fill();
    configureBrown(ctx, 3.2);
    ctx.beginPath();
    ctx.moveTo(lx - 5.5, -5.8); ctx.lineTo(lx + 4.0, -2.5);
    ctx.moveTo(rx + 5.5, -5.8); ctx.lineTo(rx - 4.0, -2.5);
    ctx.stroke();
  } else if (eyeMode === 'shock') {
    // Separate beginPath per eye so stroke never bridges across!
    ctx.fillStyle = CREAM_WHITE;
    configureBrown(ctx, 3.2);
    for (const ex of [lx, rx]) {
      ctx.beginPath();
      ctx.arc(ex, 0, 5.4, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
    ctx.fillStyle = OUTLINE;
    for (const ex of [lx, rx]) {
      ctx.beginPath();
      ctx.arc(ex, 0, 2.2, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (eyeMode === 'cry') {
    // Iconic watery crying Mimi eyes (`final_step_10.png` top-left!)
    configureBrown(ctx, 3.6);
    ctx.beginPath();
    ctx.moveTo(lx - 5.5, 2.2); ctx.quadraticCurveTo(lx, -2.2, lx + 5.0, -0.4);
    ctx.moveTo(rx + 5.5, 2.2); ctx.quadraticCurveTo(rx, -2.2, rx - 5.0, -0.4);
    ctx.stroke();

    // Separate beginPath per overflowing cyan teardrop so stroke never bridges across!
    const tears = [
      { x: lx - 3.0, y: 5.5 + Math.sin(tearPhase) * 1.4, rot: 0.25 },
      { x: rx + 3.0, y: 5.5 + Math.cos(tearPhase) * 1.4, rot: -0.25 },
    ];
    for (const tr of tears) {
      ctx.fillStyle = TEAR_CYAN;
      configureBrown(ctx, 2.0, '#4E82A8');
      ctx.beginPath();
      ctx.ellipse(tr.x, tr.y, 4.2, 5.0, tr.rot, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = CREAM_WHITE;
      ctx.beginPath();
      ctx.arc(tr.x - 1.0, tr.y - 1.3, 1.4, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // 3. Cute centered mouth
  const mx = yaw * 3.5;
  const my = 8.5;
  ctx.save();
  ctx.translate(mx, my);
  configureBrown(ctx, 3.9);

  if (mouth === 'w' || mouth === 'focused') {
    const sp = mouth === 'focused' ? 7.8 : 9.4;
    ctx.beginPath();
    ctx.moveTo(-sp, -0.5);
    ctx.bezierCurveTo(-sp * 0.65, 6.2, -sp * 0.12, 5.6, 0, 0.8);
    ctx.bezierCurveTo(sp * 0.12, 5.6, sp * 0.65, 6.2, sp, -0.5);
    ctx.stroke();
  } else if (mouth === 'laugh') {
    // Exact User Upload 1 open laughing `ω` with cute rosy little open mouth below!
    ctx.fillStyle = '#FF9088';
    ctx.beginPath();
    ctx.moveTo(-5.2, 2.2);
    ctx.bezierCurveTo(-5.5, 13.5, 5.5, 13.5, 5.2, 2.2);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(-10.2, -0.8);
    ctx.bezierCurveTo(-6.4, 5.6, -1.5, 5.2, 0, 0.5);
    ctx.bezierCurveTo(1.5, 5.2, 6.4, 5.6, 10.2, -0.8);
    ctx.stroke();
  } else if (mouth === 'cry') {
    // Iconic crying Mimi wide rounded-trapezoid wavy mouth with cute white interior (`final_step_10.png` top-left!)
    ctx.fillStyle = '#FFE8EC';
    ctx.beginPath();
    ctx.moveTo(-14, 11);
    ctx.bezierCurveTo(-15, 2, -6, 0, 0, 0);
    ctx.bezierCurveTo(6, 0, 15, 2, 14, 11);
    ctx.quadraticCurveTo(0, 13.5, -14, 11);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    // Cute inner tongue/gloom dip
    ctx.fillStyle = '#FF9C96';
    ctx.beginPath();
    ctx.ellipse(0, 8.8, 7.5, 2.6, 0, 0, Math.PI * 2);
    ctx.fill();
  } else if (mouth === 'o') {
    ctx.fillStyle = '#FF948C';
    ctx.beginPath();
    ctx.ellipse(0, 5.0, 4.6, 5.8, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  } else if (mouth === 'pout') {
    ctx.beginPath();
    ctx.moveTo(-8.5, 6.5);
    ctx.quadraticCurveTo(0, 0.2, 8.5, 6.5);
    ctx.stroke();
  } else if (mouth === 'munch') {
    // Cheeky wide happy munching upper lip resting right over the hamburger!
    ctx.beginPath();
    ctx.moveTo(-11, 0);
    ctx.quadraticCurveTo(-5, 5.5, 0, 1.5);
    ctx.quadraticCurveTo(5, 5.5, 11, 0);
    ctx.stroke();
  }

  ctx.restore();
  ctx.restore();
}

/**
 * Tiny cute stubby white-fluff / golden mitten paw (used for waving, typing, holding props!).
 */
function drawMimiPaw(ctx, x, y, rot = 0, rx = 9.5, ry = 8.0, fill = CREAM_WHITE, seed = 40) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot);
  ctx.fillStyle = fill;
  ctx.beginPath();
  ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();

  const pts = [];
  for (let i = 0; i <= 18; i++) {
    const a = (i / 18) * Math.PI * 2;
    pts.push([Math.cos(a) * rx, Math.sin(a) * ry]);
  }
  strokeCrayon(ctx, pts, { width: 4.2, color: OUTLINE, wobble: 0.24, grain: 0.6, seed, closed: true });
  ctx.restore();
}

// ─────────────────────────────────────────────────────────────────────────────
// Signature Props & Cozy Crayon VFX (Hearts, Burger, Honey Laptop, Golden Star!)
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Cozy hand-drawn crayon-red heart (exact vibe of User Upload 2 & `final_step_10.png`!)
 */
function drawCrayonHeart(ctx, x, y, size = 9, rot = 0, color = HEART_RED) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot);
  const s = size;
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(0, s * 0.45);
  ctx.bezierCurveTo(-s * 1.15, -s * 0.35, -s * 0.85, -s * 1.25, 0, -s * 0.45);
  ctx.bezierCurveTo(s * 0.85, -s * 1.25, s * 1.15, -s * 0.35, 0, s * 0.45);
  ctx.closePath();
  ctx.fill();

  // Warm subtle crayon highlight dot
  ctx.fillStyle = 'rgba(255, 225, 220, 0.45)';
  ctx.beginPath();
  ctx.arc(-s * 0.36, -s * 0.48, s * 0.18, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

/**
 * Iconic layered sesame-seed hamburger from User Upload 2!!
 * Golden sesame bun + fresh green lettuce + melted cheese + juicy patty + bottom bun!
 */
function drawHamburger(ctx, x, y, squish = 0, bite = false) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(1 + squish * 0.05, 1 - squish * 0.06);

  // Bottom bun
  ctx.fillStyle = '#F6B86E';
  ctx.beginPath();
  ctx.roundRect(-27, 4, 54, 11, [3, 3, 7, 7]);
  ctx.fill();
  configureBrown(ctx, 3.8);
  ctx.stroke();

  // Juicy cocoa-brown patty
  ctx.fillStyle = '#8B4D32';
  ctx.beginPath();
  ctx.roundRect(-29, -3, 58, 9, 4.5);
  ctx.fill();
  ctx.stroke();

  // Tomato peek
  ctx.fillStyle = '#E55A4A';
  ctx.beginPath();
  ctx.roundRect(4, -4, 18, 4.5, 2);
  ctx.fill();

  // Crisp green lettuce wave
  ctx.fillStyle = '#9BD966';
  ctx.beginPath();
  ctx.moveTo(-30, -4);
  for (let i = -30; i <= 30; i += 10) {
    ctx.quadraticCurveTo(i + 5, -9, i + 10, -4);
  }
  ctx.lineTo(30, 0);
  ctx.lineTo(-30, 0);
  ctx.closePath();
  ctx.fill();
  configureBrown(ctx, 3.2);
  ctx.stroke();

  // Golden sesame top bun!
  ctx.fillStyle = '#F9BE72';
  ctx.beginPath();
  ctx.moveTo(-28, -5);
  ctx.bezierCurveTo(-28, -22, 28, -22, 28, -5);
  ctx.closePath();
  ctx.fill();
  configureBrown(ctx, 4.0);
  ctx.stroke();

  // Cute tiny white sesame seeds!
  ctx.fillStyle = '#FFF9E8';
  for (const [sx, sy] of [[-14, -12], [-4, -14], [7, -13], [16, -11], [1, -9]]) {
    ctx.beginPath();
    ctx.ellipse(sx, sy, 2.2, 1.3, 0.2, 0, Math.PI * 2);
    ctx.fill();
  }

  // Cute bite-mark scallop if actively chomped!
  if (bite) {
    ctx.fillStyle = YELLOW_MID;
    ctx.beginPath();
    ctx.arc(0, -18, 5, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.restore();
}

/**
 * Warm honey-cream mini laptop with tiny honeycomb emblem (Row 7 Working!)
 */
function drawHoneyLaptop(ctx, x, y, bounce = 0, glowPhase = 0) {
  ctx.save();
  ctx.translate(x, y + bounce);

  // Warm golden-honey coding screen glow!
  const glowR = 26 + Math.sin(glowPhase * Math.PI * 2) * 3;
  const grad = ctx.createRadialGradient(0, -18, 2, 0, -18, glowR);
  grad.addColorStop(0, 'rgba(255, 224, 110, 0.55)');
  grad.addColorStop(1, 'rgba(255, 224, 110, 0)');
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.arc(0, -18, glowR, 0, Math.PI * 2);
  ctx.fill();

  // Cream laptop lid
  ctx.fillStyle = '#FFF9EC';
  configureBrown(ctx, 4.2);
  ctx.beginPath();
  ctx.roundRect(-27, -26, 54, 28, 6);
  ctx.fill();
  ctx.stroke();

  // Tiny honey-gold hexagon bee emblem on lid!
  ctx.fillStyle = '#FFB830';
  configureBrown(ctx, 2.4);
  ctx.beginPath();
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2 - Math.PI / 6;
    const px = Math.cos(a) * 6.5;
    const py = -12 + Math.sin(a) * 6.5;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Base
  ctx.fillStyle = '#F0DFC2';
  configureBrown(ctx, 4.2);
  ctx.beginPath();
  ctx.roundRect(-33, 1, 66, 8, 4);
  ctx.fill();
  ctx.stroke();

  ctx.restore();
}

/**
 * Shiny golden star held by Mimi in Row 8 Review (`step_8.png` Row 3 Col 4!)
 */
function drawGoldenStar(ctx, x, y, size = 15, rot = 0, burst = false) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot);

  if (burst) {
    configureBrown(ctx, 2.4, '#FFA726');
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      ctx.beginPath();
      ctx.moveTo(Math.cos(a) * (size + 4), Math.sin(a) * (size + 4));
      ctx.lineTo(Math.cos(a) * (size + 10), Math.sin(a) * (size + 10));
      ctx.stroke();
    }
  }

  ctx.fillStyle = STAR_GOLD;
  configureBrown(ctx, 3.6);
  ctx.beginPath();
  for (let i = 0; i < 10; i++) {
    const a = (i * Math.PI) / 5 - Math.PI / 2;
    const r = i % 2 === 0 ? size : size * 0.48;
    const px = Math.cos(a) * r;
    const py = Math.sin(a) * r;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // White star highlight
  ctx.fillStyle = 'rgba(255,255,255,0.75)';
  ctx.beginPath();
  ctx.arc(-size * 0.2, -size * 0.22, size * 0.16, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawSparkle(ctx, x, y, size = 6.5, color = STAR_GOLD) {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = color;
  configureBrown(ctx, 2.0);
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

function drawPollenPuff(ctx, x, y, r = 4.6, alpha = 0.88) {
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.fillStyle = '#FFF5C4';
  configureBrown(ctx, 2.2, MOTION_WARM);
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.restore();
}

function drawTearBead(ctx, x, y, scale = 0.85, rot = 0) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot);
  ctx.scale(scale, scale);
  ctx.fillStyle = TEAR_CYAN;
  configureBrown(ctx, 2.2, '#4A7EA4');
  ctx.beginPath();
  ctx.moveTo(0, -8.5);
  ctx.bezierCurveTo(5.2, -1.0, 6.2, 4.5, 0, 7.5);
  ctx.bezierCurveTo(-6.2, 4.5, -5.2, -1.0, 0, -8.5);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = CREAM_WHITE;
  ctx.beginPath();
  ctx.arc(-1.5, 1.8, 1.3, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

// ─────────────────────────────────────────────────────────────────────────────
// Core 小蜜蜂蜜蜜 Character Composer
// ─────────────────────────────────────────────────────────────────────────────

function drawMimiBee(ctx, opts = {}) {
  const {
    offsetX = 0,
    offsetY = 0,
    rot = 0,
    scaleX = 1,
    scaleY = 1,
    flipX = false,

    shadowScale = 1.0,
    shadowAlpha = 0.14,

    headCX = 0,
    cheekBulgeL = 0,
    cheekBulgeR = 0,
    antennaL = 0,
    antennaR = 0,
    frazzled = false,

    wingLFlap = 0,
    wingRFlap = 0,
    wingBlur = false,
    wingScale = 1.0,
    showWingL = true,
    showWingR = true,
    showStinger = false,

    faceX = 0,
    faceY = -88,
    yaw = 0,
    eyeMode = 'dot',
    mouth = 'w',
    blushIntensity = 1.0,
    tearPhase = 0,

    legL = [-18, -14, -22, -3, -1],
    legR = [18, -14, 22, -3, 1],

    paws = [], // array of { x, y, rot, rx, ry, fill }
    seed = 1,
    afterBee = null,
  } = opts;

  if (shadowAlpha > 0) {
    drawShadow(ctx, 38 * shadowScale, 5.6 * shadowScale, shadowAlpha, offsetX);
  }

  ctx.save();
  ctx.translate(offsetX, offsetY);
  if (flipX) ctx.scale(-1, 1);
  ctx.rotate(rot);
  ctx.scale(scaleX, scaleY);

  // 1. Back wings peeking out behind collar/abdomen
  if (showWingL) drawBeeWing(ctx, -45, -45, -1, wingLFlap, wingScale, wingBlur);
  if (showWingR) drawBeeWing(ctx, 45, -45, 1, wingRFlap, wingScale, wingBlur);

  // Optional tiny stinger on flying side-views
  if (showStinger) drawTinyStinger(ctx, -45, -26, 0.2);

  // 2. Tiny dark-brown stick legs planted on baseline
  if (legL) drawStickLeg(ctx, legL[0], legL[1], legL[2], legL[3], legL[4], seed + 40);
  if (legR) drawStickLeg(ctx, legR[0], legR[1], legR[2], legR[3], legR[4], seed + 41);

  // 3. Horizontally-striped compact lower bee abdomen
  drawStripedAbdomen(ctx, { cx: headCX * 0.25, seed: seed + 20 });

  // 4. Fluffy scalloped cream-white cloud neck ruff / collar
  drawCloudCollar(ctx, { cx: headCX * 0.5, seed: seed + 30 });

  // 5. Giant squishy butter-yellow dumpling head with chubby cheek bulges!
  drawMimiHead(ctx, {
    cx: headCX,
    cheekBulgeL,
    cheekBulgeR,
    antennaL,
    antennaR,
    frazzled,
    seed,
  });

  // 6. Big glowing coral-pink blushes + wide-set eyes + expressive mouth
  drawMimiFace(ctx, {
    fx: faceX + headCX * 0.85,
    fy: faceY,
    yaw,
    eyeMode,
    mouth,
    blushIntensity,
    tearPhase,
  });

  // 7. Cute stubby paws (if raised/active)
  for (let i = 0; i < paws.length; i++) {
    const p = paws[i];
    drawMimiPaw(ctx, p.x, p.y, p.rot || 0, p.rx || 9.0, p.ry || 7.6, p.fill || CREAM_WHITE, seed + 50 + i);
  }

  if (afterBee) afterBee(ctx);

  ctx.restore();
}

// ─────────────────────────────────────────────────────────────────────────────
// All 11 Codex v2 Rows Choreographed for 小蜜蜂蜜蜜!
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Row 0: IDLE (6 frames) — Squishy breathing bounce, cute wing double-flutter, antenna wiggle & blink!
 */
function renderIdle(ctx, col) {
  const t = (col / 6) * Math.PI * 2;
  const squish = Math.sin(t);
  const hop = (col === 2 || col === 3) ? -4.5 : (col === 1 || col === 4 ? -1.8 : 0);
  const wingFlap = col % 2 === 0 ? -0.22 : 0.26;
  const sway = col === 2 ? -0.04 : col === 3 ? 0.04 : 0;

  drawMimiBee(ctx, {
    offsetY: hop,
    rot: sway,
    scaleX: 1 - squish * 0.032,
    scaleY: 1 + squish * 0.036,
    shadowScale: 1 - Math.abs(hop) * 0.03,
    antennaL: Math.sin(t) * 2.5,
    antennaR: -Math.sin(t) * 2.5,
    wingLFlap: wingFlap,
    wingRFlap: wingFlap,
    eyeMode: col === 5 ? 'blink' : 'dot',
    mouth: 'w',
    seed: 10,
  });
}

/**
 * Row 1 & Row 2: RUNNING-RIGHT & RUNNING-LEFT (8 frames each)
 * Buzzing fast flight-dash! Wings buzzing rapidly with motion ghost, tiny legs paddling,
 * playful forward lean, tiny rear stinger peeking, golden pollen puffs trailing behind!
 */
function renderBuzzRun(ctx, col, facingLeft = false) {
  const phase = (col / 8) * Math.PI * 2;
  const stride = Math.sin(phase);
  const air = Math.abs(Math.sin(phase));
  const hover = -10.5 - Math.sin(phase * 2) * 5.0;
  const tilt = 0.14 + air * 0.04;
  const wingFlap = col % 2 === 0 ? -0.45 : 0.35;

  // Golden pollen dust trail behind!
  const showPollen = col === 1 || col === 2 || col === 5 || col === 6;
  const age = (col === 2 || col === 6) ? 1 : 0;
  if (showPollen) {
    const dir = facingLeft ? 1 : -1;
    drawPollenPuff(ctx, dir * (44 + age * 12), -24 - age * 7, 4.6 - age * 1.2, 0.88 - age * 0.3);
    if (age === 1) {
      drawPollenPuff(ctx, dir * 34, -16, 3.0, 0.65);
    }
  }

  drawMimiBee(ctx, {
    flipX: facingLeft,
    offsetY: hover,
    rot: tilt,
    scaleX: 1.04 - air * 0.06,
    scaleY: 0.96 + air * 0.06,
    shadowScale: 0.78 - air * 0.14,
    shadowAlpha: 0.11,
    headCX: 3,
    antennaL: -4,
    antennaR: -3,
    wingLFlap: wingFlap,
    wingRFlap: wingFlap * 0.8,
    wingBlur: true,
    wingScale: 1.06,
    showWingR: false, // side-forward view shows trailing back wing cleanly!
    showStinger: true,
    faceX: 12,
    faceY: -88,
    yaw: 0.55,
    eyeMode: air > 0.7 ? 'happy' : 'dot',
    mouth: air > 0.7 ? 'laugh' : 'w',
    legL: [-14, -14, -18 + stride * 11, -5 - Math.max(0, -stride) * 5, 1],
    legR: [12, -14, 15 - stride * 11, -5 - Math.max(0, stride) * 5, 1],
    seed: 20,
  });
}

/**
 * Row 3: WAVING (4 frames) — Iconic "Yes!!" double-paw cheer (`step_6_shot_1.png` Row 2 Col 4 & `step_8.png` Row 1 Col 4!)
 */
function renderWaving(ctx, col) {
  const hops = [0, -6.5, -2.5, -5.0];
  const tilts = [-0.05, 0.04, 0.06, -0.02];
  const pawLift = [0, -10, -14, -6][col];
  const wingFlap = col % 2 === 0 ? -0.35 : 0.28;

  drawMimiBee(ctx, {
    offsetY: hops[col],
    rot: tilts[col],
    scaleX: col % 2 === 1 ? 0.96 : 1.03,
    scaleY: col % 2 === 1 ? 1.05 : 0.97,
    shadowScale: 1 - Math.abs(hops[col]) * 0.03,
    wingLFlap: wingFlap,
    wingRFlap: wingFlap,
    wingBlur: col === 1 || col === 2,
    eyeMode: col === 1 || col === 2 ? 'squeeze' : 'happy',
    mouth: col === 1 || col === 2 ? 'laugh' : 'w',
    blushIntensity: 1.15,
    paws: [
      { x: -34, y: -44 + pawLift, rot: -0.45 - col * 0.1, rx: 10.5, ry: 8.5, fill: CREAM_WHITE },
      { x: 34,  y: -44 + pawLift, rot: 0.45 + col * 0.1,  rx: 10.5, ry: 8.5, fill: CREAM_WHITE },
    ],
    seed: 30,
    afterBee: (c) => {
      if (col === 1 || col === 2) {
        drawSparkle(c, -62, -118, 6.8, STAR_GOLD);
        drawSparkle(c, 62, -114, 6.0, SPARKLE_PINK);
        drawSparkle(c, 52, -134, 4.4, STAR_GOLD);
      }
      // Cute cheering motion ticks
      configureBrown(c, 2.5, MOTION_WARM);
      if (col === 1 || col === 3) {
        c.beginPath();
        c.moveTo(-54, -64); c.lineTo(-63, -70);
        c.moveTo(54, -64);  c.lineTo(63, -70);
        c.stroke();
      }
    },
  });
}

/**
 * Row 4: JUMPING (5 frames) — Ultra-squishy pancake crouch -> buzzing heart-burst hover leap -> mochi landing!
 */
function renderJumping(ctx, col) {
  const frames = [
    {
      offsetY: 0, scaleX: 1.13, scaleY: 0.84, shadowScale: 1.14, shadowAlpha: 0.17,
      wingLFlap: 0.25, wingRFlap: 0.25, eyeMode: 'dot', mouth: 'w', hearts: 0,
      legL: [-22, -14, -27, -3, -1], legR: [22, -14, 27, -3, 1],
    },
    {
      offsetY: -12, scaleX: 0.93, scaleY: 1.07, shadowScale: 0.78, shadowAlpha: 0.11,
      wingLFlap: -0.42, wingRFlap: -0.42, wingBlur: true, eyeMode: 'happy', mouth: 'laugh', hearts: 1,
      legL: [-15, -14, -17, 1, -1], legR: [15, -14, 17, 1, 1], dust: 'launch',
    },
    {
      offsetY: -18, scaleX: 1.02, scaleY: 0.98, shadowScale: 0.62, shadowAlpha: 0.08,
      wingLFlap: -0.30, wingRFlap: -0.30, wingBlur: true, wingScale: 1.12,
      eyeMode: 'squeeze', mouth: 'laugh', blushIntensity: 1.18, hearts: 3,
      legL: [-20, -14, -30, -5, -1], legR: [20, -14, 30, -5, 1],
      paws: [
        { x: -42, y: -56, rot: -0.5, rx: 9.5, ry: 7.8 },
        { x: 42,  y: -56, rot: 0.5,  rx: 9.5, ry: 7.8 },
      ],
    },
    {
      offsetY: -10, scaleX: 0.95, scaleY: 1.04, shadowScale: 0.82, shadowAlpha: 0.11,
      wingLFlap: 0.30, wingRFlap: 0.30, eyeMode: 'happy', mouth: 'laugh', hearts: 2,
      legL: [-16, -14, -19, 0, -1], legR: [16, -14, 19, 0, 1],
    },
    {
      offsetY: 0, scaleX: 1.10, scaleY: 0.88, shadowScale: 1.10, shadowAlpha: 0.16,
      wingLFlap: 0.15, wingRFlap: 0.15, eyeMode: 'happy', mouth: 'w', hearts: 0,
      legL: [-21, -14, -26, -3, -1], legR: [21, -14, 26, -3, 1], dust: 'land',
    },
  ];

  const f = frames[col];
  if (f.dust === 'launch') {
    drawPollenPuff(ctx, -22, -4, 4.2, 0.72);
    drawPollenPuff(ctx, 22, -4, 4.2, 0.72);
  } else if (f.dust === 'land') {
    drawPollenPuff(ctx, -42, -4, 4.6, 0.76);
    drawPollenPuff(ctx, 42, -4, 4.6, 0.76);
  }

  drawMimiBee(ctx, {
    ...f,
    seed: 40,
    afterBee: (c) => {
      // Iconic 3 floating crayon-red hearts (exact vibe of User Upload 2!)
      if (f.hearts >= 1) drawCrayonHeart(c, 0, -138, f.hearts === 3 ? 9.5 : 7.5, 0.05);
      if (f.hearts >= 2) drawCrayonHeart(c, -44, -124, 7.8, -0.22);
      if (f.hearts >= 3) drawCrayonHeart(c, 44, -124, 7.8, 0.22);
    },
  });
}

/**
 * Row 5: FAILED (8 frames) — Iconic "!!" frazzled shock -> watery-eyed sobbing Mimi (`final_step_10.png` top-left!)
 */
function renderFailed(ctx, col) {
  if (col <= 1) {
    // Shocked recoil + frazzled spiky hair + crayon-red "!!" burst!
    const jolt = col === 0 ? -7 : -1;
    drawMimiBee(ctx, {
      offsetY: jolt,
      rot: col === 0 ? -0.05 : 0.04,
      scaleX: col === 0 ? 0.95 : 1.07,
      scaleY: col === 0 ? 1.06 : 0.92,
      frazzled: true,
      wingLFlap: 0.45,
      wingRFlap: 0.45,
      eyeMode: 'shock',
      mouth: col === 0 ? 'o' : 'cry',
      blushIntensity: 0.55,
      seed: 50 + col,
      afterBee: (c) => {
        configureBrown(c, 3.8, HEART_RED);
        if (col === 0) {
          c.beginPath();
          c.moveTo(-54, -134); c.lineTo(-48, -118);
          c.moveTo(-42, -138); c.lineTo(-39, -122);
          c.stroke();
          c.fillStyle = HEART_RED;
          c.beginPath();
          c.arc(-46, -112, 2.3, 0, Math.PI * 2);
          c.arc(-38, -115, 2.3, 0, Math.PI * 2);
          c.fill();
        }
        drawTearBead(c, 52, -108 + col * 8, 0.85, 0.2);
      },
    });
    return;
  }

  // Frames 2–7: Iconic trembling crying Mimi (`final_step_10.png` top-left!)
  const cIdx = col - 2;
  const phase = (cIdx / 6) * Math.PI * 2;
  const shiverX = cIdx % 2 === 0 ? -1.8 : 1.8;
  const sobSquish = Math.sin(phase) * 0.032;

  drawMimiBee(ctx, {
    offsetX: shiverX,
    offsetY: Math.abs(Math.sin(phase)) * 2.0,
    scaleX: 1.05 + sobSquish,
    scaleY: 0.93 - sobSquish,
    antennaL: -2,
    antennaR: 2,
    wingLFlap: 0.52 + Math.sin(phase) * 0.08, // drooping sad wings
    wingRFlap: 0.52 + Math.sin(phase) * 0.08,
    eyeMode: 'cry',
    mouth: 'cry',
    blushIntensity: 0.72,
    tearPhase: phase,
    seed: 55,
    afterBee: (c) => {
      // Cascading cyan teardrops falling off both cheeks!
      const p1 = (cIdx % 3) / 2;
      const p2 = ((cIdx + 1) % 3) / 2;
      drawTearBead(c, -26 - p1 * 5, -74 + p1 * 26, 0.62, 0.22);
      drawTearBead(c, 26 + p2 * 5, -74 + p2 * 26, 0.62, -0.22);
    },
  });
}

/**
 * Row 6: WAITING (6 frames) — THE EXACT BURGER-MUNCHING MIMI FROM USER UPLOAD 2!!
 * Mimi blissfully chomping a chunky sesame-seed hamburger, cheeks puffing out `nom-nom-nom`,
 * eyes squinting `^ ^`, and 3 iconic crayon-red hearts floating & pulsing gently above!
 */
function renderWaiting(ctx, col) {
  const t = (col / 6) * Math.PI * 2;
  const chew = col % 2 === 0 ? 1 : 0; // rhythmic chomp-puff-chomp-puff!
  const heartBob = Math.sin(t) * 3.5;

  drawMimiBee(ctx, {
    offsetY: chew ? 1.5 : -1.0,
    scaleX: 1.0 + (chew ? 0.035 : -0.015),
    scaleY: 1.0 + (chew ? -0.03 : 0.02),
    // Iconic extra-puffy stuffed cheek bulge on left side matching User Upload 2!!
    cheekBulgeL: 7.5 + chew * 4.5,
    cheekBulgeR: 2.5 + chew * 2.5,
    antennaL: chew ? -2 : 1,
    antennaR: chew ? 2 : -1,
    wingLFlap: chew ? 0.15 : -0.18,
    wingRFlap: chew ? 0.15 : -0.18,
    faceX: -3,
    faceY: -92 + (chew ? 2 : 0),
    eyeMode: col === 2 || col === 5 ? 'squeeze' : 'happy',
    mouth: 'munch',
    blushIntensity: 1.15,
    seed: 65,
    afterBee: (c) => {
      // Delicious layered sesame hamburger held right up against Mimi's munching mouth!
      drawHamburger(c, -9, -45 + (chew ? 1.5 : -1.0), chew ? 0.8 : -0.2, chew === 1);

      // Cute stubby paws hugging sides of the burger
      drawMimiPaw(c, -35, -45 + (chew ? 1 : -1), -0.3, 8.2, 6.8, CREAM_WHITE, 66);
      drawMimiPaw(c, 17,  -45 + (chew ? 1 : -1), 0.3,  8.2, 6.8, CREAM_WHITE, 67);

      // Iconic 3 floating crayon-red hearts pulsing gently above Mimi's head (exact User Upload 2!)
      drawCrayonHeart(c, -48, -124 + heartBob, 7.2 + chew * 0.8, -0.18);
      drawCrayonHeart(c, 0,   -139 - heartBob, 8.8 + (1 - chew) * 0.8, 0.04);
      drawCrayonHeart(c, 48,  -124 + heartBob, 7.2 + chew * 0.8, 0.18);
    },
  });
}

/**
 * Row 7: RUNNING / WORKING (6 frames) — Frantic Worker-Bee Mimi coding on a honey-laptop!
 * Wings buzzing rapidly, stubby paws pounding alternating sides of the laptop, focused `> <`/dot
 * face, warm honey screen glow, flying sweatdrop & coding sparkles!
 */
function renderWorking(ctx, col) {
  const t = (col / 6) * Math.PI * 2;
  const bob = col % 2 === 0 ? -2.5 : 1.0;
  const leftPound = col % 2 === 0 ? -9.0 : 1.5;
  const rightPound = col % 2 === 1 ? -9.0 : 1.5;
  const wingFlap = col % 2 === 0 ? -0.45 : 0.32;

  drawMimiBee(ctx, {
    offsetY: bob * 0.5,
    rot: Math.sin(t) * 0.04,
    scaleX: 1.02,
    scaleY: 0.98,
    wingLFlap: wingFlap,
    wingRFlap: wingFlap,
    wingBlur: true,
    faceY: -91,
    eyeMode: col === 2 || col === 5 ? 'squeeze' : 'focused',
    mouth: col === 1 || col === 4 ? 'o' : 'focused',
    seed: 75,
    afterBee: (c) => {
      drawHoneyLaptop(c, 0, -12, bob * 0.4, col / 6);

      // Stubby paws hammering rapidly on alternating sides!
      drawMimiPaw(c, -22, -31 + leftPound, -0.25, 8.6, 7.2, CREAM_WHITE, 76);
      drawMimiPaw(c, 22,  -31 + rightPound, 0.25, 8.6, 7.2, CREAM_WHITE, 77);

      // Rapid typing speed ticks
      configureBrown(c, 2.5, MOTION_WARM);
      if (col % 2 === 0) {
        c.beginPath();
        c.moveTo(-40, -42); c.lineTo(-49, -48);
        c.moveTo(-42, -33); c.lineTo(-50, -34);
        c.stroke();
      } else {
        c.beginPath();
        c.moveTo(40, -42); c.lineTo(49, -48);
        c.moveTo(42, -33); c.lineTo(50, -34);
        c.stroke();
      }

      if (col === 1 || col === 4) {
        drawTearBead(c, -56, -110, 0.72, -0.35);
        drawSparkle(c, 56, -124, 6.2, STAR_GOLD);
      } else if (col === 2 || col === 5) {
        drawSparkle(c, -56, -126, 5.4, SPARKLE_PINK);
      }
    },
  });
}

/**
 * Row 8: REVIEW (6 frames) — Beaming `> <` Mimi proudly lifting a sparkling Golden Star (`step_8.png` Row 3 Col 4 + User Upload 1 expression!)
 */
function renderReview(ctx, col) {
  const hops = [0, -2.0, -6.5, -3.5, -1.5, -3.5];
  const starScales = [0.75, 0.94, 1.16, 1.06, 1.0, 1.06];
  const starRots = [-0.25, -0.08, 0.14, 0.06, -0.04, 0.08];
  const isPop = col === 2 || col === 3;
  const wingFlap = col % 2 === 0 ? -0.32 : 0.22;

  drawMimiBee(ctx, {
    offsetY: hops[col],
    rot: isPop ? -0.04 : 0.02,
    scaleX: isPop ? 0.97 : 1.02,
    scaleY: isPop ? 1.04 : 0.98,
    shadowScale: 1 - Math.abs(hops[col]) * 0.03,
    wingLFlap: wingFlap,
    wingRFlap: wingFlap,
    eyeMode: col === 2 || col === 3 ? 'squeeze' : (col === 4 ? 'wink' : 'happy'),
    mouth: col >= 2 ? 'laugh' : 'w',
    blushIntensity: 1.15,
    paws: [
      { x: -34, y: -44, rot: -0.35, rx: 8.8, ry: 7.4 },
      { x: 42,  y: -52 + hops[col] * 0.4, rot: 0.35, rx: 9.2, ry: 7.8 },
    ],
    seed: 85,
    afterBee: (c) => {
      // Sparkling golden star held up proudly in right paw, clearing the right cheek!
      drawGoldenStar(c, 55, -77 + hops[col] * 0.5, 13.5 * starScales[col], starRots[col], isPop);

      if (col >= 2) {
        drawSparkle(c, -56, -122, isPop ? 7.0 : 5.2, STAR_GOLD);
        drawSparkle(c, -62, -94, 4.6, SPARKLE_PINK);
      }
    },
  });
}

/**
 * Row 9 & Row 10: 16-DIRECTION CURSOR LOOK (Codex v2 — 0° UP clockwise every 22.5°)
 * Smooth 3D dumpling head gaze tracking with rock-solid baseline stick legs!
 */
function renderLookDirection(ctx, deg) {
  const rad = (deg * Math.PI) / 180;
  const dx = Math.sin(rad);
  const dy = -Math.cos(rad);

  const headCX = dx * 3.8;
  const faceX = Math.sin(dx * 1.12) * 18.5;
  const faceY = -88 + Math.sin(dy * 1.08) * 12.5;
  const yaw = dx * 0.72;

  drawMimiBee(ctx, {
    rot: dx * 0.032,
    headCX,
    cheekBulgeL: Math.max(0, -dx) * 3.5,
    cheekBulgeR: Math.max(0, dx) * 3.5,
    antennaL: -dx * 2.5,
    antennaR: -dx * 2.5,
    wingLFlap: -0.10 + dy * 0.14,
    wingRFlap: -0.10 + dy * 0.14,
    showWingL: dx > -0.82,
    showWingR: dx < 0.82,
    faceX,
    faceY,
    yaw,
    eyeMode: 'dot',
    mouth: 'w',
    seed: 95,
  });
}

// ─────────────────────────────────────────────────────────────────────────────
// Crisp 4× Supersampled Downsampler
// ─────────────────────────────────────────────────────────────────────────────

function downsampleCellCrisp(srcData, srcW, dstW, dstH, ss) {
  const out = new Uint8ClampedArray(dstW * dstH * 4);
  const invN = 1 / (ss * ss);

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
        const r = rAcc / aAcc;
        const g = gAcc / aAcc;
        const b = bAcc / aAcc;

        let crispA = avgA;
        if (crispA < 0.99 && crispA > 0.01) {
          const t = crispA;
          crispA = t < 0.5
            ? 0.5 * Math.pow(2 * t, 1.15)
            : 1 - 0.5 * Math.pow(2 * (1 - t), 1.15);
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
    case 1: renderBuzzRun(ctx, col, false); break;
    case 2: renderBuzzRun(ctx, col, true); break;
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
