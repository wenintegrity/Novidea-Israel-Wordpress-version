/**
 * Interactive demo "product-flow" (novidea/interactive block), Platform page.
 * Source: Novidea Asset Studio export "novdiea-israel3-js" (from the owner, 17/12/2026).
 * Two changes: textFont() uses the site font (Rubik Variable) set by ../frame.js, with sans-serif as
 * fallback; the two email addresses in the composer are now example.com placeholders
 * (no real or personal addresses on the site). Loaded by ../frame.js after p5.js 1.9.4.
 *
 * NOVIDEA INTERACTIVE PRODUCT FLOW ASSET (RTL — LIGHT MODE)
 * -------------------------------------------------------------------------
 * 1. UI Anatomy & Constraints:
 *    - Screen 1 (Step 1): Salesforce/Novidea RTL Contact Record ("ישראל ישראלי" | Demo-IL).
 *      Top global utility bar, RTL navigation tabs ("אנשי קשר" active), Contact summary
 *      header with key KPIs & action buttons, sub-tabs ("פרטים אישיים" active), and
 *      two-column RTL inline-editable detail grid.
 *    - Screen 2 (Step 2): Integrated RTL Email & AI Composer Modal ("Re: QA - bcc SF to Outlook").
 *      Thread activity strip, RTL recipient fields ("מאת", "אל", "נושא"), rich-text
 *      body with Novidea AI assist buttons ("תגובה בעזרת AI", "שפר טקסט"), and Send/Cancel.
 *    - Framing & Theme: Responsive 100% fill on crisp #FFFFFF Light Mode canvas,
 *      re-skinned in Novidea Deep Navy (#1A1440), Signature Yellow (#DDA63A),
 *      Lilac (#AFA3FF, was Sky Blue #7FB6D6), and sparing Coral Red (#C23F3F) accents.
 *
 * 2. Internal Motion Strategy:
 *    - 0.0s–1.5s: easeOutExpo entrance locks the stationary outer browser/product shell
 *      and clean RTL hero title/subtitle (zero eyebrow pills).
 *    - >1.5s: Outer frame stays rock-solid. Smooth lerp() morphs internal content between
 *      Step 1 and Step 2 on tab/button click or gentle ~2.8s idle auto-advance.
 *    - Micro-interactions: Hover highlights on RTL fields/tabs/buttons, interactive
 *      sub-tab switching in Step 1, live AI message generation in Step 2, and subtle
 *      sheen sweeps across active Sky Blue / Signature Yellow accents.
 *
 * 3. Layout Bounding Boxes (Normalized inside stationary inner workspace):
 *    - Top Hero & Step Switcher: [0.04, 0.03, 0.92, 0.10]
 *    - Locked Product Shell Frame: [0.04, 0.15, 0.92, 0.81]
 *      - Step 1 Top Bar + Nav: [0.00, 0.00, 1.00, 0.12]
 *      - Step 1 Contact Header Card: [0.02, 0.14, 0.96, 0.17]
 *      - Step 1 Detail Tabs & 2-Col RTL Grid: [0.02, 0.33, 0.96, 0.65]
 *      - Step 2 Email Composer Overlay: [0.04, 0.04, 0.92, 0.92]
 */

// --- PALETTE & CONSTANTS ---
const COL = {
  bg: '#FFFFFF',
  surface: '#F8F9FA',
  surfaceAlt: '#EEF2F6',
  navy: '#1A1440',
  navySoft: 'rgba(26, 20, 64, 0.06)',
  navyBorder: 'rgba(26, 20, 64, 0.10)',
  yellow: '#DDA63A',
  sky: '#AFA3FF',
  coral: '#C23F3F',
  grey: '#A7A9AC',
  greyText: '#5A607F',
  white: '#FFFFFF'
};

// --- STATIC DATASETS (ZERO PER-FRAME ALLOCATION) ---
const NAV_TABS = [
  'בית', 'חשבונות', 'אנשי קשר', 'הצעות - חיים',
  'לידים - חיים', 'פוליסות - חיים', 'הצעות - אלמנטרי', 'עוד'
];

const CONTACT_KPIS = [
  { label: 'דירוג לקוח', val: 'VIP Gold', accent: true },
  { label: 'משק בית', val: 'משפחת ישראלי', link: true },
  { label: 'מצב משפחתי', val: 'רווק/ה', link: false },
  { label: 'מספר זהות', val: '000000018', link: false },
  { label: 'דואר אלקטרוני', val: 'israel@example.com', link: true, triggerStep2: true },
  { label: 'טלפון נייד', val: '050-0000000', link: true }
];

const SUB_TABS = [
  'פרטים אישיים', 'לקוח מעסיק', 'שירות לקוח', 'פעילויות', 'תביעות', 'תוכניות', 'מסלקה'
];

const DETAIL_COL_RIGHT = [
  { label: 'שם מלא', val: 'ישראל ישראלי' },
  { label: 'ת.ז', val: '000000018' },
  { label: 'סוג מזהה', val: 'דרכון' },
  { label: 'קוד מדינה', val: 'Israel ISR' },
  { label: 'מצב משפחתי', val: 'רווק/ה' },
  { label: 'תאריך לידה', val: '01/01/2000' },
  { label: 'גיל', val: '26' }
];

const DETAIL_COL_LEFT = [
  { label: 'סוג רשומה', val: 'איש קשר' },
  { label: 'בעלי איש קשר', val: 'משתמש מנוהל', link: true },
  { label: 'מספר ילדים', val: '—' },
  { label: 'משק בית', val: 'משפחת ישראלי', link: true },
  { label: 'קשר משפחתי', val: '—' },
  { label: 'סטטוס פוליסה', val: 'פעילה', badge: true },
  { label: 'תיאור', val: 'לקוח ביטוח חיים ובריאות' }
];

const AI_LINES = [
  'שלום ישראל,',
  'בהמשך לפנייתך, צירפנו את הדוח החודשי המעודכן ואת פירוט הפוליסות הפעילות.',
  'נשמח לעמוד לרשותך בכל שאלה נוספת.'
];

// --- STATE ---
let startTime = 0;
let activeStep = 0;        // 0 = Screen 1 (Contact), 1 = Screen 2 (Email AI)
let stepMorph = 0;         // Smooth 0..1 transition
let activeSubTab = 0;      // Active sub-tab in Screen 1
let aiDraftProgress = 0.35;
let aiGenerating = false;
let lastInteractionMs = -9999;
let autoTimerMs = 0;
let interactiveZones = [];
let hoverId = null;

// Layout cache
let L = {};

function setup() {
  createCanvas(windowWidth, windowHeight);
  pixelDensity(min(window.devicePixelRatio || 1, 2));
  textFont(window.NOVIDEA_FONT || 'sans-serif'); // the site font, set by ../frame.js once loaded
  startTime = millis();
  autoTimerMs = startTime;
  computeLayout();
}

function windowResized() {
  resizeCanvas(windowWidth, windowHeight);
  computeLayout();
}

function computeLayout() {
  const padX = max(20, min(48, width * 0.04));
  const padY = max(16, min(32, height * 0.03));
  const maxW = min(width - padX * 2, 1340);
  const frameX = (width - maxW) * 0.5;
  const headerH = clamp(height * 0.11, 66, 92);
  const shellY = padY + headerH + 10;
  const shellH = max(360, height - shellY - padY);

  L = {
    padX, padY,
    frameX, frameW: maxW,
    headerY: padY, headerH,
    shellY, shellH,
    s: clamp(min(maxW / 1180, shellH / 640), 0.58, 1.15)
  };
}

function clamp(v, mn, mx) {
  return max(mn, min(mx, v));
}

function easeOutExpo(t) {
  return t >= 1 ? 1 : 1 - pow(2, -10 * t);
}

function draw() {
  background(COL.bg);
  interactiveZones = [];

  const now = millis();
  const elapsed = (now - startTime) / 1000;

  // Choreographed entrance (0.0s - 1.5s) then locked stationary outer frame
  const tShell = easeOutExpo(clamp(elapsed / 0.85, 0, 1));
  const tCards = easeOutExpo(clamp((elapsed - 0.25) / 0.95, 0, 1));
  const tDetails = easeOutExpo(clamp((elapsed - 0.45) / 1.0, 0, 1));

  // Gentle auto-advance (~2.8s) when idle after entrance completes
  if (elapsed > 1.6 && now - lastInteractionMs > 4500) {
    if (now - autoTimerMs > 2800) {
      activeStep = 1 - activeStep;
      autoTimerMs = now;
      if (activeStep === 1) {
        aiGenerating = true;
        aiDraftProgress = 0.08;
      }
    }
  } else {
    autoTimerMs = now;
  }

  // Smooth internal step morph
  stepMorph = lerp(stepMorph, activeStep, 0.11);
  if (abs(stepMorph - activeStep) < 0.002) stepMorph = activeStep;

  // AI text live typing progress inside Step 2
  if (activeStep === 1) {
    const targetP = aiGenerating ? 1.0 : 0.72;
    aiDraftProgress = lerp(aiDraftProgress, targetP, 0.035);
  }

  // 1. HERO HEADER & RTL STEP SWITCHER (Stationary after 0.85s)
  drawHeroHeader(tShell);

  // 2. STATIONARY OUTER PRODUCT SHELL
  const shellOffsetY = (1 - tShell) * 24;
  push();
  translate(0, shellOffsetY);
  drawOuterShell(tShell);

  // Clip inner workspace to outer shell bounds
  drawingContext.save();
  roundedClipPath(L.frameX + 1, L.shellY + 1, L.frameW - 2, L.shellH - 2, 14);

  // Render Screen 1 underneath / morphing out
  if (stepMorph < 0.995) {
    drawScreen1(1 - stepMorph, tCards, tDetails, now);
  }

  // Render Screen 2 overlay morphing in smoothly
  if (stepMorph > 0.005) {
    drawScreen2(stepMorph, now);
  }

  drawingContext.restore();
  pop();

  // Cursor feedback
  updateHoverState();
  cursor(hoverId ? HAND : ARROW);
}

function drawHeroHeader(tEnter) {
  const x = L.frameX;
  const w = L.frameW;
  const y = L.headerY + (1 - tEnter) * 14;
  const h = L.headerH;
  const s = L.s;

  push();
  drawingContext.globalAlpha = tEnter;

  // RTL Hero Title & Subtitle (Right-aligned, NO eyebrow pills/badges)
  const rightX = x + w;
  fill(COL.navy);
  noStroke();
  textAlign(RIGHT, TOP);
  textStyle(BOLD);
  textSize(clamp(22 * s, 17, 28));
  text('ניהול לקוחות ותקשורת חכמה במקום אחד', rightX, y + 4);

  fill(COL.greyText);
  textStyle(NORMAL);
  textSize(clamp(13.5 * s, 11, 16));
  text('מעבר חלק מכרטיס לקוח 360° לשליחת הודעות מבוססות AI ישירות מתוך המערכת', rightX, y + clamp(36 * s, 28, 42));

  // RTL Step Switcher Pills (Positioned cleanly on left of header)
  const swW = clamp(290 * s, 220, 320);
  const swH = clamp(40 * s, 34, 44);
  const swX = x;
  const swY = y + (h - swH) * 0.45;

  // Switcher track
  fill(COL.surfaceAlt);
  stroke(COL.navyBorder);
  strokeWeight(1);
  rect(swX, swY, swW, swH, 10);

  // Sliding active indicator (RTL: Step 1 is right half, Step 2 is left half)
  const pillW = (swW - 8) * 0.5;
  const pillX = lerp(swX + swW - 4 - pillW, swX + 4, stepMorph);
  fill(COL.navy);
  noStroke();
  rect(pillX, swY + 4, pillW, swH - 8, 7);

  // Step 1 Button (Right)
  const s1X = swX + swW - 4 - pillW;
  const s2X = swX + 4;
  registerZone('step1', s1X, swY + 4, pillW, swH - 8, () => switchToStep(0));
  registerZone('step2', s2X, swY + 4, pillW, swH - 8, () => switchToStep(1));

  textAlign(CENTER, CENTER);
  textStyle(BOLD);
  textSize(clamp(12 * s, 10, 13.5));

  fill(stepMorph < 0.5 ? COL.white : COL.navy);
  text('01 · כרטיס איש קשר', s1X + pillW * 0.5, swY + swH * 0.5);

  fill(stepMorph >= 0.5 ? COL.white : COL.navy);
  text('02 · תקשורת AI', s2X + pillW * 0.5, swY + swH * 0.5);

  pop();
}

function drawOuterShell(tEnter) {
  const x = L.frameX;
  const y = L.shellY;
  const w = L.frameW;
  const h = L.shellH;

  // Subtle translucent depth offset (fast, zero shadowBlur cost)
  noStroke();
  fill(COL.navySoft);
  rect(x + 4, y + 6, w, h, 14);

  // Main Crisp White Shell
  fill(COL.white);
  stroke(COL.navyBorder);
  strokeWeight(1.2);
  rect(x, y, w, h, 14);
}

// =========================================================================
// SCREEN 1: RTL CONTACT RECORD (Screenshot 1)
// =========================================================================
function drawScreen1(alphaScale, tCards, tDetails, now) {
  const x = L.frameX;
  const y = L.shellY;
  const w = L.frameW;
  const h = L.shellH;
  const s = L.s;

  push();
  drawingContext.globalAlpha = alphaScale;

  // --- 1A. TOP UTILITY BAR & RTL NAV ---
  const topBarH = clamp(44 * s, 36, 48);
  const navBarH = clamp(38 * s, 32, 42);

  // Top bar background
  fill(COL.white);
  noStroke();
  rect(x, y, w, topBarH);

  // Right side: Brand Cloud icon + Demo-IL
  const rx = x + w - 20;
  drawCloudBadge(rx - 22, y + topBarH * 0.5, 16 * s);
  fill(COL.navy);
  textAlign(RIGHT, CENTER);
  textStyle(BOLD);
  textSize(clamp(13 * s, 11, 15));
  text('Demo-IL', rx - 46, y + topBarH * 0.5);

  // Center Search Pill
  const searchW = clamp(w * 0.34, 160, 380);
  const searchH = topBarH * 0.62;
  const searchX = x + (w - searchW) * 0.5;
  const searchY = y + (topBarH - searchH) * 0.5;
  fill(COL.surface);
  stroke(COL.navyBorder);
  strokeWeight(1);
  rect(searchX, searchY, searchW, searchH, searchH * 0.5);
  noStroke();
  fill(COL.grey);
  textAlign(RIGHT, CENTER);
  textStyle(NORMAL);
  textSize(clamp(11 * s, 9.5, 12.5));
  text('חיפוש בתיק לקוח...', searchX + searchW - 14, searchY + searchH * 0.5);
  drawMagnifier(searchX + 16, searchY + searchH * 0.5, 5.5 * s, COL.greyText);

  // Left utility icons (Avatar, Bell, Gear, Plus)
  const utilX = x + 22;
  fill(COL.navy);
  ellipse(utilX + 8, y + topBarH * 0.5, 22 * s, 22 * s);
  fill(COL.yellow);
  textAlign(CENTER, CENTER);
  textStyle(BOLD);
  textSize(clamp(10 * s, 8, 11));
  text('יי', utilX + 8, y + topBarH * 0.5 + 0.5);

  // Utility dots
  fill(COL.surfaceAlt);
  for (let i = 1; i <= 3; i++) {
    ellipse(utilX + 8 + i * 26 * s, y + topBarH * 0.5, 18 * s, 18 * s);
  }

  // Nav Bar Divider
  stroke(COL.navyBorder);
  strokeWeight(1);
  line(x, y + topBarH, x + w, y + topBarH);

  // RTL Navigation Tabs
  const navY = y + topBarH;
  fill(COL.surface);
  noStroke();
  rect(x, navY, w, navBarH);

  let curTabX = x + w - 18;
  textSize(clamp(11.5 * s, 9.5, 13));
  for (let i = 0; i < NAV_TABS.length; i++) {
    const label = NAV_TABS[i];
    const tw = textWidth(label) + 22 * s;
    if (curTabX - tw < x + 16) break;
    const isActive = i === 2; // "אנשי קשר"
    if (isActive) {
      fill(COL.white);
      rect(curTabX - tw, navY + 3, tw, navBarH - 3, 6, 6, 0, 0);
      fill(COL.sky);
      rect(curTabX - tw, navY + navBarH - 3, tw, 3);
      fill(COL.navy);
      textStyle(BOLD);
    } else {
      fill(COL.greyText);
      textStyle(NORMAL);
    }
    textAlign(CENTER, CENTER);
    text(label, curTabX - tw * 0.5, navY + navBarH * 0.5);
    curTabX -= tw + 4;
  }

  stroke(COL.navyBorder);
  line(x, navY + navBarH, x + w, navY + navBarH);

  // --- 1B. CONTACT HEADER SUMMARY CARD ---
  const pad = clamp(16 * s, 10, 20);
  const hdrY = navY + navBarH + pad * 0.85 + (1 - tCards) * 18;
  const hdrH = clamp(106 * s, 86, 118);
  const cardX = x + pad;
  const cardW = w - pad * 2;

  fill(COL.surface);
  stroke(COL.navyBorder);
  strokeWeight(1);
  rect(cardX, hdrY, cardW, hdrH, 10);

  // Contact Avatar + Name (Right side)
  const avatarR = clamp(36 * s, 28, 42);
  const avX = cardX + cardW - 18 - avatarR;
  const avY = hdrY + 14;
  fill(COL.navy);
  noStroke();
  rect(avX, avY, avatarR, avatarR, 9);
  // Subtle yellow accent corner
  fill(COL.yellow);
  rect(avX + avatarR - 9, avY, 9, 9, 0, 9, 0, 4);
  fill(COL.white);
  textAlign(CENTER, CENTER);
  textStyle(BOLD);
  textSize(clamp(13 * s, 10, 15));
  text('יי', avX + avatarR * 0.5, avY + avatarR * 0.5);

  // Subtitle + Contact Name
  const nameX = avX - 12;
  fill(COL.greyText);
  textAlign(RIGHT, TOP);
  textStyle(NORMAL);
  textSize(clamp(10.5 * s, 9, 12));
  text('איש קשר · תיק מבוטח', nameX, avY + 1);

  fill(COL.navy);
  textStyle(BOLD);
  textSize(clamp(17 * s, 14, 21));
  text('ישראל ישראלי', nameX, avY + 16 * s);

  // Action Buttons (Left side of Header Card)
  const btnH = clamp(30 * s, 24, 34);
  const btn1W = clamp(128 * s, 102, 148);
  const btn2W = clamp(112 * s, 90, 130);
  const btnY = hdrY + 14;
  const btn1X = cardX + 16;
  const btn2X = btn1X + btn1W + 8;

  // Primary Yellow CTA: "שלח מייל (AI)" -> transitions to Step 2
  const hovEmailBtn = hoverId === 'hdr_email_cta';
  registerZone('hdr_email_cta', btn1X, btnY, btn1W, btnH, () => switchToStep(1));
  fill(hovEmailBtn ? COL.navy : COL.yellow);
  noStroke();
  rect(btn1X, btnY, btn1W, btnH, 7);
  fill(hovEmailBtn ? COL.yellow : COL.navy);
  textAlign(CENTER, CENTER);
  textStyle(BOLD);
  textSize(clamp(11 * s, 9.5, 12.5));
  text('שליחת מייל AI ←', btn1X + btn1W * 0.5, btnY + btnH * 0.5);

  // Secondary Action Button: "רישום לדוח חודשי"
  const hovReport = hoverId === 'hdr_report';
  registerZone('hdr_report', btn2X, btnY, btn2W, btnH, () => switchToStep(1));
  fill(COL.white);
  stroke(hovReport ? COL.sky : COL.navyBorder);
  strokeWeight(hovReport ? 1.5 : 1);
  rect(btn2X, btnY, btn2W, btnH, 7);
  fill(COL.navy);
  noStroke();
  textStyle(NORMAL);
  text('הפקת דוח חודשי', btn2X + btn2W * 0.5, btnY + btnH * 0.5);

  // KPI Strip along bottom of Header Card (RTL right to left)
  const kpiY = hdrY + hdrH - clamp(42 * s, 34, 46);
  const kpiColW = (cardW - 36) / CONTACT_KPIS.length;
  for (let i = 0; i < CONTACT_KPIS.length; i++) {
    const kpi = CONTACT_KPIS[i];
    const kx = cardX + cardW - 18 - i * kpiColW;
    if (kpi.triggerStep2) {
      registerZone('kpi_email_' + i, kx - kpiColW + 6, kpiY - 2, kpiColW - 6, 36 * s, () => switchToStep(1));
    }

    fill(COL.greyText);
    textAlign(RIGHT, TOP);
    textStyle(NORMAL);
    textSize(clamp(10 * s, 8.5, 11));
    text(kpi.label, kx, kpiY);

    if (kpi.accent) {
      // Yellow highlight KPI chip
      const chipW = clamp(68 * s, 54, 78);
      fill(COL.yellow);
      noStroke();
      rect(kx - chipW, kpiY + 15 * s, chipW, 18 * s, 5);
      fill(COL.navy);
      textAlign(CENTER, CENTER);
      textStyle(BOLD);
      textSize(clamp(10 * s, 8.5, 11));
      text(kpi.val, kx - chipW * 0.5, kpiY + 24 * s);
    } else {
      const isHov = kpi.triggerStep2 && hoverId === 'kpi_email_' + i;
      fill(kpi.link ? (isHov ? COL.navy : '#1B76B8') : COL.navy);
      textAlign(RIGHT, TOP);
      textStyle(kpi.link ? BOLD : NORMAL);
      textSize(clamp(11 * s, 9.5, 12.5));
      text(kpi.val, kx, kpiY + 16 * s);
    }
  }

  // --- 1C. SUB-TABS & TWO-COLUMN RTL DETAIL GRID ---
  const bodyY = hdrY + hdrH + pad * 0.8 + (1 - tDetails) * 20;
  const bodyH = y + h - bodyY - pad * 0.8;

  if (bodyH > 90) {
    fill(COL.white);
    stroke(COL.navyBorder);
    strokeWeight(1);
    rect(cardX, bodyY, cardW, bodyH, 10);

    // Sub-tabs row (RTL)
    const subH = clamp(38 * s, 30, 42);
    let sx = cardX + cardW - 14;
    textSize(clamp(11.5 * s, 9.5, 13));
    for (let i = 0; i < SUB_TABS.length; i++) {
      const lbl = SUB_TABS[i];
      const tw = textWidth(lbl) + 20 * s;
      if (sx - tw < cardX + 14) break;
      const zId = 'subtab_' + i;
      registerZone(zId, sx - tw, bodyY + 2, tw, subH - 2, () => {
        if (i === 3) {
          switchToStep(1); // "פעילויות" opens communication composer
        } else {
          activeSubTab = i;
        }
      });

      const isAct = i === activeSubTab;
      const isHov = hoverId === zId;
      if (isAct) {
        fill(COL.sky);
        noStroke();
        rect(sx - tw + 4, bodyY + subH - 3, tw - 8, 3, 2);
      } else if (isHov) {
        fill(COL.surface);
        noStroke();
        rect(sx - tw + 4, bodyY + 6, tw - 8, subH - 10, 5);
      }

      fill(isAct ? COL.navy : (isHov ? COL.navy : COL.greyText));
      textAlign(CENTER, CENTER);
      textStyle(isAct ? BOLD : NORMAL);
      text(lbl, sx - tw * 0.5, bodyY + subH * 0.5);
      sx -= tw + 2;
    }

    stroke(COL.navyBorder);
    line(cardX, bodyY + subH, cardX + cardW, bodyY + subH);

    // Accordion Section Strip
    const accY = bodyY + subH + 10;
    const accH = clamp(28 * s, 22, 32);
    fill(COL.surfaceAlt);
    noStroke();
    rect(cardX + 14, accY, cardW - 28, accH, 6);
    fill(COL.navy);
    textAlign(RIGHT, CENTER);
    textStyle(BOLD);
    textSize(clamp(11.5 * s, 9.5, 13));
    text('⌄  ' + SUB_TABS[activeSubTab], cardX + cardW - 26, accY + accH * 0.5);

    // Two-column RTL detail rows
    const gridY = accY + accH + 10;
    const gridH = bodyY + bodyH - gridY - 12;
    const colGap = clamp(26 * s, 14, 34);
    const colW = (cardW - 28 - colGap) * 0.5;
    const rightColX = cardX + cardW - 14 - colW;
    const leftColX = cardX + 14;

    const maxRows = min(DETAIL_COL_RIGHT.length, floor(gridH / clamp(34 * s, 26, 38)));
    const rowH = gridH / max(1, maxRows);

    for (let r = 0; r < maxRows; r++) {
      const ry = gridY + r * rowH;
      // Offset data cleanly if user switches sub-tabs for live feedback
      const idx = (r + activeSubTab) % DETAIL_COL_RIGHT.length;
      drawDetailRow(rightColX, ry, colW, rowH, DETAIL_COL_RIGHT[idx], 'r_' + r, s, now);
      drawDetailRow(leftColX, ry, colW, rowH, DETAIL_COL_LEFT[idx], 'l_' + r, s, now);
    }
  }

  pop();
}

function drawDetailRow(x, y, w, h, item, id, s, now) {
  const zId = 'row_' + id;
  registerZone(zId, x, y + 1, w, h - 2, () => {
    if (item.link) switchToStep(1);
  });
  const isHov = hoverId === zId;

  if (isHov) {
    fill(COL.surface);
    noStroke();
    rect(x, y + 1, w, h - 3, 5);
  }

  // Bottom divider
  stroke(isHov ? COL.sky : COL.navyBorder);
  strokeWeight(isHov ? 1.2 : 0.8);
  line(x, y + h - 2, x + w, y + h - 2);

  // Label (top right)
  noStroke();
  fill(COL.greyText);
  textAlign(RIGHT, TOP);
  textStyle(NORMAL);
  textSize(clamp(9.8 * s, 8.5, 11));
  text(item.label, x + w - 4, y + 3);

  // Value (bottom right)
  if (item.badge) {
    const bw = 54 * s;
    fill(COL.sky);
    rect(x + w - 4 - bw, y + h * 0.45, bw, 16 * s, 4);
    fill(COL.navy);
    textAlign(CENTER, CENTER);
    textStyle(BOLD);
    textSize(clamp(9.5 * s, 8, 10.5));
    text(item.val, x + w - 4 - bw * 0.5, y + h * 0.45 + 8 * s);
  } else {
    fill(item.link ? '#1B76B8' : COL.navy);
    textAlign(RIGHT, BOTTOM);
    textStyle(item.link ? BOLD : NORMAL);
    textSize(clamp(11.5 * s, 9.5, 13));
    text(item.val, x + w - 4, y + h - 5);
  }

  // Edit pencil icon on left of row
  drawPencilIcon(x + 10, y + h * 0.52, 4.5 * s, isHov ? COL.navy : COL.grey);
}

// =========================================================================
// SCREEN 2: RTL EMAIL & AI COMPOSER MODAL (Screenshot 2)
// =========================================================================
function drawScreen2(morph, now) {
  const x = L.frameX;
  const y = L.shellY;
  const w = L.frameW;
  const h = L.shellH;
  const s = L.s;

  push();
  // Backdrop tint inside outer shell
  noStroke();
  fill(26, 20, 64, 165 * morph);
  rect(x, y, w, h);

  // Modal Container (smooth slide + scale inside stationary shell)
  const slideY = (1 - morph) * 28;
  const mPadX = clamp(w * 0.045, 14, 52);
  const mPadY = clamp(h * 0.045, 14, 34);
  const mx = x + mPadX;
  const my = y + mPadY + slideY;
  const mw = w - mPadX * 2;
  const mh = h - mPadY * 2;

  drawingContext.globalAlpha = morph;

  // Modal Card
  fill(COL.white);
  stroke(COL.navyBorder);
  strokeWeight(1.2);
  rect(mx, my, mw, mh, 12);

  // Close X button (Top-Left of modal area, matches Screenshot 2)
  const closeR = clamp(24 * s, 20, 28);
  const closeX = mx + 16;
  const closeY = my + 14;
  registerZone('modal_close', closeX, closeY, closeR, closeR, () => switchToStep(0));
  fill(hoverId === 'modal_close' ? COL.coral : COL.surfaceAlt);
  noStroke();
  ellipse(closeX + closeR * 0.5, closeY + closeR * 0.5, closeR, closeR);
  fill(hoverId === 'modal_close' ? COL.white : COL.navy);
  textAlign(CENTER, CENTER);
  textStyle(BOLD);
  textSize(clamp(12 * s, 10, 14));
  text('✕', closeX + closeR * 0.5, closeY + closeR * 0.5 + 0.5);

  // Modal Header Title
  const hdrH = clamp(46 * s, 38, 54);
  fill(COL.navy);
  textAlign(CENTER, CENTER);
  textStyle(BOLD);
  textSize(clamp(14 * s, 11, 16.5));
  text('Re: QA - bcc SF to Outlook | תקשורת לקוח מאובטחת', mx + mw * 0.5, my + hdrH * 0.5);

  stroke(COL.navyBorder);
  line(mx, my + hdrH, mx + mw, my + hdrH);

  // Thread Activity Strip
  const thrY = my + hdrH + 10;
  const thrH = clamp(34 * s, 28, 40);
  const padIn = clamp(22 * s, 14, 28);
  const inX = mx + padIn;
  const inW = mw - padIn * 2;

  fill(COL.surface);
  noStroke();
  rect(inX, thrY, inW, thrH, 8);

  // Right side thread indicator + avatar
  fill(COL.navy);
  textAlign(RIGHT, CENTER);
  textStyle(BOLD);
  textSize(clamp(11 * s, 9.5, 12.5));
  text('שרשור פעיל  ⌄', inX + inW - 14, thrY + thrH * 0.5);

  fill('#1B76B8');
  textStyle(NORMAL);
  text('il team emails', inX + inW - 115 * s, thrY + thrH * 0.5);

  // Left side timestamp
  fill(COL.greyText);
  textAlign(LEFT, CENTER);
  textSize(clamp(10.5 * s, 9, 12));
  text('16 בדצמ׳ | 06:40', inX + 14, thrY + thrH * 0.5);

  // --- FORM FIELDS (מאת / אל / נושא) ---
  let curY = thrY + thrH + 14 * s;
  const rowGap = clamp(10 * s, 6, 12);
  const inputH = clamp(34 * s, 26, 38);

  // Field 1: מאת
  curY = drawEmailField(inX, curY, inW, inputH, 'מאת', s, (fx, fy, fw, fh) => {
    // Yellow 'E' badge chip inside right of input
    const avS = fh - 10;
    fill(COL.yellow);
    noStroke();
    ellipse(fx + fw - 12 - avS * 0.5, fy + fh * 0.5, avS, avS);
    fill(COL.navy);
    textAlign(CENTER, CENTER);
    textStyle(BOLD);
    textSize(clamp(10.5 * s, 9, 12));
    text('E', fx + fw - 12 - avS * 0.5, fy + fh * 0.5 + 0.5);

    fill(COL.navy);
    textAlign(RIGHT, CENTER);
    textStyle(NORMAL);
    textSize(clamp(11 * s, 9.5, 12.5));
    text('il team emails <il-team@example.com>', fx + fw - 20 - avS, fy + fh * 0.5);
  });
  curY += rowGap;

  // Field 2: אל
  curY = drawEmailField(inX, curY, inW, inputH, 'אל', s, (fx, fy, fw, fh) => {
    // Recipient pill on right
    const pillW = clamp(152 * s, 120, 175);
    const pillH = fh - 10;
    fill(COL.surfaceAlt);
    stroke(COL.sky);
    strokeWeight(1);
    rect(fx + fw - 10 - pillW, fy + 5, pillW, pillH, pillH * 0.5);
    noStroke();
    fill(COL.navy);
    textAlign(CENTER, CENTER);
    textStyle(BOLD);
    textSize(clamp(10.5 * s, 9, 12));
    text('agent@example.com  ✕', fx + fw - 10 - pillW * 0.5, fy + fh * 0.5);

    // CC / BCC links on left
    fill('#1B76B8');
    textAlign(LEFT, CENTER);
    textStyle(NORMAL);
    textSize(clamp(10.5 * s, 9, 12));
    text('עותק   עותק מוסתר', fx + 34, fy + fh * 0.5);
    drawMagnifier(fx + 18, fy + fh * 0.5, 5 * s, COL.greyText);
  });
  curY += rowGap;

  // Field 3: נושא
  curY = drawEmailField(inX, curY, inW, inputH, 'נושא', s, (fx, fy, fw, fh) => {
    fill(COL.navy);
    textAlign(RIGHT, CENTER);
    textStyle(NORMAL);
    textSize(clamp(11 * s, 9.5, 12.5));
    text('Re: QA - bcc SF to Outlook | עדכון דוח תקופתי', fx + fw - 14, fy + fh * 0.5);
  });
  curY += rowGap + 4;

  // --- RICH TEXT COMPOSER BOX + AI TOOLBAR ---
  const footerH = clamp(50 * s, 42, 58);
  const editorH = max(95, (my + mh - footerH - 10) - curY);
  const toolbarH = clamp(38 * s, 32, 42);

  fill(COL.white);
  stroke(COL.navyBorder);
  strokeWeight(1);
  rect(inX, curY, inW, editorH, 8);

  // Body Content (Live animated AI draft lines)
  const textAreaH = editorH - toolbarH;
  noStroke();
  fill(COL.greyText);
  textAlign(RIGHT, TOP);
  textStyle(NORMAL);
  textSize(clamp(10.5 * s, 9, 12));
  text('תוכן ההודעה:', inX + inW - 14, curY + 10);

  // Render progressive AI text or skeleton lines
  const totalChars = AI_LINES.join('').length;
  let charsRemaining = floor(totalChars * aiDraftProgress);
  const lineSpacing = clamp(21 * s, 16, 24);
  for (let i = 0; i < AI_LINES.length; i++) {
    const lineY = curY + 32 * s + i * lineSpacing;
    if (lineY > curY + textAreaH - 16) break;
    const fullLine = AI_LINES[i];
    if (charsRemaining > 0) {
      const sliceLen = min(fullLine.length, charsRemaining);
      const shown = fullLine.substring(0, sliceLen);
      fill(COL.navy);
      textSize(clamp(11.5 * s, 9.5, 13.5));
      text(shown, inX + inW - 14, lineY);
      // Blinking cursor on active typing line
      if (sliceLen < fullLine.length && (floor(now / 350) % 2 === 0)) {
        const tw = textWidth(shown);
        fill(COL.sky);
        rect(inX + inW - 16 - tw, lineY, 2, 14 * s);
      }
      charsRemaining -= sliceLen;
    } else {
      // Clean grey skeleton placeholder bar
      fill(COL.surfaceAlt);
      const skW = clamp((0.55 - i * 0.12) * inW, 80, inW * 0.65);
      rect(inX + inW - 14 - skW, lineY + 4, skW, 7, 3.5);
    }
  }

  // Formatting & AI Toolbar at bottom of editor
  const tbY = curY + textAreaH;
  fill(COL.surface);
  stroke(COL.navyBorder);
  rect(inX, tbY, inW, toolbarH, 0, 0, 8, 8);

  // AI Action Buttons (Center-Left of toolbar)
  const aiBtnW = clamp(118 * s, 96, 132);
  const aiBtnH = toolbarH - 10;
  const ai1X = inX + 12;
  const ai2X = ai1X + aiBtnW + 8;

  // "שפר טקסט"
  registerZone('ai_improve', ai1X, tbY + 5, aiBtnW * 0.85, aiBtnH, () => {
    aiGenerating = true;
    aiDraftProgress = 0.05;
  });
  fill(hoverId === 'ai_improve' ? COL.navy : COL.white);
  stroke(COL.sky);
  strokeWeight(1.2);
  rect(ai1X, tbY + 5, aiBtnW * 0.85, aiBtnH, aiBtnH * 0.5);
  noStroke();
  fill(hoverId === 'ai_improve' ? COL.white : COL.navy);
  textAlign(CENTER, CENTER);
  textStyle(BOLD);
  textSize(clamp(10.5 * s, 9, 12));
  text('✦ שפר טקסט', ai1X + aiBtnW * 0.425, tbY + toolbarH * 0.5);

  // "תגובה בעזרת AI" (Yellow highlighted AI button with subtle sheen)
  registerZone('ai_reply', ai2X, tbY + 5, aiBtnW, aiBtnH, () => {
    aiGenerating = true;
    aiDraftProgress = 0.05;
  });
  fill(hoverId === 'ai_reply' ? COL.navy : COL.yellow);
  noStroke();
  rect(ai2X, tbY + 5, aiBtnW, aiBtnH, aiBtnH * 0.5);
  fill(hoverId === 'ai_reply' ? COL.yellow : COL.navy);
  text('✦ תגובה בעזרת AI', ai2X + aiBtnW * 0.5, tbY + toolbarH * 0.5);

  // Right-side formatting skeleton buttons (Font, Size, B/I/U)
  const fmtStartX = inX + inW - 14;
  const fmtLabels = ['גופן ⌄', 'גודל ⌄', 'B', 'I', 'U'];
  let fx = fmtStartX;
  for (let i = 0; i < fmtLabels.length; i++) {
    const bw = i < 2 ? 52 * s : 24 * s;
    if (fx - bw < ai2X + aiBtnW + 14) break;
    fill(COL.white);
    stroke(COL.navyBorder);
    strokeWeight(1);
    rect(fx - bw, tbY + 6, bw, toolbarH - 12, 5);
    noStroke();
    fill(COL.navy);
    textAlign(CENTER, CENTER);
    textStyle(i === 2 ? BOLD : NORMAL);
    textSize(clamp(10 * s, 8.5, 11.5));
    text(fmtLabels[i], fx - bw * 0.5, tbY + toolbarH * 0.5);
    fx -= bw + 6;
  }

  // --- MODAL FOOTER BUTTONS (שלח / ביטול) ---
  const footY = my + mh - footerH + (footerH - clamp(34 * s, 28, 38)) * 0.5;
  const actH = clamp(34 * s, 28, 38);
  const sendW = clamp(92 * s, 76, 108);
  const cancelW = clamp(76 * s, 64, 88);

  // "שלח" (Primary Sky Blue / Navy CTA) -> transitions back to Step 1
  registerZone('modal_send', inX, footY, sendW, actH, () => switchToStep(0));
  const hovSend = hoverId === 'modal_send';
  fill(hovSend ? COL.sky : COL.navy);
  noStroke();
  rect(inX, footY, sendW, actH, 8);
  // Subtle sheen sweep on Send button
  const sheenPhase = ((now * 0.0007) % 2.4) - 0.5;
  if (sheenPhase > 0 && sheenPhase < 1) {
    fill(255, 255, 255, 45);
    rect(inX + sheenPhase * (sendW - 24), footY, 24, actH, 6);
  }
  fill(hovSend ? COL.navy : COL.white);
  textAlign(CENTER, CENTER);
  textStyle(BOLD);
  textSize(clamp(12 * s, 10, 13.5));
  text('שלח הודעה', inX + sendW * 0.5, footY + actH * 0.5);

  // "ביטול"
  registerZone('modal_cancel', inX + sendW + 10, footY, cancelW, actH, () => switchToStep(0));
  fill(COL.white);
  stroke(hoverId === 'modal_cancel' ? COL.navy : COL.navyBorder);
  strokeWeight(1);
  rect(inX + sendW + 10, footY, cancelW, actH, 8);
  noStroke();
  fill(COL.navy);
  textStyle(NORMAL);
  text('ביטול', inX + sendW + 10 + cancelW * 0.5, footY + actH * 0.5);

  pop();
}

function drawEmailField(x, y, w, h, label, s, contentFn) {
  const labelH = clamp(16 * s, 13, 18);
  // Label with sparing Coral Red required asterisk
  noStroke();
  textAlign(RIGHT, TOP);
  textStyle(BOLD);
  textSize(clamp(10.5 * s, 9, 12));
  fill(COL.coral);
  text('*', x + w, y);
  fill(COL.navy);
  text(label, x + w - 9, y);

  const boxY = y + labelH + 2;
  fill(COL.white);
  stroke(COL.navyBorder);
  strokeWeight(1);
  rect(x, boxY, w, h, 7);

  contentFn(x, boxY, w, h);
  return boxY + h;
}

// =========================================================================
// VECTOR ICON HELPERS & INTERACTION ENGINE
// =========================================================================
function drawCloudBadge(cx, cy, r) {
  push();
  noStroke();
  fill(COL.sky);
  ellipse(cx - r * 0.45, cy + r * 0.15, r * 0.9, r * 0.85);
  ellipse(cx + r * 0.45, cy + r * 0.15, r * 0.85, r * 0.8);
  ellipse(cx, cy - r * 0.2, r * 1.15, r * 1.05);
  rect(cx - r * 0.5, cy + r * 0.05, r, r * 0.52);
  fill(COL.yellow);
  ellipse(cx + r * 0.55, cy - r * 0.35, r * 0.42, r * 0.42);
  pop();
}

function drawMagnifier(cx, cy, r, col) {
  push();
  noFill();
  stroke(col);
  strokeWeight(1.5);
  ellipse(cx, cy, r * 2, r * 2);
  line(cx - r * 0.7, cy + r * 0.7, cx - r * 1.4, cy + r * 1.4);
  pop();
}

function drawPencilIcon(cx, cy, r, col) {
  push();
  stroke(col);
  strokeWeight(1.3);
  line(cx - r, cy + r, cx + r, cy - r);
  pop();
}

function roundedClipPath(x, y, w, h, r) {
  const ctx = drawingContext;
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
  ctx.clip();
}

function registerZone(id, x, y, w, h, onClick) {
  interactiveZones.push({ id, x, y, w, h, onClick });
}

function updateHoverState() {
  hoverId = null;
  for (let i = interactiveZones.length - 1; i >= 0; i--) {
    const z = interactiveZones[i];
    if (mouseX >= z.x && mouseX <= z.x + z.w && mouseY >= z.y && mouseY <= z.y + z.h) {
      hoverId = z.id;
      break;
    }
  }
}

function switchToStep(stepIdx) {
  activeStep = stepIdx;
  if (stepIdx === 1) {
    aiGenerating = true;
    aiDraftProgress = 0.08;
  }
}

function mouseClicked() {
  lastInteractionMs = millis();
  for (let i = interactiveZones.length - 1; i >= 0; i--) {
    const z = interactiveZones[i];
    if (mouseX >= z.x && mouseX <= z.x + z.w && mouseY >= z.y && mouseY <= z.y + z.h) {
      z.onClick();
      return;
    }
  }
}
