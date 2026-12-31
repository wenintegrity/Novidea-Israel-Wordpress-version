/**
 * Interactive demo "novi-assistant" (novidea/interactive block), Capabilities page.
 * Source: Novidea Asset Studio export "novidea-asset-100-v3.js" (from the owner, 18/12/2026).
 * Changes: textFont() uses the site font (Rubik Variable) set by ../frame.js, with sans-serif as fallback.
 * 28/12/2026 (owner): steps 3 and 4 rewritten for an Israeli agency. Step 3 shows a client's insurance file
 * (policies and pension savings), step 4 insights on it; the UK billing example (£, hours) is gone.
 * Replaces the 3-step version of 17/12/2026. Loaded by ../frame.js after p5.js 1.9.4; frame.js pauses it off screen.
 *
 * NOVIDEA — NOVI ASSISTANT INTERACTIVE PRODUCT WALKTHROUGH (RTL / HEBREW)
 * -------------------------------------------------------------------------
 * 1. UI Anatomy & Constraints:
 *    - Aspect Ratio: Responsive Fill (100% windowWidth x windowHeight) with proportional scaling.
 *    - Theme Mode: Light Mode (#FFFFFF canvas, #F8F9FA / #EEF2F6 surfaces, #1A1440 Deep Navy,
 *      #F5C131 Signature Yellow, #AFA3FF Lilac (was #7FB6D6 Sky Blue), #C23F3F Coral Red).
 *    - Direction: Strict RTL (Right-to-Left) with Hebrew copy preserved from the 4 screens.
 * 2. Motion Architecture:
 *    - 0.0s–1.5s: Choreographed easeOutExpo entrance from right-to-left into a locked shell.
 *    - >1.5s: Outer shell, frame, and header lock 100% stationary.
 *    - Internal Motion: Drawer width morphs smoothly (Step 1 narrow -> Step 2–3 expanded),
 *      dashboard KPI cards & bar chart reflow dynamically, the client's insurance file streams in
 *      Step 3, and Step 4 turns it into insights (duplicate cover, missing cover, fees, renewal).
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
  yellow: '#F5C131',
  sky: '#AFA3FF',
  coral: '#C23F3F',
  grey: '#A7A9AC',
  textMuted: '#5A607F',
  shadow: 'rgba(26,20,64,0.05)',
  violet: '#4F3FB8'
};

// --- STATIC DATASETS (ZERO PER-FRAME ALLOCATIONS) ---
const STEPS = [
  // 31/12/2026 (owner): the 'expanded view' step is gone; in step 1 the first question is yellow until step 2.
  { id: 0, label: '1. עוזר AI', drawerRatio: 0.34, showInsight: 0, highlightKPI: 0, dwell: 4000 },
  { id: 1, label: '2. תיק ביטוחי', drawerRatio: 0.58, showInsight: 1, highlightKPI: 0, dwell: 6500 },
  { id: 2, label: '3. תובנות', drawerRatio: 0.58, showInsight: 1, highlightKPI: 1, dwell: 7000 }
];

const FAQ_CATEGORIES = ['הכל', 'פרמיות', 'סיכונים', 'תביעות', 'פוליסה'];

const FAQ_PROMPTS = {
  'הכל': [
    'מה יש בתיק הביטוחי של הלקוח?',
    'איתור כפל ביטוחי בתיק',
    'פערי כיסוי והמלצות ללקוח',
    'דמי ניהול בחיסכון הפנסיוני'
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
    'השוואת תנאי פוליסה בין חברות',
    'איתור סעיפים חסרים בפוליסה',
    'תזכורות חידוש לחודש הקרוב'
  ]
};

const BAR_DATA = [
  0.32, 0.48, 0.36, 0.54, 0.42, 0.62, 0.46, 0.56,
  0.50, 0.66, 0.54, 0.68, 0.58, 0.64, 0.72, 0.59,
  0.76, 0.66, 0.78, 0.84, 0.70, 0.82, 0.75, 0.80
];

// Step 2: the client's file (fictional client, generic insurer names)
const POLICY_COLS = [
  { label: 'ענף', frac: 0.15 },
  { label: 'כיסוי', frac: 0.29 },
  { label: 'חברה', frac: 0.16 },
  { label: 'פרמיה שנתית', frac: 0.19 },
  { label: 'חידוש', frac: 0.21 }
];
const POLICIES = [
  ['רכב', 'חובה ומקיף', 'חברה א׳', '3,150 ₪', '24/10/2027'],
  ['דירה', 'מבנה ותכולה', 'חברה ב׳', '1,240 ₪', '15/01/2027'],
  ['בריאות', 'ניתוחים ותרופות', 'חברה ג׳', '2,180 ₪', '01/03/2027'],
  ['בריאות', 'ניתוחים בישראל', 'חברה א׳', '1,460 ₪', '01/08/2027'],
  ['חיים', 'ריסק 1,000,000 ₪', 'חברה ב׳', '1,080 ₪', '01/06/2027']
];
const SAVINGS_COLS = [
  { label: 'מוצר', frac: 0.29 },
  { label: 'חברה מנהלת', frac: 0.19 },
  { label: 'צבירה', frac: 0.19 },
  { label: 'דמי ניהול מצבירה', frac: 0.15 },
  { label: 'סטטוס', frac: 0.18 }
];
const SAVINGS = [
  ['קרן פנסיה מקיפה', 'חברה ד׳', '312,400 ₪', '0.22%', { t: 'פעילה', pill: '#EEEBFF' }],
  ['קרן השתלמות', 'חברה ד׳', '118,600 ₪', '0.6%', { t: 'פעילה', pill: '#EEEBFF' }],
  ['קופת גמל', 'חברה א׳', '41,200 ₪', { t: '1.05%', col: '#C23F3F', bold: true }, { t: 'לא פעילה', pill: '#FBECEC', col: '#C23F3F' }]
];
const TOTAL_PREMIUM = 9110; // sum of the annual premiums above
const TOTAL_ACCUM = 472200; // sum of the balances above
const SAVING = 1460; // the duplicate surgeries policy

// Step 3: insights on the same data
const INSIGHTS = [
  { kind: 'dup', title: 'כפל ביטוחי בניתוחים', detail: 'כיסוי ניתוחים בישראל קיים בשתי פוליסות בריאות', action: 'לבדיקת ביטול', col: '#C23F3F', tint: '#FBECEC' },
  { kind: 'add', title: 'אין ביטוח סיעודי בתיק', detail: 'כדאי להציע ללקוחה ביטוח סיעודי פרטי', action: 'להצעת ביטוח', col: '#4F3FB8', tint: '#EEEBFF' },
  { kind: 'fee', title: 'דמי ניהול גבוהים בקופת הגמל', detail: 'קופה לא פעילה, 1.05% מהצבירה. אפשר לנייד לקופה זולה יותר', action: 'לבדיקת ניוד', col: '#1A1440', tint: '#FEF6DD' },
  { kind: 'renew', title: 'חידוש ביטוח הדירה ב-15/01/2027', detail: 'כדאי לעדכן את סכום ביטוח המבנה לפני החידוש', action: 'להצעת חידוש', col: '#1A1440', tint: '#EEF2F6' }
];

// --- INTERACTIVE STATE ---
let currentStep = 0;
let activeCategory = 'הכל';
let selectedRow = null;
let hoveredHit = null;
let clickTargets = [];

// Animated lerped state
let animDrawerRatio = STEPS[0].drawerRatio;
let animInsightAlpha = 0;
let animInsightReveal = 0;
let animHighlight = 0;
let animPrem = 0;
let animAccum = 0;
let animSaving = 0;
let animBarScale = 0;

// Timing
let startTimeMs = 0;
let lastStepChangeMs = 0;
let userPausedUntilMs = 0;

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

  // Gentle auto-advance when idle so a 5-second loop showcases the 3-step flow
  if (now > userPausedUntilMs && now - lastStepChangeMs > STEPS[currentStep].dwell) {
    currentStep = (currentStep + 1) % STEPS.length;
    lastStepChangeMs = now;
    if (currentStep === 1) animInsightReveal = 0.05;
  }

  const target = STEPS[currentStep];
  const lRate = 0.11;
  animDrawerRatio = lerp(animDrawerRatio, target.drawerRatio, lRate);
  animInsightAlpha = lerp(animInsightAlpha, target.showInsight, lRate);
  animInsightReveal = lerp(animInsightReveal, target.showInsight ? 1 : 0, 0.08);
  animHighlight = lerp(animHighlight, target.highlightKPI, lRate);
  animBarScale = lerp(animBarScale, entrance, 0.12);

  // Live count-up for the Step 2 totals and the Step 3 saving
  animPrem = lerp(animPrem, target.showInsight ? TOTAL_PREMIUM : 0, 0.09);
  animAccum = lerp(animAccum, target.showInsight ? TOTAL_ACCUM : 0, 0.09);
  animSaving = lerp(animSaving, target.highlightKPI ? SAVING : 0, 0.09);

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
// TOP HEADER BAR + INTEGRATED 3-STEP PRODUCT FLOW SWITCHER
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

  // Compression factor between Step 1 (4 cards) and Step 2–3 (2 cards)
  const expandT = constrain((animDrawerRatio - 0.34) / (0.58 - 0.34), 0, 1);

  // --- ROW 1: KPI CARDS (4 in Step 1 -> smoothly morphs to 2 in Steps 2–3) ---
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
      setStep((currentStep + 1) % STEPS.length);
    });

    noStroke();
    // Icon square
    fill(i === visibleCount - 1 && animHighlight > 0.3 ? '#FDF3D6' : COL.surfaceAlt);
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
      const isActiveAccent = (currentStep >= 1 && b >= nBars - 5);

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
// RIGHT PANEL: NOVI ASSISTANT DRAWER (STEPS 1–3)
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

  // Expand / Collapse icon (toggles step 1 <-> step 2)
  stroke(isHovered('drawer-expand') ? COL.sky : COL.textMuted);
  line(expandBtnX - 4 * s, ctrlY + 4 * s, expandBtnX + 4 * s, ctrlY - 4 * s);
  line(expandBtnX + 4 * s, ctrlY - 4 * s, expandBtnX + 0.5 * s, ctrlY - 4 * s);
  line(expandBtnX + 4 * s, ctrlY - 4 * s, expandBtnX + 4 * s, ctrlY - 0.5 * s);
  addTarget('drawer-expand', expandBtnX - 10 * s, y + 6 * s, 20 * s, dHeadH - 12 * s, () => {
    setStep(currentStep === 0 ? 1 : 0);
  });

  // Plus icon (new chat -> step 1, the questions)
  stroke(isHovered('drawer-plus') ? COL.navy : COL.textMuted);
  line(plusBtnX - 4.5 * s, ctrlY, plusBtnX + 4.5 * s, ctrlY);
  line(plusBtnX, ctrlY - 4.5 * s, plusBtnX, ctrlY + 4.5 * s);
  addTarget('drawer-plus', plusBtnX - 10 * s, y + 6 * s, 20 * s, dHeadH - 12 * s, () => setStep(0));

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
// DRAWER VIEW A: WELCOME + FAQ ACCORDION (STEP 1)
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

  // Interactive Prompt Rows (clicking jumps to step 2, the client file)
  for (let p = 0; p < prompts.length; p++) {
    const ry = fy + p * (rowH + rowGap);
    if (ry + rowH > y + h - 4) break;
    const hov = isHovered('prompt-' + p);

    // In step 1 the first question is yellow, the one to ask (owner, 31/12/2026)
    const lead = p === 0 && currentStep === 0;
    fill(lead ? COL.yellow : (hov ? COL.bg : '#F3F5F8'));
    stroke(lead ? COL.yellow : (hov ? COL.sky : COL.border));
    strokeWeight(1);
    rect(x + pad, ry, innerW, rowH, 8 * s);

    // '+' icon on right (RTL)
    stroke(hov || lead ? COL.navy : COL.textMuted);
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

    addTarget('prompt-' + p, x + pad, ry, innerW, rowH, () => setStep(1));
  }
}

// =========================================================================
// DRAWER VIEWS B + C: CLIENT INSURANCE FILE (STEP 2) AND INSIGHTS (STEP 3)
// Step 2 lists the client's file the way an Israeli agency sees it: policies (branch, coverage, insurer,
// annual premium, renewal, as in Har HaBituach) and pension savings (product, managing company, balance,
// management fee, status, as in the pension clearing house). Step 3 turns the same data into insights.
// Fictional client and generic insurer names (no real customer data). Dates DD/MM/YYYY, amounts in ₪.
// =========================================================================

// Shorten a string with an ellipsis so it fits maxW at the current text size
function fitText(str, maxW) {
  if (textWidth(str) <= maxW) return str;
  let t = str;
  while (t.length > 1 && textWidth(t + '…') > maxW) t = t.slice(0, -1);
  return t + '…';
}

// Right-aligned RTL text (single line, fitted to maxW when given)
function rtlText(str, xRight, yMid, maxW) {
  drawingContext.direction = 'rtl';
  textAlign(RIGHT, CENTER);
  text(maxW ? fitText(str, maxW) : str, xRight, yMid);
  drawingContext.direction = 'ltr';
}

function formatILS(n) {
  return nf(round(n), 1, 0).replace(/\B(?=(\d{3})+(?!\d))/g, ',') + ' ₪';
}

// The user's question as a chat bubble (inline-end aligned, like the hero)
function drawQuestionBubble(x, y, w, s, str) {
  textStyle(NORMAL);
  textSize(10.5 * s);
  const bw = min(w * 0.86, textWidth(str) + 34 * s);
  const bh = 26 * s;
  noStroke();
  fill('#EEEBFF');
  rect(x + w - bw, y, bw, bh, 9 * s, 9 * s, 2 * s, 9 * s);
  fill(COL.navy);
  rtlText(str, x + w - 14 * s, y + bh / 2, bw - 22 * s);
  return bh;
}

// Navy circle with the gold sparkle, and a bold heading beside it
function drawAiHeading(x, y, w, s, str) {
  const iconX = x + w - 10 * s;
  noStroke();
  fill(COL.navy);
  circle(iconX, y + 8 * s, 20 * s);
  drawSparkle(iconX, y + 8 * s, 5 * s, COL.yellow);
  fill(COL.navy);
  textStyle(BOLD);
  textSize(12 * s);
  rtlText(str, iconX - 16 * s, y + 8 * s);
}

// A small table. cols: [{ label, frac }] from inline-end (right) to inline-start; rows: arrays of cells.
// A cell is a string or { t, col, bold, pill }.
function drawMiniTable(x, y, w, s, cols, rows, idPrefix, rowH) {
  const h = rowH * (rows.length + 1);
  fill(COL.bg);
  stroke(COL.border);
  strokeWeight(1);
  rect(x, y, w, h, 8 * s);
  noStroke();
  fill(COL.surfaceAlt);
  rect(x + 1, y + 1, w - 2, rowH - 1, 7 * s, 7 * s, 0, 0);

  // Column right edges
  const edges = [];
  let acc = x + w;
  for (const c of cols) {
    edges.push(acc);
    acc -= c.frac * w;
  }

  textSize(9.5 * s);
  textStyle(BOLD);
  fill(COL.navy);
  cols.forEach((c, i) => rtlText(c.label, edges[i] - 9 * s, y + rowH / 2, c.frac * w - 14 * s));

  for (let r = 0; r < rows.length; r++) {
    const ry = y + rowH * (r + 1);
    const id = idPrefix + r;
    const hov = isHovered(id);
    const sel = selectedRow === id;
    stroke(COL.border);
    strokeWeight(1);
    line(x + 1, ry, x + w - 1, ry);
    if (hov || sel) {
      noStroke();
      fill(sel ? 'rgba(175,163,255,0.16)' : 'rgba(26,20,64,0.03)');
      rect(x + 1, ry + 0.5, w - 2, rowH - 1, r === rows.length - 1 ? 7 * s : 0);
    }
    noStroke();
    rows[r].forEach((cell, i) => {
      const cw = cols[i].frac * w - 14 * s;
      const c = typeof cell === 'string' ? { t: cell } : cell;
      textSize(9.5 * s);
      textStyle(c.bold || i === 0 ? BOLD : NORMAL);
      if (c.pill) {
        const pw = min(cw, textWidth(c.t) + 14 * s);
        fill(c.pill);
        rect(edges[i] - 9 * s - pw, ry + rowH / 2 - 8 * s, pw, 16 * s, 8 * s);
        fill(c.col || COL.navy);
        rtlText(c.t, edges[i] - 16 * s, ry + rowH / 2, pw - 12 * s);
      } else {
        fill(c.col || (i === 0 ? COL.navy : COL.textMuted));
        rtlText(c.t, edges[i] - 9 * s, ry + rowH / 2, cw);
      }
    });
    addTarget(id, x, ry, w, rowH, () => {
      selectedRow = id;
      userPausedUntilMs = millis() + 6500;
    });
  }
  return h;
}

// Section label above a table
function drawSectionLabel(x, y, w, s, str) {
  noStroke();
  fill(COL.navy);
  textStyle(BOLD);
  textSize(10.5 * s);
  rtlText(str, x + w, y + 7 * s);
}

function drawInsightResponseView(x, y, w, h, s, now) {
  const pad = 20 * s;
  const innerX = x + pad;
  const innerW = w - pad * 2;
  const bodyH = h - 34 * s; // room for the collapsed FAQ bar

  // Step 2 fades out as step 3 comes in
  if (animHighlight < 0.98) {
    drawingContext.save();
    drawingContext.globalAlpha *= 1 - animHighlight;
    drawPortfolioView(innerX, y, innerW, bodyH, s);
    drawingContext.restore();
  }
  if (animHighlight > 0.02) {
    drawingContext.save();
    drawingContext.globalAlpha *= animHighlight;
    drawInsightsView(innerX, y, innerW, bodyH, s);
    drawingContext.restore();
  }

  // Collapsed "שאלות נפוצות" bar at bottom (click returns to step 1)
  const faqBarY = y + h - 26 * s;
  stroke(COL.border);
  strokeWeight(1);
  line(x + pad, faqBarY - 6 * s, x + w - pad, faqBarY - 6 * s);
  noStroke();
  fill(isHovered('faq-toggle') ? COL.violet : COL.textMuted);
  textStyle(BOLD);
  textSize(10.5 * s);
  rtlText('שאלות נפוצות', x + w - pad, faqBarY + 6 * s);
  stroke(COL.textMuted);
  strokeWeight(1.3);
  line(x + pad, faqBarY + 8 * s, x + pad + 4 * s, faqBarY + 4 * s);
  line(x + pad + 4 * s, faqBarY + 4 * s, x + pad + 8 * s, faqBarY + 8 * s);
  addTarget('faq-toggle', x + pad, faqBarY - 6 * s, innerW, 24 * s, () => setStep(0));
}

// STEP 2: the client's insurance file
function drawPortfolioView(x, y, w, h, s) {
  let cy = y + 14 * s;
  cy += drawQuestionBubble(x, cy, w, s, 'מה יש בתיק הביטוחי של נועה ברק?') + 12 * s;

  const rev1 = easeOutExpo(constrain(animInsightReveal * 1.4, 0, 1));
  if (rev1 > 0.02) {
    drawingContext.save();
    drawingContext.globalAlpha *= rev1;
    drawAiHeading(x, cy, w, s, 'התיק הביטוחי של נועה ברק');
    drawingContext.restore();
  }
  cy += 26 * s;

  const rowH = constrain(25 * s, 14, 30);
  const rev2 = easeOutExpo(constrain((animInsightReveal - 0.12) * 1.5, 0, 1));
  if (rev2 > 0.02) {
    drawingContext.save();
    drawingContext.globalAlpha *= rev2;
    drawSectionLabel(x, cy, w, s, 'פוליסות ביטוח (5)');
    cy += 18 * s;
    cy += drawMiniTable(x, cy, w, s, POLICY_COLS, POLICIES, 'pol-', rowH) + 10 * s;
    drawingContext.restore();
  } else {
    cy += 18 * s + rowH * (POLICIES.length + 1) + 10 * s;
  }

  const rev3 = easeOutExpo(constrain((animInsightReveal - 0.28) * 1.5, 0, 1));
  if (rev3 > 0.02 && cy + 18 * s + rowH * (SAVINGS.length + 1) < y + h) {
    drawingContext.save();
    drawingContext.globalAlpha *= rev3;
    drawSectionLabel(x, cy, w, s, 'פנסיה וחיסכון (3)');
    cy += 18 * s;
    cy += drawMiniTable(x, cy, w, s, SAVINGS_COLS, SAVINGS, 'sav-', rowH) + 10 * s;
    drawingContext.restore();
  } else {
    cy += 18 * s + rowH * (SAVINGS.length + 1) + 10 * s;
  }

  // Totals: two chips, counting up
  const rev4 = easeOutExpo(constrain((animInsightReveal - 0.42) * 1.6, 0, 1));
  const chipH = 30 * s;
  if (rev4 > 0.02 && cy + chipH < y + h) {
    drawingContext.save();
    drawingContext.globalAlpha *= rev4;
    const gap = 8 * s;
    const chipW = (w - gap) / 2;
    const chips = [
      { label: 'סה״כ פרמיות בשנה', val: formatILS(animPrem) },
      { label: 'סה״כ צבירה', val: formatILS(animAccum) }
    ];
    chips.forEach((c, i) => {
      const cx = x + w - (i + 1) * chipW - i * gap;
      noStroke();
      fill(COL.surfaceAlt);
      rect(cx, cy, chipW, chipH, 8 * s);
      fill(COL.textMuted);
      textStyle(NORMAL);
      textSize(9.5 * s);
      rtlText(c.label, cx + chipW - 10 * s, cy + chipH / 2, chipW * 0.55);
      fill(COL.navy);
      textStyle(BOLD);
      textSize(11.5 * s);
      textAlign(LEFT, CENTER);
      text(c.val, cx + 10 * s, cy + chipH / 2);
    });
    cy += chipH + 8 * s;
    if (cy + 12 * s < y + h) {
      fill(COL.textMuted);
      textStyle(NORMAL);
      textSize(9 * s);
      rtlText('מקורות: תיק לקוח, הר הביטוח, המסלקה הפנסיונית', x + w, cy + 5 * s, w);
    }
    drawingContext.restore();
  }
}

// STEP 3: insights on the same data
function drawInsightsView(x, y, w, h, s) {
  let cy = y + 14 * s;
  cy += drawQuestionBubble(x, cy, w, s, 'אילו המלצות יש לך לתיק של נועה?') + 12 * s;
  drawAiHeading(x, cy, w, s, 'מצאתי 4 נקודות לבדיקה');
  cy += 28 * s;

  const cardH = constrain(56 * s, 34, 64);
  const gap = 10 * s;
  const kpiH = 52 * s;
  const showPill = w > 330 * s;
  const pillW = 78 * s;

  for (let i = 0; i < INSIGHTS.length; i++) {
    if (cy + cardH > y + h - kpiH - 8 * s) break;
    const it = INSIGHTS[i];
    const id = 'ins-' + i;
    const hov = isHovered(id);
    const sel = selectedRow === id;
    // Staggered entrance as step 3 comes in
    const t = easeOutExpo(constrain((animHighlight - i * 0.1) * 2, 0, 1));
    drawingContext.save();
    drawingContext.globalAlpha *= t;
    const dx = (1 - t) * 14 * s;

    fill(COL.bg);
    stroke(sel || hov ? COL.sky : COL.border);
    strokeWeight(sel ? 1.5 : 1);
    rect(x - dx, cy, w, cardH, 8 * s);

    // Kind tile: tint square with a mark (inline-end)
    const tile = 22 * s;
    const tx = x + w - dx - 10 * s - tile;
    const ty = cy + (cardH - tile) / 2;
    noStroke();
    fill(it.tint);
    rect(tx, ty, tile, tile, 6 * s);
    fill(it.col);
    if (it.kind === 'add') {
      rect(tx + tile / 2 - 1 * s, ty + 6 * s, 2 * s, tile - 12 * s, 1 * s);
      rect(tx + 6 * s, ty + tile / 2 - 1 * s, tile - 12 * s, 2 * s, 1 * s);
    } else if (it.kind === 'dup') {
      noFill();
      stroke(it.col);
      strokeWeight(1.4 * s);
      rect(tx + 5 * s, ty + 5 * s, 9 * s, 9 * s, 2 * s);
      rect(tx + 8.5 * s, ty + 8.5 * s, 9 * s, 9 * s, 2 * s);
      noStroke();
    } else if (it.kind === 'fee') {
      rect(tx + 6 * s, ty + 13 * s, 2.6 * s, 4 * s, 1 * s);
      rect(tx + 10 * s, ty + 9 * s, 2.6 * s, 8 * s, 1 * s);
      rect(tx + 14 * s, ty + 5 * s, 2.6 * s, 12 * s, 1 * s);
    } else {
      noFill();
      stroke(it.col);
      strokeWeight(1.4 * s);
      circle(tx + tile / 2, ty + tile / 2, 12 * s);
      line(tx + tile / 2, ty + tile / 2, tx + tile / 2, ty + tile / 2 - 4 * s);
      line(tx + tile / 2, ty + tile / 2, tx + tile / 2 + 3 * s, ty + tile / 2);
      noStroke();
    }

    // Title and detail
    const textR = tx - 10 * s;
    const textW = textR - (x - dx) - (showPill ? pillW + 18 * s : 10 * s);
    fill(COL.navy);
    textStyle(BOLD);
    textSize(10.5 * s);
    rtlText(it.title, textR, cy + cardH * 0.34, textW);
    fill(COL.textMuted);
    textStyle(NORMAL);
    textSize(9.5 * s);
    rtlText(it.detail, textR, cy + cardH * 0.7, textW);

    // Action pill (inline-start)
    if (showPill) {
      const ph = 20 * s;
      const px = x - dx + 10 * s;
      const py = cy + (cardH - ph) / 2;
      const phov = hov || sel;
      fill(phov ? COL.yellow : COL.surfaceAlt);
      rect(px, py, pillW, ph, ph / 2);
      fill(COL.navy);
      textStyle(BOLD);
      textSize(9 * s);
      textAlign(CENTER, CENTER);
      drawingContext.direction = 'rtl';
      text(fitText(it.action, pillW - 10 * s), px + pillW / 2, py + ph / 2);
      drawingContext.direction = 'ltr';
    }
    drawingContext.restore();

    addTarget(id, x, cy, w, cardH, () => {
      selectedRow = id;
      userPausedUntilMs = millis() + 6500;
    });
    cy += cardH + gap;
  }

  // Summary card: possible saving and sales opportunities
  const ky = min(cy + 4 * s, y + h - kpiH);
  if (ky + kpiH <= y + h + 1) {
    fill(COL.navy);
    noStroke();
    rect(x, ky, w, kpiH, 10 * s);
    fill(COL.yellow);
    textStyle(BOLD);
    textSize(16 * s);
    drawingContext.direction = 'rtl';
    textAlign(RIGHT, CENTER);
    text('עד ' + formatILS(animSaving) + ' בשנה', x + w - 16 * s, ky + kpiH * 0.36);
    drawingContext.direction = 'ltr';
    fill(COL.bg);
    textStyle(NORMAL);
    textSize(9.5 * s);
    rtlText('חיסכון אפשרי ללקוחה מביטול כפל הניתוחים', x + w - 16 * s, ky + kpiH * 0.72, w * 0.62);
    if (w > 330 * s) {
      const tagW = 104 * s;
      const tagH = 22 * s;
      fill('rgba(175,163,255,0.22)');
      rect(x + 12 * s, ky + (kpiH - tagH) / 2, tagW, tagH, tagH / 2);
      fill(COL.sky);
      textStyle(BOLD);
      textSize(9.5 * s);
      textAlign(CENTER, CENTER);
      drawingContext.direction = 'rtl';
      text('2 הזדמנויות מכירה', x + 12 * s + tagW / 2, ky + kpiH / 2);
      drawingContext.direction = 'ltr';
    }
  }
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
  fill(currentStep >= 1 ? COL.sky : COL.textMuted);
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
  if (currentStep === 1) animInsightReveal = 0.05;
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
