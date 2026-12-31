# Novidea design instructions (final, 31/12/2026)

**For:** designers and developers of the English Novidea sites: Novidea 2027 and Docomotion.
**Source:** novidea.co.il, as tuned with the owner up to 31/12/2026. Every value here is live there.
**Replaces:** `design-elements.md` and `parallax-journey.md` (both still valid, but this file is complete and comes first).

novidea.co.il is a Hebrew, right-to-left (RTL) site. Your sites are English and left-to-right (LTR). All the CSS uses logical properties (`inline-start`, `block-end`), so it carries over unchanged. Where a value has to change for English, this file says so in a **For English** note. Examples use English text.

---

## 1. The design line in one paragraph

Light, flat and quiet. White cards with large rounded corners and a **thin lilac edge** sit on a light grey or white page. Inside a card, pictures of the product sit on a light grey panel with white rows and tiles. Deep indigo is for text and for "selected". Green means "done". Lilac means "on" and is used for accents. Gold is for the main call to action only. Nothing bounces: motion is short and eased, and it plays on hover, once in view, or once only. With "reduce motion" turned on, everything shows in its final state.

---

## 2. Tokens

Components use tokens only, never raw hex values or pixel sizes.

### 2.1 Colour

| Token | Value | Use | Contrast |
|---|---|---|---|
| `--color-navy` | `#1a1440` deep indigo | text, headings, "selected", dark sections | 16:1 on white |
| `--color-yellow` | `#f5c131` gold | the main button ("Book a demo"), one per screen; the active step number | indigo text 10.3:1; **never white text** (1.7:1) |
| `--color-yellow-600` | `#dfa91f` | gold button hover | indigo text 8.2:1 |
| `--color-red` | `#c23f3f` brick red | primary button, the short bar under titles, errors | white text 5.2:1 |
| `--color-red-800` | `#a83434` | red button hover | white text 6.6:1 |
| `--color-green` | `#1f7a4d` | done, connected, positive change | white text 5.4:1 |
| `--color-violet` | `#4f3fb8` | links on light backgrounds | 7.7:1 on white |
| `--color-lilac` | `#afa3ff` | "on" switches, accents, links on indigo | indigo text only |
| `--color-lilac-100` | `#eeebff` | highlighted cards | |
| `--color-lilac-50` | `#f5f4fa` | the light lilac section band | indigo text 16:1 |
| `--color-lilac-200` | `#ddd8ea` | empty progress tracks | |
| `--color-coral` | `#ff7a5c` | chart series, negative change, the start of a progress bar | **never text** |
| `--color-page` | `#f7f7f7` | page background (cards stay white) | |
| `--color-grey-700` | `#55565f` | secondary text | 7.3:1 on white |
| `--color-grey-100` | `#ecedee` | hairlines inside visuals | |
| `--color-grey-50` | `#f4f4f5` | the panel behind a visual, the journey stage | |
| `--color-navy-200` | `#dcd8e6` | borders, joining lines | |
| `--color-navy-muted` | `#c4bfd9` | secondary text on indigo | 9.7:1 |
| `--card-edge` | `color-mix(in oklab, var(--color-lilac) 55%, white)` ≈ `#d3cbff` | **the thin lilac line round every card** | |

Illustration-only colours (one drawn landscape, never text): `--color-sky-bright #1a9be6`, `--color-sky-light #9ad7f7`, `--color-mountain-far #c6d6f2`, `--color-mountain #9e9cc8`, `--color-hill #8cc57a`, `--color-hill-dark #5d9c57`, `--color-lake #4fb0ea`, `--color-pine #2e6a47`.

### 2.2 Type

| Token | English value |
|---|---|
| fonts | body `Poppins`, headings `Campton` (falls back to Poppins), self-hosted |
| `--text-display` | `clamp(2.25rem, 1.81rem + 1.878vw, 3.5rem)`, line-height 1.1, tracking -0.04em |
| `--text-h1` | `clamp(2rem, 1.648rem + 1.502vw, 3rem)`, 1.15 |
| `--text-h2` | `clamp(1.625rem, 1.405rem + 0.939vw, 2.25rem)`, 1.2 |
| `--text-h3` | `clamp(1.25rem, 1.162rem + 0.376vw, 1.5rem)`, 1.3 |
| `--text-h4` | 1.25rem, 1.4 |
| `--text-body` | 1.125rem (18px), line-height 1.6. One paragraph size everywhere (the lead is the same size) |
| `--text-button` | 1rem |
| `--text-sm` / `--text-xs` | 0.875rem / 0.75rem |

- Headings are semibold (600) with tight tracking (`-0.025em`). The section title gets `-0.03em`.
- `h2` and card titles use `text-wrap: balance`. Paragraphs use `text-wrap: pretty`, so a line never ends with one lone word.
- Eyebrow (small label above a title): 0.75rem, 600, uppercase, 0.1em tracking, grey-700. Uppercase comes from CSS, never typed in content.
- **Section title accent:** a short brick-red bar under the title, 2.5rem × 3px, 1.25rem below it (`.title-accent::after`). It's decorative.
- The Hebrew site uses 19px body text, 1.7 line-height and looser headings. That's the RTL setting only.

### 2.3 Space, shape and motion

| Token | Value | Use |
|---|---|---|
| `--space-1 … --space-24` | 4px base: 0.25, 0.5, 0.75, 1, 1.25, 1.5, 2, 2.5, 3, 4, 6rem | all spacing |
| `--section-pad` | `clamp(3.5rem, 1.25rem + 5.6vw, 7.5rem)` | top and bottom of every section: 56px on phones, about 105px at 1400px |
| `--measure` | `48ch` Hebrew; **For English, use `62ch`** | the longest line of running text (see §4) |
| `--radius-card-lg` | 2.25rem (36px) | every content card |
| `--card-pad` | `clamp(1.75rem, 3vw, 2.5rem)` | inner space of every content card |
| `--radius-card` | 0.75rem (12px) | rows, tiles, inner panels, notices, demo backdrops |
| `--radius-inner` | 0.5rem | chips, icon squares |
| `--radius-sm` | 2px | buttons, nav links (nearly square, on purpose) |
| `--border-thin` | 1px | every edge |
| `--shadow-sm` | `0 1px 2px rgb(26 20 64 / .08)` | rows and tiles |
| `--duration-fast` / `--duration-base` | 120ms / 200ms | colour and border transitions |
| `--ease-out` | `cubic-bezier(.2, .8, .2, 1)` | default ease |
| story ease | `cubic-bezier(.22, 1, .36, 1)` | entrances in visuals and the journey |

Breakpoints follow Bootstrap 5.3: md 768px, lg 992px, xl 1200px, xxl 1400px. The container is Bootstrap's `.container` (1320px max), so content runs from x 72 to 1368 at 1440 wide.

---

## 3. Page layout

### 3.1 Sections and bands
- Each section: `padding-block: var(--section-pad)`, then a `.container`.
- **Surfaces** set the background and the colours inside:

  | Class | Background | Notes |
  |---|---|---|
  | `surface-light` | `--color-page` grey | the default band |
  | `surface-subtle` | white | alternates with light |
  | `surface-lilac` | `--color-lilac-50` | behind bento cards |
  | `surface-navy` | indigo | white text, gold focus ring, lilac links; cards keep their own dark style |
  | `surface-tint` / `surface-sky` | soft gold / lilac | available, rarely used |
- Neighbouring sections alternate grey and white, so each band reads on its own. When two touching sections share a surface, the second drops its top padding, so they read as one.
- Section header: eyebrow (optional), title with the red accent bar, then intro text capped at `--measure`. 2rem below the header.
- `body { overflow-x: clip }` (`clip`, not `hidden`, keeps the sticky header working). No section may scroll sideways at 390px.

### 3.2 Header
- Sticky, 4.5rem tall on phones, 6rem from 992px. Logo at 44px. Menu links `--text-sm`, current page marked with `aria-current="page"`.
- On the home page, which has the only dark hero, the header turns dark too (white wordmark, gold focus ring).
- Menu actions: one gold "Book a demo" button.

### 3.3 Dark hero (home) and light page header (inner pages)

**Only the home page has a dark hero** (owner, 31/12/2026).

**Home:**
- Background `#120d33` (one step deeper than indigo), with two corner lights:
  ```css
  background-image:
    radial-gradient(60% 100% at 100% 0%, rgb(245 193 49 / .26), transparent 75%),  /* gold, top corner above the title */
    radial-gradient(55% 90% at 0% 100%, rgb(96 82 214 / .5), transparent 72%);     /* violet-blue, bottom corner under the picture */
  ```
  **For English:** these corners are physical and follow the Hebrew layout, with the title on the right. Mirror them (`0% 0%` and `100% 100%`) so the gold sits above the title on the left.
- White title. The first words can be gold (`h1 strong`). Lead text `--color-navy-muted`. Eyebrow in gold, h4 size, bold, not uppercase.
- The picture is an HTML/SVG product window with floating callout cards. It has a 3D edge (stacked 1px shadows toward the bottom corner, then a soft dark shadow) and a white slab behind it. It rises in once on load; there's no loop.
- Buttons on dark: gold fill (main), plus gold outline with white text (second).

**Inner pages:**
- Light surface: `--color-lilac-50` with the same two corner lights, much softer. Mirror them in English too:
  ```css
  background-image:
    radial-gradient(60% 100% at 100% 0%, rgb(245 193 49 / .16), transparent 75%),   /* gold */
    radial-gradient(55% 90% at 0% 100%, rgb(175 163 255 / .32), transparent 72%);  /* lilac */
  ```
- Indigo title, `--color-grey-700` lead text, violet eyebrow (gold isn't readable on light), indigo focus ring, white site header.
- The picture is the same as on a dark hero, with a lighter shadow (indigo at 16–24% instead of near-black at 35–55%). Use pictures with a transparent or light background.
- Page header: `padding-block: 3rem`, text and picture in a grid. Without a picture, the text is capped at 48rem.
- Load entrance: the text children rise 1rem and fade in, staggered. Only with motion allowed.

### 3.4 Footer
`padding-block: 4rem 2rem`, link columns from 576px, then a legal row 1.5rem below a hairline.

---

## 4. Reading

- Body 18px (English) / 19px (Hebrew), line-height 1.6 / 1.7, secondary text grey-700 (7.3:1).
- **Line length:** cap running text at `--measure` (section intros, text blocks, card text). The aim is about 60–75 characters a line.
  - In Hebrew a letter is about 0.65ch, so 48ch gives 60–65 letters.
  - **For English:** a Latin letter averages about 0.9ch, so use `62ch`. Measure a few real paragraphs after the change.
- Links in running text: violet and underlined (`text-decoration-thickness: from-font`; 2px on hover), so they don't rely on colour alone. Underline offset 0.2em.
- Mixed scripts: wrap Latin product names, numbers, dates and file names in `<bdi>` inside RTL text. English sites need this only for embedded RTL text.

---

## 5. Buttons and focus

- `.btn`: padding 0.75rem 1.5rem, minimum height 3rem, `--text-button`, weight 500, corners 2px, icon gap 0.5rem. Small: 0.5rem 1rem, 2.5rem tall.
- Hover changes colour only, never lifts. Pressed: `scale: .98` (motion allowed only).

  | Button | Look |
  |---|---|
  | `btn-accent` | gold fill, indigo text: "Book a demo", one per screen |
  | `btn-primary` | brick red fill, white text |
  | `btn-outline-primary` | red border and text; filled red on hover |
  | `btn-outline-accent` | on dark: gold border, white text; filled gold on hover |
  | `btn-outline-on-dark` | white border on indigo |
- Focus: `outline: 2px solid var(--focus-ring); outline-offset: 2px`, no glow. The ring is indigo on light surfaces and gold on dark.

---

## 6. Cards: borders, padding, corners

### 6.1 The content card (one card for the whole site)

Used for feature cards, link cards, location and form cards, and the quote card.

```css
.card-like {
  padding: var(--card-pad);                              /* clamp(1.75rem, 3vw, 2.5rem) */
  border: var(--border-thin) solid var(--card-edge);     /* 1px light lilac, ≈ #d3cbff */
  border-radius: var(--radius-card-lg);                  /* 36px */
  background-color: var(--color-white);
}
```

- **Every card has the thin lilac edge on every section background**, including the lilac band. The owner wants the card edges clearly visible (30/12/2026).
- Title `clamp(1.375rem, 1.1rem + .8vw, 1.75rem)`, line-height 1.25, 0.75rem below it. Body in the secondary colour, capped at `--measure`.
- Optional brand icon (64px) above the title. A "Coming soon" badge sits in the top corner opposite the icon, outside the flow, so titles in a row stay aligned.
- **Link cards** (cards that go somewhere): on hover or keyboard focus inside, the edge turns light violet (`color-mix(in oklab, var(--color-violet) 45%, var(--color-navy-200))`) and a faint shadow appears (`0 1px 2px rgb(26 20 64 / .04), 0 8px 24px rgb(26 20 64 / .06)`). The card **never rises**. The whole card is clickable through the title link, and it shows a visible focus ring.
- Cards on an indigo section keep their own dark style.
- **Rows of cards** align to the container, and so does any single wide card above or below them. The home quote card spans the full container width, so its edges line up with the four link cards under it.

### 6.2 Framed panel (a card holding a diagram or mockup)

`.nv-panel > .nv-panel__inner`:
- Outer: white (or the section colour), 1px grey-100 border, 8px padding (the gap), corners = 12px + 8px.
- Inner: grey-50, 1px grey-100 border, 12px corners, padding `clamp(1rem, .4rem + 2.6vw, 2.75rem)`.
- Outer radius = inner radius + gap, so the two corners run parallel.

### 6.3 Frame ring (for elements with their own fill)

Demo backdrops, the journey window, section pictures and videos get the framed look without extra markup, as two spread shadows:
```css
box-shadow:
  0 0 0 var(--nv-frame-gap) var(--nv-frame-gap-color),             /* 8px in the section colour */
  0 0 0 calc(var(--nv-frame-gap) + 1px) var(--nv-frame-line);       /* then a 1px grey-100 line */
```
Set the gap colour per surface (page grey, white, lilac-50, indigo). On indigo the line is `rgb(255 255 255 / .16)`. Heroes don't get a frame.

---

## 7. Bento grid with live visuals

### 7.1 Grid
- 1 column on phones. 2 columns from 768px, with every sixth card full width.
- From 992px, 12 columns: 7 + 5, then 4 + 4 + 4, then 12, repeating. Gap 1.25rem.
- Card: title and text on top, the visual at the bottom, at least 32px below the text. A full-width card puts the text beside the visual (2 columns, gap 3.5rem).

### 7.2 The visual panel
- `.fv`: grey-50, 1.125rem corners, an inset 1px grey-100 line, 1rem padding on all sides.
- Inside, white rows and tiles: 12px corners, an inset hairline, a 1px soft shadow, text 15px semibold indigo. Rows have 1.5rem start padding.
- Icon chip: 24px, white with a hairline, 8px corners, a 16px indigo line icon.
- Status pill: 13px semibold, padding 2px 8px, fully round. Done = green text with ✓.
- **Gotcha:** list visuals that also carry Bootstrap's `.list-unstyled` lose their start padding. Put it back with `.fv.list-unstyled { padding-inline-start: 1rem }`.

### 7.3 The six visuals

| Card | Look | Motion |
|---|---|---|
| **Dashboard / BI** | Two chips ("This month" with a calendar icon, "Filter"). One white strip of 4 cells, each a number, a change pill (↑ green, ↓ coral, 0% grey) and "vs previous period" (2 × 2 on phones). A line chart: 4 series (indigo, green, coral, lilac, 1.6px lines), dashed gridlines, a y-axis 5 / 7.5 / 10 and four dates on the x-axis | only the lines draw, one after another (0.9s each, 0.15s apart) |
| **Open API** | 4 white rows, each with a switch at the end. Rows 1 and 3 on (lilac, knob at the end), 2 and 4 off (grey) | hovering an off row turns it on, and it **stays on** (a script adds `is-on`) |
| **CRM platform** | the whole card is a flat drawn landscape (bright blue sky, mountains, hills, a lake, pines; no logos, no clouds), anchored to the bottom. Title and text sit in a white layer (92% opacity, 24px corners) at the bottom, same type sizes as the other cards | none |
| **Paperless** | a white sheet, a hand-drawn signature, a hairline, then a green pill "Signed and filed" | the signature redraws, then the pill pops, **once only** |
| **BPM** | 3 white rows, "Automate", "Monitor", "Analyze", each a full green bar with a green ✓ | **once in view**, in sequence: row 1's bar fills while its colour runs coral → yellow → green (1.1s), its ✓ pops, then row 2, then row 3 (1.4s per row). The yellow middle stop avoids a muddy brown |
| **Integrations** | 6 white rows (2 columns from 768px, joined by thin lines): link icon chip, name, status pill "✓ Connected" | **once in view**, the last two rows show "Connecting…", then turn "✓ Connected" (at 0.9s and 1.5s) |

### 7.4 Rules for every visual
- **Built in its final state.** Without JavaScript or with "reduce motion", the visual shows finished. CSS animates *from* the start state only inside `@media (prefers-reduced-motion: no-preference)`.
- **Triggers** (one small script, `inview.js`):
  - `data-nv-inview`: plays once in view, on all screens.
  - `data-nv-play`: plays on hover or keyboard focus (`:is(.card:hover, .card:focus-within)`); on touch screens (`(hover: none)`) once in view (20% visible).
  - `data-nv-once`: plays on the first hover or focus only; on touch screens once in view.
- Animate only `opacity`, `transform`/`translate`/`scale`, `stroke-dashoffset` and colours, so card heights never change.
- The visual is decorative (`aria-hidden="true"`): the card text says what it shows. Intermediate states ("Connecting…") are hidden from screen readers.
- Charts stay left to right in RTL too.
- In SVG, count series with a wrapping group (`.fv-series .fv-line:nth-child(n)`), not `nth-of-type`, which counts every path in the SVG.

---

## 8. The scroll journey ("parallax")

A two-column section that tells a five-step process while the visitor scrolls.

### 8.1 Layout
- **Start column** (left in English): title, short intro, five numbered step buttons. **End column:** one product "window" with a short animated scene for the current step.
- From 992px: columns `5fr / 7fr`, gap 4rem, steps vertically centred against the window.
- **Window:** white, 1px `#dcd8e6` border, 12px corners, shadow `0 1px 2px rgb(26 20 64 / .04), 0 12px 32px rgb(26 20 64 / .06)`, plus the frame ring. A top bar holds the step name and three dots (gold, lilac, light indigo).
- **Stage:** grey-50, edge to edge under the bar, a 1px line on top, no corners of its own. Scene cards are centred in one column. Width per scene (`--scene-w`): 28rem by default, 100% for a calendar, 36rem for a two-card scene, 24rem for a workflow.
- **Fixed height:** all five windows share one grid cell, so the tallest sets the height and switching never moves the page. From 992px the stage is at least 23.35rem (the window is 432px at 1024–1920 wide). Every scene must fit.
- **Step buttons:** full-width pill rows with a 2.25rem round number. Current step: grey fill, gold number, bold label and `aria-current="step"`, so colour isn't the only signal.

### 8.2 Parts (every scene uses only these)

| Part | Look |
|---|---|
| Surface | white, 1px `#ecedee`, 12px corners, shadow `0 1px 2px rgb(0 0 0 / .04)` |
| Row | a surface; min height 3rem, padding 0.6rem 1rem, text 15px semibold, gap 0.75rem |
| Card with header | white, 16px corners, hairline; header = icon chip + 15px semibold title; hairline; white body to the edges |
| Icon chip | 24px, 8px corners, white, hairline, 16px indigo line icon |
| Status pill | 13px semibold, 2px 8px, fully round, grey with hairline; done = green text with ✓ |
| Done badge | green circle 20px (16px in lists), white ✓ (stroke 3) |
| **Result pill** | green fill, white 15px semibold text, ✓ at 1em, padding 0.3rem 0.85rem, fully round, as wide as its words, 35px tall, aligned to the column start, 0.75rem extra space above. **One shape for every green confirmation** |
| Selected / best | indigo: a filled day or hour, a 1px ring on the card in progress, a 1.5px ring on the best item |
| Joining line | 1px `#dcd8e6`, from the item above |

Rules: no dark panels inside scenes (indigo marks only the selected item). Gold is never a whole row, only the small "best value" tag and the step number. Cards on the grey stage are fully white. Give text in rows and chips start padding.

### 8.3 Scroll behaviour (vanilla script, deferred, no library)
1. Without the script, all windows show, stacked. With it, the root gets `is-ready` and only the current window shows; windows cross-fade over 350ms with a 0.75rem rise.
2. **Pinned mode** (≥ 992px, motion allowed, and steps plus window fit under the header): the pin becomes `position: sticky`. An empty track after it gives `(steps − 1) × 60vh` of scroll. Progress 0–1 × 5 is the current step. After the last step the page continues.
3. On short laptop screens (1366×657), if only the title doesn't fit, the pin sticks higher: the title slides under the header while the steps and window stay in view.
4. Step buttons: pinned, a click scrolls smoothly to that step; not pinned (phones, reduced motion), a click switches the window.
5. Scroll is listened to only near the section (IntersectionObserver, 200px margin), throttled to one update per frame.
6. Scene animations run on their own timer and restart when their step becomes current. Scrubbing them with the scroll was tried and dropped.

### 8.4 Animation
- Scenes are written in their **final state**. CSS animates from the start state when the window has `is-playing` (added when the section's top passes 60% of the screen, then on every step change).
- Keyframes use `animation-fill-mode: backwards` with a delay, staggered per row by `--i`. Only opacity, translate, scale, filter and stroke-dashoffset animate.

  | Keyframe | Does |
  |---|---|
  | `jshow` | fade up out of a 2px blur, 2px rise, 0.28s, story ease |
  | `jin` | fade up 0.75rem |
  | `jfirst` / `jmid` / `jlast` | three states in one grid cell: first 0–45%, middle 50–88%, last pops at 90–100% |
  | `jpop` | tick or pill pops (scale 0.4 → 1) |
  | `jday` | picked day or hour turns indigo with a 1.1× bump |
  | `jdraw` / `jgrow` | a line grows from the top / a document line fills from the start side |
  | `jsign` | signature draws (`pathLength="1"`) |
  | `jring` | indigo ring on the card in progress, grey when its tick shows |
  | `jshimmer` / `jdot` | loading bar shimmer / three "thinking" dots |

- Example timelines (seconds after the step becomes current):
  - **Calendar:** day 0.5 → hours 1.0 → hour 1.7 → result 2.3.
  - **Data sources:** each pill Waiting → Request sent → Received over 2.8s, starting 0.3 + 0.15 × row → result 3.6.
  - **Import:** "Analyzing…" 0–1.3 → each field lands at 1.4 + 0.35 × row, its tick 0.3s later → result 3.6, a clear beat after the last tick.
  - **Quotes:** bars turn into prices at 1.0 + 0.5 × row → best outlined 2.2 → tag 2.5.
  - **Workflow** (about 4s): card 1 at 0.1, ✓ 1.0 → line 1.1 → card 2 at 1.45, signature 1.6, ✓ 2.35 → line 2.45 → card 3 at 2.8, email 3.0, "Sent" 3.35, ✓ 3.7.
- **Scope tick rules to their own scene.** A global tick rule from one scene once timed another scene's ticks.

### 8.5 Accessibility
Steps are real `<button>`s with a visible focus state and `aria-current="step"`. Each window has `role="group"` and the step name as its label. Decorative parts are `aria-hidden`; readers get the step titles and result lines. A calendar shows next month (it never goes stale) and uses the locale's first day of the week.

---

## 9. Interactive demos

- Product demos (p5.js in a sandboxed iframe, lazy-mounted, one or two per page) sit on a **mesh backdrop**: 12px corners, the demo centred with equal space on every side (`clamp(1.25rem, 6%, 3.5rem)`), plus the frame ring.
- Mesh: a base colour plus four or five large radial blobs and a light diagonal streak, blurred together (`filter: blur(clamp(24px, 4vw, 56px))` on a `::before` with `inset: -15%`). It's static: painted once, no animation.
- **All backdrops are violet and lilac. No yellow backgrounds** (owner, 30/12/2026). Each page gets its own mix:

  | Variant | Base | Blobs |
  |---|---|---|
  | 1 (home) | `#b3a7ff` | `#efeaff` top-left, `#5a49d6` top-right, a small `#f6c445` glow at the side, `#7d6cf0` low-left, white streak |
  | 2 | `#b3a7ff` | variant 1 mirrored: `#5a49d6` top-left, `#efeaff` top-right, `#d9d2ff` at the side, `#7d6cf0` low-right |
  | 3 | `#6a5ae0` | `#c9bfff` top-right, `#2b2366` low-left, `#d9d2ff` low-right, `#8d7ef0` centre |
  | 4 | `#d9d2ff` | `#8d7ef0` top-left, `#4f3fb8` low-left, `#afa3ff` under the demo, `#efeaff` centre |
- Demo end state (example: a quote flow). After the final step, the whole demo window dims under about 60% indigo. A white card (20px corners) appears in the middle, at 1.4× the demo scale: a title, a lilac chip "Sent automatically", a hairline, one sentence, then three result tiles (16px corners), the best in gold. The layer fades in over 0.6s, the card rises 18px, and the tiles follow 0.12s apart. All canvas text uses the site font, which must load before the first draw.
- Each demo has a pause button. Reduced motion shows a still frame.

---

## 10. Customer quote card and logo strip

**Quote card**
- A large white card as wide as the container, so it lines up with the cards around it. Same 36px corners and lilac edge as every card. Padding `clamp(2rem, 1rem + 4vw, 5rem) clamp(1.5rem, .5rem + 5vw, 6rem)`.
- No section heading when there's only one quote; the section still has an accessible name ("Customer quotes").
- Lilac quotation mark, the quote at h4 size, the name in bold, then the role and company on **one line** at body size, separated by a dot: "COO · WTW Israel". (A comma lands on the wrong side of Latin text in RTL.)
- Several quotes become a carousel with arrows and dots.

**Logo strip**
- Logos in grey (`filter: grayscale(1)`, 75% opacity) in a slowly scrolling row with a pause button. With reduced motion, a still grid.
- Each logo is limited by the card width or 4.5rem height. **Very wide logos** (4:1 or wider) drop the card's side padding and use its full width, or they look smaller than the rest.
- A coloured logo can turn pale under the grey filter. Use a dark one-colour version of that logo instead.

---

## 11. Motion rules (site-wide)

- Every effect that moves something sits inside `@media (prefers-reduced-motion: no-preference)`, next to its rule. Don't set a global `animation-duration: 0.01ms`.
- Colour, border and shadow transitions may stay under reduce.
- Scroll entrances (`data-animate="fade-up"`, staggered children) come from one small script. Content must still print and show without it (`@media print` resets).
- Nothing loops forever without a pause control. Hero glows and orbit nodes play a few times after load, then rest.
- Never animate layout properties (width, height, margin, top).

---

## 12. Accessibility (WCAG 2.1 AA minimum)

- Text contrast at least 4.5:1, which includes white text on a green pill (full white, not 85%). The contrast column in §2.1 lists the approved pairs.
- Every interactive element is reachable by keyboard, has a visible focus ring and has an accessible name.
- Decorative SVG and visuals get `aria-hidden="true"`. State is never shown by colour alone (`aria-current`, ticks, labels).
- Mirror directional icons (arrows, chevrons) in RTL; never mirror logos, charts, media controls or phone numbers.
- No accessibility overlay widgets.

---

## 13. Performance

Targets (Lighthouse, mobile): Performance ≥ 90, Accessibility 100, SEO 100, Best Practices ≥ 95, largest paint < 2.5s, layout shift < 0.1. novidea.co.il meets all of them on every page (§15).

- **Unused CSS check (31/12/2026):** we tested every selector in our CSS against the live DOM of every page, on desktop and on phone. About a quarter never matched. They're hover, focus and playing states, keyframes, or options editors can pick (carousel, extra surfaces, legal-page text), so they stay. The only dead rule was one overridden duplicate, and it was removed. Run the same check after any redesign.

What keeps it fast:
- Classic PHP rendering with page caching. No jQuery, no page builder.
- A trimmed Bootstrap CSS: only the classes we use, rebuilt when a new class is first used. Bootstrap JS comes from a CDN with SRI and `defer`.
- Each block's CSS loads only on pages that use that block. Small block styles are inlined.
- Fonts are self-hosted variable WOFF2 files: the two the hero needs are preloaded, and they use `font-display: swap`.
- Pictures go through `srcset` with explicit width and height (no layout shift), lazy below the fold. The hero picture is HTML/SVG, not a big image.
- Scripts are small, vanilla and deferred, enqueued only where a block needs them. Demos mount lazily when near the viewport.
- Cache-busting: each stylesheet's version is its file change time. **Gotcha:** WordPress names a block's second stylesheet `…-style-2`, so the version filter has to match that suffix too.

---

## 14. Gotchas from shipping

- **CSS order under a cache plugin:** combined and inlined styles can arrive in a different order live than locally. Give overriding card rules two classes (`.link-card.nv-hairline`), never rely on file order.
- **Generic resets beat single classes:** `.scene p { margin: 0 }` beats `.my-part { margin-block: … }`. Scope part rules one level deeper.
- **Measure the journey window** at 1024, 1280, 1366, 1440, 1536 and 1920 wide after any scene change, and test pinning at 1366×657 and 1280×633.
- **After a deploy,** purge the page cache and check both logged-in and logged-out views. New markup with an old stylesheet makes unsized SVG icons huge.
- **Review one change at a time with a screenshot** of every state (all five journey steps, each card at rest and mid-animation).

---

## 15. Results on novidea.co.il

Lighthouse 13, mobile (simulated slow 4G, 4× slower CPU), live site after a cache purge, 31/12/2026. Scores: Performance / Accessibility / Best Practices / SEO.

| Page | Scores | First paint | Largest paint | Layout shift | Weight |
|---|---|---|---|---|---|
| Home | 100 / 100 / 100 / 100 | 1.1s | 1.1s | 0 | 212 KB |
| /solution (bento, journey, demo) | 100 / 100 / 100 / 100 | 1.1s | 1.1s | 0 | 155 KB |
| /capabilities | 100 / 100 / 100 / 100 | 1.1s | 1.1s | 0 | 189 KB |
| /why-novidea | 100 / 100 / 100 / 100 | 1.1s | 1.1s | 0 | 156 KB |
| /israel | 100 / 100 / 100 / 100 | 1.2s | 1.2s | 0 | 137 KB |
| /ai | 100 / 100 / 100 / 100 | 1.1s | 1.1s | 0 | 141 KB |
| /contact | 100 / 100 / 100 / 100 | 1.1s | 1.1s | 0 | 116 KB |
| /blog | 100 / 100 / 100 / 100 | 0.9s | 1.9s | 0 | 182 KB |
| a blog post | 99 / 100 / 100 / 100 | 1.1s | 1.9s | 0 | 155 KB |
| a blog category | 99 / 100 / 100 / 100 | 1.1s | 1.9s | 0 | 140 KB |

Desktop: first paint 0.3–0.5s, largest paint 0.4–1.1s, no layout shift, Accessibility, Best Practices and SEO 100 on every page.

How to read these numbers:
- **Total blocking time varies a lot on a busy computer.** The same page measured 65 ms in one run and 2,500 ms in the next on a PC that was 55–65% busy with other apps. A browser trace of the same page showed no task longer than about 100 ms. Measure on an idle machine, or use PageSpeed Insights (pagespeed.web.dev), and run each page three times.
- **Demos are the heaviest part.** A p5.js demo adds about 285 KB (p5 273 KB plus the sketch). It's fetched only when the demo comes within 250px of the screen, and only after the page has gone idle, so it never delays the first paint. Keep it to one or two demos a page.
- **Blog pages paint their largest element later (1.9s)** because it's the post's cover picture. It's still well inside the 2.5s target.
