/**
 * Interactive demo "novi-assistant" (novidea/interactive block), Capabilities page.
 * Source: Novidea Asset Studio export "novidea-asset-100-v3.js" (from the owner, 18/12/2026).
 * One change: textFont() uses the site font (Rubik Variable) set by ../frame.js, with sans-serif as fallback.
 * Replaces the 3-step version of 17/12/2026. Loaded by ../frame.js after p5.js 1.9.4; frame.js pauses it off screen.
 *
 * NOVIDEA — NOVI ASSISTANT INTERACTIVE PRODUCT WALKTHROUGH (RTL / HEBREW)
 * -------------------------------------------------------------------------
 * 1. UI Anatomy & Constraints:
 *    - Aspect Ratio: Responsive Fill (100% windowWidth x windowHeight) with proportional scaling.
 *    - Theme Mode: Light Mode (#FFFFFF canvas, #F8F9FA / #EEF2F6 surfaces, #1A1440 Deep Navy,
 *      #DDA63A Signature Yellow, #AFA3FF Lilac (was #7FB6D6 Sky Blue), #C23F3F Coral Red).
 *    - Direction: Strict RTL (Right-to-Left) with Hebrew copy preserved from the 4 screens.
 * 2. Motion Architecture:
 *    - 0.0s–1.5s: Choreographed easeOutExpo entrance from right-to-left into a locked shell.
 *    - >1.5s: Outer shell, frame, and header lock 100% stationary.
 *    - Internal Motion: Drawer width morphs smoothly (Step 1 narrow -> Step 2–4 expanded),
 *      dashboard KPI cards & bar chart reflow dynamically, AI insights stream in Step 3,
 *      and Step 4 highlights verified billing KPIs (£274,374 / 1,524.3 hrs) with hover & click states.
 * 3. Normalized Bounding Boxes (inside outer shell):
 *    - Top Header: x: 0..1, y: 0..0.075
 *    - Right Icon Rail / Left Rail: mirrored clean workspace rail (x: 0..0.042, y: 0.075..1)
 *    - Dashboard Canvas: x: 0.042..(1 - drawerRatio), y: 0.075..1
 *    - NOVI Assistant Drawer: x: (1 - drawerRatio)..1, y: 0.075..1 (drawerRatio: 0.34 -> 0.58)
 */

// --- PALETTE CONSTANTS (PRE-ALLOCATED) ---
const COL = {
  bg: '#FFFFFF',
  surface: '#F8F9FA',
  surfaceAlt: '#EEF2F6',
  border: '#E2E8F0',
  navy: '#1A1440',
  yellow: '#DDA63A',
  sky: '#AFA3FF',
  coral: '#C23F3F',
  grey: '#A7A9AC',
  textMuted: '#5A607F',
  shadow: 'rgba(26,20,64,0.05)'
};

// --- STATIC DATASETS (ZERO PER-FRAME ALLOCATIONS) ---
const STEPS = [
  { id: 0, label: '1. עוזר AI', drawerRatio: 0.34, showInsight: 0, highlightKPI: 0 },
  { id: 1, label: '2. הרחבת תצוגה', drawerRatio: 0.58, showInsight: 0, highlightKPI: 0 },
  { id: 2, label: '3. ניתוח נתונים', drawerRatio: 0.58, showInsight: 1, highlightKPI: 0 },
  { id: 3, label: '4. סיכום חיוב', drawerRatio: 0.58, showInsight: 1, highlightKPI: 1 }
];

const FAQ_CATEGORIES = ['הכל', 'פרמיות', 'סיכונים', 'תביעות', 'פוליסה'];

const FAQ_PROMPTS = {
  'הכל': [
    'שיפור מסלולי השקעה',
    'אופטימיזציית הלוואות',
    'סיכום שעות וחיוב להסכם לקוח',
    'בדיקת חריגות תעריף בתיק'
  ],
  'פרמיות': [
    'השוואת פרמיות רבעוניות בתיק',
    'איתור פוליסות עם עליית פרמיה',
    'סיכום גבייה ותשלומים פתוחים'
  ],
  'סיכונים': [
    'מיפוי חשיפות וסיכוני כיסוי',
    'התראות חידוש בסיכון גבוה',
    'בדיקת גבולות אחריות מרכזיים'
  ],
  'תביעות': [
    'סטטוס תביעות פתוחות מעל 30 יום',
    'יחס תביעות לפרמיה לפי ענף',
    'סיכום פיצויים ששולמו השנה'
  ],
  'פוליסה': [
    'בדיקת תנאי הסכם ושעות שירות',
    'איתור סעיפים חסרים בפוליסה',
    'תזכורות חידוש לחודש הקרוב'
  ]
};

const BAR_DATA = [
  0.32, 0.48, 0.36, 0.54, 0.42, 0.62, 0.46, 0.56,
  0.50, 0.66, 0.54, 0.68, 0.58, 0.64, 0.72, 0.59,
  0.76, 0.66, 0.78, 0.84, 0.70, 0.82, 0.75, 0.80
];

const TABLE_ROWS = [
  { type: 'ניתן לחיוב', records: 350, hours: 1524.3, billable: true },
  { type: 'לא לחיוב (נמחק)', records: 22, hours: 82.5, billable: false }
];

// --- INTERACTIVE STATE ---
let currentStep = 0;
let activeCategory = 'הכל';
let selectedTableRow = 0;
let hoveredHit = null;
let clickTargets = [];

// Animated lerped state
let animDrawerRatio = STEPS[0].drawerRatio;
let animInsightAlpha = 0;
let animInsightReveal = 0;
let animHighlight = 0;
let animCountHours = 0;
let animCountValue = 0;
let animBarScale = 0;

// Timing
let startTimeMs = 0;
let lastStepChangeMs = 0;
let userPausedUntilMs = 0;
const AUTO_STEP_INTERVAL = 2600;

function setup() {
  pixelDensity(min(window.devicePixelRatio || 1, 2));
  createCanvas(windowWidth, windowHeight);
  textFont(window.NOVIDEA_FONT || 'sans-serif'); // the site font, set by ../frame.js once loaded
  startTimeMs = millis();
  lastStepChangeMs = startTimeMs;
}

function windowResized() {
  resizeCanvas(windowWidth, windowHeight);
}

function easeOutExpo(t) {
  return t >= 1 ? 1 : 1 - pow(2, -10 * max(0, t));
}

function addTarget(id, x, y, w, h, action) {
  clickTargets.push({ id, x, y, w, h, action });
}

function isHovered(id) {
  return hoveredHit === id;
}

function draw() {
  background(COL.bg);
  clickTargets = [];

  const now = millis();
  const elapsed = (now - startTimeMs) / 1000;
  const entrance = easeOutExpo(constrain(elapsed / 1.4, 0, 1));

  // Gentle auto-advance when idle so a 5-second loop showcases the 4-step flow
  if (now > userPausedUntilMs && now - lastStepChangeMs > AUTO_STEP_INTERVAL) {
    currentStep = (currentStep + 1) % STEPS.length;
    lastStepChangeMs = now;
    if (currentStep === 2) animInsightReveal = 0.05;
  }

  const target = STEPS[currentStep];
  const lRate = 0.11;
  animDrawerRatio = lerp(animDrawerRatio, target.drawerRatio, lRate);
  animInsightAlpha = lerp(animInsightAlpha, target.showInsight, lRate);
  animInsightReveal = lerp(animInsightReveal, target.showInsight ? 1 : 0, 0.08);
  animHighlight = lerp(animHighlight, target.highlightKPI, lRate);
  animBarScale = lerp(animBarScale, entrance, 0.12);

  // Live count-up for Step 3 & Step 4 KPIs
  const targetHours = target.showInsight ? 1524.3 : 0;
  const targetVal = target.highlightKPI ? 274374 : (target.showInsight ? 274374 : 0);
  animCountHours = lerp(animCountHours, targetHours, 0.09);
  animCountValue = lerp(animCountValue, targetVal, 0.09);

  // Outer responsive shell geometry (locked stationary after 1.4s entrance)
  const pad = constrain(min(width, height) * 0.022, 10, 26);
  const shellW = width - pad * 2;
  const shellH = height - pad * 2;
  const slideOffset = (1 - entrance) * min(width * 0.04, 36);
  const shellX = pad - slideOffset; // RTL gentle entrance from right
  const shellY = pad;
  const s = constrain(min(shellW / 1180, shellH / 740), 0.52, 1.35);

  // Subtle offset backdrop card for crisp depth without heavy shadowBlur
  noStroke();
  fill(COL.shadow);
  rect(shellX + 4, shellY + 6, shellW, shellH, 16 * s);

  // Main Outer Application Shell
  fill(COL.bg);
  stroke(COL.border);
  strokeWeight(1.2);
  rect(shellX, shellY, shellW, shellH, 14 * s);

  // Clip content neatly inside shell
  drawingContext.save();
  drawingContext.beginPath();
  drawingContext.roundRect(shellX, shellY, shellW, shellH, 14 * s);
  drawingContext.clip();

  const headerH = constrain(54 * s, 42, 62);
  const railW = constrain(46 * s, 34, 56);
  const bodyY = shellY + headerH;
  const bodyH = shellH - headerH;

  // --- 1. TOP APPLICATION BAR ---
  drawTopBar(shellX, shellY, shellW, headerH, s, entrance);

  // --- 2. LEFT NARROW ICON RAIL (Preserving screenshot layout) ---
  drawIconRail(shellX, bodyY, railW, bodyH, s);

  // --- 3. WORKSPACE SPLIT: DASHBOARD + NOVI DRAWER ---
  const workX = shellX + railW;
  const workW = shellW - railW;
  const drawerW = workW * animDrawerRatio;
  const dashW = workW - drawerW;
  const drawerX = workX + dashW;

  drawDashboardArea(workX, bodyY, dashW, bodyH, s, now);
  drawNoviDrawer(drawerX, bodyY, drawerW, bodyH, s, now);

  // Interactive Divider Handle (highlights Step 1 -> Step 2 resize action)
  drawDividerHandle(drawerX, bodyY, bodyH, s);

  drawingContext.restore();

  // Resolve hover state after targets are registered
  updateHoverCursor();
}

// =========================================================================
// TOP HEADER BAR + INTEGRATED 4-STEP PRODUCT FLOW SWITCHER
// =========================================================================
function drawTopBar(x, y, w, h, s, entrance) {
  fill(COL.bg);
  noStroke();
  rect(x, y, w, h);

  // Bottom divider
  stroke(COL.border);
  strokeWeight(1);
  line(x, y + h, x + w, y + h);

  // Left logo/title skeleton (from screenshot)
  noStroke();
  fill(COL.surfaceAlt);
  rect(x + 14 * s, y + (h - 24 * s) / 2, 24 * s, 24 * s, 6 * s);
  rect(x + 48 * s, y + (h - 14 * s) / 2, 74 * s, 14 * s, 7 * s);

  // Right NOVI CTA pill (Deep Navy + Signature Yellow sparkle)
  const pillW = 84 * s;
  const pillH = 30 * s;
  const pillX = x + w - pillW - 14 * s;
  const pillY = y + (h - pillH) / 2;

  fill(isHovered('novi-pill') ? COL.sky : COL.navy);
  rect(pillX, pillY, pillW, pillH, pillH / 2);
  addTarget('novi-pill', pillX, pillY, pillW, pillH, () => {
    setStep((currentStep + 1) % STEPS.length);
  });

  // Yellow Sparkle inside NOVI pill
  drawSparkle(pillX + 18 * s, pillY + pillH / 2, 6.5 * s, COL.yellow);
  fill(COL.bg);
  textAlign(LEFT, CENTER);
  textStyle(BOLD);
  textSize(12 * s);
  text('NOVI', pillX + 29 * s, pillY + pillH / 2 + 0.5);

  // Compact Step Navigation Pills (Centered-Right, RTL order)
  const showLabels = w > 640;
  const stepGap = 6 * s;
  const stepBtnW = showLabels ? constrain(w * 0.135, 92, 138) : 34 * s;
  const totalStepsW = STEPS.length * stepBtnW + (STEPS.length - 1) * stepGap;
  const stepsStartX = min(pillX - totalStepsW - 16 * s, x + (w - totalStepsW) / 2 + 30 * s);

  if (stepsStartX > x + 135 * s) {
    for (let i = 0; i < STEPS.length; i++) {
      // RTL order: Step 1 is rightmost
      const idx = STEPS.length - 1 - i;
      const sx = stepsStartX + i * (stepBtnW + stepGap);
      const sy = y + (h - 28 * s) / 2;
      const sw = stepBtnW;
      const sh = 28 * s;
      const active = currentStep === idx;
      const hov = isHovered('step-' + idx);

      fill(active ? COL.navy : (hov ? COL.surfaceAlt : COL.surface));
      stroke(active ? COL.navy : (hov ? COL.sky : COL.border));
      strokeWeight(1);
      rect(sx, sy, sw, sh, 14 * s);

      // Active yellow dot indicator on right side
      noStroke();
      if (active) {
        fill(COL.yellow);
        circle(sx + sw - 12 * s, sy + sh / 2, 6 * s);
      }

      fill(active ? COL.bg : COL.navy);
      textStyle(active ? BOLD : NORMAL);
      textSize(11 * s);
      if (showLabels) {
        drawingContext.direction = 'rtl';
        textAlign(RIGHT, CENTER);
        text(STEPS[idx].label, sx + sw - (active ? 20 * s : 10 * s), sy + sh / 2);
        drawingContext.direction = 'ltr';
      } else {
        textAlign(CENTER, CENTER);
        text(idx + 1, sx + sw / 2, sy + sh / 2);
      }

      addTarget('step-' + idx, sx, sy, sw, sh, () => setStep(idx));
    }
  }
}

// =========================================================================
// LEFT ICON RAIL
// =========================================================================
function drawIconRail(x, y, w, h, s) {
  fill(COL.bg);
  noStroke();
  rect(x, y, w, h);
  stroke(COL.border);
  strokeWeight(1);
  line(x + w, y, x + w, y + h);

  noStroke();
  const iconSz = w * 0.44;
  const ix = x + (w - iconSz) / 2;
  for (let i = 0; i < 5; i++) {
    const iy = y + 22 * s + i * (iconSz + 14 * s);
    fill(i === 0 ? COL.navy : COL.surfaceAlt);
    rect(ix, iy, iconSz, iconSz, 5 * s);
    if (i === 0) {
      fill(COL.yellow);
      rect(ix + iconSz * 0.28, iy + iconSz * 0.28, iconSz * 0.44, iconSz * 0.44, 2 * s);
    }
  }

  // Bottom user avatar placeholder
  fill(COL.surfaceAlt);
  circle(x + w / 2, y + h - 24 * s, iconSz);
}

// =========================================================================
// LEFT WORKSPACE: RESPONSIVE DASHBOARD SKELETON + LIVE CHART
// =========================================================================
function drawDashboardArea(x, y, w, h, s, now) {
  fill(COL.surface);
  noStroke();
  rect(x, y, w, h);

  const pad = 16 * s;
  const innerX = x + pad;
  const innerW = max(120, w - pad * 2);
  let curY = y + pad;

  // Compression factor between Step 1 (4 cards) and Step 2–4 (2 cards)
  const expandT = constrain((animDrawerRatio - 0.34) / (0.58 - 0.34), 0, 1);

  // --- ROW 1: KPI CARDS (4 in Step 1 -> smoothly morphs to 2 in Steps 2–4) ---
  const kpiH = 74 * s;
  const visibleCount = expandT > 0.55 ? 2 : 4;
  const gap = 10 * s;
  const cardW = (innerW - gap * (visibleCount - 1)) / visibleCount;

  for (let i = 0; i < visibleCount; i++) {
    const cx = innerX + i * (cardW + gap);
    const hov = isHovered('kpi-' + i);
    fill(COL.bg);
    stroke(hov ? COL.sky : COL.border);
    strokeWeight(hov ? 1.5 : 1);
    rect(cx, curY, cardW, kpiH, 10 * s);
    addTarget('kpi-' + i, cx, curY, cardW, kpiH, () => {
      setStep(currentStep === 3 ? 0 : currentStep + 1);
    });

    noStroke();
    // Icon square
    fill(i === visibleCount - 1 && animHighlight > 0.3 ? '#FAF0DA' : COL.surfaceAlt);
    rect(cx + cardW - 32 * s, curY + 12 * s, 20 * s, 20 * s, 5 * s);
    if (i === visibleCount - 1) {
      fill(COL.sky);
      rect(cx + cardW - 26 * s, curY + 18 * s, 8 * s, 8 * s, 2 * s);
    }

    // Skeleton bars
    fill(COL.surfaceAlt);
    rect(cx + 12 * s, curY + 16 * s, min(cardW * 0.4, 52 * s), 7 * s, 3.5 * s);
    fill(i === 0 ? COL.navy : '#DCE2EA');
    rect(cx + 12 * s, curY + 34 * s, min(cardW * 0.52, 68 * s), 13 * s, 4 * s);
    fill(COL.surfaceAlt);
    rect(cx + 12 * s, curY + 54 * s, min(cardW * 0.32, 42 * s), 5 * s, 2.5 * s);
  }
  curY += kpiH + 12 * s;

  // --- ROW 2: LIST CARD (+ side card in Step 1) ---
  const listH = 158 * s;
  const sideCardAlpha = 1 - constrain(expandT * 1.6, 0, 1);
  const mainListW = sideCardAlpha > 0.05 ? lerp(innerW, innerW * 0.62, sideCardAlpha) : innerW;

  fill(COL.bg);
  stroke(COL.border);
  strokeWeight(1);
  rect(innerX, curY, mainListW, listH, 10 * s);

  noStroke();
  fill('#DCE2EA');
  rect(innerX + 14 * s, curY + 14 * s, 72 * s, 8 * s, 4 * s);
  for (let r = 0; r < 5; r++) {
    const ry = curY + 38 * s + r * 23 * s;
    fill(r === 0 && animHighlight > 0.4 ? COL.sky : COL.surfaceAlt);
    circle(innerX + 20 * s, ry, 12 * s);
    fill(COL.surfaceAlt);
    rect(innerX + 34 * s, ry - 4 * s, max(40, mainListW - 74 * s), 8 * s, 4 * s);
    rect(innerX + mainListW - 30 * s, ry - 3 * s, 16 * s, 6 * s, 3 * s);
  }

  // Secondary checklist card (visible in Step 1)
  if (sideCardAlpha > 0.05) {
    const sx = innerX + mainListW + gap;
    const sw = innerW - mainListW - gap;
    drawingContext.save();
    drawingContext.globalAlpha = sideCardAlpha;
    fill(COL.bg);
    stroke(COL.border);
    rect(sx, curY, sw, listH, 10 * s);
    noStroke();
    fill('#DCE2EA');
    rect(sx + 12 * s, curY + 14 * s, min(60 * s, sw * 0.45), 8 * s, 4 * s);
    for (let r = 0; r < 4; r++) {
      const ry = curY + 38 * s + r * 26 * s;
      stroke(COL.border);
      noFill();
      circle(sx + 18 * s, ry, 9 * s);
      noStroke();
      fill(COL.surfaceAlt);
      rect(sx + 30 * s, ry - 4 * s, max(24, sw - 46 * s), 7 * s, 3.5 * s);
      rect(sx + 30 * s, ry + 6 * s, max(16, (sw - 46 * s) * 0.5), 4 * s, 2 * s);
    }
    drawingContext.restore();
  }
  curY += listH + 12 * s;

  // --- ROW 3: ANIMATED BAR CHART CARD ---
  const chartH = max(120 * s, min(190 * s, y + h - curY - 76 * s));
  if (chartH > 70) {
    fill(COL.bg);
    stroke(COL.border);
    strokeWeight(1);
    rect(innerX, curY, innerW, chartH, 10 * s);

    noStroke();
    fill('#DCE2EA');
    rect(innerX + 14 * s, curY + 14 * s, 76 * s, 8 * s, 4 * s);

    const chartAreaX = innerX + 14 * s;
    const chartAreaW = innerW - 28 * s;
    const chartAreaBaseY = curY + chartH - 14 * s;
    const chartMaxH = chartH - 42 * s;
    const nBars = BAR_DATA.length;
    const barGap = max(2.5, chartAreaW * 0.012);
    const barW = (chartAreaW - barGap * (nBars - 1)) / nBars;

    // Subtle sheen wave index
    const sweepIdx = ((now * 0.006) % (nBars + 8)) - 4;

    for (let b = 0; b < nBars; b++) {
      const bx = chartAreaX + b * (barW + barGap);
      const pulse = 1 + 0.04 * sin(now * 0.002 + b * 0.35);
      const bh = BAR_DATA[b] * chartMaxH * animBarScale * pulse;
      const by = chartAreaBaseY - bh;

      const isSweep = abs(b - sweepIdx) < 1.6;
      const isActiveAccent = (currentStep >= 2 && b >= nBars - 5);

      if (isActiveAccent) {
        fill(b === nBars - 1 && animHighlight > 0.5 ? COL.navy : COL.sky);
      } else if (isSweep) {
        fill('#D6EBF7');
      } else {
        fill('#E3E7ED');
      }
      rect(bx, by, barW, bh, min(3 * s, barW / 2));
    }
    curY += chartH + 12 * s;
  }

  // --- ROW 4: BOTTOM SKELETON CARD ---
  const remH = y + h - curY - pad;
  if (remH > 32) {
    fill(COL.bg);
    stroke(COL.border);
    strokeWeight(1);
    rect(innerX, curY, innerW, remH, 10 * s);
    noStroke();
    fill('#DCE2EA');
    rect(innerX + 14 * s, curY + 12 * s, 68 * s, 7 * s, 3.5 * s);
    fill(COL.surfaceAlt);
    if (remH > 46) rect(innerX + 14 * s, curY + 28 * s, innerW - 28 * s, 6 * s, 3 * s);
    if (remH > 62) rect(innerX + 14 * s, curY + 40 * s, (innerW - 28 * s) * 0.78, 6 * s, 3 * s);
  }
}

// =========================================================================
// RIGHT PANEL: NOVI ASSISTANT DRAWER (STEPS 1–4)
// =========================================================================
function drawNoviDrawer(x, y, w, h, s, now) {
  fill(COL.surface);
  noStroke();
  rect(x, y, w, h);

  // Left border of drawer
  stroke(COL.border);
  strokeWeight(1.2);
  line(x, y, x, y + h);

  // --- DRAWER HEADER ---
  const dHeadH = 44 * s;
  fill(COL.surface);
  noStroke();
  rect(x + 1, y, w - 1, dHeadH);
  stroke(COL.border);
  strokeWeight(1);
  line(x, y + dHeadH, x + w, y + dHeadH);

  // Right side: NOVI ASSISTANT + Black/Yellow sparkle icon
  const badgeSz = 24 * s;
  const badgeX = x + w - badgeSz - 20 * s;
  const badgeY = y + (dHeadH - badgeSz) / 2;
  noStroke();
  fill(COL.navy);
  circle(badgeX + badgeSz / 2, badgeY + badgeSz / 2, badgeSz);
  drawSparkle(badgeX + badgeSz / 2, badgeY + badgeSz / 2, 6 * s, COL.yellow);

  fill(COL.navy);
  textAlign(RIGHT, CENTER);
  textStyle(BOLD);
  textSize(11 * s);
  text('NOVI ASSISTANT', badgeX - 8 * s, y + dHeadH / 2);

  // Drag dots on far right
  fill(COL.grey);
  for (let r = 0; r < 3; r++) {
    for (let c = 0; c < 2; c++) {
      circle(x + w - 12 * s + c * 4 * s, y + dHeadH / 2 - 4 * s + r * 4 * s, 1.8 * s);
    }
  }

  // Left drawer controls: [x] [expand] [+]
  const ctrlY = y + dHeadH / 2;
  const expandBtnX = x + 38 * s;
  const plusBtnX = x + 60 * s;

  // Close icon (resets to Step 1)
  stroke(isHovered('drawer-close') ? COL.navy : COL.textMuted);
  strokeWeight(1.5);
  line(x + 14 * s, ctrlY - 4 * s, x + 22 * s, ctrlY + 4 * s);
  line(x + 22 * s, ctrlY - 4 * s, x + 14 * s, ctrlY + 4 * s);
  addTarget('drawer-close', x + 8 * s, y + 6 * s, 22 * s, dHeadH - 12 * s, () => setStep(0));

  // Expand / Collapse icon (toggles Step 1 <-> Step 2)
  stroke(isHovered('drawer-expand') ? COL.sky : COL.textMuted);
  line(expandBtnX - 4 * s, ctrlY + 4 * s, expandBtnX + 4 * s, ctrlY - 4 * s);
  line(expandBtnX + 4 * s, ctrlY - 4 * s, expandBtnX + 0.5 * s, ctrlY - 4 * s);
  line(expandBtnX + 4 * s, ctrlY - 4 * s, expandBtnX + 4 * s, ctrlY - 0.5 * s);
  addTarget('drawer-expand', expandBtnX - 10 * s, y + 6 * s, 20 * s, dHeadH - 12 * s, () => {
    setStep(currentStep === 0 ? 1 : 0);
  });

  // Plus icon (new chat -> Step 2)
  stroke(isHovered('drawer-plus') ? COL.navy : COL.textMuted);
  line(plusBtnX - 4.5 * s, ctrlY, plusBtnX + 4.5 * s, ctrlY);
  line(plusBtnX, ctrlY - 4.5 * s, plusBtnX, ctrlY + 4.5 * s);
  addTarget('drawer-plus', plusBtnX - 10 * s, y + 6 * s, 20 * s, dHeadH - 12 * s, () => setStep(1));

  // --- DRAWER BODY (CROSSFADE BETWEEN WELCOME/FAQ & AI RESPONSE) ---
  const inputAreaH = 56 * s;
  const contentY = y + dHeadH;
  const contentH = h - dHeadH - inputAreaH;

  if (animInsightAlpha < 0.98) {
    drawingContext.save();
    drawingContext.globalAlpha = 1 - animInsightAlpha;
    drawWelcomeFaqView(x, contentY, w, contentH, s);
    drawingContext.restore();
  }

  if (animInsightAlpha > 0.02) {
    drawingContext.save();
    drawingContext.globalAlpha = animInsightAlpha;
    drawInsightResponseView(x, contentY, w, contentH, s, now);
    drawingContext.restore();
  }

  // --- DRAWER FOOTER INPUT BAR ---
  drawInputFooter(x, y + h - inputAreaH, w, inputAreaH, s);
}

// =========================================================================
// DRAWER VIEW A: WELCOME + FAQ ACCORDION (STEPS 1 & 2)
// =========================================================================
function drawWelcomeFaqView(x, y, w, h, s) {
  const pad = 18 * s;
  const innerW = w - pad * 2;

  // Centered Hebrew Greeting
  const greetY = y + h * 0.23;
  noStroke();
  fill(COL.navy);
  textStyle(BOLD);
  textSize(17 * s);
  textAlign(CENTER, CENTER);
  drawingContext.direction = 'rtl';
  text('שלום כוכבה,', x + w / 2, greetY - 12 * s);
  textStyle(NORMAL);
  textSize(15 * s);
  fill(COL.textMuted);
  text('איך אפשר לעזור לך?', x + w / 2, greetY + 13 * s);
  drawingContext.direction = 'ltr';

  // FAQ Section anchored toward bottom of content area
  const prompts = FAQ_PROMPTS[activeCategory] || FAQ_PROMPTS['הכל'];
  const rowH = 32 * s;
  const rowGap = 7 * s;
  const faqTotalH = 26 * s + 34 * s + prompts.length * (rowH + rowGap);
  let fy = max(greetY + 46 * s, y + h - faqTotalH - 10 * s);

  // Header "שאלות נפוצות"
  fill(COL.navy);
  textStyle(BOLD);
  textSize(11.5 * s);
  textAlign(RIGHT, CENTER);
  drawingContext.direction = 'rtl';
  text('שאלות נפוצות', x + w - pad, fy + 8 * s);
  drawingContext.direction = 'ltr';

  // Collapse chevron on left
  stroke(COL.textMuted);
  strokeWeight(1.4);
  noFill();
  line(x + pad, fy + 6 * s, x + pad + 4 * s, fy + 10 * s);
  line(x + pad + 4 * s, fy + 10 * s, x + pad + 8 * s, fy + 6 * s);

  fy += 26 * s;

  // Category Pills (RTL right-to-left)
  const pillGap = 6 * s;
  const pillW = (innerW - pillGap * (FAQ_CATEGORIES.length - 1)) / FAQ_CATEGORIES.length;
  const pillH = 24 * s;

  for (let i = 0; i < FAQ_CATEGORIES.length; i++) {
    const cat = FAQ_CATEGORIES[i];
    const px = x + w - pad - (i + 1) * pillW - i * pillGap;
    const active = activeCategory === cat;
    const hov = isHovered('cat-' + cat);

    fill(active ? COL.yellow : (hov ? '#E6EDF5' : COL.surfaceAlt));
    stroke(active ? COL.yellow : (hov ? COL.sky : 'transparent'));
    strokeWeight(1);
    rect(px, fy, pillW, pillH, pillH / 2);

    noStroke();
    fill(active ? COL.navy : COL.textMuted);
    textStyle(active ? BOLD : NORMAL);
    textSize(10 * s);
    textAlign(CENTER, CENTER);
    text(cat, px + pillW / 2, fy + pillH / 2);

    addTarget('cat-' + cat, px, fy, pillW, pillH, () => {
      activeCategory = cat;
      userPausedUntilMs = millis() + 4500;
    });
  }

  fy += pillH + 10 * s;

  // Interactive Prompt Rows (Clicking jumps directly to Step 3 AI Analysis)
  for (let p = 0; p < prompts.length; p++) {
    const ry = fy + p * (rowH + rowGap);
    if (ry + rowH > y + h - 4) break;
    const hov = isHovered('prompt-' + p);

    fill(hov ? COL.bg : '#F3F5F8');
    stroke(hov ? COL.sky : COL.border);
    strokeWeight(1);
    rect(x + pad, ry, innerW, rowH, 8 * s);

    // '+' icon on right (RTL)
    stroke(hov ? COL.navy : COL.textMuted);
    strokeWeight(1.4);
    const plusX = x + w - pad - 15 * s;
    const plusY = ry + rowH / 2;
    line(plusX - 4 * s, plusY, plusX + 4 * s, plusY);
    line(plusX, plusY - 4 * s, plusX, plusY + 4 * s);

    // Prompt text
    noStroke();
    fill(COL.navy);
    textStyle(NORMAL);
    textSize(11 * s);
    textAlign(RIGHT, CENTER);
    drawingContext.direction = 'rtl';
    text(prompts[p], plusX - 10 * s, plusY);
    drawingContext.direction = 'ltr';

    addTarget('prompt-' + p, x + pad, ry, innerW, rowH, () => setStep(2));
  }
}

// =========================================================================
// DRAWER VIEW B: AI STRUCTURED RESPONSE + TABLE + BILLING KPI (STEPS 3 & 4)
// =========================================================================
function drawInsightResponseView(x, y, w, h, s, now) {
  const pad = 20 * s;
  const innerW = w - pad * 2;
  let cy = y + 16 * s;

  // --- AI Header: Sparkle + "הפרטים שמצאתי" ---
  const rev1 = easeOutExpo(constrain(animInsightReveal * 1.4, 0, 1));
  if (rev1 > 0.02) {
    const iconX = x + w - pad - 10 * s;
    noStroke();
    fill(COL.navy);
    circle(iconX, cy + 8 * s, 20 * s);
    drawSparkle(iconX, cy + 8 * s, 5 * s, COL.yellow);

    fill(COL.navy);
    textStyle(BOLD);
    textSize(12 * s);
    textAlign(RIGHT, CENTER);
    drawingContext.direction = 'rtl';
    text('הפרטים שמצאתי', iconX - 16 * s, cy + 8 * s);
    drawingContext.direction = 'ltr';
  }
  cy += 28 * s;

  // --- Section 1 & 2 Narrative ---
  const rev2 = easeOutExpo(constrain((animInsightReveal - 0.15) * 1.5, 0, 1));
  if (rev2 > 0.02) {
    drawingContext.save();
    drawingContext.globalAlpha *= rev2;
    drawingContext.direction = 'rtl';
    textAlign(RIGHT, TOP);
    noStroke();

    fill(COL.navy);
    textStyle(BOLD);
    textSize(11 * s);
    text('1. ההסכם בחשבון:', x + w - pad, cy);
    cy += 16 * s;

    fill(COL.textMuted);
    textStyle(NORMAL);
    textSize(10.5 * s);
    const line1 = 'Mediterranean Shipping Co - General Servicing — חיוב שעתי, תעריף £180 לשעה (יוני 2026 – מאי 2027).';
    text(line1, x + pad, cy, innerW, 34 * s);
    cy += (w < 430 ? 36 * s : 24 * s);

    fill(COL.navy);
    textStyle(BOLD);
    textSize(11 * s);
    text('2. רישומי זמן (12 החודשים האחרונים, לא כולל טיימרים פתוחים):', x + w - pad, cy);
    drawingContext.direction = 'ltr';
    drawingContext.restore();
  }
  cy += 22 * s;

  // --- Structured RTL Data Table ---
  const rev3 = easeOutExpo(constrain((animInsightReveal - 0.25) * 1.5, 0, 1));
  const rowH = 30 * s;
  const tableH = rowH * 3;
  if (rev3 > 0.02) {
    drawingContext.save();
    drawingContext.globalAlpha *= rev3;

    // Table Container
    fill(COL.bg);
    stroke(COL.border);
    strokeWeight(1);
    rect(x + pad, cy, innerW, tableH, 8 * s);

    // Table Header
    fill(COL.surfaceAlt);
    noStroke();
    rect(x + pad + 1, cy + 1, innerW - 2, rowH - 1, 7 * s, 7 * s, 0, 0);

    // Column boundaries (RTL: right col = סוג חיוב, mid = מספר רשומות, left = שעות)
    const c1 = x + w - pad - innerW * 0.38;
    const c2 = x + pad + innerW * 0.30;
    stroke(COL.border);
    strokeWeight(1);
    line(c1, cy, c1, cy + tableH);
    line(c2, cy, c2, cy + tableH);
    line(x + pad, cy + rowH, x + w - pad, cy + rowH);
    line(x + pad, cy + rowH * 2, x + w - pad, cy + rowH * 2);

    // Header labels
    noStroke();
    fill(COL.navy);
    textStyle(BOLD);
    textSize(10.5 * s);
    textAlign(RIGHT, CENTER);
    drawingContext.direction = 'rtl';
    text('סוג חיוב', x + w - pad - 12 * s, cy + rowH / 2);
    text('מספר רשומות', c1 - 12 * s, cy + rowH / 2);
    text('שעות', c2 - 12 * s, cy + rowH / 2);
    drawingContext.direction = 'ltr';

    // Data Rows (interactive)
    for (let r = 0; r < TABLE_ROWS.length; r++) {
      const rowData = TABLE_ROWS[r];
      const ry = cy + rowH * (r + 1);
      const isSel = selectedTableRow === r && animHighlight > 0.2;
      const hov = isHovered('trow-' + r);

      if (isSel || hov) {
        fill(isSel ? 'rgba(127,182,214,0.10)' : 'rgba(26,20,64,0.03)');
        noStroke();
        rect(x + pad + 2, ry + 1, innerW - 4, rowH - 2, r === 1 ? 6 * s : 0);
      }

      // Status dot (Sky Blue for billable, Coral Red for non-billable)
      noStroke();
      fill(rowData.billable ? COL.sky : COL.coral);
      circle(x + w - pad - 14 * s, ry + rowH / 2, 6 * s);

      fill(COL.navy);
      textStyle(rowData.billable ? BOLD : NORMAL);
      textSize(10.5 * s);
      textAlign(RIGHT, CENTER);
      drawingContext.direction = 'rtl';
      text(rowData.type, x + w - pad - 24 * s, ry + rowH / 2);
      drawingContext.direction = 'ltr';

      textStyle(NORMAL);
      fill(COL.textMuted);
      text(rowData.records, c1 - 12 * s, ry + rowH / 2);

      // Animated live hours for billable row
      fill(rowData.billable ? COL.navy : COL.textMuted);
      textStyle(rowData.billable ? BOLD : NORMAL);
      const dispHours = rowData.billable ? nf(animCountHours, 1, 1).replace(/\B(?=(\d{3})+(?!\d))/g, ',') : rowData.hours;
      text(dispHours, c2 - 12 * s, ry + rowH / 2);

      addTarget('trow-' + r, x + pad, ry, innerW, rowH, () => {
        selectedTableRow = r;
        setStep(3);
      });
    }

    drawingContext.restore();
  }
  cy += tableH + 14 * s;

  // --- Key Notes & Step 4 Highlighted Billing Summary Card ---
  const rev4 = easeOutExpo(constrain((animInsightReveal - 0.38) * 1.6, 0, 1));
  if (rev4 > 0.02 && cy + 88 * s < y + h) {
    drawingContext.save();
    drawingContext.globalAlpha *= rev4;

    // Notes block
    drawingContext.direction = 'rtl';
    textAlign(RIGHT, TOP);
    noStroke();
    fill(COL.navy);
    textStyle(BOLD);
    textSize(10.5 * s);
    text('כמה הערות חשובות:', x + w - pad, cy);
    cy += 16 * s;

    fill(COL.textMuted);
    textStyle(NORMAL);
    textSize(10 * s);
    text('בהסכם מוצג סיכום מצטבר של 1,879.8 שעות, בעוד שהפילוח שלעיל מציג את 12 החודשים האחרונים.', x + pad, cy, innerW, 30 * s);
    drawingContext.direction = 'ltr';
    cy += (w < 460 ? 32 * s : 22 * s);

    // Step 4 Executive KPI Callout Card (highlights with Signature Yellow & Deep Navy)
    const kpiBoxH = 58 * s;
    const isStep4 = animHighlight > 0.25;
    fill(isStep4 ? COL.navy : COL.bg);
    stroke(isStep4 ? COL.navy : COL.border);
    strokeWeight(1.2);
    rect(x + pad, cy, innerW, kpiBoxH, 10 * s);

    // Yellow right accent bar (RTL anchor)
    noStroke();
    fill(COL.yellow);
    rect(x + w - pad - 5 * s, cy + 8 * s, 5 * s, kpiBoxH - 16 * s, 3 * s);

    // Big KPI Value (£274,374)
    const formattedVal = '£' + nf(round(animCountValue), 1, 0).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
    fill(isStep4 ? COL.yellow : COL.navy);
    textStyle(BOLD);
    textSize(18 * s);
    textAlign(RIGHT, CENTER);
    text(formattedVal, x + w - pad - 18 * s, cy + 21 * s);

    fill(isStep4 ? COL.bg : COL.textMuted);
    textStyle(NORMAL);
    textSize(10 * s);
    drawingContext.direction = 'rtl';
    text('שווי חיוב גולמי משוער (1,524.3 שעות × £180 לשעה)', x + w - pad - 18 * s, cy + 41 * s);
    drawingContext.direction = 'ltr';

    // Sky Blue pill badge on left side of KPI card
    if (innerW > 320) {
      const tagW = 86 * s;
      const tagH = 22 * s;
      fill(isStep4 ? 'rgba(127,182,214,0.18)' : COL.surfaceAlt);
      rect(x + pad + 12 * s, cy + (kpiBoxH - tagH) / 2, tagW, tagH, 11 * s);
      fill(isStep4 ? COL.sky : COL.navy);
      textStyle(BOLD);
      textSize(9.5 * s);
      textAlign(CENTER, CENTER);
      text('מוכן לחיוב', x + pad + 12 * s + tagW / 2, cy + kpiBoxH / 2);
    }

    drawingContext.restore();
  }

  // Collapsed "שאלות נפוצות" bar at bottom (click returns to Step 2)
  const faqBarY = y + h - 26 * s;
  stroke(COL.border);
  strokeWeight(1);
  line(x + pad, faqBarY - 6 * s, x + w - pad, faqBarY - 6 * s);

  noStroke();
  fill(isHovered('faq-toggle') ? COL.sky : COL.textMuted);
  textStyle(BOLD);
  textSize(10.5 * s);
  textAlign(RIGHT, CENTER);
  drawingContext.direction = 'rtl';
  text('שאלות נפוצות', x + w - pad, faqBarY + 6 * s);
  drawingContext.direction = 'ltr';

  // Up chevron on left
  stroke(COL.textMuted);
  strokeWeight(1.3);
  line(x + pad, faqBarY + 8 * s, x + pad + 4 * s, faqBarY + 4 * s);
  line(x + pad + 4 * s, faqBarY + 4 * s, x + pad + 8 * s, faqBarY + 8 * s);
  addTarget('faq-toggle', x + pad, faqBarY - 6 * s, innerW, 24 * s, () => setStep(1));
}

// =========================================================================
// DRAWER FOOTER INPUT BAR
// =========================================================================
function drawInputFooter(x, y, w, h, s) {
  const pad = 16 * s;
  const boxH = 36 * s;
  const boxY = y + (h - boxH) / 2;
  const boxW = w - pad * 2;

  fill(COL.bg);
  stroke(isHovered('chat-input') ? COL.sky : COL.border);
  strokeWeight(1.2);
  rect(x + pad, boxY, boxW, boxH, 9 * s);

  // '+' button on right
  stroke(COL.navy);
  strokeWeight(1.5);
  const px = x + w - pad - 16 * s;
  const py = boxY + boxH / 2;
  line(px - 4.5 * s, py, px + 4.5 * s, py);
  line(px, py - 4.5 * s, px, py + 4.5 * s);

  // Placeholder text (RTL)
  noStroke();
  fill(COL.textMuted);
  textStyle(NORMAL);
  textSize(11 * s);
  textAlign(RIGHT, CENTER);
  drawingContext.direction = 'rtl';
  text('שאל את נובי...', px - 12 * s, py);
  drawingContext.direction = 'ltr';

  // Send Arrow icon on left
  const sx = x + pad + 16 * s;
  fill(currentStep >= 2 ? COL.sky : COL.textMuted);
  triangle(sx - 6 * s, py, sx + 5 * s, py - 5 * s, sx + 5 * s, py + 5 * s);

  addTarget('chat-input', x + pad, boxY, boxW, boxH, () => {
    setStep((currentStep + 1) % STEPS.length);
  });
}

// =========================================================================
// INTERACTIVE DIVIDER HANDLE (RESIZE INDICATOR)
// =========================================================================
function drawDividerHandle(x, y, h, s) {
  const cy = y + h * 0.48;
  const hov = isHovered('divider');

  fill(hov ? COL.navy : COL.bg);
  stroke(hov ? COL.navy : COL.border);
  strokeWeight(1.2);
  rect(x - 10 * s, cy - 16 * s, 20 * s, 32 * s, 10 * s);

  // Left-right resize arrows
  stroke(hov ? COL.yellow : COL.navy);
  strokeWeight(1.4);
  line(x - 5 * s, cy, x + 5 * s, cy);
  line(x - 5 * s, cy, x - 2.5 * s, cy - 2.5 * s);
  line(x - 5 * s, cy, x - 2.5 * s, cy + 2.5 * s);
  line(x + 5 * s, cy, x + 2.5 * s, cy - 2.5 * s);
  line(x + 5 * s, cy, x + 2.5 * s, cy + 2.5 * s);

  addTarget('divider', x - 16 * s, cy - 22 * s, 32 * s, 44 * s, () => {
    setStep(currentStep === 0 ? 1 : 0);
  });
}

// =========================================================================
// VECTOR SPARKLE ICON HELPER
// =========================================================================
function drawSparkle(cx, cy, r, col) {
  noStroke();
  fill(col);
  beginShape();
  vertex(cx, cy - r);
  vertex(cx + r * 0.28, cy - r * 0.28);
  vertex(cx + r, cy);
  vertex(cx + r * 0.28, cy + r * 0.28);
  vertex(cx, cy + r);
  vertex(cx - r * 0.28, cy + r * 0.28);
  vertex(cx - r, cy);
  vertex(cx - r * 0.28, cy - r * 0.28);
  endShape(CLOSE);
}

// =========================================================================
// INTERACTION HANDLERS
// =========================================================================
function setStep(idx) {
  currentStep = constrain(idx, 0, STEPS.length - 1);
  lastStepChangeMs = millis();
  userPausedUntilMs = millis() + 6500;
  if (currentStep === 2) animInsightReveal = 0.05;
}

function updateHoverCursor() {
  hoveredHit = null;
  for (let i = clickTargets.length - 1; i >= 0; i--) {
    const t = clickTargets[i];
    if (mouseX >= t.x && mouseX <= t.x + t.w && mouseY >= t.y && mouseY <= t.y + t.h) {
      hoveredHit = t.id;
      break;
    }
  }
  cursor(hoveredHit ? HAND : ARROW);
}

function mouseClicked() {
  for (let i = clickTargets.length - 1; i >= 0; i--) {
    const t = clickTargets[i];
    if (mouseX >= t.x && mouseX <= t.x + t.w && mouseY >= t.y && mouseY <= t.y + t.h) {
      t.action();
      return;
    }
  }
}
