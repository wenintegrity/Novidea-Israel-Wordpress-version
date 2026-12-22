# Design review: spacing and presentation, live site (22/12/2026)

Reviewer: Design agent. Scope: https://novidea.co.il, every page except `/contact` (kept as is).
Source: full-page screenshots, desktop 1440 px (shown scaled to 1000 px) and mobile 375 px,
`<scratchpad>\review\<slug>-<viewport>-<n>.jpg`, plus the block CSS and markup in the repo.
Positions such as "y≈500" are in the screenshot's own pixels.

Priorities: **P1** clearly broken or ugly, **P2** noticeable, **P3** polish.
All fixes use existing tokens (`tokens.css`) and logical properties, and stay on Bootstrap 5.3.9.
No new tokens are needed.

---

## 1. Verdict on today's changes

- **New hero and page header (§10.6, §10.19):** these work on desktop. Text and picture are vertically centred, the right edge
  of the text lines up with every section heading below it, and the glow reads as brand without the old panel. Two
  problems remain: the white gap under the page header when the next section is also white (D1), and small, hard-to-read
  callouts on mobile (D6).
- **`tint` section under the header:**
  - **/platform:** works well. The pale yellow band holds the three white "pain" cards (platform-desktop-1, y≈480–890).
  - **/capabilities:** works. The white demo card stands out clearly on the tint (capabilities-desktop-1, y≈390–1060).
  - **/ai:** doesn't work. The tint text section is followed straight away by a `subtle` (pale grey) text section. Two pale,
    text-only bands of almost the same weight sit one after the other, so they look like a colour mistake rather than a
    separation (ai-desktop-1, y≈380–1000). Fix: change the surfaces (S1).

---

## 2. CSS fixes (for Code; Design approves the values given here)

### P1

**D1. Double white gap between the page header and a white first section.** Pages: /why-novidea, /israel, /privacy (any
page whose first block has `surface: light`). Desktop and mobile.
- **What's wrong:** the page header's bottom padding (48 px) plus the section's top padding (`--section-pad`, 96 px on
  desktop) leaves about 144 px of empty white. The cards look detached from the header.
  - why-novidea-desktop-1, y≈340–450.
  - israel-desktop-1, y≈330–445.
  - privacy-desktop-1, y≈175–275: the worst case. The date line floats far above "1. כללי".
  - Mobile: why-novidea-mobile-1, y≈360–445; israel-mobile-1, y≈560–640.
- **Fix** (`wp-content/themes/novidea-israel/assets/css/brand.css`, Layout helpers, after `.section`):
  ```css
  /* A white section right after the white hero or page header continues it: no second top padding */
  :is(.hero, .page-header) + .section.surface-light { padding-block-start: var(--space-4); }
  ```
  - Result: about 64 px between the header and the first cards on desktop, 64 px on mobile.
  - Pages where the next section is tint, subtle or navy are not affected.

**D2. Interactive demo overflows at 375 px.** Page: /capabilities. Mobile.
- **What's wrong:** the `product-flow` sketch is clipped on both sides (capabilities-mobile-1, y≈570–930).
  - The title "ניהול לקוחות ותקשורת חכמה במקום אחד" and the tabs are cut off.
  - The email body text runs out of the frame.
  - The "שלח הודעה" button sits on top of the "תגובה בעזרת AI" button.
- **Fix (Code, sketch and embed):** below 768 px, scale the whole sketch to the frame's width (draw it at its design size
  and scale it uniformly to fit) instead of reflowing it. If that can't be done, show a still picture under `md` and mount
  the demo from `md` up (`docs/interactive-embeds.md`).
- In `blocks/interactive/style.css`, `.nv-interactive__frame--product-flow { min-block-size: 460px; }` is a raw pixel
  value. Change `460px` to `28.75rem`.

### P2

**D3. Text-only sections have lines that are too long.** Pages: /ai (both text sections and the navy one),
/platform and /solution (navy "Single Source of Truth" sections). Desktop.
- **What's wrong:** a text block without media gets `col-lg-9`, so paragraphs run about 950 px wide (about 100 Hebrew
  characters per line).
  - ai-desktop-1, y≈520–590 and y≈835–925.
  - solution-desktop-1, y≈515–555.
  - platform-desktop-1, y≈1030–1090.
- **Fix** (`blocks/text/style.css`): the heading keeps the full column; only the paragraphs get the measure.
  ```css
  .nv-text__body p { max-inline-size: var(--measure); }
  ```

**D4. Orphaned last words in section headings.** Pages: /capabilities, /ai, /platform, home (mobile).
- **What's wrong:** the last word or two of a heading drops to a line of its own.
  - capabilities-desktop-1, y≈1140–1175: "לשוק הישראלי" alone on line 2. On mobile it's "הישראלי" alone.
  - ai-desktop-1, y≈745–780: "תשובה מהתיק".
  - platform-mobile-2, y≈2270: "בישראל".
  - home-mobile-1, y≈1700: "נובידאה".
- **Fix** (`brand.css`, Typography), the same treatment the hero and page header titles already have:
  ```css
  h2, .h2, .feature__title, .link-card__title { text-wrap: balance; }
  ```
  - This is progressive: browsers without support ignore it.
  - Also see the shorter headings for Content in C5.

**D5. Lead banner title too close to its text.** All pages with the yellow banner. Desktop and mobile.
- **What's wrong:** the h2 sits on top of the paragraph with only Bootstrap's default 0.5 rem between them
  (home-desktop-2, y≈515–560).
- **Fix** (`layout.css`, Lead banner): `.lead-cta h2 { margin-block-end: var(--space-3); }`.

**D6. Hero and page-header callouts can't be read on mobile.** All pages with a picture. Mobile.
- **What's wrong:** the product picture shrinks to about 343 px wide, so the floating callout cards baked into it
  ("חיוב פוליסות…", "NOVI עוזר AI…") come out at about 7 px text (home-mobile-1, y≈400–540; platform, capabilities and ai
  look the same).
- **Fix:** a CSS-only fix gains too little: a bleed to the screen edge adds about 24 px. The fix is art direction instead.
  - **Asset request:** for each page, a mobile crop of the same picture, about 750×600 px, with the screen cropped tighter
    and the callouts at least 2× larger. Take it from the existing image folders, or ask marketing.
  - **Code:** serve the crop with a `<picture>` `<source media="(max-width: 575.98px)">`.
  - Until the crops exist, keep the current pictures as they are. They're decorative, and the copy carries the message.

### P3

**D7. Muddy grey-on-yellow cards on mobile in `tint` sections.** Page: /platform. Mobile.
- **What's wrong:** on mobile every second card in the tint section becomes navy-50, a grey card on pale yellow
  (platform-mobile-1, y≈1040–1200).
- **Fix** (`blocks/features/style.css`): in `.nv-features.surface-tint`, change `--card-b: var(--color-navy-50)` to
  `--card-b: var(--color-white)`. All cards on tint become white.
- Desktop doesn't change: there the three cards fill one row and are already all white.

**D8. Same-surface guard.** All pages. Not visible today, but one surface change in wp-admin would cause it.
- **Fix** (`brand.css`): when two sections with the same surface touch, the second drops its top padding, so editors can't
  create a 192 px gap:
  ```css
  .section.surface-light + .section.surface-light,
  .section.surface-subtle + .section.surface-subtle,
  .section.surface-tint + .section.surface-tint,
  .section.surface-navy + .section.surface-navy { padding-block-start: 0; }
  ```

**D9. Location card leaves half the row empty on desktop.** Page: /israel. Desktop.
- **What's wrong:** the card stops at `max-inline-size: 48rem` and the left half of the section is empty
  (israel-desktop-1, y≈830–1045).
- **Fix** (Code, `blocks/location/render.php` and `style.css`): from `lg` up, a two-column layout, with the section header
  in 4 columns at the inline-start and the card in 8 columns. Drop the `48rem` cap at `lg`.

**D10. Empty space under the quote on mobile.** Page: /platform. Mobile.
- **What's wrong:** the slides share the height of the tallest quote, which leaves about 120 px of empty navy above the
  controls (platform-mobile-3, y≈560–680). This is by design: it stops the layout jumping between quotes.
- **Fix:** none in CSS. See C7: quotes of similar length fix it.

---

## 3. Per-page block settings (content edits in wp-admin, not CSS)

**S1. /ai: surfaces.** Current order after the page header: tint (text) → subtle (text) → light (interactive) →
subtle (features) → navy → yellow banner. Change it to:

| Block | Surface now | Surface after the change |
|---|---|---|
| Text "AI טוב מתחיל בנתונים טובים" | tint | tint (no change) |
| Text "הכירו את Novi Assistant…" | subtle | **light** |
| Interactive "ראו את Novi Assistant בפעולה" | light | **subtle** |
| Features "מה זה נותן לצוות שלכם…" | subtle | **light** (cards become navy-50 / yellow-50) |

The page then alternates white, tint, white, grey, white, navy and yellow, with no two pale bands touching.

**S2. /solution: feature grid.** The block has 7 cards in 2 columns, so the last card sits alone (solution-desktop-1,
y≈1270–1410). Keep `columns: 2` and reduce the cards to 6 (see C3). Don't switch to 3 columns: 7 cards would still
leave a card alone.

**S3. /capabilities: feature grid.** It has 14 cards in 3 columns, so the last row has 2 cards (capabilities-desktop-2,
y≈650–810). With C2 it becomes 12 cards, 4 full rows. Keep `columns: 3`.

---

## 4. Content issues (for the Content agent)

Suggested headings are options only.

**P1**

- **C1. /privacy:**
  - The policy lists **"Vercel: אחסון האתר"** as a processor. The site no longer runs on Vercel, so the hosting provider
    must be updated (privacy-desktop-1, y≈1100).
  - The `[לעדכון: שם החברה הרשום ומספר ח.פ.]` placeholder is visible on the live domain (y≈320).
  - Both are legal accuracy issues on a public site: they need legal input before the next release.

**P2**

- **C2. /capabilities: duplicate card.** "ממשקים למסלקה הפנסיונית" (first row) and "מסלקה פנסיונית והר הביטוח" (last
  card) say the same thing. Remove one card and merge or cut one more (for example fold "דוחות חודשיים" into
  "דשבורדים"), so 12 cards remain.
  - Also remove the full stop at the end of the card title "קליטת פרודוקציה אלמנטרי ופרט.".
- **C3. /solution: 7 cards.** Merge "Open API" and "אינטגרציות" into one card ("Open API ואינטגרציות"), which leaves 6.
  - The feature section after the navy band has **no heading**, so the cards start cold. Add a title, for example
    "מה בפלטפורמה".
- **C4. /platform and /solution repeat each other.** Both have a navy "Single Source of Truth" section and a
  "lead to policy, pension clearing house…" card grid. **Structure** should decide the role of each page, or merge them.
  Until then, at least word the two navy sections differently.
- **C5. Long headings** (options for the headings in D4):
  - /capabilities h2 "בנובידאה תמצאו מגוון מודולים ויכולות המותאמים לשוק הישראלי" → "מודולים שנבנו לשוק הישראלי".
  - /ai h2 "הכירו את Novi Assistant: שואלים את המערכת, מקבלים תשובה מהתיק" → "Novi Assistant: שואלים, ומקבלים תשובה מהתיק".
  - /capabilities h1 (four ideas in one) → "יכולות ליבה לכל צוות בסוכנות", with the list "מכירה, תפעול, שירות וניהול" moved
    into the intro.
- **C6. /why-novidea: walls of text in the cards.** The bodies run 4 to 5 lines on desktop and 7 to 9 on mobile
  (why-novidea-mobile-1). Cut each to about 25 words, at most 2 lines on desktop, and move detail such as the ISO and SOC
  list to one line.
- **C7. Quote attribution (/platform).** The role is in English ("Howden Israel • Managing Director") under a Hebrew quote.
  Use Hebrew, with company names in Latin script, for example "מנכ״ל, Howden Israel".
  - Keep the quotes similar in length (D10).
- **C8. Footer "על נובידאה" (Customizer, every page).** There's a typo, "CRM חזק.:", with a stray full stop before the
  colon.
- **C9. Home:**
  - The text and video section has no heading. It opens straight into a paragraph (home-desktop-1, y≈540). Add a title,
    for example "המהפכה הדיגיטלית בשוק הביטוח".
  - The link cards section also has no heading (home-desktop-2, y≈90). That's optional, for example "גלו עוד".

**P3**

- **C10. /israel: page header intro.** Both paragraphs are missing their final full stop.
- **C11. Home interactive section.** On desktop the title column holds only the title next to a large demo, so it looks
  empty (home-desktop-1, y≈1100–1180). A one-line intro under the title would balance it. The block has no intro field:
  that needs **Structure**, a new optional `intro` attribute with a default, which is safe under §4.7.
- **C12. /platform hero picture.** It's a rectangular stock photo, while every other hero and page header uses a
  transparent product screenshot on the glow, so the glow doesn't show and the page looks different from the others
  (platform-desktop-1, y≈100–410). This is an owner decision: replace it with a product picture from the image folders,
  or keep it on purpose.

---

## 5. Not changed

- `docs/design-system.md` is not changed yet. Once D1, D3, D4 and D8 are implemented, Design will add the
  "header followed by white" and "same-surface" spacing rules to §3.3 and §10.19, and "paragraph measure in text sections"
  to §10.7.
- `/contact`: not reviewed, as asked.
- The demo frames on home and /ai are blank in the screenshots. This is expected: they mount lazily, so it's not a finding.
