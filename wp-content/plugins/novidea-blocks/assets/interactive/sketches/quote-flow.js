/**
 * Interactive demo "quote-flow" (novidea/interactive block), Platform page (/solution).
 * Written for the site (28/12/2026) from the owner's three product screenshots: the agent enters a lead's
 * details, gets a price quote from every insurer at once, and sends the chosen quote to the client.
 * Loaded by ../frame.js after p5.js 1.9.4; frame.js pauses it off screen, on pause and with "reduce motion".
 *
 * Steps (tabs in the top bar, or the gold button on each screen):
 *   1. פרטי הליד       the lead record: summary strip, lead details, activities
 *   2. השוואת מחירים   quotes arrive from the insurers one after another; the cheapest total is marked
 *   3. הצעה למבוטח     the chosen quote (the cheapest of step 2) ready to send, with the sales stepper;
 *                      then it is sent (on its own, or by the gold button) and the client's view, the three
 *                      chosen quotes in a white card, covers the window on a translucent navy layer
 * The data is consistent across the steps. Fictional client, generic insurer names (חברה א׳…ה׳),
 * example.com address and a 000 phone number. Dates DD/MM/YYYY, amounts in ₪. Strict RTL.
 */

// --- PALETTE (site tokens) ---
const C = {
  bg: '#FFFFFF',
  page: '#F7F5F2',
  surface: '#F3F1EC',
  border: '#E4E1EA',
  navy: '#1A1440',
  violet: '#4F3FB8',
  lilac: '#AFA3FF',
  lilacBg: '#EEEBFF',
  gold: '#F5C131',
  goldDeep: '#DFA91F',
  sky: '#7FB6D6',
  text: '#55565F',
  faint: '#8A8797',
  shadow: 'rgba(26,20,64,0.05)'
};

// Novidea logo: the same shapes as the site header (theme assets/images/logo-shapes.svg), viewBox 1398.33 x 462.87.
const LOGO_W = 1398.33333, LOGO_H = 462.8661;
const LOGO_WORD = "M181.84005,460.00004h-36.30394L36.30394,294.721v165.27904H15.91504c-8.78963,0-15.91504-7.1254-15.91504-15.91504V238.35378H36.30394l109.23216,164.9605V238.35378h36.30394v221.64626ZM244.88066,451.56115c-13.37551-7.53396-23.88408-18.15197-31.52748-31.84603s-11.46422-29.56191-11.46422-47.60978c0-17.83342,3.92581-33.64699,11.78277-47.44961,7.85162-13.79817,18.57552-24.41173,32.16458-31.84603,13.58373-7.42896,28.76554-11.14567,45.54009-11.14567,16.76744,0,31.94925,3.71671,45.53832,11.14567,13.58373,7.4343,24.30763,18.04787,32.16458,31.84603,7.85162,13.80262,11.78277,29.61619,11.78277,47.44961s-4.03614,33.65233-12.10131,47.4505c-8.07051,13.80351-19.05779,24.47135-32.96007,32.00531-13.90761,7.53841-29.24781,11.30494-46.01703,11.30494-16.56101,0-31.52748-3.76653-44.903-11.30494Zm71.17531-26.9103c8.17017-4.45791,14.80809-11.14567,19.9031-20.06238,5.09501-8.91671,7.6434-19.74472,7.6434-32.48313,0-12.73752-2.4434-23.51036-7.32485-32.32297-4.88502-8.80727-11.35922-15.44519-19.42617-19.90399-8.07051-4.45791-16.77278-6.68687-26.11215-6.68687-9.34471,0-17.99359,2.22896-25.95554,6.68687-7.96017,4.4588-14.27955,11.09673-18.94746,19.90399-4.67324,8.8126-7.00631,19.58544-7.00631,32.32297,0,18.89852,4.82629,33.49306,14.48954,43.78807,9.65792,10.30035,21.8144,15.44519,36.46411,15.44519,9.33937,0,18.0968-2.22896,26.27231-6.68776ZM470.1076,427.5178l49.67946-142.98771h38.53379l-66.87578,175.46995h-43.31025l-66.55901-175.46995h38.85234l49.67946,142.98771ZM585.03071,264.56462h36.30436v-41.87087h-19.04606c-9.5315,0-17.25831,7.72681-17.25831,17.25831v24.61257ZM656.38065,324.65573c7.32485-13.58462,17.30132-24.14835,29.93474-31.68676,12.62808-7.53307,26.69586-11.30494,42.19622-11.30494,11.46422,0,22.76827,2.49768,33.91571,7.48324,11.14567,4.9909,20.0081,11.62438,26.59086,19.90399v-84.71009h36.62249v235.65887h-36.62249v-26.43158c-5.94566,8.49317-14.171,15.49947-24.68134,21.01803-10.50857,5.51767-22.56005,8.27961-36.14378,8.27961-15.28681,0-29.24959-3.87153-41.87767-11.62349-12.63342-7.74751-22.60988-18.57552-29.93474-32.48313-7.32485-13.90228-10.98728-29.66602-10.98728-47.29034,0-17.61987,3.66243-33.22434,10.98728-46.8134Zm125.15429,15.92302c-4.99179-8.91671-11.51938-15.70946-19.58633-20.38182-8.07051-4.66701-16.77278-7.00542-26.11393-7.00542-9.34471,0-18.04698,2.28323-26.11215,6.84614-8.07229,4.56825-14.59988,11.256-19.58633,20.06327-4.99001,8.8126-7.48324,19.26689-7.48324,31.36821s2.49323,22.71933,7.48324,31.84514c4.98645,9.13115,11.56921,16.08229,19.74472,20.85964,8.17017,4.77646,16.82439,7.16469,25.95376,7.16469,9.34115,0,18.04342-2.33306,26.11393-7.00542,8.06695-4.6679,14.59454-11.51493,19.58633-20.54109,4.98467-9.02082,7.48324-19.58455,7.48324-31.68676,0-12.10131-2.49857-22.60988-7.48324-31.52659ZM1015.08516,385.79941h-134.07011c1.06064,14.01261,6.25887,25.26772,15.60358,33.75644,9.34115,8.49406,20.80536,12.73841,34.39443,12.73841,19.52939,0,33.32844-8.17017,41.39895-24.52118h39.17089c-5.31034,16.13657-14.91843,29.35281-28.8207,39.64782-13.90761,10.30035-31.15911,15.44519-51.74914,15.44519-16.77456,0-31.7962-3.76653-45.06138-11.30494-13.27052-7.53396-23.67587-18.15197-31.20893-31.84603-7.53841-13.69406-11.30583-29.56191-11.30583-47.60978,0-18.04253,3.66243-33.91571,10.98728-47.60889,7.32485-13.69406,17.61987-24.25246,30.89039-31.68676,13.26518-7.42896,28.50216-11.14567,45.69848-11.14567,16.55923,0,31.31393,3.6126,44.2659,10.82712,12.94663,7.21986,23.03343,17.35649,30.25329,30.41256,7.21452,13.05696,10.82712,28.0795,10.82712,45.06227,0,6.58276-.42711,12.52931-1.2742,17.83342Zm-36.62249-29.29764c-.21355-13.37551-4.99001-24.09407-14.32938-32.16458-9.34471-8.06606-20.91392-12.10131-34.71298-12.10131-12.52842,0-23.24698,3.98098-32.16458,11.94204-8.91582,7.96106-14.22616,18.73924-15.92213,32.32386h97.12907ZM1048.4136,324.65573c7.32485-13.58462,17.30132-24.14835,29.93474-31.68676,12.62808-7.53307,26.59086-11.30494,41.87767-11.30494,13.79728,0,25.84343,2.70678,36.14378,8.12034,10.29502,5.41356,18.52035,12.15648,24.68134,20.22254v-25.47683h36.62249v175.46995h-20.70746c-8.78963,0-15.91504-7.1254-15.91504-15.91504v-10.19889c-6.16099,8.2805-14.54471,15.18181-25.15828,20.70037-10.6189,5.51767-22.72022,8.27961-36.30394,8.27961-15.07681,0-28.87587-3.87153-41.40073-11.62349-12.52842-7.74751-22.44972-18.57552-29.77457-32.48313-7.32485-13.90228-10.98728-29.66602-10.98728-47.29034,0-17.61987,3.66243-33.22434,10.98728-46.8134Zm125.15429,15.92302c-4.99179-8.91671-11.51938-15.70946-19.58633-20.38182-8.07051-4.66701-16.77278-7.00542-26.11393-7.00542-9.34471,0-18.04698,2.28323-26.11215,6.84614-8.07229,4.56825-14.59988,11.256-19.58633,20.06327-4.99001,8.8126-7.48324,19.26689-7.48324,31.36821s2.49323,22.71933,7.48324,31.84514c4.98645,9.13115,11.56921,16.08229,19.74472,20.85964,8.17017,4.77646,16.82439,7.16469,25.95376,7.16469,9.34115,0,18.04342-2.33306,26.11393-7.00542,8.06695-4.6679,14.59454-11.51493,19.58633-20.54109,4.98467-9.02082,7.48324-19.58455,7.48324-31.68676,0-12.10131-2.49857-22.60988-7.48324-31.52659ZM585.03071,284.5301h36.30436v175.46994h-36.30436Z";
const LOGO_MARK = "M1345.57211,345.28732l-80.45424-58.78425-5.46747,7.48295c-8.50658,11.64239-5.96451,27.97627,5.67794,36.48282l47.32779,34.58032c12.10877-6.61169,23.46962-13.42828,32.29553-18.91267l.62044-.84917ZM1198.78632,43.86967l199.54701,145.79989v-31.59405c0-13.60423-8.45393-17.97178-19.18694-26.23697L1198.77115,.04661c-.10785-.07885-.25917-.05526-.33808,.05259l-5.32469,7.28762c-8.50658,11.64239-5.96451,27.97627,5.67794,36.48285ZM1256.513,350.63279c-8.50658,11.64239-5.96451,27.97627,5.67781,36.48282l.24973,.18242,.2213-.22134-.08911,.22535c11.42013-3.24576,24.83403-9.17263,38.06577-15.90651l-38.65804-28.2457-5.46747,7.48295ZM1398.22396,274.51633h.10938v-8.71896l-227.70698-167.3249-5.46747,7.48295c-8.50658,11.64235-5.96438,27.97627,5.67794,36.48282l219.29397,161.22855c4.73676-9.27901,7.52894-19.21202,8.09316-29.15046ZM1359.82177,336.66681c6.6348-4.11727,12.80583-9.30766,18.25634-15.4305,2.1154-2.37635,4.07629-4.84808,5.88242-7.39528l-170.53726-124.60384c-.12098-.08838-.29065-.06196-.37912,.05899l-5.30735,7.26394c-8.50658,11.64239-5.96451,27.97631,5.67794,36.48282l143.98085,105.20028c.91785-.59425,1.7341-1.1251,2.42619-1.57641ZM1398.33333,248.71374v-43.3612L1145.85466,20.87798l-5.46747,7.48292c-8.50645,11.64239-5.96438,27.97631,5.67794,36.48285l252.05353,184.1639,.21468-.2939Z";
let logoPaths = null;


// --- DATA ---
const STEPS = [
  { label: '1. פרטי הליד', dwell: 5200 },
  { label: '2. השוואת מחירים', dwell: 7600 },
  { label: '3. הצעה למבוטח', dwell: 7600 }
];

const NAV = [
  { icon: 'grid', label: 'דשבורד' },
  { icon: 'users', label: 'לקוחות' },
  { icon: 'funnel', label: 'לידים והצעות', active: true },
  { icon: 'shield', label: 'פוליסות' },
  { icon: 'cycle', label: 'חידושים' },
  { icon: 'doc', label: 'תביעות' },
  { icon: 'percent', label: 'עמלות' },
  { icon: 'chart', label: 'דוחות' }
];

const LEAD_FIELDS = [
  ['שם הליד', 'משה לוי – פוטנציאל חדש', 'אימייל', 'moshe@example.com'],
  ['שם פרטי', 'משה', 'שם משפחה', 'לוי'],
  ['טלפון נייד', '054-000-0000', 'מקור הליד', 'אתר האינטרנט'],
  ['סטטוס', 'חדש', 'סוג פוליסה נדרש', 'רכב, חובה ומקיף'],
  ['תת־סטטוס', 'ממתין להצעה', 'תאריך חידוש', '31/12/2027'],
  ['לקוח', 'לקוח פרטי', 'מבוטח', 'משה לוי'],
  ['נוצר על ידי', 'מנהל המערכת', 'תאריך יצירה', '21/12/2026, 13:50']
];

const ACTIVITIES = [
  { title: 'שיחת היכרות', when: 'מחר, 10:00', col: '#4F3FB8' },
  { title: 'שליחת הצעת מחיר', when: 'יום רביעי, 12:00', col: '#7FB6D6' },
  { title: 'פגישת המשך', when: 'יום ראשון, 09:30', col: '#AFA3FF' }
];

// Quotes, sorted by total (comprehensive + compulsory)
const QUOTES = [
  { co: 'א', plan: 'Best Plus', comp: 6360, mand: 1999, code: '12', note: '–' },
  { co: 'ב', plan: 'Basic', comp: 7096, mand: 1816, code: '392', note: 'עד גיל 80' },
  { co: 'ג', plan: 'Top Price', comp: 7102, mand: 2159, code: '0', note: '–' },
  { co: 'א', plan: 'Best', comp: 7270, mand: 1999, code: '12', note: '–' },
  { co: 'ב', plan: 'Driving', comp: 7606, mand: 1816, code: '392', note: 'עד גיל 80' },
  { co: 'ד', plan: 'Fixer', comp: 7108, mand: 2412, code: '1', note: 'מוסכי הסדר' },
  { co: 'ד', plan: 'Fix', comp: 7435, mand: 2412, code: '1', note: '–' },
  { co: 'ג', plan: 'Topline', comp: 7716, mand: 2159, code: '0', note: '–' },
  { co: 'ה', plan: 'Classic', comp: 7840, mand: 2120, code: '0', note: '–' }
];
const TOTAL_RESULTS = 24;
const QUOTE_COLS = [
  { label: 'בחר', f: 0.06 },
  { label: 'חברה', f: 0.14 },
  { label: 'מסלול', f: 0.13 },
  { label: 'מקיף', f: 0.11 },
  { label: 'חובה', f: 0.1 },
  { label: 'סה״כ', f: 0.12 },
  { label: 'קוד מיגון', f: 0.1 },
  { label: 'הערות', f: 0.14 },
  { label: 'עוד', f: 0.1 }
];

const OFFER_SECTIONS = [
  { title: 'השתתפות עצמית', items: [['מוסך הסדר', '1,050 ₪'], ['מוסך רגיל', '2,100 ₪'], ['צד שלישי', '1,800 ₪'], ['ירידת ערך', '1.5%']] },
  { title: 'פרטי הרכב', items: [['סוג רכב', 'חשמלי'], ['שנת ייצור', '2024'], ['בעלות', 'פרטית'], ['ערך הרכב', '123,000 ₪']] },
  { title: 'כיסויים', items: [['גבול צד ג׳', '500,000 ₪'], ['הגנה משפטית', '30,000 ₪'], ['קוד מיגון', '12'], ['שעבוד', 'לא']] },
  { title: 'פרטי הנהגים', items: [['נהגים', 'נהג נקוב'], ['ותק', '15 שנים'], ['נהיגה בשבת', 'כן'], ['גיל הנהג', '42']] }
];

// --- STATE ---
let step = 0;
let stepStart = 0;
let lastChange = 0;
let pausedUntil = 0;
let startMs = 0;
let fades = [1, 0, 0];
let targets = [];
let hovered = null;
let checked = [true, true, false, true, false, false, false, false, false];
let sentAt = -1;
let s = 1;

function setup() {
  pixelDensity(min(window.devicePixelRatio || 1, 2));
  createCanvas(windowWidth, windowHeight);
  textFont(window.NOVIDEA_FONT || 'sans-serif'); // the site font, set by ../frame.js once loaded
  startMs = millis();
  stepStart = startMs;
  lastChange = startMs;
}

function windowResized() {
  resizeCanvas(windowWidth, windowHeight);
}

function easeOutExpo(t) {
  return t >= 1 ? 1 : 1 - pow(2, -10 * max(0, t));
}

function goTo(i, byUser) {
  step = (i + STEPS.length) % STEPS.length;
  stepStart = millis();
  lastChange = stepStart;
  if (step !== 2) sentAt = -1;
  if (byUser) pausedUntil = millis() + 9000;
}

// --- DRAW HELPERS ---
function addTarget(id, x, y, w, h, action) {
  targets.push({ id, x, y, w, h, action });
}

function isHov(id) {
  return hovered === id;
}

function fit(str, maxW) {
  if (!maxW || textWidth(str) <= maxW) return str;
  let t = str;
  while (t.length > 1 && textWidth(t + '…') > maxW) t = t.slice(0, -1);
  return t + '…';
}

// Text: x is the inline-end (right) edge unless align says otherwise
function T(str, x, y, size, col, bold, align, maxW) {
  noStroke();
  fill(col);
  textSize(size * s);
  textStyle(bold ? BOLD : NORMAL);
  textAlign(align || RIGHT, CENTER);
  text(fit(str, maxW), x, y);
}

function panel(x, y, w, h, r, f, st) {
  if (f) fill(f); else noFill();
  if (st) { stroke(st); strokeWeight(1); } else noStroke();
  rect(x, y, w, h, r);
}

// Button anchored at its right edge; returns its width
function button(id, xRight, y, label, kind, action) {
  textSize(11.5 * s);
  textStyle(BOLD);
  const w = textWidth(label) + 34 * s;
  const h = 32 * s;
  const x = xRight - w;
  const hov = isHov(id);
  if (kind === 'gold') {
    panel(x, y, w, h, 7 * s, hov ? C.goldDeep : C.gold);
    T(label, x + w / 2, y + h / 2, 11.5, C.navy, true, CENTER);
  } else {
    panel(x, y, w, h, 7 * s, hov ? C.lilacBg : C.bg, C.violet);
    T(label, x + w / 2, y + h / 2, 11.5, C.violet, true, CENTER);
  }
  if (action) addTarget(id, x, y, w, h, action);
  return w;
}

// A soft ring that draws the eye to the next action
function pulse(x, y, w, h, now) {
  const t = (now % 1600) / 1600;
  noFill();
  stroke(245, 193, 49, 160 * (1 - t));
  strokeWeight(2 * s);
  rect(x - t * 6 * s, y - t * 6 * s, w + t * 12 * s, h + t * 12 * s, 9 * s);
  noStroke();
}

function chip(str, xRight, yMid, bg, col) {
  textSize(10 * s);
  textStyle(BOLD);
  const w = textWidth(str) + 18 * s;
  panel(xRight - w, yMid - 10 * s, w, 20 * s, 10 * s, bg);
  T(str, xRight - w / 2, yMid, 10, col, true, CENTER);
  return w;
}

// Simple line icons, drawn in a box of size sz centred on cx, cy
function icon(name, cx, cy, sz, col) {
  const h = sz / 2;
  push();
  translate(cx, cy);
  noFill();
  stroke(col);
  strokeWeight(max(1, 1.4 * s));
  strokeJoin(ROUND);
  strokeCap(ROUND);
  switch (name) {
    case 'grid':
      rect(-h, -h, h * 0.85, h * 0.85, 1.5 * s); rect(h * 0.15, -h, h * 0.85, h * 0.85, 1.5 * s);
      rect(-h, h * 0.15, h * 0.85, h * 0.85, 1.5 * s); rect(h * 0.15, h * 0.15, h * 0.85, h * 0.85, 1.5 * s);
      break;
    case 'users':
      circle(-h * 0.25, -h * 0.35, h * 0.8); arc(-h * 0.25, h * 0.9, h * 1.5, h * 1.4, PI, TWO_PI);
      arc(h * 0.45, -h * 0.35, h * 0.7, h * 0.7, -HALF_PI, HALF_PI); arc(h * 0.55, h * 0.85, h * 1, h * 1.2, PI + HALF_PI, TWO_PI);
      break;
    case 'funnel':
      beginShape(); vertex(-h, -h * 0.8); vertex(h, -h * 0.8); vertex(h * 0.15, h * 0.1); vertex(h * 0.15, h * 0.9); vertex(-h * 0.15, h * 0.7); vertex(-h * 0.15, h * 0.1); endShape(CLOSE);
      break;
    case 'shield':
      beginShape(); vertex(0, -h); vertex(h * 0.85, -h * 0.6); vertex(h * 0.75, h * 0.3); vertex(0, h); vertex(-h * 0.75, h * 0.3); vertex(-h * 0.85, -h * 0.6); endShape(CLOSE);
      line(-h * 0.3, 0, -h * 0.05, h * 0.25); line(-h * 0.05, h * 0.25, h * 0.35, -h * 0.2);
      break;
    case 'cycle':
      arc(0, 0, h * 1.7, h * 1.7, -PI * 0.15, PI * 0.85); arc(0, 0, h * 1.7, h * 1.7, PI * 0.95, PI * 1.75);
      line(h * 0.85, -h * 0.25, h * 0.85, -h * 0.75); line(h * 0.85, -h * 0.25, h * 0.4, -h * 0.25);
      break;
    case 'doc':
      rect(-h * 0.75, -h, h * 1.5, h * 2, 2 * s); line(-h * 0.35, -h * 0.2, h * 0.35, -h * 0.2); line(-h * 0.35, h * 0.25, h * 0.35, h * 0.25);
      break;
    case 'percent':
      line(h * 0.8, -h * 0.8, -h * 0.8, h * 0.8); circle(-h * 0.5, -h * 0.5, h * 0.55); circle(h * 0.5, h * 0.5, h * 0.55);
      break;
    case 'chart':
      line(-h, h, h, h); line(-h * 0.5, h, -h * 0.5, 0); line(0, h, 0, -h * 0.8); line(h * 0.5, h, h * 0.5, -h * 0.3);
      break;
    case 'help':
      circle(0, 0, h * 2); arc(0, -h * 0.25, h * 0.7, h * 0.6, PI, TWO_PI + HALF_PI * 0.5); point(0, h * 0.5);
      break;
    case 'sliders':
      line(-h, -h * 0.45, h, -h * 0.45); line(-h, h * 0.45, h, h * 0.45); circle(h * 0.35, -h * 0.45, h * 0.5); circle(-h * 0.35, h * 0.45, h * 0.5);
      break;
    case 'search':
      circle(-h * 0.15, -h * 0.15, h * 1.3); line(h * 0.35, h * 0.35, h * 0.85, h * 0.85);
      break;
    case 'bell':
      arc(0, 0, h * 1.5, h * 1.8, PI, TWO_PI); line(-h * 0.75, 0, -h * 0.75, h * 0.45); line(h * 0.75, 0, h * 0.75, h * 0.45);
      line(-h * 0.95, h * 0.45, h * 0.95, h * 0.45); arc(0, h * 0.55, h * 0.5, h * 0.5, 0, PI);
      break;
    case 'calendar':
      rect(-h, -h * 0.7, h * 2, h * 1.7, 2 * s); line(-h, -h * 0.15, h, -h * 0.15); line(-h * 0.45, -h, -h * 0.45, -h * 0.5); line(h * 0.45, -h, h * 0.45, -h * 0.5);
      break;
    case 'phone':
      beginShape(); vertex(-h * 0.7, -h); vertex(-h * 0.2, -h); vertex(-h * 0.05, -h * 0.45); vertex(-h * 0.35, -h * 0.2); vertex(h * 0.2, h * 0.35); vertex(h * 0.45, h * 0.05); vertex(h, h * 0.2); vertex(h, h * 0.7); vertex(h * 0.6, h); endShape(CLOSE);
      break;
    case 'mail':
      rect(-h, -h * 0.7, h * 2, h * 1.4, 2 * s); line(-h, -h * 0.6, 0, h * 0.1); line(0, h * 0.1, h, -h * 0.6);
      break;
    case 'pencil':
      line(-h * 0.7, h * 0.7, h * 0.6, -h * 0.6); line(-h * 0.7, h * 0.7, -h * 0.85, h * 0.85);
      break;
    case 'check':
      line(-h * 0.6, 0, -h * 0.15, h * 0.45); line(-h * 0.15, h * 0.45, h * 0.65, -h * 0.4);
      break;
    case 'chevron':
      line(-h * 0.5, -h * 0.2, 0, h * 0.3); line(0, h * 0.3, h * 0.5, -h * 0.2);
      break;
    case 'download':
      line(0, -h, 0, h * 0.4); line(-h * 0.45, 0, 0, h * 0.4); line(h * 0.45, 0, 0, h * 0.4); line(-h * 0.8, h * 0.9, h * 0.8, h * 0.9);
      break;
    case 'bookmark':
      beginShape(); vertex(-h * 0.6, -h); vertex(h * 0.6, -h); vertex(h * 0.6, h); vertex(0, h * 0.5); vertex(-h * 0.6, h); endShape(CLOSE);
      break;
    case 'columns':
      rect(-h, -h * 0.8, h * 0.85, h * 1.6, 1.5 * s); rect(h * 0.15, -h * 0.8, h * 0.85, h * 1.6, 1.5 * s);
      break;
    default:
      break;
  }
  pop();
}

function sparkle(cx, cy, r, col) {
  noStroke();
  fill(col);
  beginShape();
  vertex(cx, cy - r); vertex(cx + r * 0.28, cy - r * 0.28); vertex(cx + r, cy); vertex(cx + r * 0.28, cy + r * 0.28);
  vertex(cx, cy + r); vertex(cx - r * 0.28, cy + r * 0.28); vertex(cx - r, cy); vertex(cx - r * 0.28, cy - r * 0.28);
  endShape(CLOSE);
}

function ils(n) {
  return nf(round(n), 1, 0).replace(/\B(?=(\d{3})+(?!\d))/g, ',') + ' ₪';
}

// Label above a value
function field(xRight, y, label, value, w, valueCol) {
  T(label, xRight, y, 9.5, C.faint, false, RIGHT, w);
  T(value, xRight, y + 17 * s, 12, valueCol || C.navy, true, RIGHT, w);
}

// A strip of label/value cells with hairline dividers between them
function summaryStrip(x, y, w, cells) {
  const h = 56 * s;
  panel(x, y, w, h, 10 * s, C.page, C.border);
  const cw = w / cells.length;
  cells.forEach((c, i) => {
    const xr = x + w - i * cw - 18 * s;
    if (i > 0) { stroke(C.border); line(x + w - i * cw, y + 12 * s, x + w - i * cw, y + h - 12 * s); noStroke(); }
    T(c[0], xr, y + 19 * s, 9.5, C.faint, false, RIGHT, cw - 30 * s);
    if (c[2] === 'chip') chip(c[1], xr, y + 37 * s, C.lilacBg, C.violet);
    else T(c[1], xr, y + 37 * s, 12.5, C.navy, true, RIGHT, cw - 30 * s);
  });
  return h;
}

// --- MAIN LOOP ---
function draw() {
  background(C.bg);
  targets = [];
  drawingContext.direction = 'rtl';
  const now = millis();
  const entrance = easeOutExpo(constrain((now - startMs) / 1400, 0, 1));

  if (now > pausedUntil && now - lastChange > STEPS[step].dwell) goTo(step + 1, false);
  for (let i = 0; i < fades.length; i++) fades[i] = lerp(fades[i], i === step ? 1 : 0, 0.14);

  // Shell
  const pad = constrain(min(width, height) * 0.02, 8, 22);
  const shellW = width - pad * 2;
  const shellH = height - pad * 2;
  const shellX = pad - (1 - entrance) * min(width * 0.04, 36);
  const shellY = pad;
  s = constrain(min(shellW / 1280, shellH / 780), 0.45, 1.4);

  noStroke();
  fill(C.shadow);
  rect(shellX + 4, shellY + 6, shellW, shellH, 16 * s);
  panel(shellX, shellY, shellW, shellH, 14 * s, C.bg, C.border);

  drawingContext.save();
  drawingContext.beginPath();
  drawingContext.roundRect(shellX, shellY, shellW, shellH, 14 * s);
  drawingContext.clip();

  const headH = 62 * s;
  const sideW = 200 * s;
  const sideX = shellX + shellW - sideW;

  drawSidebar(sideX, shellY, sideW, shellH, headH);
  drawTopBar(shellX, shellY, shellW - sideW, headH, now);

  // Content
  const cx = shellX + 26 * s;
  const cw = sideX - 26 * s - cx;
  const cy = shellY + headH + 22 * s;
  const ch = shellY + shellH - cy;
  for (let i = 0; i < 3; i++) {
    if (fades[i] < 0.02) continue;
    drawingContext.save();
    drawingContext.globalAlpha = fades[i];
    const dx = (1 - fades[i]) * 18 * s * (i === step ? 1 : -1);
    if (i === 0) drawLead(cx - dx, cy, cw, ch, now, i === step);
    if (i === 1) drawQuotes(cx - dx, cy, cw, ch, now, i === step);
    if (i === 2) drawOffer(cx - dx, cy, cw, ch, now, i === step);
    drawingContext.restore();
  }
  // The quote is sent on its own after a while (or by the gold button): the client's view covers the window
  if (step === 2 && sentAt < 0 && now > pausedUntil && now - stepStart > 3800) sentAt = now;
  if (step === 2 && sentAt >= 0) drawSent(shellX, shellY, shellW, shellH);

  drawingContext.restore();
  updateHover();
}

// Draws the Novidea logo with its right edge at xRight, centred on yMid, logoH pixels high.
function drawLogo(xRight, yMid, logoH) {
  if (!logoPaths) logoPaths = { word: new Path2D(LOGO_WORD), mark: new Path2D(LOGO_MARK) };
  const k = logoH / LOGO_H;
  const ctx = drawingContext;
  ctx.save();
  ctx.translate(xRight - LOGO_W * k, yMid - logoH / 2);
  ctx.scale(k, k);
  ctx.fillStyle = '#181340'; // --color-logo-navy
  ctx.fill(logoPaths.word);
  ctx.fillStyle = '#f5c12f'; // --color-logo-yellow
  ctx.fill(logoPaths.mark);
  ctx.restore();
}

// --- SIDEBAR AND TOP BAR ---
function drawSidebar(x, y, w, h, headH) {
  stroke(C.border);
  strokeWeight(1);
  line(x, y, x, y + h);
  line(x, y + headH, x + w, y + headH);
  noStroke();

  // Logo: the site header's Novidea logo (navy wordmark, gold mark), at the inline-start of the sidebar head
  drawLogo(x + w - 24 * s, y + headH / 2, 26 * s);

  let ny = y + headH + 22 * s;
  NAV.forEach((n, i) => {
    const rowH = 38 * s;
    const id = 'nav-' + i;
    if (n.active) panel(x + 12 * s, ny, w - 24 * s, rowH, 8 * s, C.lilacBg);
    else if (isHov(id)) panel(x + 12 * s, ny, w - 24 * s, rowH, 8 * s, C.page);
    icon(n.icon, x + w - 34 * s, ny + rowH / 2, 15 * s, n.active ? C.violet : C.navy);
    T(n.label, x + w - 54 * s, ny + rowH / 2, 12.5, C.navy, n.active, RIGHT);
    addTarget(id, x + 12 * s, ny, w - 24 * s, rowH, null);
    ny += rowH + 4 * s;
  });

  const by = y + h - 92 * s;
  stroke(C.border);
  line(x + 16 * s, by, x + w - 16 * s, by);
  noStroke();
  icon('help', x + w - 34 * s, by + 26 * s, 15 * s, C.navy);
  T('תמיכה', x + w - 54 * s, by + 26 * s, 12.5, C.navy, false, RIGHT);
  icon('sliders', x + w - 34 * s, by + 60 * s, 15 * s, C.navy);
  T('הגדרות', x + w - 54 * s, by + 60 * s, 12.5, C.navy, false, RIGHT);
}

function drawTopBar(x, y, w, h, now) {
  stroke(C.border);
  strokeWeight(1);
  line(x, y + h, x + w, y + h);
  noStroke();
  const mid = y + h / 2;

  // Search (inline-end)
  const sw = min(270 * s, w * 0.3);
  const sx = x + w - 24 * s - sw;
  panel(sx, mid - 17 * s, sw, 34 * s, 8 * s, C.bg, C.border);
  icon('search', sx + sw - 18 * s, mid, 12 * s, C.faint);
  T('חיפוש לקוח, פוליסה או ליד', sx + sw - 32 * s, mid, 11, C.faint, false, RIGHT, sw - 46 * s);

  // Avatar, bell, NOVI (inline-start)
  const ax = x + 24 * s;
  panel(ax, mid - 16 * s, 32 * s, 32 * s, 16 * s, C.lilacBg);
  T('יל', ax + 16 * s, mid, 10.5, C.violet, true, CENTER);
  icon('bell', ax + 54 * s, mid, 14 * s, C.navy);
  const nx = ax + 78 * s;
  panel(nx, mid - 15 * s, 78 * s, 30 * s, 15 * s, C.navy);
  sparkle(nx + 18 * s, mid, 6 * s, C.gold);
  T('NOVI', nx + 50 * s, mid, 11, C.bg, true, CENTER);

  // Step tabs, between NOVI and the search
  const gap = 8 * s;
  textSize(11 * s);
  textStyle(BOLD);
  const widths = STEPS.map((st) => textWidth(st.label) + 36 * s);
  const total = widths.reduce((a, b) => a + b, 0) + gap * (STEPS.length - 1);
  const left = nx + 78 * s + 16 * s;
  const right = sx - 16 * s;
  let tx = left + max(0, (right - left - total) / 2) + total;
  STEPS.forEach((st, i) => {
    const tw = widths[i];
    const bx = tx - tw;
    const active = i === step;
    const id = 'tab-' + i;
    panel(bx, mid - 15 * s, tw, 30 * s, 15 * s, active ? C.navy : (isHov(id) ? C.lilacBg : C.bg), active ? null : C.border);
    if (active) {
      fill(C.gold);
      circle(bx + tw - 14 * s, mid, 6 * s);
    }
    T(st.label, bx + tw - (active ? 22 : 16) * s, mid, 11, active ? C.bg : C.text, active, RIGHT);
    addTarget(id, bx, mid - 15 * s, tw, 30 * s, () => goTo(i, true));
    tx = bx - gap;
  });
}

// --- STEP 1: THE LEAD RECORD ---
function drawLead(x, y, w, h, now, live) {
  const r = x + w;
  // Header: avatar, name, buttons
  panel(r - 46 * s, y, 46 * s, 46 * s, 23 * s, C.lilacBg);
  T('מל', r - 23 * s, y + 23 * s, 14, C.violet, true, CENTER);
  T('משה לוי', r - 58 * s, y + 15 * s, 20, C.navy, true, RIGHT);
  T('פוטנציאל חדש', r - 58 * s, y + 36 * s, 11, C.faint, false, RIGHT);

  let bx = x;
  textSize(11.5 * s);
  textStyle(BOLD);
  const goldW = textWidth('קבלת הצעת מחיר') + 34 * s;
  if (live) pulse(bx, y + 7 * s, goldW, 32 * s, now);
  button('lead-quote', bx + goldW, y + 7 * s, 'קבלת הצעת מחיר', 'gold', () => goTo(1, true));
  bx += goldW + 10 * s;
  ['המרת ליד', 'יצירת איש קשר', 'תיוק מסמך'].forEach((lbl, i) => {
    textSize(11.5 * s);
    textStyle(BOLD);
    const bw = textWidth(lbl) + 34 * s;
    button('lead-b' + i, bx + bw, y + 7 * s, lbl, 'outline', null);
    bx += bw + 10 * s;
  });

  let cy = y + 62 * s;
  cy += summaryStrip(x, cy, w, [
    ['סטטוס', 'חדש', 'chip'],
    ['טלפון נייד', '054-000-0000'],
    ['סוג פוליסה', 'רכב'],
    ['פרמיה', '0 ₪'],
    ['תאריך תחילה', '04/01/2027']
  ]) + 18 * s;

  // Tabs
  const tabs = ['פרטים', 'מידע קשור', 'מסמכים'];
  let tx = r;
  tabs.forEach((t, i) => {
    textSize(12.5 * s);
    textStyle(i === 0 ? BOLD : NORMAL);
    const tw = textWidth(t);
    T(t, tx, cy + 8 * s, 12.5, i === 0 ? C.violet : C.text, i === 0, RIGHT);
    if (i === 0) panel(tx - tw, cy + 22 * s, tw, 2.5 * s, 1 * s, C.violet);
    tx -= tw + 28 * s;
  });
  stroke(C.border);
  line(x, cy + 24 * s, r, cy + 24 * s);
  noStroke();
  cy += 38 * s;

  // Lead details (inline-end, about two thirds) and activities (inline-start)
  const sideW = w * 0.3;
  const mainW = w - sideW - 16 * s;
  const mx = r - mainW;
  const bottom = y + h;
  panel(mx, cy, mainW, bottom - cy + 20 * s, 10 * s, C.page, C.border);
  panel(mx + 1, cy + 1, mainW - 2, 34 * s, 10 * s, C.lilacBg);
  rect(mx + 1, cy + 20 * s, mainW - 2, 15 * s);
  T('פרטי הליד', r - 38 * s, cy + 18 * s, 12.5, C.navy, true, RIGHT);
  icon('chevron', r - 20 * s, cy + 18 * s, 9 * s, C.navy);
  let fy = cy + 46 * s;
  const colW = (mainW - 48 * s) / 2;
  const rowH = 44 * s;
  for (let i = 0; i < LEAD_FIELDS.length; i++) {
    if (fy + rowH > bottom - 4 * s) break;
    const f = LEAD_FIELDS[i];
    [0, 1].forEach((c) => {
      const xr = r - 18 * s - c * (colW + 12 * s);
      const id = 'fld-' + i + '-' + c;
      if (isHov(id)) panel(xr - colW, fy - 4 * s, colW, rowH - 4 * s, 6 * s, C.bg);
      field(xr - 4 * s, fy + 8 * s, f[c * 2], f[c * 2 + 1], colW - 34 * s, c === 1 && i === 0 ? C.violet : null);
      icon('pencil', xr - colW + 14 * s, fy + 16 * s, 9 * s, C.faint);
      stroke(C.border);
      line(xr - colW, fy + rowH - 6 * s, xr, fy + rowH - 6 * s);
      noStroke();
      addTarget(id, xr - colW, fy - 4 * s, colW, rowH - 4 * s, null);
    });
    fy += rowH;
  }

  // Activities card
  const sx = x;
  panel(sx, cy, sideW, min(272 * s, bottom - cy - 8 * s), 10 * s, C.page, C.border);
  T('פעילות', sx + sideW - 18 * s, cy + 24 * s, 13, C.navy, true, RIGHT);
  const tiles = [['calendar', 'פגישה'], ['phone', 'שיחה'], ['mail', 'מייל']];
  const tg = 8 * s;
  const tw = (sideW - 36 * s - tg * 2) / 3;
  tiles.forEach((t, i) => {
    const txr = sx + sideW - 18 * s - i * (tw + tg);
    const id = 'act-' + i;
    panel(txr - tw, cy + 42 * s, tw, 52 * s, 8 * s, isHov(id) ? C.lilacBg : '#EFEDF6');
    icon(t[0], txr - tw / 2, cy + 60 * s, 14 * s, i === 0 ? C.goldDeep : C.violet);
    T(t[1], txr - tw / 2, cy + 80 * s, 10.5, C.navy, true, CENTER);
    addTarget(id, txr - tw, cy + 42 * s, tw, 52 * s, null);
  });
  stroke(C.border);
  line(sx + 18 * s, cy + 108 * s, sx + sideW - 18 * s, cy + 108 * s);
  noStroke();
  T('פעילויות קרובות', sx + sideW - 18 * s, cy + 126 * s, 10.5, C.text, true, RIGHT);
  ACTIVITIES.forEach((a, i) => {
    const ay = cy + 150 * s + i * 40 * s;
    if (ay + 24 * s > bottom) return;
    fill(a.col);
    circle(sx + sideW - 22 * s, ay, 7 * s);
    T(a.title, sx + sideW - 34 * s, ay, 11.5, C.navy, true, RIGHT, sideW - 52 * s);
    T(a.when, sx + sideW - 34 * s, ay + 16 * s, 10, C.faint, false, RIGHT);
  });

  // Policies card
  const py = cy + 286 * s;
  if (py + 58 * s < bottom) {
    panel(sx, py, sideW, 58 * s, 10 * s, C.page, C.border);
    panel(sx + sideW - 48 * s, py + 13 * s, 32 * s, 32 * s, 8 * s, '#EFEDF6');
    icon('shield', sx + sideW - 32 * s, py + 29 * s, 14 * s, C.goldDeep);
    T('פוליסות', sx + sideW - 58 * s, py + 21 * s, 12, C.navy, true, RIGHT);
    T('עדיין אין פוליסות', sx + sideW - 58 * s, py + 39 * s, 10, C.faint, false, RIGHT);
    chip('0', sx + 44 * s, py + 29 * s, C.lilacBg, C.violet);
  }
}

// --- STEP 2: QUOTES FROM EVERY INSURER ---
function drawQuotes(x, y, w, h, now, live) {
  const r = x + w;
  const t = live ? now - stepStart : 99999;
  const loaded = constrain(floor((t - 500) / 260), 0, QUOTES.length);
  const allIn = loaded >= QUOTES.length;
  const results = allIn ? TOTAL_RESULTS : round((loaded / QUOTES.length) * TOTAL_RESULTS * 0.9);

  T('הצעת מחיר חדשה', r, y + 18 * s, 20, C.navy, true, RIGHT);
  textSize(20 * s);
  textStyle(BOLD);
  const titleW = textWidth('הצעת מחיר חדשה');
  chip(results + ' תוצאות', r - titleW - 14 * s, y + 18 * s, C.lilacBg, C.violet);
  if (!allIn) {
    // a small spinner while quotes are still arriving
    noFill();
    stroke(C.violet);
    strokeWeight(2 * s);
    const a = now * 0.008;
    arc(r - titleW - 118 * s, y + 18 * s, 14 * s, 14 * s, a, a + PI * 1.4);
    noStroke();
    T('מקבלים הצעות מחברות הביטוח…', r - titleW - 134 * s, y + 18 * s, 10.5, C.faint, false, RIGHT);
  }

  textSize(11.5 * s);
  textStyle(BOLD);
  const sendW = textWidth('שליחת הצעות') + 34 * s;
  if (live && allIn) pulse(x, y + 2 * s, sendW, 32 * s, now);
  button('q-send', x + sendW, y + 2 * s, 'שליחת הצעות', 'gold', () => goTo(2, true));
  button('q-back', x + sendW + 10 * s + textWidth('חזרה לבקשה') + 34 * s, y + 2 * s, 'חזרה לבקשה', 'outline', () => goTo(0, true));

  // Toolbar
  let cy = y + 48 * s;
  const tools = [['doc', 'פרטי הביטוח'], ['columns', 'השוואת הצעות'], ['bookmark', 'שמירת הצעות'], ['download', 'הורדה כ־PDF']];
  let tx = r;
  tools.forEach((tl, i) => {
    textSize(11.5 * s);
    textStyle(BOLD);
    const tw = textWidth(tl[1]) + 44 * s;
    if (i === 0) panel(tx - tw, cy, tw, 30 * s, 8 * s, C.lilacBg);
    icon(tl[0], tx - 16 * s, cy + 15 * s, 12 * s, C.violet);
    T(tl[1], tx - 30 * s, cy + 15 * s, 11.5, C.violet, true, RIGHT);
    tx -= tw + 8 * s;
  });
  cy += 44 * s;

  cy += summaryStrip(x, cy, w, [
    ['תקופת הביטוח: 362 ימים', '04/01/2027 – 31/12/2027'],
    ['רכב', 'חשמלי, 177 כ״ס, 440 ק״מ'],
    ['הצעות לביטוח', 'חובה + מקיף'],
    ['ערך הרכב', '123,000 ₪']
  ]) + 16 * s;

  // Table
  const rowH = 38 * s;
  const tableH = y + h - cy + 20 * s;
  panel(x, cy, w, tableH, 10 * s, C.bg, C.border);
  panel(x + 1, cy + 1, w - 2, rowH, 10 * s, C.lilacBg);
  rect(x + 1, cy + rowH * 0.6, w - 2, rowH * 0.4);
  const edges = [];
  let acc = r;
  QUOTE_COLS.forEach((c) => { edges.push(acc); acc -= c.f * w; });
  QUOTE_COLS.forEach((c, i) => T(c.label, edges[i] - 12 * s, cy + rowH / 2, 10.5, C.navy, true, RIGHT));

  let ry = cy + rowH;
  for (let i = 0; i < QUOTES.length; i++) {
    if (ry + rowH > y + h + 2 * s) break;
    const q = QUOTES[i];
    const id = 'qr-' + i;
    const isIn = i < loaded;
    const appear = isIn ? 1 : 0.45;
    if (i % 2 === 1) panel(x + 1, ry, w - 2, rowH, 0, '#FBFAF8');
    if (isHov(id)) panel(x + 1, ry, w - 2, rowH, 0, 'rgba(175,163,255,0.12)');
    stroke(C.border);
    line(x + 1, ry, r - 1, ry);
    noStroke();
    const ym = ry + rowH / 2;

    drawingContext.save();
    drawingContext.globalAlpha *= appear;
    // checkbox
    const cbx = edges[0] - 12 * s - 16 * s;
    panel(cbx, ym - 8 * s, 16 * s, 16 * s, 4 * s, checked[i] ? C.violet : C.bg, checked[i] ? null : '#B9B5C6');
    if (checked[i]) icon('check', cbx + 8 * s, ym, 10 * s, C.bg);
    // company badge and name
    panel(edges[1] - 12 * s - 20 * s, ym - 10 * s, 20 * s, 20 * s, 5 * s, C.lilacBg);
    T(q.co, edges[1] - 22 * s, ym, 10.5, C.violet, true, CENTER);
    T('חברה ' + q.co + '׳', edges[1] - 40 * s, ym, 11.5, C.navy, true, RIGHT);
    T(q.plan, edges[2] - 12 * s, ym, 11.5, C.navy, false, RIGHT);
    drawingContext.restore();

    if (isIn) {
      T(ils(q.comp), edges[3] - 12 * s, ym, 11.5, C.navy, false, RIGHT);
      T(ils(q.mand), edges[4] - 12 * s, ym, 11.5, C.navy, false, RIGHT);
      const total = ils(q.comp + q.mand);
      if (i === 0 && allIn) {
        textSize(11.5 * s);
        textStyle(BOLD);
        const tw = textWidth(total) + 16 * s;
        panel(edges[5] - 6 * s - tw, ym - 11 * s, tw, 22 * s, 6 * s, C.gold);
        T(total, edges[5] - 14 * s, ym, 11.5, C.navy, true, RIGHT);
      } else {
        T(total, edges[5] - 12 * s, ym, 11.5, C.navy, true, RIGHT);
      }
      T(q.code, edges[6] - 12 * s, ym, 11.5, C.navy, false, RIGHT);
      T(q.note, edges[7] - 12 * s, ym, 11, C.text, false, RIGHT);
      icon('chevron', edges[8] - 22 * s, ym, 9 * s, C.navy);
    } else {
      // shimmer while waiting for this insurer's price
      const sh = 0.5 + 0.5 * sin(now * 0.01 - i);
      fill(lerpColor(color('#ECEAF2'), color('#F6F5FA'), sh));
      for (let c = 3; c <= 6; c++) rect(edges[c] - 12 * s - QUOTE_COLS[c].f * w * 0.55, ym - 4 * s, QUOTE_COLS[c].f * w * 0.55, 8 * s, 4 * s);
    }
    addTarget(id, x, ry, w, rowH, () => { checked[i] = !checked[i]; pausedUntil = millis() + 6000; });
    ry += rowH;
  }
}

// --- STEP 3: THE QUOTE FOR THE CLIENT ---
function drawOffer(x, y, w, h, now, live) {
  const r = x + w;
  const t = live ? now - stepStart : 99999;

  T('הצעת ביטוח למבוטח', r, y + 18 * s, 20, C.navy, true, RIGHT);
  textSize(11.5 * s);
  textStyle(BOLD);
  const sendW = textWidth('שליחה למבוטח') + 34 * s;
  if (live && sentAt < 0) pulse(x, y + 2 * s, sendW, 32 * s, now);
  button('o-send', x + sendW, y + 2 * s, 'שליחה למבוטח', 'gold', () => { sentAt = millis(); pausedUntil = millis() + 5000; lastChange = millis() - STEPS[2].dwell + 3200; });
  button('o-cancel', x + sendW + 10 * s + textWidth('ביטול') + 34 * s, y + 2 * s, 'ביטול', 'outline', () => goTo(1, true));

  // Sales stepper
  let cy = y + 50 * s;
  const sh = 52 * s;
  panel(x, cy, w, sh, 10 * s, C.page, C.border);
  const stages = ['ליד', 'פגישה', 'הצעה', 'פוליסה'];
  const doneUpTo = sentAt >= 0 ? 3 : 2; // the quote stage turns done once it is sent
  const seg = (w - 60 * s) / stages.length;
  const grow = easeOutExpo(constrain((t - 300) / 900, 0, 1));
  stages.forEach((st, i) => {
    const xr = r - 30 * s - i * seg;
    const done = i < doneUpTo;
    const current = i === doneUpTo;
    const dot = 24 * s;
    panel(xr - dot, cy + sh / 2 - dot / 2, dot, dot, dot / 2, done ? C.lilacBg : C.bg, done ? null : (current ? C.violet : '#C9C5D6'));
    if (done) icon('check', xr - dot / 2, cy + sh / 2, 11 * s, C.violet);
    else T(String(i + 1), xr - dot / 2, cy + sh / 2, 11, current ? C.violet : C.faint, true, CENTER);
    T(st, xr - dot - 8 * s, cy + sh / 2, 12.5, done || current ? C.navy : C.faint, true, RIGHT);
    if (i < stages.length - 1) {
      textSize(12.5 * s);
      textStyle(BOLD);
      const lx1 = xr - dot - 18 * s - textWidth(st);
      const lx0 = r - 30 * s - (i + 1) * seg + 10 * s;
      stroke('#D9D5E4');
      strokeWeight(2 * s);
      line(lx0, cy + sh / 2, lx1, cy + sh / 2);
      if (i < doneUpTo - 1 || (i === doneUpTo - 1)) {
        stroke(C.violet);
        const k = i === doneUpTo - 1 ? grow : 1;
        line(lx1 - (lx1 - lx0) * k, cy + sh / 2, lx1, cy + sh / 2);
      }
      noStroke();
    }
  });
  cy += sh + 18 * s;

  // Form (inline-end)
  const formW = w * 0.27;
  const fx = r - formW;
  const bottom = y + h;
  panel(fx, cy, formW, bottom - cy + 20 * s, 10 * s, C.page, C.border);
  T('פרטים', r - 18 * s, cy + 24 * s, 13, C.navy, true, RIGHT);
  const inputs = [['אל', 'משה לוי'], ['מאת', 'סוכנות לדוגמה'], ['נושא', 'הצעת ביטוח רכב']];
  let iy = cy + 46 * s;
  const iw = formW - 36 * s;
  inputs.forEach((inp, i) => {
    T(inp[0], r - 18 * s, iy, 10, C.faint, false, RIGHT);
    panel(fx + 18 * s, iy + 10 * s, iw, 32 * s, 7 * s, C.bg, '#D6D2E2');
    T(inp[1], r - 30 * s, iy + 26 * s, 11.5, C.navy, false, RIGHT, iw - 40 * s);
    if (i === 1) icon('chevron', fx + 34 * s, iy + 26 * s, 9 * s, C.navy);
    iy += 60 * s;
  });
  if (iy + 90 * s < bottom) {
    T('הערות', r - 18 * s, iy, 10, C.faint, false, RIGHT);
    panel(fx + 18 * s, iy + 10 * s, iw, 64 * s, 7 * s, C.bg, '#D6D2E2');
    T('אפשר להוסיף הערה למבוטח', r - 30 * s, iy + 28 * s, 11, C.faint, false, RIGHT, iw - 24 * s);
    iy += 88 * s;
  }
  if (iy + 50 * s < bottom) {
    T('קובץ מצורף', r - 18 * s, iy, 10, C.faint, false, RIGHT);
    panel(fx + 18 * s, iy + 10 * s, iw, 32 * s, 7 * s, C.lilacBg);
    icon('doc', r - 34 * s, iy + 26 * s, 12 * s, C.violet);
    T('הצעת מחיר PDF', r - 48 * s, iy + 26 * s, 11.5, C.navy, true, RIGHT, iw - 50 * s);
  }

  // The quote card (inline-start), on a lilac tray
  const ox = x;
  const ow = w - formW - 16 * s;
  panel(ox, cy, ow, bottom - cy + 20 * s, 12 * s, C.lilacBg);
  const cx0 = ox + 18 * s;
  const cw = ow - 36 * s;
  const cr = cx0 + cw;
  panel(cx0, cy + 14 * s, cw, bottom - cy + 10 * s, 10 * s, C.bg);
  let oy = cy + 38 * s;
  T('הצעת ביטוח רכב', cr - 22 * s, oy, 15, C.navy, true, RIGHT);
  icon('shield', cx0 + 34 * s, oy, 14 * s, C.violet);
  T('סוכנות לדוגמה', cx0 + 48 * s, oy, 11.5, C.navy, true, LEFT);
  oy += 22 * s;

  // Three amounts: comprehensive, compulsory, total (the cheapest quote from step 2)
  const kg = 10 * s;
  const kw = (cw - 44 * s - kg * 2) / 3;
  const amounts = [['מקיף', ils(6360)], ['חובה', ils(1999)], ['סה״כ לתשלום', ils(8359)]];
  amounts.forEach((a, i) => {
    const kx = cr - 22 * s - (i + 1) * kw - i * kg;
    const last = i === 2;
    panel(kx, oy, kw, 54 * s, 8 * s, last ? C.gold : C.page);
    T(a[0], kx + kw - 14 * s, oy + 17 * s, 10, last ? C.navy : C.faint, false, RIGHT);
    T(a[1], kx + kw - 14 * s, oy + 37 * s, 16, C.navy, true, RIGHT);
  });
  oy += 70 * s;

  const colW = (cw - 44 * s) / 4;
  for (let si = 0; si < OFFER_SECTIONS.length; si++) {
    const sec = OFFER_SECTIONS[si];
    if (oy + 52 * s > bottom) break;
    const rv = easeOutExpo(constrain((t - 200 - si * 160) / 600, 0, 1));
    drawingContext.save();
    drawingContext.globalAlpha *= live ? rv : 1;
    T(sec.title, cr - 22 * s, oy + 6 * s, 12.5, C.navy, true, RIGHT);
    sec.items.forEach((it, i) => field(cr - 22 * s - i * colW, oy + 26 * s, it[0], it[1], colW - 12 * s));
    drawingContext.restore();
    oy += 64 * s;
    if (si < OFFER_SECTIONS.length - 1) {
      stroke(C.border);
      line(cx0 + 22 * s, oy - 10 * s, cr - 22 * s, oy - 10 * s);
      noStroke();
    }
  }

}

// --- SENT: what the client receives, over a dimmed window (owner, 30/12/2026) ---
// The three chosen quotes of step 2 (the cheapest one in gold), in a white card over a translucent navy layer.
function drawSent(x, y, w, h) {
  const k = easeOutExpo(constrain((millis() - sentAt) / 600, 0, 1));
  drawingContext.save();
  drawingContext.globalAlpha *= k;
  noStroke();
  fill(26, 20, 64, 150); // navy at about 60%
  rect(x, y, w, h);

  // The card is drawn about 1.4 times the window's scale, so it reads as the focus (s is restored at the end)
  const s0 = s;
  s = min(s0 * 1.4, w / 820);
  const pad = 34 * s;
  const cw = min(w - 60 * s0, 760 * s);
  const tileH = 96 * s;
  const ch = pad + 24 * s + 22 * s + 1 + 22 * s + 18 * s + 24 * s + tileH + pad;
  const cx = x + (w - cw) / 2;
  const cy = y + (h - ch) / 2 + (1 - k) * 18 * s;
  const r = cx + cw - pad;
  panel(cx, cy, cw, ch, 20 * s, C.bg);

  let yy = cy + pad + 12 * s;
  T('הצעות הביטוח שלך מוכנות', r, yy, 19, C.navy, true, RIGHT);
  textSize(10 * s);
  textStyle(BOLD);
  chip('נשלחת אוטומטית', cx + pad + textWidth('נשלחת אוטומטית') + 18 * s, yy, C.lilacBg, C.navy);
  yy += 12 * s + 22 * s;
  stroke(C.border);
  strokeWeight(1);
  line(cx + pad, yy, r, yy);
  noStroke();
  yy += 22 * s + 9 * s;
  T('ריכזנו עבורך את שלוש ההצעות שנבחרו לביטוח חובה + מקיף.', r, yy, 12.5, C.text, false, RIGHT, cw - pad * 2);
  yy += 9 * s + 24 * s;

  const gap = 12 * s;
  const tw = (cw - pad * 2 - gap * 2) / 3;
  [0, 1, 3].forEach((qi, i) => {
    const q = QUOTES[qi];
    const tx = r - (i + 1) * tw - i * gap;
    const kt = easeOutExpo(constrain((millis() - sentAt - 250 - i * 120) / 500, 0, 1));
    drawingContext.save();
    drawingContext.globalAlpha *= kt;
    const ty = yy + (1 - kt) * 10 * s;
    panel(tx, ty, tw, tileH, 16 * s, i === 0 ? C.gold : '#F1F0F6');
    T('חברה ' + q.co + '׳ • ' + q.plan, tx + tw - 20 * s, ty + 32 * s, 12.5, C.navy, true, RIGHT, tw - 40 * s);
    T(ils(q.comp + q.mand), tx + tw - 20 * s, ty + 64 * s, 22, C.navy, true, RIGHT, tw - 40 * s);
    drawingContext.restore();
  });
  s = s0;
  drawingContext.restore();
}

// --- INTERACTION ---
function updateHover() {
  hovered = null;
  for (let i = targets.length - 1; i >= 0; i--) {
    const t = targets[i];
    if (mouseX >= t.x && mouseX <= t.x + t.w && mouseY >= t.y && mouseY <= t.y + t.h) {
      hovered = t.id;
      cursor(t.action ? HAND : ARROW);
      return;
    }
  }
  cursor(ARROW);
}

function mouseClicked() {
  for (let i = targets.length - 1; i >= 0; i--) {
    const t = targets[i];
    if (t.action && mouseX >= t.x && mouseX <= t.x + t.w && mouseY >= t.y && mouseY <= t.y + t.h) {
      t.action();
      return;
    }
  }
}
