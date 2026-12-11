/**
 * 小蜜蜂蜜蜜 (Mimi Bee / 奇迹蜜蜜) — Codex Desktop Pet v2 Authentic Crayon Redesign (v2.0)
 *
 * Faithfully reconstructed directly from the original 小蜜蜂蜜蜜 illustration style:
 *   - Authentic squat, wide, puffy-cheek mochi-dumpling head (~68% of total height,
 *     narrower soft dome forehead swelling into huge drooping rosy hamster cheeks!)
 *   - Compact thin ruffled cream-white collar (~11%) + flat squat striped bee bottom (~16%)
 *   - ONE delicate translucent gray-brown sketchy double-loop wing tucked at back-right
 *   - Tiny ultra-short stubby comma antennae + tiny dark-brown stick legs
 *   - Flat warm butter-yellow storybook fill (#FFDA74) + HUGE diffused coral-peach cheek blush
 *   - Velvety fuzzy warm cocoa-brown oil-pastel / crayon brush strokes (#523C2C) — never slick vector!
 *   - Faithful animated recreations of iconic stickers including Burger Munch (Row 6),
 *     Cake Table with Fork & Spoon (Row 8), Crying Mimi (Row 5), and Yes!! Wave (Row 3)!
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
  { row: 0,  name: 'idle',          frames: 6, fps: 7,  loop: true,  label: 'Idle (Squish)' },
  { row: 1,  name: 'running-right', frames: 8, fps: 12, loop: true,  label: 'Waddle Right' },
  { row: 2,  name: 'running-left',  frames: 8, fps: 12, loop: true,  label: 'Waddle Left' },
  { row: 3,  name: 'waving',        frames: 4, fps: 8,  loop: true,  label: 'Waving (Yes!!)' },
  { row: 4,  name: 'jumping',       frames: 5, fps: 9,  loop: false, label: 'Jump (Hearts)' },
  { row: 5,  name: 'failed',        frames: 8, fps: 7,  loop: true,  label: 'Failed (Crying)' },
  { row: 6,  name: 'waiting',       frames: 6, fps: 6,  loop: true,  label: 'Waiting (Burger)' },
  { row: 7,  name: 'running',       frames: 6, fps: 11, loop: true,  label: 'Working (Desk)' },
  { row: 8,  name: 'review',        frames: 6, fps: 7,  loop: true,  label: 'Review (Cake!)' },
  { row: 9,  name: 'look-1',        frames: 8, fps: 4,  loop: true,  label: 'Look 0°–157.5°' },
  { row: 10, name: 'look-2',        frames: 8, fps: 4,  loop: true,  label: 'Look 180°–337.5°' },
];

// Authentic warm oil-pastel / crayon storybook palette sampled directly from 小蜜蜂蜜蜜 references!
const CRAYON_DARK = '#4E3828';     // core warm cocoa crayon
const CRAYON_MID  = '#664C39';     // soft chalky outer edge
const STRIPE_INK  = '#2F2016';     // deep warm espresso-black bee stripe
const BODY_YELLOW = '#FFDA75';     // flat warm butter-yellow (no plastic 3D gradient!)
const BODY_CREAM  = '#FFF6D8';     // creamy pale highlight / cake / utensils
const COLLAR_WHITE = '#FFFDF8';    // soft warm cream-white fluffy collar
const WING_STROKE = '#93857B';     // delicate muted gray-brown sketchy back wing!
const WING_FILL   = 'rgba(255, 253, 249, 0.78)';
const TABLE_BROWN = '#9E6E58';     // exact warm milk-chocolate table from Upload 1!
const HEART_RED   = '#D9534B';     // soft chalky crayon-red hearts / blobs from Upload 2!
const TEAR_CYAN   = '#9BD9FF';     // soft pastel crying tears
const STAR_GOLD   = '#FFE066';
const SPARKLE_PINK = '#FFA8C6';

const ANCHOR_X = 96;
const BASELINE_Y = 186;
const CHARACTER_SCALE = 1.15;

// ─────────────────────────────────────────────────────────────────────────────
// Authentic Velvety Fuzzy Crayon / Oil-Pastel Brush Engine
// ─────────────────────────────────────────────────────────────────────────────

function hash01(n) {
  const s = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return s - Math.floor(s);
}

function sampleCubic(p0, p1, p2, p3, steps = 24) {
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

function sampleQuad(p0, p1, p2, steps = 18) {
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
 * Draw an authentic warm, fuzzy oil-pastel / crayon-pencil stroke matching User Upload 1 & 2!
 * Layers a soft chalky outer aura + rich warm core + dense organic crayon bristles so lines
 * feel genuinely hand-drawn in colored pencil/crayon instead of slick sterile vector curves!
 */
function strokePastelCrayon(ctx, pts, {
  width = 5.6,
  color = CRAYON_DARK,
  outerColor = CRAYON_MID,
  wobble = 0.45,
  fuzz = 1.0,
  seed = 1,
  closed = false,
} = {}) {
  if (pts.length < 2) return;
  const n = pts.length;

  const organic = pts.map((p, i) => {
    const u = i / (n - 1);
    const w = closed ? 1.0 : Math.sin(u * Math.PI);
    const dx = Math.sin(u * 13.7 + seed * 2.1) * wobble * w;
    const dy = Math.cos(u * 11.3 + seed * 3.5) * wobble * w;
    return [p[0] + dx, p[1] + dy];
  });

  const tracePath = (ox = 0, oy = 0) => {
    ctx.beginPath();
    ctx.moveTo(organic[0][0] + ox, organic[0][1] + oy);
    for (let i = 1; i < n; i++) ctx.lineTo(organic[i][0] + ox, organic[i][1] + oy);
    if (closed) ctx.closePath();
  };

  ctx.save();
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  // Layer 1: Soft chalky crayon outer warmth
  if (fuzz > 0) {
    ctx.strokeStyle = outerColor;
    ctx.globalAlpha = 0.34;
    ctx.lineWidth = width * (1.28);
    tracePath(0, 0);
    ctx.stroke();
  }

  // Layer 2: Solid warm cocoa core (guarantees crisp readability at Codex dock size!)
  ctx.strokeStyle = color;
  ctx.globalAlpha = 0.94;
  ctx.lineWidth = width * 0.92;
  tracePath(0, 0);
  ctx.stroke();

  // Layer 3: Dense velvety pastel-tooth dabs along the stroke boundary (true Upload 1 & 2 texture!)
  if (fuzz > 0) {
    for (let i = 0; i < n - 1; i++) {
      const p0 = organic[i];
      const p1 = organic[i + 1];
      const segLen = Math.hypot(p1[0] - p0[0], p1[1] - p0[1]);
      const dabs = Math.max(2, Math.round(segLen / 1.45));
      for (let d = 0; d < dabs; d++) {
        const f = d / dabs;
        const bx = p0[0] + (p1[0] - p0[0]) * f;
        const by = p0[1] + (p1[1] - p0[1]) * f;
        const k = i * 47 + d * 17 + seed * 101;
        const spread = width * 0.50 * fuzz;
        const ox = (hash01(k) - 0.5) * spread * 2;
        const oy = (hash01(k + 11) - 0.5) * spread * 2;
        const r = (0.70 + hash01(k + 23) * 0.95) * (width / 5.4);
        ctx.fillStyle = (hash01(k + 37) > 0.35) ? color : outerColor;
        ctx.globalAlpha = 0.38 + hash01(k + 41) * 0.45;
        ctx.beginPath();
        ctx.arc(bx + ox, by + oy, r, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }
  ctx.restore();
}

/**
 * Draw a filled flat pastel shape with subtle hand-drawn crayon paper tooth inside!
 */
function fillWarmPastel(ctx, drawPathFn, baseColor, {
  shadeColor = null,
  shadeY = -45,
  shadeH = 18,
} = {}) {
  ctx.save();
  drawPathFn();
  ctx.fillStyle = baseColor;
  ctx.fill();

  if (shadeColor) {
    ctx.clip();
    ctx.fillStyle = shadeColor;
    ctx.globalAlpha = 0.25;
    ctx.fillRect(-100, shadeY, 200, shadeH);
  }
  ctx.restore();
}

// ─────────────────────────────────────────────────────────────────────────────
// Authentic 小蜜蜂蜜蜜 Anatomy (True Proportions from References!)
//   Total height ≈ 98–104 local units (squat, wide, ultra-squishy!)
//   - Giant lumpy-cheek dumpling head: y = -104 .. -35 (69 units = ~67%!)
//   - Thin ruffled white cloud collar: y = -36  .. -24 (12 units = ~12%!)
//   - Compact flat striped bee saucer: y = -25  ..  -9 (16 units = ~15%!)
//   - Tiny cute dark-brown stick legs: y =  -9  ..  -2 ( 7 units =  ~6%!)
// ─────────────────────────────────────────────────────────────────────────────

function drawShadow(ctx, rx = 40, ry = 5.0, alpha = 0.13, offsetX = 0) {
  ctx.save();
  ctx.fillStyle = `rgba(68, 46, 32, ${alpha})`;
  ctx.beginPath();
  ctx.ellipse(offsetX, 2.5, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

/**
 * ONE delicate muted gray-brown sketchy double-loop wing tucked neatly at the back-right
 * (exact match to `final_step_10.png` & User Upload 2 bottom-right!).
 */
function drawBackSketchWing(ctx, x, y, side = 1, flapRad = 0, scale = 1.0, blur = false) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(side * scale, scale);
  ctx.rotate(flapRad);

  if (blur) {
    ctx.save();
    ctx.rotate(-0.34);
    ctx.globalAlpha = 0.35;
    ctx.fillStyle = COLLAR_WHITE;
    ctx.beginPath();
    ctx.ellipse(8, -2, 10, 6.5, -0.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // Small delicate B-loop wing hugging the rear side of the tiny striped belly
  ctx.fillStyle = WING_FILL;
  ctx.beginPath();
  ctx.moveTo(0, -4);
  ctx.bezierCurveTo(10, -11, 20, -4, 15, 4);
  ctx.bezierCurveTo(19, 10, 12, 16, 4, 13);
  ctx.bezierCurveTo(0, 11, -1, 5, 0, -4);
  ctx.closePath();
  ctx.fill();

  const pts = [
    ...sampleCubic([0, -4], [10, -11], [20, -4], [14, 4], 12),
    ...sampleCubic([14, 4], [19, 10], [12, 16], [4, 13], 10).slice(1),
    ...sampleQuad([4, 13], [0, 10], [-1, 5], 6).slice(1),
  ];
  strokePastelCrayon(ctx, pts, {
    width: 3.4, color: WING_STROKE, outerColor: '#B2A59B', wobble: 0.28, fuzz: 0.75, seed: 13,
  });
  ctx.restore();
}

/**
 * Tiny 6–7px dark-brown stick legs (exact match to `step_6_shot_1.png` Row 1 Col 4!).
 */
function drawTinyStickLeg(ctx, x0, y0, x1, y1, footDir = 1, seed = 1) {
  strokePastelCrayon(ctx, [[x0, y0], [x1, y1]], {
    width: 4.3, color: CRAYON_DARK, outerColor: CRAYON_MID, wobble: 0.15, fuzz: 0.65, seed,
  });
  strokePastelCrayon(ctx, [[x1, y1], [x1 + footDir * 3.8, y1 + 0.6]], {
    width: 4.1, color: CRAYON_DARK, outerColor: CRAYON_MID, wobble: 0.1, fuzz: 0.5, seed: seed + 2,
  });
}

/**
 * Compact, flat-bottomed squat striped bee abdomen right below the white collar!
 * Exact proportion from `step_6_shot_1.png` Row 1 Col 4 & `final_step_10.png`!
 */
function drawCompactStripedBody(ctx, {
  cx = 0,
  topY = -24,
  botY = -6.5,
  halfW = 43,
  seed = 20,
} = {}) {
  ctx.save();
  ctx.translate(cx, 0);

  const makeBody = () => {
    ctx.beginPath();
    ctx.moveTo(-halfW, topY);
    ctx.bezierCurveTo(-halfW + 1, botY - 2, -halfW * 0.72, botY + 1, 0, botY + 1);
    ctx.bezierCurveTo(halfW * 0.72, botY + 1, halfW - 1, botY - 2, halfW, topY);
    ctx.closePath();
  };

  // Clip crisp horizontal dark-espresso & butter-yellow stripes inside the squat saucer!
  ctx.save();
  makeBody();
  ctx.fillStyle = BODY_YELLOW;
  ctx.fill();
  ctx.clip();

  // Upper dark stripe directly under the white ruffled collar
  ctx.fillStyle = STRIPE_INK;
  ctx.beginPath();
  ctx.moveTo(-halfW - 4, topY - 2);
  ctx.lineTo(halfW + 4, topY - 2);
  ctx.lineTo(halfW + 4, topY + 8.5);
  ctx.quadraticCurveTo(0, topY + 10.5, -halfW - 4, topY + 8.5);
  ctx.closePath();
  ctx.fill();

  // Lower thin dark stripe curving along the flat bottom edge
  ctx.beginPath();
  ctx.moveTo(-halfW - 4, botY - 4.0);
  ctx.quadraticCurveTo(0, botY - 2.2, halfW + 4, botY - 4.0);
  ctx.lineTo(halfW + 4, botY + 5);
  ctx.lineTo(-halfW - 4, botY + 5);
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  // Fuzzy warm brown crayon outline
  const pts = [
    ...sampleCubic([-halfW, topY], [-halfW + 1, botY - 2], [-halfW * 0.72, botY + 1], [0, botY + 1], 14),
    ...sampleCubic([0, botY + 1], [halfW * 0.72, botY + 1], [halfW - 1, botY - 2], [halfW, topY], 14).slice(1),
  ];
  strokePastelCrayon(ctx, pts, { width: 4.7, wobble: 0.35, fuzz: 0.85, seed });
  ctx.restore();
}

/**
 * Unmistakable, fluffy snowy-white scalloped cloud collar band (`step_6_shot_1.png` Row 1 Col 4!).
 * Clearly visible ~9–11px white ruffled strip separating the golden dumpling head and striped saucer!
 */
function drawThinCloudCollar(ctx, {
  cx = 0,
  y = -36,
  halfW = 47,
  h = 13.0,
  seed = 30,
} = {}) {
  ctx.save();
  ctx.translate(cx, y);

  const build = () => {
    ctx.beginPath();
    ctx.moveTo(-halfW, -1);
    ctx.lineTo(halfW, -1);
    ctx.bezierCurveTo(halfW + 5, 2, halfW + 3, h, halfW * 0.65, h);
    ctx.quadraticCurveTo(halfW * 0.38, h + 4.0, halfW * 0.16, h + 0.2);
    ctx.quadraticCurveTo(0, h + 4.4, -halfW * 0.16, h + 0.2);
    ctx.quadraticCurveTo(-halfW * 0.38, h + 4.0, -halfW * 0.65, h);
    ctx.bezierCurveTo(-halfW - 3, h, -halfW - 5, 2, -halfW, -1);
    ctx.closePath();
  };

  build();
  ctx.fillStyle = COLLAR_WHITE;
  ctx.fill();

  const pts = [
    ...sampleCubic([-halfW, -1], [-halfW - 5, 2], [-halfW - 3, h], [-halfW * 0.65, h], 8),
    ...sampleQuad([-halfW * 0.65, h], [-halfW * 0.38, h + 4.0], [-halfW * 0.16, h + 0.2], 7).slice(1),
    ...sampleQuad([-halfW * 0.16, h + 0.2], [0, h + 4.4], [halfW * 0.16, h + 0.2], 7).slice(1),
    ...sampleQuad([halfW * 0.16, h + 0.2], [halfW * 0.38, h + 4.0], [halfW * 0.65, h], 7).slice(1),
    ...sampleCubic([halfW * 0.65, h], [halfW + 3, h], [halfW + 5, 2], [halfW, -1], 8).slice(1),
  ];
  strokePastelCrayon(ctx, pts, { width: 4.5, wobble: 0.30, fuzz: 0.85, seed });
  ctx.restore();
}

/**
 * THE ICONIC 小蜜蜂蜜蜜 SQUAT LUMPY-CHEEK DUMPLING HEAD!!
 * Directly traced from User Upload 1, User Upload 2, `step_6_shot_1.png` Row 1 Col 4 & `step_8.png`:
 *   - Narrower, soft rounded dome crown (`topY = -104`)
 *   - Signature gentle concave/pinched temple transition into HUGE, LOW, WIDE, DROOPING
 *     CHUBBY HAMSTER CHEEK POUCHES (`cheekW = 63` — super wide vs height 69 => ~1.8:1 aspect!)
 *   - Almost horizontally flattened soft chin resting snugly over the white collar!
 *   - Ultra-short tiny stubby comma antennae barely peeking off the fuzzy crayon crown!
 */
function drawAuthenticMimiHead(ctx, {
  cx = 0,
  topY = -106,
  botY = -38,
  cheekL = 62,      // wide, drooping, squishy left cheek!
  cheekR = 62,      // wide, drooping, squishy right cheek!
  puffL = 0,        // extra stuffed marshmallow cheek puff on left (Upload 2 burger!)
  antL = 0,
  antR = 0,
  frazzled = false,
  seed = 10,
} = {}) {
  ctx.save();
  ctx.translate(cx, 0);

  // Ultra-short, tiny stubby comma antennae barely poking out of the crown (exact Upload 1 & 2!)
  if (!frazzled) {
    strokePastelCrayon(ctx, [[-17, topY + 3.5], [-21 + antL, topY - 3.0]], {
      width: 4.6, wobble: 0.15, fuzz: 0.7, seed: seed + 1,
    });
    strokePastelCrayon(ctx, [[17, topY + 3.5], [22 + antR, topY - 2.5]], {
      width: 4.6, wobble: 0.15, fuzz: 0.7, seed: seed + 2,
    });
  } else {
    for (const [x0, y0, x1, y1] of [
      [-20, topY + 4, -29, topY - 6],
      [-7, topY + 1, -10, topY - 9],
      [7, topY + 1, 10, topY - 9],
      [20, topY + 4, 29, topY - 6],
    ]) {
      strokePastelCrayon(ctx, [[x0, y0], [x1, y1]], { width: 4.3, wobble: 0.18, fuzz: 0.7, seed });
    }
  }

  // Smooth melting steamed-bun / pear-mochi silhouette (exact Upload 1 & GIF Row 1 Col 4!):
  // Soft rounded crown flowing smoothly outward into wide low chubby cheeks & flattened chin!
  const midY = topY + 41; // -65: wide low chubby cheek peak!
  const wL = cheekL + puffL;
  const wR = cheekR;

  const traceHead = () => {
    ctx.beginPath();
    ctx.moveTo(0, topY);
    // Smooth plush right crown sweeping gracefully out into low wide chubby right cheek!
    ctx.bezierCurveTo(28, topY - 0.5, wR - 11, topY + 10, wR - 2, midY - 6);
    ctx.bezierCurveTo(wR + 3, midY + 7, wR - 1, botY - 1, wR - 15, botY + 1.5);
    // Softly flattened wide chin resting cleanly across the snowy white cloud collar!
    ctx.bezierCurveTo(wR * 0.42, botY + 4.5, -wL * 0.42, botY + 4.5, -(wL - 15), botY + 1.5);
    // Left cheek: if puffL > 0 (burger munch!), creates Upload 2's iconic stuffed marshmallow pouch!
    if (puffL > 3) {
      ctx.bezierCurveTo(-(wL + 5), botY - 2, -(wL + 5), midY - 4, -(cheekL - 14), topY + 20);
      ctx.bezierCurveTo(-(cheekL - 17), topY + 7, -26, topY - 0.5, 0, topY);
    } else {
      ctx.bezierCurveTo(-(wL - 1), botY - 1, -(wL + 3), midY + 7, -(wL - 2), midY - 6);
      ctx.bezierCurveTo(-(wL - 11), topY + 10, -28, topY - 0.5, 0, topY);
    }
    ctx.closePath();
  };

  fillWarmPastel(ctx, traceHead, BODY_YELLOW);

  // Velvety fuzzy warm-brown crayon outline matching the exact path!
  const pts = [
    ...sampleCubic([0, topY], [28, topY - 0.5], [wR - 11, topY + 10], [wR - 2, midY - 6], 18),
    ...sampleCubic([wR - 2, midY - 6], [wR + 3, midY + 7], [wR - 1, botY - 1], [wR - 15, botY + 1.5], 16).slice(1),
    ...sampleCubic([wR - 15, botY + 1.5], [wR * 0.42, botY + 4.5], [-wL * 0.42, botY + 4.5], [-(wL - 15), botY + 1.5], 16).slice(1),
    ...(puffL > 3
      ? [
          ...sampleCubic([-(wL - 15), botY + 1.5], [-(wL + 5), botY - 2], [-(wL + 5), midY - 4], [-(cheekL - 14), topY + 20], 18).slice(1),
          ...sampleCubic([-(cheekL - 14), topY + 20], [-(cheekL - 17), topY + 7], [-26, topY - 0.5], [0, topY], 16).slice(1),
        ]
      : [
          ...sampleCubic([-(wL - 15), botY + 1.5], [-(wL - 1), botY - 1], [-(wL + 3), midY + 7], [-(wL - 2), midY - 6], 16).slice(1),
          ...sampleCubic([-(wL - 2), midY - 6], [-(wL - 11), topY + 10], [-28, topY - 0.5], [0, topY], 18).slice(1),
        ]),
  ];
  strokePastelCrayon(ctx, pts, { width: 5.7, wobble: 0.42, fuzz: 1.05, seed, closed: true });

  ctx.restore();
}

/**
 * Authentic 小蜜蜂蜜蜜 Face:
 *   - HUGE diffused warm coral-peach cheek blushes covering the big puffy cheek pouches!
 *   - Compact, high-placed simple crayon dot eyes (NO shiny anime highlights!)
 *   - Chunky cozy crayon `ω` / open tongue laugh / crying wide mouth!
 */
function drawAuthenticMimiFace(ctx, {
  fx = 0,
  fy = -77,         // sits comfortably in upper-center between the big low blush pouches!
  yaw = 0,
  eyeMode = 'dot',  // 'dot' | 'blink' | 'happy' | 'squeeze' | 'wink' | 'focused' | 'shock' | 'cry'
  mouth = 'w',      // 'w' | 'laugh' | 'cry' | 'o' | 'pout' | 'munch' | 'none'
  blushAlpha = 1.0,
  blushShiftL = 0,
  blushShiftR = 0,
  tearPhase = 0,
} = {}) {
  ctx.save();
  ctx.translate(fx, fy);

  // 1. MASSIVE soft diffused coral-peach blush cheeks (exact Upload 1 & Upload 2 glow!)
  const sp = 35 * (1 - Math.abs(yaw) * 0.14);
  const cheeks = [
    { x: -sp - blushShiftL + yaw * 2, y: 12, r: 22.5 * (yaw > 0 ? 0.85 : 1.05) },
    { x: +sp + blushShiftR + yaw * 2, y: 12, r: 22.5 * (yaw < 0 ? 0.85 : 1.05) },
  ];
  for (const ch of cheeks) {
    ctx.save();
    ctx.translate(ch.x, ch.y);
    ctx.scale(1.08, 0.82);
    const g = ctx.createRadialGradient(0, 0, 1, 0, 0, ch.r);
    g.addColorStop(0.0, `rgba(255, 118, 98, ${0.72 * blushAlpha})`);
    g.addColorStop(0.50, `rgba(255, 148, 122, ${0.44 * blushAlpha})`);
    g.addColorStop(1.0, 'rgba(255, 175, 145, 0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(0, 0, ch.r, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // 2. Simple warm-crayon eyes (closer together, authentic storybook simplicity — NO anime glints!)
  const eyeSp = 17.5 * (1 - Math.abs(yaw) * 0.18);
  const lx = -eyeSp;
  const rx = +eyeSp;

  ctx.strokeStyle = CRAYON_DARK;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  if (eyeMode === 'dot') {
    // Simple hand-drawn warm cocoa crayon dots (slightly tilted organic ovals like Upload 2 / GIF!)
    ctx.fillStyle = CRAYON_DARK;
    ctx.beginPath();
    ctx.ellipse(lx, 0, 3.6, 3.2, -0.15, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(rx, 0, 3.6, 3.2, 0.15, 0, Math.PI * 2);
    ctx.fill();
  } else if (eyeMode === 'blink') {
    ctx.lineWidth = 3.8;
    ctx.beginPath();
    ctx.moveTo(lx - 4.4, 0.5); ctx.quadraticCurveTo(lx, 2.8, lx + 4.4, 0.5);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(rx - 4.4, 0.5); ctx.quadraticCurveTo(rx, 2.8, rx + 4.4, 0.5);
    ctx.stroke();
  } else if (eyeMode === 'happy') {
    // Exact Upload 2 sweet curved `^ ^` eyes!
    ctx.lineWidth = 4.4;
    ctx.beginPath();
    ctx.moveTo(lx - 4.8, 2.2); ctx.quadraticCurveTo(lx, -3.8, lx + 4.8, 2.2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(rx - 4.8, 2.2); ctx.quadraticCurveTo(rx, -3.8, rx + 4.8, 2.2);
    ctx.stroke();
  } else if (eyeMode === 'squeeze') {
    // Exact Upload 1 chunky `> <` crayon squint!
    strokePastelCrayon(ctx, [[lx - 4.8, -4.2], [lx + 3.8, 0.2], [lx - 4.8, 4.6]], {
      width: 4.5, wobble: 0.15, fuzz: 0.65, seed: 81,
    });
    strokePastelCrayon(ctx, [[rx + 4.8, -4.2], [rx - 3.8, 0.2], [rx + 4.8, 4.6]], {
      width: 4.5, wobble: 0.15, fuzz: 0.65, seed: 82,
    });
  } else if (eyeMode === 'wink') {
    ctx.fillStyle = CRAYON_DARK;
    ctx.beginPath();
    ctx.ellipse(lx, 0, 3.6, 3.2, 0, 0, Math.PI * 2);
    ctx.fill();
    strokePastelCrayon(ctx, [[rx + 4.8, -3.8], [rx - 3.6, 0.2], [rx + 4.8, 4.2]], {
      width: 4.3, wobble: 0.15, fuzz: 0.6, seed: 83,
    });
  } else if (eyeMode === 'focused') {
    ctx.fillStyle = CRAYON_DARK;
    ctx.beginPath(); ctx.arc(lx, 1.0, 3.4, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(rx, 1.0, 3.4, 0, Math.PI * 2); ctx.fill();
    ctx.lineWidth = 3.5;
    ctx.beginPath(); ctx.moveTo(lx - 5.2, -5.2); ctx.lineTo(lx + 3.6, -2.2); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(rx + 5.2, -5.2); ctx.lineTo(rx - 3.6, -2.2); ctx.stroke();
  } else if (eyeMode === 'shock') {
    ctx.lineWidth = 3.4;
    for (const ex of [lx, rx]) {
      ctx.fillStyle = COLLAR_WHITE;
      ctx.beginPath(); ctx.arc(ex, 0, 5.2, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = CRAYON_DARK;
      ctx.beginPath(); ctx.arc(ex, 0, 2.2, 0, Math.PI * 2); ctx.fill();
    }
  } else if (eyeMode === 'cry') {
    // Exact `final_step_10.png` top-left watery droopy crying Mimi eyes!
    ctx.lineWidth = 3.6;
    ctx.beginPath(); ctx.moveTo(lx - 5.5, 2.5); ctx.quadraticCurveTo(lx, -2.0, lx + 4.8, 0.0); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(rx + 5.5, 2.5); ctx.quadraticCurveTo(rx, -2.0, rx - 4.8, 0.0); ctx.stroke();

    const tears = [
      { x: lx - 3.2, y: 5.5 + Math.sin(tearPhase) * 1.4, rot: 0.25 },
      { x: rx + 3.2, y: 5.5 + Math.cos(tearPhase) * 1.4, rot: -0.25 },
    ];
    for (const tr of tears) {
      ctx.fillStyle = TEAR_CYAN;
      ctx.strokeStyle = '#5D92B8';
      ctx.lineWidth = 1.9;
      ctx.beginPath(); ctx.ellipse(tr.x, tr.y, 4.3, 4.8, tr.rot, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = COLLAR_WHITE;
      ctx.beginPath(); ctx.arc(tr.x - 1.0, tr.y - 1.2, 1.3, 0, Math.PI * 2); ctx.fill();
    }
  }

  // 3. Chunky cozy crayon mouth (exact Upload 1 & GIF style!)
  const mx = yaw * 3.5;
  const my = 8.0;
  ctx.save();
  ctx.translate(mx, my);
  ctx.strokeStyle = CRAYON_DARK;
  ctx.lineWidth = 4.2;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  if (mouth === 'w') {
    const pts = [
      ...sampleQuad([-9.2, -0.6], [-4.8, 6.2], [0, 0.8], 10),
      ...sampleQuad([0, 0.8], [4.8, 6.2], [9.2, -0.6], 10).slice(1),
    ];
    strokePastelCrayon(ctx, pts, { width: 4.4, wobble: 0.18, fuzz: 0.65, seed: 86 });
  } else if (mouth === 'laugh') {
    // Exact Upload 1 chunky `ω` with cute tiny open mouth peeking beneath!
    ctx.fillStyle = '#FF9C94';
    ctx.beginPath();
    ctx.moveTo(-4.8, 2.5);
    ctx.bezierCurveTo(-5.0, 12.2, 5.0, 12.2, 4.8, 2.5);
    ctx.closePath();
    ctx.fill();
    ctx.lineWidth = 3.8;
    ctx.stroke();

    const pts = [
      ...sampleQuad([-9.8, -0.8], [-5.0, 5.8], [0, 0.6], 10),
      ...sampleQuad([0, 0.6], [5.0, 5.8], [9.8, -0.8], 10).slice(1),
    ];
    strokePastelCrayon(ctx, pts, { width: 4.5, wobble: 0.16, fuzz: 0.65, seed: 87 });
  } else if (mouth === 'cry') {
    // Exact `final_step_10.png` top-left wide crying wavy white/pink mouth!
    ctx.fillStyle = '#FFF0F2';
    ctx.beginPath();
    ctx.moveTo(-14.5, 11.5);
    ctx.bezierCurveTo(-15.5, 2, -6, 0, 0, 0);
    ctx.bezierCurveTo(6, 0, 15.5, 2, 14.5, 11.5);
    ctx.quadraticCurveTo(0, 14, -14.5, 11.5);
    ctx.closePath();
    ctx.fill();
    ctx.lineWidth = 3.8;
    ctx.stroke();
    ctx.fillStyle = '#FF9C96';
    ctx.beginPath();
    ctx.ellipse(0, 8.8, 7.6, 2.6, 0, 0, Math.PI * 2);
    ctx.fill();
  } else if (mouth === 'o') {
    ctx.fillStyle = '#FF9C94';
    ctx.beginPath();
    ctx.ellipse(0, 5.0, 4.6, 5.6, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.lineWidth = 3.8;
    ctx.stroke();
  } else if (mouth === 'munch') {
    // Exact Upload 2 happy munching upper lip resting right over the sesame burger!
    const pts = [
      ...sampleQuad([-12, -1.0], [-5.5, 6.2], [0, 2.0], 10),
      ...sampleQuad([0, 2.0], [5.5, 6.2], [12, -1.0], 10).slice(1),
    ];
    strokePastelCrayon(ctx, pts, { width: 4.6, wobble: 0.2, fuzz: 0.7, seed: 88 });
  }

  ctx.restore();
  ctx.restore();
}

/**
 * Cute small fluffy white mitten paw (exact match to `step_6_shot_1.png` Row 2 Col 4!).
 */
function drawWhitePaw(ctx, x, y, rot = 0, rx = 10.5, ry = 8.2, seed = 40) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot);
  ctx.fillStyle = COLLAR_WHITE;
  ctx.beginPath();
  ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();

  const pts = [];
  for (let i = 0; i <= 18; i++) {
    const a = (i / 18) * Math.PI * 2;
    pts.push([Math.cos(a) * rx, Math.sin(a) * ry]);
  }
  strokePastelCrayon(ctx, pts, { width: 4.3, wobble: 0.24, fuzz: 0.75, seed, closed: true });
  ctx.restore();
}

// ─────────────────────────────────────────────────────────────────────────────
// Authentic Storybook Props (Upload 1 Cake Table, Upload 2 Burger, Crayon Hearts!)
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Chunky soft crayon-red teardrop / heart puff (exact match to User Upload 2 top!)
 */
function drawCrayonHeart(ctx, x, y, size = 9.0, rot = 0) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot);
  const s = size;
  ctx.fillStyle = HEART_RED;
  ctx.beginPath();
  ctx.moveTo(0, s * 0.48);
  ctx.bezierCurveTo(-s * 1.12, -s * 0.32, -s * 0.84, -s * 1.24, 0, -s * 0.44);
  ctx.bezierCurveTo(s * 0.84, -s * 1.24, s * 1.12, -s * 0.32, 0, s * 0.48);
  ctx.closePath();
  ctx.fill();

  // Soft fuzzy crayon edge
  ctx.strokeStyle = 'rgba(217, 83, 75, 0.50)';
  ctx.lineWidth = 2.2;
  ctx.stroke();
  ctx.restore();
}

/**
 * Exact layered sesame-seed hamburger from User Upload 2!!
 */
function drawUpload2Burger(ctx, x, y, squish = 0) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(1 + squish * 0.04, 1 - squish * 0.06);

  // Bottom bun
  ctx.fillStyle = '#F2B26B';
  ctx.beginPath();
  ctx.roundRect(-34, 8, 68, 12, [3, 3, 7, 7]);
  ctx.fill();
  strokePastelCrayon(ctx, [[-34, 10], [-34, 18], [34, 18], [34, 10]], { width: 4.4, fuzz: 0.75, seed: 201 });

  // Cocoa patty
  ctx.fillStyle = '#7E4A35';
  ctx.beginPath();
  ctx.roundRect(-36, 0, 72, 10, 5);
  ctx.fill();

  // Red tomato sliver on right (exact Upload 2 detail!)
  ctx.fillStyle = '#DF5248';
  ctx.beginPath();
  ctx.roundRect(6, -1, 24, 5.5, 2.5);
  ctx.fill();

  // Melted yellow cheese peek
  ctx.fillStyle = '#FFD358';
  ctx.beginPath();
  ctx.roundRect(-16, -2, 24, 5.5, 2.5);
  ctx.fill();

  // Crisp pastel-green lettuce strip
  ctx.fillStyle = '#A4DC6A';
  ctx.beginPath();
  ctx.roundRect(-36, -7, 72, 7.5, 3.5);
  ctx.fill();
  strokePastelCrayon(ctx, [[-35, -3], [35, -3]], { width: 3.2, fuzz: 0.5, seed: 202 });

  // Wide golden sesame top bun!
  ctx.fillStyle = '#F7BC73';
  ctx.beginPath();
  ctx.roundRect(-35, -20, 70, 15, [11, 11, 3, 3]);
  ctx.fill();

  // Crayon outline around whole burger bun
  const bunPts = [
    ...sampleQuad([-35, -7], [-36, -20], [-20, -20], 8),
    [-20, -20], [20, -20],
    ...sampleQuad([20, -20], [36, -20], [35, -7], 8).slice(1),
    [35, 16], [-35, 16], [-35, -7],
  ];
  strokePastelCrayon(ctx, bunPts, { width: 4.8, wobble: 0.3, fuzz: 0.85, seed: 203 });

  // Tiny white sesame seeds across top bun!
  ctx.fillStyle = '#FFF9E8';
  for (const [sx, sy] of [[-22, -13], [-12, -15], [-2, -13], [9, -15], [19, -13], [26, -11]]) {
    ctx.beginPath();
    ctx.ellipse(sx, sy, 2.2, 1.3, 0.2, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.restore();
}

/**
 * Exact warm milk-chocolate wooden table + heart cream cake + fork & spoon from User Upload 1!!
 */
function drawUpload1CakeTable(ctx, {
  spoonY = 0,
  forkY = 0,
  cakeSquish = 0,
} = {}) {
  ctx.save();

  // 1. Cozy milk-chocolate brown wooden table block (exact Upload 1 color #9E6E58!)
  ctx.fillStyle = TABLE_BROWN;
  ctx.beginPath();
  ctx.roundRect(-72, -31, 144, 33, [6, 6, 14, 14]);
  ctx.fill();
  strokePastelCrayon(ctx, [[-71, -30], [71, -30]], { width: 5.0, wobble: 0.3, fuzz: 0.85, seed: 210 });

  // 2. Crisp white oval plate on table
  ctx.fillStyle = COLLAR_WHITE;
  ctx.beginPath();
  ctx.ellipse(0, -14, 30, 12, 0, 0, Math.PI * 2);
  ctx.fill();
  const platePts = [];
  for (let i = 0; i <= 24; i++) {
    const a = (i / 24) * Math.PI * 2;
    platePts.push([Math.cos(a) * 30, -14 + Math.sin(a) * 12]);
  }
  strokePastelCrayon(ctx, platePts, { width: 4.4, wobble: 0.25, fuzz: 0.8, seed: 211, closed: true });

  // 3. Cute creamy heart-top cake resting on the plate!
  ctx.save();
  ctx.translate(0, -16);
  ctx.scale(1 + cakeSquish * 0.04, 1 - cakeSquish * 0.04);
  ctx.fillStyle = '#FCE6B8';
  ctx.beginPath();
  ctx.moveTo(-20, 2);
  ctx.lineTo(-20, -12);
  ctx.bezierCurveTo(-20, -21, -6, -22, 0, -15);
  ctx.bezierCurveTo(6, -22, 20, -21, 20, -12);
  ctx.lineTo(20, 2);
  ctx.quadraticCurveTo(0, 7, -20, 2);
  ctx.closePath();
  ctx.fill();
  // Soft cream icing top highlight
  ctx.fillStyle = '#FFF3D4';
  ctx.beginPath();
  ctx.ellipse(0, -11, 17, 6, 0, 0, Math.PI * 2);
  ctx.fill();

  const cakePts = [
    [-20, 2], [-20, -12],
    ...sampleCubic([-20, -12], [-20, -21], [-6, -22], [0, -15], 10).slice(1),
    ...sampleCubic([0, -15], [6, -22], [20, -21], [20, -12], 10).slice(1),
    [20, 2],
    ...sampleQuad([20, 2], [0, 7], [-20, 2], 8).slice(1),
  ];
  strokePastelCrayon(ctx, cakePts, { width: 4.4, wobble: 0.25, fuzz: 0.8, seed: 212 });
  ctx.restore();

  // 4. Cute cream SPOON held upright on left (exact Upload 1!)
  ctx.save();
  ctx.translate(-46, -32 + spoonY);
  strokePastelCrayon(ctx, [[0, 2], [0, -18]], { width: 4.5, fuzz: 0.7, seed: 213 });
  ctx.fillStyle = BODY_CREAM;
  ctx.beginPath();
  ctx.ellipse(0, -24, 7.5, 9.5, 0, 0, Math.PI * 2);
  ctx.fill();
  const spPts = [];
  for (let i = 0; i <= 16; i++) {
    const a = (i / 16) * Math.PI * 2;
    spPts.push([Math.cos(a) * 7.5, -24 + Math.sin(a) * 9.5]);
  }
  strokePastelCrayon(ctx, spPts, { width: 4.3, fuzz: 0.7, seed: 214, closed: true });
  ctx.restore();

  // 5. Cute cream FORK held upright on right (exact Upload 1!)
  ctx.save();
  ctx.translate(46, -32 + forkY);
  strokePastelCrayon(ctx, [[0, 2], [0, -17]], { width: 4.5, fuzz: 0.7, seed: 215 });
  ctx.fillStyle = BODY_CREAM;
  ctx.beginPath();
  ctx.roundRect(-8.5, -31, 17, 15, [4, 4, 7, 7]);
  ctx.fill();
  strokePastelCrayon(ctx, [[-8, -30], [-8, -19], [0, -16], [8, -19], [8, -30]], { width: 4.2, fuzz: 0.7, seed: 216 });
  strokePastelCrayon(ctx, [[-2.5, -31], [-2.5, -23]], { width: 3.4, fuzz: 0.5, seed: 217 });
  strokePastelCrayon(ctx, [[2.5, -31], [2.5, -23]], { width: 3.4, fuzz: 0.5, seed: 218 });
  ctx.restore();

  ctx.restore();
}

/**
 * Cozy wooden coding desk + cream honey-hexagon laptop (Row 7 Working!)
 */
function drawCozyCodingDesk(ctx, bounce = 0, glowPhase = 0) {
  ctx.save();
  // Warm brown desk top strip (consistent storybook aesthetic with Upload 1!)
  ctx.fillStyle = TABLE_BROWN;
  ctx.beginPath();
  ctx.roundRect(-64, -14, 128, 16, [5, 5, 10, 10]);
  ctx.fill();
  strokePastelCrayon(ctx, [[-63, -13], [63, -13]], { width: 4.6, fuzz: 0.8, seed: 220 });

  ctx.translate(0, -13 + bounce);

  // Soft warm honey glow
  const glowR = 26 + Math.sin(glowPhase * Math.PI * 2) * 3;
  const g = ctx.createRadialGradient(0, -18, 2, 0, -18, glowR);
  g.addColorStop(0, 'rgba(255, 224, 110, 0.50)');
  g.addColorStop(1, 'rgba(255, 224, 110, 0)');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(0, -18, glowR, 0, Math.PI * 2);
  ctx.fill();

  // Cream mini laptop lid
  ctx.fillStyle = '#FFF9EC';
  ctx.beginPath();
  ctx.roundRect(-27, -27, 54, 28, 6);
  ctx.fill();
  strokePastelCrayon(ctx, [[-27, -24], [27, -24], [27, 1], [-27, 1]], { width: 4.4, fuzz: 0.75, seed: 221, closed: true });

  // Tiny honey hexagon badge
  ctx.fillStyle = '#FFB830';
  ctx.strokeStyle = CRAYON_DARK;
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2 - Math.PI / 6;
    const px = Math.cos(a) * 6.2;
    const py = -12 + Math.sin(a) * 6.2;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.restore();
}

function drawSparkle(ctx, x, y, size = 6.5, color = STAR_GOLD) {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = color;
  ctx.strokeStyle = CRAYON_DARK;
  ctx.lineWidth = 2.2;
  ctx.lineJoin = 'round';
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

function drawPollenDust(ctx, x, y, r = 4.2, alpha = 0.85) {
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.fillStyle = '#FFF5CC';
  ctx.strokeStyle = WING_STROKE;
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.restore();
}

function drawTearBead(ctx, x, y, scale = 0.8, rot = 0) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot);
  ctx.scale(scale, scale);
  ctx.fillStyle = TEAR_CYAN;
  ctx.strokeStyle = '#5D92B8';
  ctx.lineWidth = 2.0;
  ctx.beginPath();
  ctx.moveTo(0, -8);
  ctx.bezierCurveTo(5, -1, 6, 4.5, 0, 7.2);
  ctx.bezierCurveTo(-6, 4.5, -5, -1, 0, -8);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = COLLAR_WHITE;
  ctx.beginPath();
  ctx.arc(-1.4, 1.8, 1.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

// ─────────────────────────────────────────────────────────────────────────────
// Core Authentic 小蜜蜂蜜蜜 Composer
// ─────────────────────────────────────────────────────────────────────────────

function drawMimi(ctx, opts = {}) {
  const {
    offsetX = 0,
    offsetY = 0,
    rot = 0,
    scaleX = 1,
    scaleY = 1,
    flipX = false,

    shadowScale = 1.0,
    shadowAlpha = 0.13,

    headCX = 0,
    cheekL = 62,
    cheekR = 62,
    puffL = 0,
    antL = 0,
    antR = 0,
    frazzled = false,

    // Authentic ONE delicate sketchy back wing on rear side!
    showBackWing = true,
    wingSide = 1,          // 1 = back-right (exact Upload 2 & final_step_10!), -1 = back-left
    wingFlap = 0,
    wingBlur = false,
    wingScale = 1.0,

    faceX = 0,
    faceY = -77,
    yaw = 0,
    eyeMode = 'dot',
    mouth = 'w',
    blushAlpha = 1.0,
    blushShiftL = 0,
    blushShiftR = 0,
    tearPhase = 0,

    showBody = true,
    legL = [-19, -7, -22, -1.5, -1],
    legR = [19, -7, 22, -1.5, 1],
    paws = [],
    seed = 1,
    afterMimi = null,
  } = opts;

  if (shadowAlpha > 0) {
    drawShadow(ctx, 40 * shadowScale, 5.0 * shadowScale, shadowAlpha, offsetX);
  }

  ctx.save();
  ctx.translate(offsetX, offsetY);
  if (flipX) ctx.scale(-1, 1);
  ctx.rotate(rot);
  ctx.scale(scaleX, scaleY);

  // 1. Delicate sketchy translucent wing tucked neatly behind the rear lower side!
  if (showBackWing) {
    drawBackSketchWing(ctx, wingSide * 41, -24, wingSide, wingFlap, wingScale, wingBlur);
  }

  // 2. Tiny stick legs + compact flat-bottomed striped body + thin ruffled white collar
  if (showBody) {
    if (legL) drawTinyStickLeg(ctx, legL[0], legL[1], legL[2], legL[3], legL[4], seed + 40);
    if (legR) drawTinyStickLeg(ctx, legR[0], legR[1], legR[2], legR[3], legR[4], seed + 41);
    drawCompactStripedBody(ctx, { cx: headCX * 0.25, seed: seed + 20 });
    drawThinCloudCollar(ctx, { cx: headCX * 0.45, seed: seed + 30 });
  }

  // 3. Giant squat lumpy-cheek golden dumpling head!
  drawAuthenticMimiHead(ctx, {
    cx: headCX,
    cheekL,
    cheekR,
    puffL,
    antL,
    antR,
    frazzled,
    seed,
  });

  // 4. Huge diffused coral-peach cheeks + simple crayon eyes & chunky ω mouth!
  drawAuthenticMimiFace(ctx, {
    fx: faceX + headCX * 0.85,
    fy: faceY,
    yaw,
    eyeMode,
    mouth,
    blushAlpha,
    blushShiftL,
    blushShiftR,
    tearPhase,
  });

  // 5. Optional fluffy white mitten paws
  for (let i = 0; i < paws.length; i++) {
    const p = paws[i];
    drawWhitePaw(ctx, p.x, p.y, p.rot || 0, p.rx || 10, p.ry || 8, seed + 50 + i);
  }

  if (afterMimi) afterMimi(ctx);

  ctx.restore();
}

// ─────────────────────────────────────────────────────────────────────────────
// All 11 Codex v2 Rows Choreographed in Authentic 小蜜蜂蜜蜜 Style!
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Row 0: IDLE (6 frames) — Exact standing Mimi (`step_6_shot_1.png` Row 1 Col 4!)
 * Soft dumpling squish bounce, delicate rear wing micro-flutter, gentle blink on frame 5!
 */
function renderIdle(ctx, col) {
  const t = (col / 6) * Math.PI * 2;
  const squish = Math.sin(t);
  const hop = (col === 2 || col === 3) ? -3.5 : (col === 1 || col === 4 ? -1.5 : 0);
  const sway = col === 2 ? -0.035 : col === 3 ? 0.035 : 0;

  drawMimi(ctx, {
    offsetY: hop,
    rot: sway,
    scaleX: 1 - squish * 0.030,
    scaleY: 1 + squish * 0.032,
    shadowScale: 1 - Math.abs(hop) * 0.03,
    antL: Math.sin(t) * 2.0,
    antR: -Math.sin(t) * 2.0,
    wingFlap: col % 2 === 0 ? -0.18 : 0.20,
    eyeMode: col === 5 ? 'blink' : 'dot',
    mouth: 'w',
    seed: 10,
  });
}

/**
 * Row 1 & Row 2: RUNNING-RIGHT & RUNNING-LEFT (8 frames each)
 * Chubby dumpling waddle-buzz dash! Rear sketchy wing fluttering fast, tiny stick legs paddling!
 */
function renderWaddleDash(ctx, col, facingLeft = false) {
  const phase = (col / 8) * Math.PI * 2;
  const stride = Math.sin(phase);
  const air = Math.abs(Math.sin(phase));
  const hover = -7.0 - Math.sin(phase * 2) * 4.2;
  const tilt = 0.12 + air * 0.04;

  const showDust = col === 1 || col === 2 || col === 5 || col === 6;
  const age = (col === 2 || col === 6) ? 1 : 0;
  if (showDust) {
    const dir = facingLeft ? 1 : -1;
    drawPollenDust(ctx, dir * (44 + age * 11), -14 - age * 6, 4.2 - age * 1.1, 0.88 - age * 0.3);
    if (age === 1) drawPollenDust(ctx, dir * 34, -8, 2.8, 0.65);
  }

  drawMimi(ctx, {
    flipX: facingLeft,
    offsetY: hover,
    rot: tilt,
    scaleX: 1.04 - air * 0.06,
    scaleY: 0.96 + air * 0.06,
    shadowScale: 0.80 - air * 0.14,
    shadowAlpha: 0.11,
    headCX: 3,
    wingSide: -1, // trails behind the rear when dashing right!
    wingFlap: col % 2 === 0 ? -0.45 : 0.35,
    wingBlur: true,
    wingScale: 1.15,
    faceX: 10,
    faceY: -77,
    yaw: 0.48,
    eyeMode: air > 0.72 ? 'happy' : 'dot',
    mouth: air > 0.72 ? 'laugh' : 'w',
    legL: [-14, -9, -18 + stride * 11, -2 - Math.max(0, -stride) * 4, 1],
    legR: [12, -9, 15 - stride * 11, -2 - Math.max(0, stride) * 4, 1],
    seed: 20,
  });
}

/**
 * Row 3: WAVING (4 frames) — Exact "Yes!!" cheering Mimi (`step_6_shot_1.png` Row 2 Col 4 & `step_8.png` Row 1 Col 4!)
 */
function renderWaving(ctx, col) {
  const hops = [0, -6.0, -2.5, -4.5];
  const tilts = [-0.045, 0.04, 0.055, -0.02];
  const pawY = [-30, -40, -43, -34][col];

  drawMimi(ctx, {
    offsetY: hops[col],
    rot: tilts[col],
    scaleX: col % 2 === 1 ? 0.96 : 1.03,
    scaleY: col % 2 === 1 ? 1.05 : 0.97,
    shadowScale: 1 - Math.abs(hops[col]) * 0.03,
    wingFlap: col % 2 === 0 ? -0.30 : 0.25,
    wingBlur: col === 1 || col === 2,
    eyeMode: col === 1 || col === 2 ? 'squeeze' : 'happy',
    mouth: col === 1 || col === 2 ? 'laugh' : 'w',
    blushAlpha: 1.15,
    paws: [
      { x: -34, y: pawY, rot: -0.35, rx: 11, ry: 8.5 },
      { x: 34,  y: pawY, rot: 0.35,  rx: 11, ry: 8.5 },
    ],
    seed: 30,
    afterMimi: (c) => {
      if (col === 1 || col === 2) {
        drawSparkle(c, -60, -104, 6.8, STAR_GOLD);
        drawSparkle(c, 60, -100, 6.0, SPARKLE_PINK);
        drawSparkle(c, 50, -120, 4.4, STAR_GOLD);
      }
    },
  });
}

/**
 * Row 4: JUMPING (5 frames) — Pancake squish -> buzzing happy leap with 3 floating crayon-red hearts!
 */
function renderJumping(ctx, col) {
  const frames = [
    {
      offsetY: 0, scaleX: 1.13, scaleY: 0.84, shadowScale: 1.14, shadowAlpha: 0.16,
      wingFlap: 0.22, eyeMode: 'dot', mouth: 'w', hearts: 0,
      legL: [-23, -9, -27, -2, -1], legR: [23, -9, 27, -2, 1],
    },
    {
      offsetY: -16, scaleX: 0.93, scaleY: 1.07, shadowScale: 0.78, shadowAlpha: 0.10,
      wingFlap: -0.42, wingBlur: true, eyeMode: 'happy', mouth: 'laugh', hearts: 1,
      legL: [-15, -9, -17, 1, -1], legR: [15, -9, 17, 1, 1], dust: 'launch',
    },
    {
      offsetY: -24, scaleX: 1.02, scaleY: 0.98, shadowScale: 0.62, shadowAlpha: 0.08,
      wingFlap: -0.32, wingBlur: true, wingScale: 1.15,
      eyeMode: 'squeeze', mouth: 'laugh', blushAlpha: 1.18, hearts: 3,
      legL: [-20, -9, -29, -4, -1], legR: [20, -9, 29, -4, 1],
      paws: [
        { x: -40, y: -42, rot: -0.45, rx: 10, ry: 8 },
        { x: 40,  y: -42, rot: 0.45,  rx: 10, ry: 8 },
      ],
    },
    {
      offsetY: -13, scaleX: 0.95, scaleY: 1.04, shadowScale: 0.82, shadowAlpha: 0.10,
      wingFlap: 0.28, eyeMode: 'happy', mouth: 'laugh', hearts: 2,
      legL: [-16, -9, -19, 0, -1], legR: [16, -9, 19, 0, 1],
    },
    {
      offsetY: 0, scaleX: 1.10, scaleY: 0.88, shadowScale: 1.10, shadowAlpha: 0.15,
      wingFlap: 0.14, eyeMode: 'happy', mouth: 'w', hearts: 0,
      legL: [-21, -9, -25, -2, -1], legR: [21, -9, 25, -2, 1], dust: 'land',
    },
  ];

  const f = frames[col];
  if (f.dust === 'launch') {
    drawPollenDust(ctx, -22, -3, 4.2, 0.72);
    drawPollenDust(ctx, 22, -3, 4.2, 0.72);
  } else if (f.dust === 'land') {
    drawPollenDust(ctx, -42, -3, 4.5, 0.76);
    drawPollenDust(ctx, 42, -3, 4.5, 0.76);
  }

  drawMimi(ctx, {
    ...f,
    seed: 40,
    afterMimi: (c) => {
      if (f.hearts >= 1) drawCrayonHeart(c, 0, -118, f.hearts === 3 ? 9.5 : 7.5, 0.04);
      if (f.hearts >= 2) drawCrayonHeart(c, -45, -105, 7.8, -0.22);
      if (f.hearts >= 3) drawCrayonHeart(c, 45, -105, 7.8, 0.22);
    },
  });
}

/**
 * Row 5: FAILED (8 frames) — Exact "!!" Shock + Crying Mimi (`final_step_10.png` Top-Left!)
 */
function renderFailed(ctx, col) {
  if (col <= 1) {
    drawMimi(ctx, {
      offsetY: col === 0 ? -7 : -1,
      rot: col === 0 ? -0.045 : 0.04,
      scaleX: col === 0 ? 0.95 : 1.07,
      scaleY: col === 0 ? 1.06 : 0.92,
      frazzled: true,
      wingFlap: 0.40,
      eyeMode: 'shock',
      mouth: col === 0 ? 'o' : 'cry',
      blushAlpha: 0.55,
      seed: 50 + col,
      afterMimi: (c) => {
        if (col === 0) {
          strokePastelCrayon(c, [[-56, -116], [-50, -100]], { width: 4.0, color: HEART_RED, outerColor: '#F0857E', fuzz: 0.6, seed: 51 });
          strokePastelCrayon(c, [[-44, -120], [-41, -104]], { width: 4.0, color: HEART_RED, outerColor: '#F0857E', fuzz: 0.6, seed: 52 });
          c.fillStyle = HEART_RED;
          c.beginPath(); c.arc(-48, -94, 2.3, 0, Math.PI * 2); c.fill();
          c.beginPath(); c.arc(-40, -98, 2.3, 0, Math.PI * 2); c.fill();
        }
        drawTearBead(c, 52, -92 + col * 8, 0.85, 0.2);
      },
    });
    return;
  }

  const cIdx = col - 2;
  const phase = (cIdx / 6) * Math.PI * 2;
  const shiverX = cIdx % 2 === 0 ? -1.8 : 1.8;
  const sobSquish = Math.sin(phase) * 0.032;

  drawMimi(ctx, {
    offsetX: shiverX,
    offsetY: Math.abs(Math.sin(phase)) * 2.0,
    scaleX: 1.05 + sobSquish,
    scaleY: 0.93 - sobSquish,
    wingFlap: 0.45 + Math.sin(phase) * 0.08,
    eyeMode: 'cry',
    mouth: 'cry',
    blushAlpha: 0.72,
    tearPhase: phase,
    seed: 55,
    afterMimi: (c) => {
      const p1 = (cIdx % 3) / 2;
      const p2 = ((cIdx + 1) % 3) / 2;
      drawTearBead(c, -26 - p1 * 4, -64 + p1 * 24, 0.62, 0.20);
      drawTearBead(c, 26 + p2 * 4, -64 + p2 * 24, 0.62, -0.20);
    },
  });
}

/**
 * Row 6: WAITING (6 frames) — DIRECT ANIMATED RECREATION OF USER UPLOAD 2 (BURGER MIMI!!)!
 * Giant marshmallow left cheek puffed way out, cozy sesame hamburger right under Mimi's munching
 * mouth, white ruffled collar & striped bottom peeking right, delicate gray back-right wing,
 * and 3 chunky crayon-red floating hearts pulsing gently above!
 */
function renderWaiting(ctx, col) {
  const t = (col / 6) * Math.PI * 2;
  const chew = col % 2 === 0 ? 1 : 0;
  const heartBob = Math.sin(t) * 3.5;

  drawMimi(ctx, {
    offsetY: chew ? 1.5 : -1.0,
    scaleX: 1.0 + (chew ? 0.032 : -0.015),
    scaleY: 1.0 + (chew ? -0.028 : 0.018),
    // Iconic big puffed-out left hamster cheek directly from User Upload 2!!
    cheekL: 62,
    cheekR: 61 + chew * 1.5,
    puffL: 8.5 + chew * 4.5,
    wingSide: 1,
    wingFlap: chew ? 0.14 : -0.16,
    faceX: -5,
    faceY: -78 + (chew ? 1.5 : 0),
    eyeMode: col === 2 || col === 5 ? 'squeeze' : 'happy',
    mouth: 'munch',
    blushAlpha: 1.15,
    blushShiftL: 5.5,
    seed: 65,
    afterMimi: (c) => {
      // Wide sesame hamburger tucked right into Mimi's chomping mouth (exact Upload 2 composition!)
      drawUpload2Burger(c, -14, -27 + (chew ? 1.5 : -1.0), chew ? 0.8 : -0.2);

      // Iconic 3 chunky crayon-red floating hearts/marks pulsing above (exact Upload 2!)
      drawCrayonHeart(c, -48, -112 + heartBob, 7.6 + chew * 0.7, -0.15);
      drawCrayonHeart(c, 0,   -126 - heartBob, 9.2 + (1 - chew) * 0.7, 0.04);
      drawCrayonHeart(c, 48,  -112 + heartBob, 7.6 + chew * 0.7, 0.15);
    },
  });
}

/**
 * Row 7: RUNNING / WORKING (6 frames) — Worker-Bee Mimi coding at the cozy brown wooden desk!
 */
function renderWorking(ctx, col) {
  const t = (col / 6) * Math.PI * 2;
  const bob = col % 2 === 0 ? -2.2 : 1.0;
  const leftPound = col % 2 === 0 ? -8.5 : 1.5;
  const rightPound = col % 2 === 1 ? -8.5 : 1.5;

  drawMimi(ctx, {
    offsetY: bob * 0.5,
    rot: Math.sin(t) * 0.036,
    shadowAlpha: 0,
    wingFlap: col % 2 === 0 ? -0.45 : 0.35,
    wingBlur: true,
    wingScale: 1.15,
    faceY: -80,
    eyeMode: col === 2 || col === 5 ? 'squeeze' : 'focused',
    mouth: col === 1 || col === 4 ? 'o' : 'w',
    legL: null,
    legR: null,
    seed: 75,
    afterMimi: (c) => {
      drawCozyCodingDesk(c, bob * 0.4, col / 6);
      drawWhitePaw(c, -25, -34 + leftPound, -0.25, 9.2, 7.5, 76);
      drawWhitePaw(c, 25,  -34 + rightPound, 0.25, 9.2, 7.5, 77);

      // Rapid typing speed ticks
      c.strokeStyle = WING_STROKE;
      c.lineWidth = 2.6;
      c.lineCap = 'round';
      if (col % 2 === 0) {
        c.beginPath(); c.moveTo(-43, -44); c.lineTo(-52, -50); c.stroke();
        c.beginPath(); c.moveTo(-44, -35); c.lineTo(-52, -36); c.stroke();
      } else {
        c.beginPath(); c.moveTo(43, -44); c.lineTo(52, -50); c.stroke();
        c.beginPath(); c.moveTo(44, -35); c.lineTo(52, -36); c.stroke();
      }

      if (col === 1 || col === 4) {
        drawTearBead(c, -56, -96, 0.72, -0.35);
        drawSparkle(c, 56, -110, 6.2, STAR_GOLD);
      } else if (col === 2 || col === 5) {
        drawSparkle(c, -56, -112, 5.4, SPARKLE_PINK);
      }
    },
  });
}

/**
 * Row 8: REVIEW (6 frames) — DIRECT ANIMATED RECREATION OF USER UPLOAD 1 (CAKE TABLE MIMI!!)!
 * Sitting behind the warm milk-chocolate wooden table, ecstatic `> <` eyes + open `ω` tongue laugh,
 * giant glowing coral blush, tapping the cute cream spoon & fork excitedly over the heart-shaped cake!
 */
function renderReview(ctx, col) {
  const t = (col / 6) * Math.PI * 2;
  const bounce = Math.abs(Math.sin(t)) * -4.2;
  const spoonY = col % 2 === 0 ? -5.5 : 1.0;
  const forkY = col % 2 === 1 ? -5.5 : 1.0;
  const sway = Math.sin(t) * 0.038;

  drawMimi(ctx, {
    offsetY: bounce * 0.6 - 5, // cozy white collar sits snugly right behind the cake table (zero gap!)
    rot: sway,
    scaleX: 1 + (col % 2 === 0 ? 0.02 : -0.015),
    scaleY: 1 + (col % 2 === 0 ? -0.02 : 0.02),
    shadowAlpha: 0,
    showBackWing: false,
    showBody: true, // keeps white ruffled collar peeking naturally above the cake just like Upload 1!
    legL: null,
    legR: null,
    cheekL: 64,
    cheekR: 63,
    faceY: -80,
    eyeMode: col === 4 ? 'happy' : 'squeeze', // exact Upload 1 ecstatic `> <` eyes!
    mouth: 'laugh',                            // exact Upload 1 open `ω` tongue laugh!
    blushAlpha: 1.18,
    seed: 85,
  });

  // Cozy milk-chocolate wooden table + white plate + heart cream cake + tapping spoon & fork!
  drawUpload1CakeTable(ctx, {
    spoonY,
    forkY,
    cakeSquish: col % 2 === 0 ? 0.4 : -0.2,
  });

  if (col === 2 || col === 3 || col === 5) {
    drawSparkle(ctx, -58, -118, col === 2 ? 7.0 : 5.4, STAR_GOLD);
    drawSparkle(ctx, 58, -116, col === 3 ? 6.6 : 5.0, SPARKLE_PINK);
  }
}

/**
 * Row 9 & Row 10: 16-DIRECTION CURSOR LOOK (Codex v2 — 0° UP clockwise every 22.5°)
 */
function renderLookDirection(ctx, deg) {
  const rad = (deg * Math.PI) / 180;
  const dx = Math.sin(rad);
  const dy = -Math.cos(rad);

  const headCX = dx * 3.8;
  const faceX = Math.sin(dx * 1.10) * 18.0;
  const faceY = -77 + Math.sin(dy * 1.05) * 10.5;
  const yaw = dx * 0.68;

  drawMimi(ctx, {
    rot: dx * 0.030,
    headCX,
    cheekL: 62 + Math.max(0, -dx) * 4.5,
    cheekR: 62 + Math.max(0, dx) * 4.5,
    antL: -dx * 2.2,
    antR: -dx * 2.2,
    wingSide: 1,
    wingFlap: -0.06 + dy * 0.14,
    showBackWing: dx < 0.78,
    faceX,
    faceY,
    yaw,
    eyeMode: 'dot',
    mouth: 'w',
    seed: 95,
  });
}

// ─────────────────────────────────────────────────────────────────────────────
// Smooth Velvety 4× Area-Average Downsampler (Preserves Soft Crayon Grain!)
// ─────────────────────────────────────────────────────────────────────────────

function downsampleCellPastel(srcData, srcW, dstW, dstH, ss) {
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
      if (avgA > 0.004) {
        out[idx]     = Math.max(0, Math.min(255, Math.round(rAcc / aAcc)));
        out[idx + 1] = Math.max(0, Math.min(255, Math.round(gAcc / aAcc)));
        out[idx + 2] = Math.max(0, Math.min(255, Math.round(bAcc / aAcc)));
        out[idx + 3] = Math.max(0, Math.min(255, Math.round(avgA * 255)));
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
    case 1: renderWaddleDash(ctx, col, false); break;
    case 2: renderWaddleDash(ctx, col, true); break;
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
        const img = downsampleCellPastel(hiData, hiW, CELL_W, CELL_H, supersample);
        outCtx.putImageData(img, c * CELL_W, r * CELL_H);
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
