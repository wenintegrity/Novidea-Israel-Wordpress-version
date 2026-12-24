/*
 * Interactive demo "pension-portfolio" (novidea/interactive block), Home page.
 * Source: Novidea Asset Studio export "novdiea-israel2-js" (from the owner, 17/12/2026).
 * One change: textFont() uses the site font (Rubik Variable) set by ../frame.js, with sans-serif as fallback.
 * Loaded by ../frame.js after p5.js 1.9.4; frame.js pauses it off screen.
 *
 * NOVIDEA INTERACTIVE PRODUCT WALKTHROUGH (3-STEP RTL ENTERPRISE PENSION & INSURANCE SUITE)
 * -----------------------------------------------------------------------------------------
 * 1. UI Anatomy & Constraints:
 *    - Language & Direction: Native Hebrew RTL detected across all 3 screenshots.
 *      Client summary, tabs, KPI rows, charts, and tables follow strict right-to-left order.
 *    - Theme Mode: Crisp Light Mode (#FFFFFF canvas, #F8F9FA / #EEF2F6 surfaces,
 *      #1A1440 Deep Navy headers/frames, #F5C131 Signature Yellow KPI highlights,
 *      #AFA3FF Lilac (was #7FB6D6 Sky Blue) active indicators & data bars, #C23F3F Coral Red alert/delta accents).
 *    - Responsive Fill (100%): Proportional scaling from a 1200x760 reference layout to any
 *      windowWidth x windowHeight viewport via min() aspect-preserving scale + centered framing.
 *
 * 2. Internal Motion Strategy:
 *    - Phase 1 (0.0s - 1.5s): Choreographed easeOutExpo entrance of the outer dashboard shell
 *      and initial Step 1 cards/charts.
 *    - Phase 2 (> 1.5s): Outer shell locks completely stationary. All ongoing motion lives
 *      inside the UI: chart bar fills, sheen sweeps, KPI count-ups, hover borders (#7FB6D6),
 *      filter-pill morphing, and smooth lerp() transitions across Step 1 -> Step 2 -> Step 3.
 *    - Idle Auto-Walkthrough: Gently cycles Steps 1 -> 2 -> 3 every ~3.0s when idle; any
 *      click pauses auto-advance briefly so users can freely explore filters, tabs, and modal.
 *
 * 3. Layout Bounding Boxes (1200x760 virtual space):
 *    - Outer App Shell:   [24, 20, 1152, 720]
 *    - Top Header & Tabs: [44, 34, 1112, 126] (Profile RTL right, Filter center, Actions left)
 *    - Step 1 Charts:     [44, 174, 1112, 194] (3 equal RTL cards: סוג מוצר, הרכב הנכסים, מדדי חשיפה)
 *    - Step 1 KPI Row:    [44, 384, 1112, 122] (6 cards RTL, far-left #F5C131 Total card)
 *    - Step 1 Table:      [44, 522, 1112, 168] (Collapsible pension table with clickable row)
 *    - Step 2 KPI Row:    [44, 174, 1112, 132] (7 cards RTL, far-left #1A1440/#7FB6D6 Projected card)
 *    - Step 2 Tables:     [44, 324, 1112, 366] (2 collapsible coverage tables)
 *    - Step 3 Modal:      [360, 76, 480, 608]  (Centered policy breakdown over dimmed backdrop)
 *    - Step Switcher Bar: [440, 700, 320, 30]  (Minimal bottom step dots + labels inside shell)
 */

const VW = 1200;
const VH = 760;

// Brand Palette
const COL_BG = '#FFFFFF';
const COL_SURFACE = '#F8F9FA';
const COL_SURFACE_ALT = '#EEF2F6';
const COL_NAVY = '#1A1440';
const COL_YELLOW = '#F5C131';
const COL_BLUE = '#AFA3FF';
const COL_BLUE_DEEP = '#1D74C6';
const COL_RED = '#C23F3F';
const COL_TEAL = '#23A69A';
const COL_MINT = '#98E3A3';
const COL_PURPLE = '#A453EB';
const COL_ORANGE = '#F59B42';
const COL_GREY = '#A7A9AC';
const COL_BORDER = 'rgba(26,20,64,0.09)';
const COL_SHADOW = 'rgba(26,20,64,0.05)';

// Static Datasets (pre-allocated outside draw)
const FILTER_PILLS = [
  { id: 0, label: 'הכל (15)', mult: 1.0 },
  { id: 1, label: 'פוליסות מנוהלות בסוכנות (10)', mult: 0.78 },
  { id: 2, label: 'פוליסות שאינן מנוהלות (5)', mult: 0.22 }
];

const STEP1_CHARTS = {
  productTypes: [
    { label: 'קרן השתלמות (50%)', pct: 0.50, col: COL_TEAL },
    { label: 'ביטוח מנהלים (15%)', pct: 0.15, col: COL_MINT },
    { label: 'פנסיה (15%)', pct: 0.15, col: COL_BLUE },
    { label: 'קופת גמל (20%)', pct: 0.20, col: COL_NAVY }
  ],
  assetMix: [
    { label: 'מזומן ופקדונות (23%)', pct: 0.23, col: COL_PURPLE },
    { label: 'אג״ח ממשלתיות (5.4%)', pct: 0.14, col: '#79B7F5' },
    { label: 'מניות (10%)', pct: 0.18, col: COL_BLUE_DEEP },
    { label: 'קונצרני בסיכון', pct: 0.13, col: COL_ORANGE },
    { label: 'אג״ח קונצרניות (20%)', pct: 0.18, col: COL_TEAL },
    { label: 'נכסים אחרים (5%)', pct: 0.14, col: COL_RED }
  ],
  exposure: [
    { label: 'מזומן ופקדונות', val: 0.30, pctText: '30%' },
    { label: 'חשיפה למניות', val: 0.30, pctText: '30%' },
    { label: 'חשיפה לחו״ל', val: 0.30, pctText: '30%' }
  ]
};

const STEP1_KPIS = [
  { title: 'קרנות פנסיה', base: 300000, highlight: false },
  { title: 'קרנות השתלמות', base: 300000, highlight: false },
  { title: 'ביטוחי מנהלים', base: 300000, highlight: false },
  { title: 'תוכניות גמל', base: 0, highlight: false },
  { title: 'תוכניות פיננסיות', base: 2456123, highlight: false },
  { title: 'סה״כ צבירה', base: 3456223, highlight: true }
];

const STEP2_KPIS = [
  { title: 'בריאות', textVal: 'קיים', sub: '', highlight: false },
  { title: 'כיסוי למקרה מוות', base: 500000, sub: '', highlight: false },
  { title: 'קצבת שארים לאלמן/ה', base: 10, sub: 'לחודש', highlight: false },
  { title: 'אובדן כושר עבודה', base: 10000, sub: '+ 500,000 ש״ח חד פעמי', highlight: false },
  { title: 'סיעוד', base: 12123, sub: 'לחודש', highlight: false },
  { title: 'מחלות קשות', base: 500123, sub: 'חד פעמי', highlight: false },
  { title: 'קצבה חזויה ללא הפקדות', base: 12223, sub: '', highlight: true }
];

const STEP1_ROWS = [
  { maker: 'מגדל', policy: '123456789', plan: 'משלימה', status: 'מוקפא', managed: 'כן', date: '20/12/2026', employer: 'נובידאה', lastDep: '2,603 ש״ח', accum: '12,603 ש״ח', warn: true },
  { maker: 'מבטחים', policy: '123456789', plan: 'מקיפה', status: 'פעיל', managed: 'לא', date: '20/12/2026', employer: 'נובידאה', lastDep: '1,603 ש״ח', accum: '12,603 ש״ח', warn: false }
];

const STEP2_TABLE1 = [
  { maker: 'מגדל', policy: '123456789', cover: 'כיסוי למקרה מוות', sum: '2,400,000 ש״ח', widow: '12,603 ש״ח', orphan: '1,603 ש״ח', prem: '240 ש״ח' },
  { maker: 'מבטחים', policy: '123456789', cover: 'כיסוי למקרה מוות', sum: '2,400,000 ש״ח', widow: '12,603 ש״ח', orphan: 'יתום שני', prem: '200 ש״ח' }
];

const STEP2_TABLE2 = [
  { maker: 'מגדל', policy: '123456789', cover: 'אובדן כושר עבודה', monthly: '12,603 ש״ח + (500,000 ש״ח)', prem: '1,200,240 ש״ח' },
  { maker: 'מבטחים', policy: '123456789', cover: 'אובדן כושר עבודה', monthly: '12,603 ש״ח', prem: '31,200 ש״ח' }
];

const MODAL_BREAKDOWN = [
  ['פיצויים', '1,000'],
  ['תגמולים עובד', '123'],
  ['תגמולים 47', '654'],
  ['אבדן כושר עבודה', '45'],
  ['שונות עובד', '4,695'],
  ['שונות מעביד', '45'],
  ['קה״ש עובד', '65'],
  ['קה״ש מעביד', '989'],
  ['תגמולים פרט', '78'],
  ['ריסק מוות (ללא חסכון)', '10'],
  ['חיסכון לכל ילד', '---']
];

// Interactive & Animation State
let currentStep = 0; // 0 = Step 1 (Assets), 1 = Step 2 (Coverage), 2 = Step 3 (Policy Modal)
let activeFilter = 1; // Default matches screenshot middle dark pill
let filterMultLerp = 1.0;
let step1Alpha = 1;
let step2Alpha = 0;
let step3ModalLerp = 0;
let chartFillLerp = 0;
let kpiCountLerp = 0;
let tooltipLerp = 0;

let startTimeMs = 0;
let lastStepChangeMs = 0;
let userInteractedMs = -99999;

// Responsive transform state
let uiScale = 1;
let uiOffX = 0;
let uiOffY = 0;
let mx = 0;
let my = 0;

// Reusable hitboxes updated per layout
let hitZones = [];

function setup() {
  createCanvas(windowWidth, windowHeight);
  pixelDensity(min(window.devicePixelRatio || 1, 2));
  textFont(window.NOVIDEA_FONT || 'sans-serif'); // the site font, set by ../frame.js once loaded
  startTimeMs = millis();
  lastStepChangeMs = startTimeMs;
  computeViewportTransform();
}

function windowResized() {
  resizeCanvas(windowWidth, windowHeight);
  computeViewportTransform();
}

function computeViewportTransform() {
  let pad = 16;
  let availW = max(320, width - pad * 2);
  let availH = max(240, height - pad * 2);
  uiScale = min(availW / VW, availH / VH);
  uiOffX = (width - VW * uiScale) * 0.5;
  uiOffY = (height - VH * uiScale) * 0.5;
}

function easeOutExpo(t) {
  return t >= 1 ? 1 : 1 - pow(2, -10 * max(0, t));
}

function formatNIS(num) {
  let rounded = Math.round(num);
  return '₪' + rounded.toLocaleString('en-US');
}

function draw() {
  background(COL_BG);

  // Convert mouse to virtual 1200x760 coordinates
  mx = (mouseX - uiOffX) / uiScale;
  my = (mouseY - uiOffY) / uiScale;

  let now = millis();
  let elapsedSec = (now - startTimeMs) / 1000.0;

  // Phase 1: Choreographed entrance (0.0s - 1.5s), locked thereafter
  let entranceT = min(1, elapsedSec / 1.35);
  let shellEase = easeOutExpo(entranceT);
  let shellSlideY = (1 - shellEase) * 24;

  // Gentle auto-advance every 3.0s if user hasn't clicked in the last 5.5s
  if (elapsedSec > 1.8 && now - userInteractedMs > 5500 && now - lastStepChangeMs > 3000) {
    currentStep = (currentStep + 1) % 3;
    lastStepChangeMs = now;
    if (currentStep === 0) chartFillLerp = 0.25;
  }

  // Smooth internal state transitions
  let targetMult = FILTER_PILLS[activeFilter].mult;
  filterMultLerp = lerp(filterMultLerp, targetMult, 0.12);

  let targetS1 = currentStep === 0 ? 1 : (currentStep === 2 ? 0.35 : 0);
  let targetS2 = currentStep === 1 ? 1 : 0;
  let targetS3 = currentStep === 2 ? 1 : 0;

  step1Alpha = lerp(step1Alpha, targetS1, 0.14);
  step2Alpha = lerp(step2Alpha, targetS2, 0.14);
  step3ModalLerp = lerp(step3ModalLerp, targetS3, 0.15);

  let targetChart = currentStep === 0 && elapsedSec > 0.25 ? 1 : 0.2;
  chartFillLerp = lerp(chartFillLerp, targetChart, 0.08);
  kpiCountLerp = lerp(kpiCountLerp, elapsedSec > 0.2 ? 1 : 0, 0.09);

  hitZones = [];

  push();
  translate(uiOffX, uiOffY + shellSlideY);
  scale(uiScale);

  // Subtle single outer shadow offset (lightweight, zero shadowBlur)
  noStroke();
  fill(COL_SHADOW);
  rect(28, 26, 1152, 720, 18);

  // Locked Outer Dashboard Shell
  stroke(COL_BORDER);
  strokeWeight(1.2);
  fill('#FFFFFF');
  rect(24, 20, 1152, 720, 16);

  // Inner subtle background canvas
  noStroke();
  fill(COL_SURFACE);
  rect(25, 162, 1150, 526, 0);

  // Draw persistent header (client RTL info, segmented filter, action buttons, main tabs)
  drawHeaderAndTabs(now);

  // Render active screen layers smoothly
  if (step1Alpha > 0.02) {
    drawStep1Assets(step1Alpha * shellEase, now);
  }
  if (step2Alpha > 0.02) {
    drawStep2Coverage(step2Alpha * shellEase);
  }

  // Bottom step navigation bar inside shell
  drawStepFooter();

  // Tooltip overlay when hovering middle filter pill on Step 1
  if (tooltipLerp > 0.02 && currentStep !== 2) {
    drawFilterTooltip(tooltipLerp);
  }

  // Step 3 Policy Breakdown Modal overlay
  if (step3ModalLerp > 0.02) {
    drawStep3Modal(step3ModalLerp);
  }

  pop();

  // Cursor feedback
  let hovering = false;
  for (let i = 0; i < hitZones.length; i++) {
    let h = hitZones[i];
    if (mx >= h.x && mx <= h.x + h.w && my >= h.y && my <= h.y + h.h) {
      hovering = true;
      break;
    }
  }
  cursor(hovering ? HAND : ARROW);
}

function registerHit(x, y, w, h, action) {
  hitZones.push({ x, y, w, h, action });
  return mx >= x && mx <= x + w && my >= y && my <= y + h;
}

function drawHeaderAndTabs(now) {
  // Top-right Client Identity (RTL native)
  // Agency Emblem Circle
  push();
  noStroke();
  fill('#EEF7F1');
  ellipse(1124, 68, 46, 46);
  stroke(COL_TEAL);
  strokeWeight(1.8);
  noFill();
  arc(1124, 68, 30, 30, -PI * 0.8, PI * 0.4);
  fill(COL_NAVY);
  noStroke();
  textAlign(CENTER, CENTER);
  textSize(10);
  textStyle(BOLD);
  text('משה', 1124, 64);
  textStyle(NORMAL);
  textSize(8);
  fill(COL_GREY);
  text('ביטוח', 1124, 75);
  pop();

  // Client Name & Subtitle (Zero eyebrow badges!)
  textAlign(RIGHT, CENTER);
  noStroke();
  fill(COL_GREY);
  textSize(11.5);
  textStyle(NORMAL);
  text('תיק ביטוחי פנסיוני', 1090, 44);

  fill(COL_NAVY);
  textSize(22);
  textStyle(BOLD);
  text('שמעון לוי', 1090, 66);

  fill('#6B7280');
  textSize(11);
  textStyle(NORMAL);
  text('גיל: 52.3  |  ת.ז 031763645  |  תאריך נכונות: 20/12/2026', 1090, 90);

  // Center Segmented Policy Filter
  let segX = 368;
  let segY = 44;
  let segW = 468;
  let segH = 34;

  stroke(COL_BORDER);
  strokeWeight(1);
  fill('#FFFFFF');
  rect(segX, segY, segW, segH, 17);

  let widths = [110, 184, 174];
  let curX = segX + segW; // RTL order: right-to-left
  let hoverMid = false;

  for (let i = 0; i < 3; i++) {
    let w = widths[i];
    curX -= w;
    let isActive = activeFilter === i;
    let isHov = registerHit(curX, segY, w, segH, () => {
      activeFilter = i;
      chartFillLerp = 0.2;
      kpiCountLerp = 0.25;
    });
    if (i === 1 && isHov) hoverMid = true;

    noStroke();
    if (isActive) {
      fill(COL_NAVY);
      rect(curX + 2, segY + 2, w - 4, segH - 4, 15);
    } else if (isHov) {
      fill('#F1F5F9');
      rect(curX + 2, segY + 2, w - 4, segH - 4, 15);
    }

    fill(isActive ? '#FFFFFF' : COL_NAVY);
    textAlign(CENTER, CENTER);
    textSize(11.5);
    textStyle(isActive ? BOLD : NORMAL);
    text(FILTER_PILLS[i].label, curX + w * 0.5, segY + segH * 0.5);
  }
  tooltipLerp = lerp(tooltipLerp, hoverMid ? 1 : 0, 0.16);

  // Top-left Utility Action Buttons (Print, Download, Share)
  let iconsX = [56, 94, 132];
  for (let i = 0; i < 3; i++) {
    let cx = iconsX[i];
    let cy = 61;
    let hov = registerHit(cx - 15, cy - 15, 30, 30, () => {
      if (i === 2) currentStep = (currentStep + 1) % 3;
    });
    stroke(hov ? COL_BLUE : COL_BORDER);
    strokeWeight(1.2);
    fill('#FFFFFF');
    ellipse(cx, cy, 30, 30);

    // Clean minimal vector icons
    stroke(hov ? COL_BLUE_DEEP : COL_NAVY);
    strokeWeight(1.4);
    noFill();
    if (i === 0) {
      rect(cx - 6, cy - 4, 12, 8, 1);
      line(cx - 4, cy - 7, cx + 4, cy - 7);
    } else if (i === 1) {
      line(cx, cy - 6, cx, cy + 3);
      line(cx - 4, cy - 1, cx, cy + 3);
      line(cx + 4, cy - 1, cx, cy + 3);
      line(cx - 5, cy + 6, cx + 5, cy + 6);
    } else {
      ellipse(cx - 4, cy, 3, 3);
      ellipse(cx + 4, cy - 4, 3, 3);
      ellipse(cx + 4, cy + 4, 3, 3);
      line(cx - 2, cy - 1, cx + 2, cy - 3);
      line(cx - 2, cy + 1, cx + 2, cy + 3);
    }
  }

  // Primary RTL Navigation Tabs ("נכסים" | "כיסוי ביטוחי")
  let tabY = 122;
  let tabH = 40;
  stroke(COL_BORDER);
  strokeWeight(1);
  line(44, tabY + tabH, 1156, tabY + tabH);

  let tabs = [
    { label: 'נכסים', step: 0, x: 1084, w: 72 },
    { label: 'כיסוי ביטוחי', step: 1, x: 966, w: 106 }
  ];

  for (let i = 0; i < tabs.length; i++) {
    let t = tabs[i];
    let isSelected = (currentStep === 0 && t.step === 0) || (currentStep === 1 && t.step === 1) || (currentStep === 2 && t.step === 0);
    let hov = registerHit(t.x, tabY, t.w, tabH, () => {
      currentStep = t.step;
      if (t.step === 0) chartFillLerp = 0.2;
      kpiCountLerp = 0.25;
    });

    noStroke();
    fill(isSelected ? COL_BLUE_DEEP : (hov ? COL_NAVY : '#6B7280'));
    textAlign(CENTER, CENTER);
    textSize(14);
    textStyle(isSelected ? BOLD : NORMAL);
    text(t.label, t.x + t.w * 0.5, tabY + 18);

    if (isSelected) {
      fill(COL_BLUE_DEEP);
      rect(t.x + 6, tabY + tabH - 3, t.w - 12, 3, 1.5);
    }
  }

  // Subtle Expand/Collapse All pills on left of tab bar
  let btnX = 44;
  let btnLabels = ['פתח הכל', 'צמצם הכל'];
  for (let i = 0; i < 2; i++) {
    let bx = btnX + i * 96;
    let hov = registerHit(bx, tabY + 6, 88, 28, () => {
      currentStep = 2; // Quick peek into policy details
    });
    stroke(hov ? COL_BLUE : COL_BORDER);
    strokeWeight(1);
    fill('#FFFFFF');
    rect(bx, tabY + 6, 88, 28, 14);
    noStroke();
    fill(COL_BLUE_DEEP);
    textAlign(CENTER, CENTER);
    textSize(11);
    textStyle(NORMAL);
    text(btnLabels[i], bx + 44, tabY + 20);
  }
}

function drawFilterTooltip(alphaAmt) {
  push();
  let tx = 424;
  let ty = 88;
  let tw = 264;
  let th = 72;

  // Pointer triangle
  noStroke();
  fill(26, 20, 64, 245 * alphaAmt);
  triangle(tx + tw * 0.5 - 7, ty, tx + tw * 0.5 + 7, ty, tx + tw * 0.5, ty - 8);
  rect(tx, ty, tw, th, 8);

  fill(255, 255, 255, 240 * alphaAmt);
  textAlign(RIGHT, TOP);
  textSize(10.5);
  text('• פוליסה מנוהלת היא פוליסה שמספר הסוכן', tx + tw - 12, ty + 12);
  text('  שלה מנוהל בטבלת מספרי הסוכן בסוכנות.', tx + tw - 12, ty + 28);
  text('• פוליסות ללא פרודוקציה לא תופענה כאן.', tx + tw - 12, ty + 46);
  pop();
}

function drawStep1Assets(alphaScale, now) {
  let a = alphaScale;
  push();

  // --- ROW 1: 3 CHARTS (RTL: Right=סוג מוצר, Center=הרכב הנכסים, Left=מדדי חשיפה) ---
  let chartY = 176;
  let chartH = 190;
  let cardW = 358;
  let gap = 19;
  let xs = [44 + (cardW + gap) * 2, 44 + (cardW + gap), 44]; // RTL right-to-left

  // 1. Right Card: סוג מוצר (Product Types Stacked Bar)
  drawCardFrame(xs[0], chartY, cardW, chartH, a);
  drawCardTitle('סוג מוצר', xs[0] + cardW - 18, chartY + 24, a);

  let barX = xs[0] + 18;
  let barY = chartY + 66;
  let barW = cardW - 36;
  let barH = 38;

  // Vertical grid ticks
  stroke(0, 0, 0, 14 * a);
  strokeWeight(1);
  for (let g = 0; g <= 4; g++) {
    let gx = barX + (barW * g) / 4;
    line(gx, barY - 12, gx, barY + barH + 8);
  }
  noStroke();
  fill(167, 169, 172, 220 * a);
  textAlign(LEFT, BOTTOM);
  textSize(10);
  text('0', barX, barY - 14);

  // Stacked segments (RTL fill)
  let segCursor = barX + barW;
  for (let i = 0; i < STEP1_CHARTS.productTypes.length; i++) {
    let seg = STEP1_CHARTS.productTypes[i];
    let sw = barW * seg.pct * chartFillLerp;
    segCursor -= sw;
    let col = color(seg.col);
    col.setAlpha(255 * a);
    fill(col);
    rect(segCursor, barY, sw + 0.5, barH, i === 0 ? 4 : 0);
  }
  drawSheen(barX, barY, barW, barH, now, a);

  // Legend
  drawLegendDots(STEP1_CHARTS.productTypes, xs[0] + 18, chartY + 132, cardW - 36, a);

  // 2. Center Card: הרכב הנכסים (Asset Allocation Stacked Bar)
  drawCardFrame(xs[1], chartY, cardW, chartH, a);
  drawCardTitle('הרכב הנכסים', xs[1] + cardW - 18, chartY + 24, a);

  let mixX = xs[1] + 18;
  let mixY = chartY + 66;
  let mixW = cardW - 36;
  let mixH = 38;

  stroke(0, 0, 0, 14 * a);
  strokeWeight(1);
  for (let g = 0; g <= 5; g++) {
    let gx = mixX + (mixW * g) / 5;
    line(gx, mixY - 12, gx, mixY + mixH + 8);
  }
  noStroke();
  let mixCursor = mixX;
  for (let i = 0; i < STEP1_CHARTS.assetMix.length; i++) {
    let seg = STEP1_CHARTS.assetMix[i];
    let sw = mixW * seg.pct * chartFillLerp;
    let col = color(seg.col);
    col.setAlpha(255 * a);
    fill(col);
    rect(mixCursor, mixY, sw + 0.5, mixH);
    mixCursor += sw;
  }
  drawSheen(mixX, mixY, mixW, mixH, now + 900, a);
  drawLegendDots(STEP1_CHARTS.assetMix, xs[1] + 18, chartY + 132, cardW - 36, a);

  // 3. Left Card: מדדי חשיפה (Exposure Horizontal Track Bars)
  drawCardFrame(xs[2], chartY, cardW, chartH, a);
  drawCardTitle('מדדי חשיפה', xs[2] + cardW - 18, chartY + 24, a);

  for (let i = 0; i < STEP1_CHARTS.exposure.length; i++) {
    let item = STEP1_CHARTS.exposure[i];
    let ey = chartY + 64 + i * 38;
    let trackX = xs[2] + 50;
    let trackW = 190;

    // Label right
    noStroke();
    fill(26, 20, 64, 220 * a);
    textAlign(RIGHT, CENTER);
    textSize(11);
    text(item.label, xs[2] + cardW - 18, ey + 6);

    // Track
    fill(226, 232, 240, 230 * a);
    rect(trackX, ey, trackW, 12, 6);

    // Fill from right (RTL progress)
    let fw = trackW * (item.val + (activeFilter === 2 ? 0.14 : 0)) * chartFillLerp;
    fill(175, 163, 255, 255 * a);
    rect(trackX + trackW - fw, ey, fw, 12, 6);

    // Percentage left
    fill(26, 20, 64, 190 * a);
    textAlign(LEFT, CENTER);
    textSize(11);
    text(item.pctText, xs[2] + 16, ey + 6);
  }

  // --- ROW 2: 6 KPI CARDS (RTL, far-left Signature Yellow #F5C131) ---
  let kpiY = 382;
  let kpiH = 114;
  let kpiGap = 14;
  let kpiW = (1112 - kpiGap * 5) / 6;

  for (let i = 0; i < STEP1_KPIS.length; i++) {
    let k = STEP1_KPIS[i];
    let kx = 44 + (5 - i) * (kpiW + kpiGap); // RTL: index 0 on far right, index 5 on far left
    let hov = registerHit(kx, kpiY, kpiW, kpiH, () => {
      kpiCountLerp = 0.2;
    });

    if (k.highlight) {
      stroke(hov ? COL_NAVY : 'rgba(245, 193, 49,0.9)');
      strokeWeight(hov ? 1.8 : 1);
      fill(245, 193, 49, 255 * a);
    } else {
      stroke(hov ? COL_BLUE : COL_BORDER);
      strokeWeight(hov ? 1.6 : 1);
      fill(255, 255, 255, 255 * a);
    }
    rect(kx, kpiY, kpiW, kpiH, 12);

    noStroke();
    fill(26, 20, 64, (k.highlight ? 245 : 190) * a);
    textAlign(RIGHT, CENTER);
    textSize(13);
    textStyle(k.highlight ? BOLD : NORMAL);
    text(k.title, kx + kpiW - 14, kpiY + 26);

    let animVal = k.base * filterMultLerp * kpiCountLerp;
    fill(26, 20, 64, 255 * a);
    textAlign(CENTER, CENTER);
    textSize(k.highlight ? 25 : 22);
    textStyle(BOLD);
    text(formatNIS(animVal), kx + kpiW * 0.5, kpiY + 72);
  }

  // --- ROW 3: COLLAPSIBLE TABLE PREVIEW (Click row to open Step 3 Modal) ---
  let tblY = 514;
  // Section Header
  fill(26, 20, 64, 255 * a);
  textAlign(RIGHT, CENTER);
  textSize(14);
  textStyle(BOLD);
  text('קרנות פנסיה וביטוחי מנהלים (2) ⌄', 1156, tblY + 14);

  // Left pill CTA
  let ctaHov = registerHit(44, tblY, 134, 28, () => {
    currentStep = 2;
  });
  stroke(ctaHov ? COL_BLUE : COL_BORDER);
  strokeWeight(1);
  fill(255, 255, 255, 255 * a);
  rect(44, tblY, 134, 28, 14);
  noStroke();
  fill(29, 116, 198, 255 * a);
  textAlign(CENTER, CENTER);
  textSize(11);
  textStyle(NORMAL);
  text('תשואות ומסלולי השקעה', 111, tblY + 14);

  // Table Box
  let ty = tblY + 38;
  drawCardFrame(44, ty, 1112, 122, a);

  // Header Strip
  noStroke();
  fill(238, 242, 246, 235 * a);
  rect(45, ty + 1, 1110, 34, 10, 10, 0, 0);

  let cols = [
    { label: 'יצרן', x: 1136 },
    { label: 'מס׳ פוליסה', x: 1030 },
    { label: 'שם התכנית', x: 910 },
    { label: 'סטטוס', x: 800 },
    { label: 'מנוהלת בסוכנות', x: 675 },
    { label: 'תאריך נכונות', x: 530 },
    { label: 'מעסיק נוכחי', x: 400 },
    { label: 'הפקדה אחרונה', x: 265 },
    { label: 'צבירה', x: 115 }
  ];

  fill(26, 20, 64, 200 * a);
  textAlign(RIGHT, CENTER);
  textSize(11.5);
  textStyle(BOLD);
  for (let c = 0; c < cols.length; c++) {
    text(cols[c].label, cols[c].x, ty + 18);
  }

  // Table Rows
  for (let r = 0; r < STEP1_ROWS.length; r++) {
    let row = STEP1_ROWS[r];
    let ry = ty + 36 + r * 42;
    let rowHov = registerHit(45, ry, 1110, 40, () => {
      currentStep = 2; // Open Step 3 Policy Breakdown Modal
    });

    if (rowHov) {
      noStroke();
      fill(175, 163, 255, 28 * a);
      rect(46, ry + 1, 1108, 38, 4);
    }

    stroke(0, 0, 0, 14 * a);
    strokeWeight(1);
    if (r === 0) line(45, ry + 41, 1155, ry + 41);

    noStroke();
    textAlign(RIGHT, CENTER);
    textSize(11.5);
    textStyle(NORMAL);
    fill(26, 20, 64, 230 * a);
    text(row.maker, cols[0].x, ry + 20);

    // Clickable Policy Number Link
    fill(29, 116, 198, 255 * a);
    textStyle(BOLD);
    text(row.policy, cols[1].x, ry + 20);

    // Warning triangle or active dot
    if (row.warn) {
      fill(194, 63, 63, 230 * a);
      textSize(10);
      text('▲', cols[1].x - 74, ry + 20);
    }

    fill(26, 20, 64, 220 * a);
    textSize(11.5);
    textStyle(NORMAL);
    text(row.plan, cols[2].x, ry + 20);
    text(row.status, cols[3].x, ry + 20);
    text(row.managed, cols[4].x, ry + 20);
    text(row.date, cols[5].x, ry + 20);
    text(row.employer, cols[6].x, ry + 20);
    text(row.lastDep, cols[7].x, ry + 20);

    fill(26, 20, 64, 255 * a);
    textStyle(BOLD);
    text(row.accum, cols[8].x, ry + 20);
  }
  pop();
}

function drawStep2Coverage(alphaScale) {
  let a = alphaScale;
  push();

  // --- 7 KPI CARDS ROW (RTL, far-left Deep Navy/Sky Blue card) ---
  let kpiY = 176;
  let kpiH = 124;
  let kpiGap = 12;
  let kpiW = (1112 - kpiGap * 6) / 7;

  for (let i = 0; i < STEP2_KPIS.length; i++) {
    let k = STEP2_KPIS[i];
    let kx = 44 + (6 - i) * (kpiW + kpiGap);
    let hov = registerHit(kx, kpiY, kpiW, kpiH, () => {
      kpiCountLerp = 0.25;
    });

    if (k.highlight) {
      stroke(hov ? COL_YELLOW : COL_BLUE);
      strokeWeight(hov ? 2 : 1.2);
      fill(26, 20, 64, 255 * a);
    } else {
      stroke(hov ? COL_BLUE : COL_BORDER);
      strokeWeight(hov ? 1.6 : 1);
      fill(255, 255, 255, 255 * a);
    }
    rect(kx, kpiY, kpiW, kpiH, 12);

    noStroke();
    fill(k.highlight ? color(175, 163, 255, 255 * a) : color(26, 20, 64, 200 * a));
    textAlign(RIGHT, CENTER);
    textSize(11.5);
    textStyle(k.highlight ? BOLD : NORMAL);
    text(k.title, kx + kpiW - 12, kpiY + 24);

    fill(k.highlight ? color(255, 255, 255, 255 * a) : color(26, 20, 64, 255 * a));
    textAlign(CENTER, CENTER);
    textSize(k.highlight ? 23 : 20);
    textStyle(BOLD);
    if (k.textVal) {
      text(k.textVal, kx + kpiW * 0.5, kpiY + 66);
    } else {
      let v = k.base * filterMultLerp * kpiCountLerp;
      text(formatNIS(v), kx + kpiW * 0.5, kpiY + 66);
    }

    if (k.sub) {
      fill(167, 169, 172, 240 * a);
      textSize(9.5);
      textStyle(NORMAL);
      text(k.sub, kx + kpiW * 0.5, kpiY + 98);
    }
  }

  // --- TABLE 1: כיסוי למקרה מוות ---
  drawCoverageTable(
    'כיסוי למקרה מוות ⌄',
    322,
    ['יצרן', 'מס׳ פוליסה', 'שם כיסוי', 'סכום הביטוח', 'אלמנה', 'יתום', 'פרמיה'],
    [1136, 1020, 880, 710, 540, 380, 170],
    STEP2_TABLE1.map(r => [r.maker, r.policy, r.cover, r.sum, r.widow, r.orphan, r.prem]),
    'סה״כ: 1,231,440 ש״ח',
    a
  );

  // --- TABLE 2: אובדן כושר עבודה ---
  drawCoverageTable(
    'אובדן כושר עבודה ⌄',
    508,
    ['יצרן', 'מס׳ פוליסה', 'שם כיסוי', 'קצבה למבוטח', 'פרמיה'],
    [1136, 1000, 820, 560, 170],
    STEP2_TABLE2.map(r => [r.maker, r.policy, r.cover, r.monthly, r.prem]),
    'סה״כ: 1,231,440 ש״ח',
    a
  );

  pop();
}

function drawCoverageTable(title, y, headers, colXs, rows, totalText, a) {
  noStroke();
  fill(26, 20, 64, 255 * a);
  textAlign(RIGHT, CENTER);
  textSize(14);
  textStyle(BOLD);
  text(title, 1156, y + 12);

  let boxY = y + 30;
  drawCardFrame(44, boxY, 1112, 134, a);

  noStroke();
  fill(238, 242, 246, 240 * a);
  rect(45, boxY + 1, 1110, 32, 10, 10, 0, 0);

  fill(26, 20, 64, 200 * a);
  textAlign(RIGHT, CENTER);
  textSize(11);
  textStyle(BOLD);
  for (let i = 0; i < headers.length; i++) {
    text(headers[i], colXs[i], boxY + 17);
  }

  for (let r = 0; r < rows.length; r++) {
    let ry = boxY + 34 + r * 34;
    let hov = registerHit(45, ry, 1110, 34, () => {
      currentStep = 2; // Jump to Policy Modal
    });

    if (hov) {
      noStroke();
      fill(175, 163, 255, 25 * a);
      rect(46, ry + 1, 1108, 32);
    }

    stroke(0, 0, 0, 12 * a);
    strokeWeight(1);
    line(45, ry + 34, 1155, ry + 34);

    noStroke();
    textSize(11);
    for (let c = 0; c < rows[r].length; c++) {
      fill(c === 1 ? color(29, 116, 198, 255 * a) : color(26, 20, 64, 225 * a));
      textStyle(c === 1 || c === rows[r].length - 1 ? BOLD : NORMAL);
      text(rows[r][c], colXs[c], ry + 17);
    }
  }

  // Footer Total
  noStroke();
  fill(26, 20, 64, 240 * a);
  textAlign(LEFT, CENTER);
  textSize(11.5);
  textStyle(BOLD);
  text(totalText, 64, boxY + 118);
}

function drawStep3Modal(mLerp) {
  let e = easeOutExpo(mLerp);
  push();

  // Dimmed backdrop over dashboard
  noStroke();
  fill(26, 20, 64, 145 * e);
  rect(24, 20, 1152, 720, 16);

  // Modal Container
  let mw = 480;
  let mh = 612;
  let mx0 = (VW - mw) * 0.5;
  let my0 = (VH - mh) * 0.5 + (1 - e) * 28;

  // Register modal interior so clicks outside close it
  registerHit(24, 20, 1152, 720, () => {
    currentStep = 0;
  });

  // Card
  stroke(COL_BORDER);
  strokeWeight(1.2);
  fill(255, 255, 255, 255 * e);
  rect(mx0, my0, mw, mh, 16);

  // Block closing when clicking inside modal card
  registerHit(mx0, my0, mw, mh, () => {});

  // Close (X) floating circle
  let xBtnX = mx0 + mw - 6;
  let xBtnY = my0 - 6;
  let xHov = registerHit(xBtnX - 14, xBtnY - 14, 28, 28, () => {
    currentStep = 0;
  });
  stroke(xHov ? COL_RED : COL_BORDER);
  strokeWeight(1.2);
  fill('#FFFFFF');
  ellipse(xBtnX, xBtnY, 26, 26);
  noStroke();
  fill(xHov ? COL_RED : COL_NAVY);
  textAlign(CENTER, CENTER);
  textSize(12);
  textStyle(BOLD);
  text('✕', xBtnX, xBtnY);

  // Modal Header
  fill(COL_NAVY);
  textAlign(CENTER, CENTER);
  textSize(20);
  textStyle(BOLD);
  text('מגדל פנסיה', mx0 + mw * 0.5, my0 + 30);

  fill('#6B7280');
  textSize(12);
  textStyle(NORMAL);
  text('מספר פוליסה 123456789', mx0 + mw * 0.5, my0 + 52);

  // Signature Yellow Hero Card inside Modal
  let yx = mx0 + 20;
  let yy = my0 + 72;
  let yw = mw - 40;
  let yh = 110;
  noStroke();
  fill(COL_YELLOW);
  rect(yx, yy, yw, yh, 12);

  // Subtle top highlight band inside yellow card
  fill(255, 255, 255, 45);
  rect(yx, yy, yw, 34, 12, 12, 0, 0);

  fill(COL_NAVY);
  textAlign(RIGHT, CENTER);
  textSize(13);
  textStyle(BOLD);
  text('סה״כ צבירה', yx + yw - 18, yy + 18);

  let modalVal = Math.round(12603 * e);
  textAlign(CENTER, CENTER);
  textSize(30);
  textStyle(BOLD);
  text(modalVal.toLocaleString('en-US') + ' ש״ח', yx + yw * 0.5, yy + 70);

  // Breakdown Key-Value Rows
  let listY = yy + yh + 14;
  let rowH = 33;
  for (let i = 0; i < MODAL_BREAKDOWN.length; i++) {
    let ry = listY + i * rowH;
    let item = MODAL_BREAKDOWN[i];

    // Subtle row hover
    let hov = mx >= yx && mx <= yx + yw && my >= ry && my <= ry + rowH;
    if (hov) {
      noStroke();
      fill('#F1F5F9');
      rect(yx, ry, yw, rowH, 4);
    }

    stroke('rgba(26,20,64,0.08)');
    strokeWeight(1);
    line(yx, ry + rowH, yx + yw, ry + rowH);
    line(yx + yw * 0.45, ry, yx + yw * 0.45, ry + rowH);

    noStroke();
    fill(COL_NAVY);
    textAlign(RIGHT, CENTER);
    textSize(12);
    textStyle(BOLD);
    text(item[0], yx + yw - 14, ry + rowH * 0.5);

    fill('#4B5563');
    textAlign(RIGHT, CENTER);
    textSize(12);
    textStyle(NORMAL);
    text(item[1], yx + yw * 0.42, ry + rowH * 0.5);
  }

  // Bottom Close CTA Button ("סגור")
  let closeW = 68;
  let closeH = 30;
  let closeX = yx;
  let closeY = my0 + mh - 42;
  let cHov = registerHit(closeX, closeY, closeW, closeH, () => {
    currentStep = 0;
  });

  stroke(cHov ? COL_NAVY : COL_BLUE_DEEP);
  strokeWeight(1.2);
  fill(cHov ? COL_NAVY : '#FFFFFF');
  rect(closeX, closeY, closeW, closeH, 15);

  noStroke();
  fill(cHov ? '#FFFFFF' : COL_BLUE_DEEP);
  textAlign(CENTER, CENTER);
  textSize(12);
  textStyle(BOLD);
  text('סגור', closeX + closeW * 0.5, closeY + closeH * 0.5);

  pop();
}

function drawStepFooter() {
  let fy = 696;
  let labels = ['1. סקירת נכסים', '2. כיסוי ביטוחי', '3. פירוט פוליסה'];
  let totalW = 420;
  let startX = (VW - totalW) * 0.5;
  let pillW = 132;

  for (let i = 0; i < 3; i++) {
    // RTL ordering: Step 1 on right, Step 3 on left
    let px = startX + (2 - i) * (pillW + 12);
    let active = currentStep === i;
    let hov = registerHit(px, fy, pillW, 30, () => {
      currentStep = i;
      if (i === 0) chartFillLerp = 0.2;
      kpiCountLerp = 0.25;
    });

    stroke(active ? COL_NAVY : (hov ? COL_BLUE : COL_BORDER));
    strokeWeight(1);
    fill(active ? COL_NAVY : '#FFFFFF');
    rect(px, fy, pillW, 30, 15);

    noStroke();
    fill(active ? COL_YELLOW : COL_NAVY);
    textAlign(CENTER, CENTER);
    textSize(11.5);
    textStyle(active ? BOLD : NORMAL);
    text(labels[i], px + pillW * 0.5, fy + 15);
  }
}

// --- SHARED LIGHTWEIGHT HELPERS ---
function drawCardFrame(x, y, w, h, a) {
  stroke(26, 20, 64, 22 * a);
  strokeWeight(1);
  fill(255, 255, 255, 255 * a);
  rect(x, y, w, h, 12);
}

function drawCardTitle(label, rx, cy, a) {
  noStroke();
  fill(26, 20, 64, 255 * a);
  textAlign(RIGHT, CENTER);
  textSize(15);
  textStyle(BOLD);
  text(label, rx, cy);
}

function drawLegendDots(items, x, y, w, a) {
  let perRow = items.length > 4 ? 3 : 2;
  let colW = w / perRow;
  noStroke();
  textAlign(RIGHT, CENTER);
  textSize(10);
  textStyle(NORMAL);

  for (let i = 0; i < items.length; i++) {
    let colIdx = i % perRow;
    let rowIdx = floor(i / perRow);
    let dx = x + w - colIdx * colW - 8;
    let dy = y + rowIdx * 20;

    let c = color(items[i].col);
    c.setAlpha(255 * a);
    fill(c);
    ellipse(dx, dy, 8, 8);

    fill(26, 20, 64, 195 * a);
    text(items[i].label, dx - 10, dy);
  }
}

function drawSheen(x, y, w, h, now, a) {
  let cycle = ((now * 0.00045) % 1.8) - 0.3;
  if (cycle >= 0 && cycle <= 1) {
    let sx = x + cycle * w;
    noStroke();
    fill(255, 255, 255, 55 * a);
    rect(max(x, sx - 18), y, min(36, x + w - sx + 18), h, 3);
  }
}

function mouseClicked() {
  let now = millis();
  userInteractedMs = now;
  lastStepChangeMs = now;

  // Iterate top-most hitboxes first
  for (let i = hitZones.length - 1; i >= 0; i--) {
    let h = hitZones[i];
    if (mx >= h.x && mx <= h.x + h.w && my >= h.y && my <= h.y + h.h) {
      h.action();
      break;
    }
  }
}
