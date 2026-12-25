# Novidea design system: lilac and gold, minimal line

Handover for the Novidea Israel site, 25 December 2026. Source: the Novidea website 2027 (WordPress theme
`novidea27`), which took the Israel handover's **"Novidea web design and CSS"** and **"Novidea gradient cards"** and
then made them calmer and more minimal. This file describes the result in plain CSS, so it can be used with any stack.

> Copied from the Novidea Global designer's handover page on claude.ai (owner's artifact "Novidea design handover",
> 25/12/2026). How it was applied to this site, and where this site differs on purpose, is in
> `docs/design-system.md` §0 ("Minimal line").

What changed against the earlier handover:
- **Gold** is `#F5C131`. It was `#DDA63A`.
- **The minimal line** from 25 Dec 2026, which takes patterns, not assets, from Notion Enterprise, Attio Customers and
  Zapier Enterprise:
  - semibold headings with tighter spacing between letters;
  - 12px corners;
  - hairline cards instead of the hover aurora;
  - flat feature blocks instead of gradients;
  - white heroes;
  - a quieter header;
  - more white space;
  - nothing moves on hover.

Token names are the same as the Israel site's `tokens.css`, so most changes are new values.

---

## 1. Principles

1. **White space does the work.** Sections are generous: 56px apart on phones and about 105px at 1400px. Hierarchy
   comes from size and space, not from boxes and colour.
2. **One hairline instead of effects.** Cards and panels have a 1px border and no shadow at rest. They have no
   gradients and no glow.
3. **Colour only where it means something:**
   - **gold** for "Book a demo" and selected states;
   - **red** for primary actions and the title bar;
   - **violet** for links and the current menu item;
   - **lilac** for soft fills and the closing banner.

   Everything else is indigo, grey and white.
4. **Quiet type.** Headings are semibold (600) with tight letter spacing. Labels above titles are small grey capitals.
5. **Nothing moves** except a slight press on buttons, and only when the visitor allows motion. Hover changes colour
   and borders only.
6. **Accessible by default.** Focus is always a visible 2px ring. Text reaches at least 4.5:1 contrast. Running-text
   links are underlined.

---

## 2. Tokens

```css
:root {
  /* Colour */
  --color-navy: #1a1440;        /* deep indigo: text, dark sections, footer */
  --color-yellow: #f5c131;      /* gold: "Book a demo" and selected states only, always indigo text */
  --color-yellow-600: #dfa91f;  /* gold hover (indigo text 8.2:1) */
  --color-yellow-50: #fef6dd;   /* soft gold tint */
  --color-red: #c23f3f;         /* brick red: primary buttons, title accent bar, challenge icons */
  --color-red-700: #c23f3f;
  --color-red-800: #a83434;     /* red hover (white text 6.6:1) */
  --color-violet: #4f3fb8;      /* links and accent text on light (7.7:1 on white), current menu item */
  --color-lilac: #afa3ff;       /* closing demo banner, large decorative numbers */
  --color-lilac-100: #eeebff;   /* soft lilac fills */
  --color-sky: #7fb6d6;         /* dusty blue: charts only, never text, never UI states */
  --color-white: #fff;
  --color-page: #f7f7f7;        /* page background; cards stay pure white */
  --color-navy-50: #f7f5f2;     /* warm white panels inside cards */
  --color-navy-200: #dcd8e6;    /* hairlines and dividers */
  --color-navy-800: #2b2366;    /* hover of indigo things, cards on indigo */
  --color-navy-muted: #c4bfd9;  /* secondary text on indigo (10.3:1) */
  --color-grey-700: #55565f;    /* secondary text, labels, resting menu items (6.3:1 on white) */
  --color-grey-100: #ecedee;    /* disabled backgrounds */
  --color-logo-yellow: #dea73a; /* logo artwork only, never UI */
  --color-logo-navy: #0f1238;   /* logo artwork only, never UI */

  /* Type: Poppins 300–700. Headings scale fluidly between 375px and 1440px viewports. */
  --text-display: clamp(2.25rem, 1.81rem + 1.878vw, 3.5rem);
  --text-h1: clamp(2rem, 1.648rem + 1.502vw, 3rem);
  --text-h2: clamp(1.625rem, 1.405rem + .939vw, 2.25rem);
  --text-h3: clamp(1.25rem, 1.162rem + .376vw, 1.5rem);
  --text-h4: 1.25rem;
  --text-body: 1.125rem;  /* 18px */
  --text-button: 1rem;
  --text-sm: .875rem;
  --text-xs: .75rem;
  --leading-display: 1.1; --leading-h1: 1.15; --leading-h2: 1.2; --leading-h3: 1.3; --leading-h4: 1.4;
  --leading-body: 1.6; --leading-sm: 1.5;

  /* Space */
  --space-1: .25rem; --space-2: .5rem; --space-3: .75rem; --space-4: 1rem; --space-5: 1.25rem; --space-6: 1.5rem;
  --space-8: 2rem; --space-10: 2.5rem; --space-12: 3rem; --space-16: 4rem; --space-24: 6rem;
  --section-pad: clamp(3.5rem, 1.25rem + 5.6vw, 7.5rem); /* 56px at 375px, about 105px at 1400px */
  --measure: 68ch;

  /* Shape and motion */
  --radius-sm: 2px;        /* buttons, inputs */
  --radius-inner: .5rem;   /* chips, icon squares, inner panels */
  --radius-card: .75rem;   /* 12px: cards, panels, banners (was 20px) */
  --radius-full: 9999px;   /* tags, pills */
  --shadow-sm: 0 1px 2px rgb(26 20 64 / .08);
  --shadow-md: 0 8px 24px rgb(26 20 64 / .12);
  --duration-fast: 120ms;
  --duration-base: 200ms;
  --ease-out: cubic-bezier(.2, .8, .2, 1);

  --focus-ring: var(--color-navy); /* indigo on light surfaces; gold on indigo surfaces (see 4.6) */
}
```

---

## 3. Typography

- **Font:** Poppins, weights 300–700, self-hosted as WOFF2 (Latin and Latin Extended). Preload only regular 400
  and semibold/bold Latin. Add `font-size-adjust: .548` so fallback fonts match its size.
- **Never** set `font-size` on `html`, so the visitor's own text size setting still scales the page.
- **Body:** 18px, weight 400, line-height 1.6, indigo. Secondary text is grey-700.
- **Headings:** weight 600 (was 700) and indigo, with `text-wrap: balance`. Paragraphs use `text-wrap: pretty`.

```css
body { font-family: Poppins, system-ui, sans-serif; font-size: var(--text-body); line-height: var(--leading-body);
       color: var(--color-navy); background: var(--color-page); font-size-adjust: .548; }
h1, h2, h3, h4, h5, h6 { font-weight: 600; letter-spacing: -.025em; color: var(--color-navy); text-wrap: balance; }
h1 { font-size: var(--text-h1); line-height: var(--leading-h1); }
h2 { font-size: var(--text-h2); line-height: var(--leading-h2); }
h3 { font-size: var(--text-h3); line-height: var(--leading-h3); }
h4 { font-size: var(--text-h4); line-height: var(--leading-h4); }
.display { font-size: var(--text-display); line-height: var(--leading-display); font-weight: 600; letter-spacing: -.04em; }
.section-title { letter-spacing: -.03em; }
p { text-wrap: pretty; max-inline-size: var(--measure); }

/* Label above a title: small grey capitals (was violet) */
.eyebrow { font-size: var(--text-xs); font-weight: 600; letter-spacing: .1em; text-transform: uppercase;
           color: var(--color-grey-700); margin-block-end: var(--space-4); }

/* Title accent: a short brick-red bar under page and section titles (was 3.5rem × 5px) */
.section-title::after, .page-hero h1::after {
  content: ""; display: block; inline-size: 2.5rem; block-size: 3px;
  margin-block-start: var(--space-5); background: var(--color-red);
}
.text-center .section-title::after { margin-inline: auto; }

/* Links in running text: violet and underlined, so they don't rely on colour alone */
main :is(p, li, dd, td, figcaption) > a:not([class]) {
  color: var(--color-violet); text-decoration: underline;
  text-decoration-thickness: from-font; text-underline-offset: .2em;
}
```

---

## 4. Components

### 4.1 Buttons

All buttons are 3rem tall (2.5rem for the small size), with 2px corners, weight 500 and a 1rem label. **Hover
changes colour only; the button never lifts.** A press scales the button down slightly, but only when the visitor
allows motion.

| Button | Use | Rest | Hover |
|---|---|---|---|
| Gold (`btn-accent`) | **"Book a demo" only** | gold bg, indigo text | `#dfa91f` bg, indigo text |
| Primary (red) | main action | `#c23f3f` bg, white text | `#a83434` |
| Outline red | secondary on light | red border and text | fills `#a83434`, white text |
| Outline white | secondary on indigo | white border and text | fills white, indigo text |
| Outline indigo | secondary on lilac banner | indigo border and text | fills indigo, white text |
| Disabled | any | grey-700 text on grey-100 | not faded |

Gold buttons never have white text. In the header, "Book a demo" uses the small size (2.5rem, `--text-sm`) so the bar
stays slim.

```css
.btn { display: inline-flex; align-items: center; justify-content: center; gap: var(--space-2);
       min-block-size: 3rem; padding: .625rem 1.5rem; border: 1px solid transparent; border-radius: var(--radius-sm);
       font: 500 var(--text-button)/1.2 Poppins, sans-serif;
       transition: color var(--duration-fast) var(--ease-out), background-color var(--duration-fast) var(--ease-out),
                   border-color var(--duration-fast) var(--ease-out), scale var(--duration-fast) var(--ease-out); }
.btn-sm { min-block-size: 2.5rem; padding: .4rem 1.1rem; font-size: var(--text-sm); }
@media (prefers-reduced-motion: no-preference) { .btn:active { scale: .98; } }
.btn-accent  { background: var(--color-yellow); border-color: var(--color-yellow); color: var(--color-navy); }
.btn-accent:hover { background: var(--color-yellow-600); border-color: var(--color-yellow-600); }
.btn-primary { background: var(--color-red); border-color: var(--color-red); color: #fff; }
.btn-primary:hover { background: var(--color-red-800); border-color: var(--color-red-800); }
```

### 4.2 Header

- **Header bar:** white (92% opacity, sticky) with a navy-200 hairline below. The utility bar above it is also white,
  with a lighter hairline.
- **Menu items:**
  - at rest, grey-700 text;
  - on hover and keyboard focus, indigo text with **no background fill** (the lilac fill is gone);
  - when open or current, indigo text with a **2px violet bar** under the item. In the mobile menu the bar sits
    beside the item.
- **Menus:** triggers are `<button>`s with `aria-controls`. Hovering previews a menu, a click pins it, Escape closes
  it, and moving focus out closes it. The current page link has `aria-current="page"`.

```css
.site-header { position: sticky; top: 0; background: rgb(255 255 255 / .92); border-bottom: 1px solid var(--color-navy-200); }
.nav-item > .nav-link { color: var(--color-grey-700); box-shadow: inset 0 -2px 0 transparent;
  transition: color var(--duration-fast) var(--ease-out), box-shadow var(--duration-fast) var(--ease-out); }
.nav-item > .nav-link:is(:hover, :focus-visible) { color: var(--color-navy); }
.nav-item > .nav-link:is([aria-current="page"], [aria-expanded="true"]) {
  color: var(--color-navy); box-shadow: inset 0 -2px 0 var(--color-violet); }
```

### 4.3 Cards

There are three card families. Grids stay ordinary rows and columns.

**Link cards:** any card that goes somewhere, such as product, resource, customer story or capability cards.
- White, with a 1px navy-200 hairline, 12px corners and no shadow at rest.
- On hover, or keyboard focus inside the card, the border tints towards violet and a faint shadow appears. The card
  **does not rise**.
- This replaces the gradient border and the hover "aurora" from the gradient cards handover.

```css
.link-card { position: relative; overflow: clip; background: #fff; border: 1px solid var(--color-navy-200);
  border-radius: var(--radius-card); padding: var(--space-8) var(--space-6);
  transition: border-color var(--duration-base) var(--ease-out), box-shadow var(--duration-base) var(--ease-out); }
.link-card:is(:hover, :focus-within) {
  border-color: color-mix(in oklab, var(--color-violet) 45%, var(--color-navy-200));
  box-shadow: 0 1px 2px rgb(26 20 64 / .04), 0 8px 24px rgb(26 20 64 / .06); }
```

**Feature blocks:** static blocks with an icon, a title and a short text.
- One **flat soft-lilac fill**, no border, 12px corners, indigo text.
- No gradients, so the per-page gradient direction classes (`across` and `diagonal`) are no longer needed.

```css
.feature-block { padding: var(--space-8) var(--space-6); border-radius: var(--radius-card); color: var(--color-navy);
  background: color-mix(in oklab, var(--color-lilac-100) 60%, #fff); }
```

**Numbered cards:** steps such as 01–05.
- A large flat lilac number sits above the title. The number is `aria-hidden="true"`, and the title carries the
  number as visually hidden text ("Step 1: …").

```css
.card-number { display: block; margin-block-end: var(--space-8); font-size: clamp(3.5rem, 2.8rem + 3vw, 5rem);
  font-weight: 600; letter-spacing: -.04em; line-height: 1; color: var(--color-lilac); }
```

**A card with a single link:** put the link on the title and stretch it over the whole card. The card itself shows
the focus ring for keyboard users.

```css
.card-link { color: inherit; text-decoration: none; }
.card-link::after { content: ""; position: absolute; inset: 0; z-index: 1; }
.link-card:has(.card-link:hover) .card-link { text-decoration: underline; text-underline-offset: .2em; }
@supports selector(:has(*)) {
  .card-link:focus-visible { outline: none; }
  .link-card:has(.card-link:focus-visible) { outline: 2px solid var(--focus-ring); outline-offset: 2px; }
}
@media (prefers-reduced-motion: no-preference) {
  .link-card:has(.card-link:hover) .link-arrow { transform: translateX(4px); }
}
```

### 4.4 Sections, heroes and banners

- **Page:** `--color-page` (#f7f7f7). Alternate bands use plain white. Section padding is `--section-pad`, top and
  bottom.
- **Page heroes and the home hero:** **plain white with a navy-200 hairline below**. The lilac fade is gone. The home
  hero has extra room above and below: `padding-block: clamp(4rem, 2rem + 6vw, 8rem)`.
- **Hero lead text:** grey-700.
- **Closing demo banner:**
  - lilac `#afa3ff` background, 12px corners;
  - roomy padding: `clamp(3.5rem, 2rem + 4vw, 6rem)` top and bottom;
  - gold "Book a demo" button, with an indigo outline button as the second action.
- **Dark sections and footer:** indigo background.
  - Text is white, secondary text is `#c4bfd9`, and links are lilac.
  - The focus ring is gold.
  - In the footer, links turn gold and underlined on hover, and every link is at least 2.75rem tall.

### 4.5 Panels, logos, tags and icons

- **Panels** (forms, info boxes, site map and so on): white, with a navy-200 hairline, 12px corners and **no drop
  shadow**. Only open menus and dialogs keep a shadow.
- **Product screenshot frame:** a 1px hairline with a very soft shadow
  (`0 1px 2px rgb(26 20 64 / .04), 0 12px 32px rgb(26 20 64 / .06)`). It sits on a soft-lilac panel:
  `color-mix(in oklab, var(--color-lilac-100) 45%, #fff)`.
- **Logo row:** a quiet row of customer names or logos in grey. Placeholder names use weight 600, about 1.05rem,
  -0.02em letter spacing and a light grey colour, with **no boxes and no dashed borders**. The row is white with a
  hairline below.
- **Tags and pills:** a navy-200 border with fully rounded ends.
- **Chips and icon squares:** `--radius-inner` (8px). An icon square has a soft-lilac background and a violet icon.
- **Selected chip:** soft lilac with a violet-tinted border and indigo text.
- **Icons on light surfaces:** indigo or violet lines. Red only for "challenge" icons. Dusty blue never.
- **Media placeholder:** a soft lilac-to-page gradient, 12px corners.

### 4.6 Focus, motion and accessibility

```css
:focus-visible { outline: 2px solid var(--focus-ring); outline-offset: 2px; }
.surface-navy, .site-footer { --focus-ring: var(--color-yellow); }
```

- A solid 2px ring with a 2px offset and no glow: indigo on light surfaces, gold on indigo surfaces.
- Anything that moves sits inside `@media (prefers-reduced-motion: no-preference)`. Colour, border and shadow changes
  can stay outside it.
- **Contrast:**
  - indigo text on gold is 10.5:1, and on the gold hover 8.2:1;
  - violet on white is 7.7:1;
  - grey-700 on white is 6.3:1;
  - white on red hover is 6.6:1.
- Decorative icons get `aria-hidden="true"`.

---

## 5. Do and don't

**Do**
- Use the gold button for every "Book a demo", and for nothing else apart from selected states.
- Keep one link-card style and one feature-block style on every page.
- Let space separate sections, and keep every hairline the same: 1px navy-200.
- Use real customer logos in grey once they are approved; until then, quiet placeholder names.

**Don't**
- Don't use white text on gold, or gold for general buttons, links or icons.
- Don't add gradients, glows or the aurora effect, or cards that lift on hover.
- Don't put dusty blue on text or on UI states (charts only).
- Don't use the logo colours (`#dea73a`, `#0f1238`) in the interface.
- Don't add shadows to static panels.
- Don't copy other companies' logos, images, copy or brand colours when following a reference site. Borrow
  patterns only.

---

## 6. Migrating from the earlier handover

| Item | Before (23 Dec handover) | Now (minimal line) |
|---|---|---|
| Gold | `#dda63a`, hover `#c8922a`, tint `#faf0da` | `#f5c131`, hover `#dfa91f`, tint `#fef6dd` |
| Heading weight | 700 | 600, tighter letter spacing |
| Card corners | 20px | 12px (inner pieces 8px) |
| Link cards | gradient border, hover aurora | 1px hairline, violet-tinted border and faint shadow on hover |
| Feature blocks | blue-lilac-gold gradient, one direction per page | one flat soft-lilac fill |
| Big numbers | gradient text | flat lilac |
| Header items | soft lilac fill, 3px violet bar | grey text, indigo on hover, 2px violet bar when open or current |
| Page heroes | white–lilac–white fade | plain white, hairline below |
| Buttons | lift 2px on hover | colour change only; slight press |
| Title accent bar | 3.5rem × 5px | 2.5rem × 3px |
| Labels above titles | violet | grey-700 capitals |
| Section spacing | 3rem | `clamp(3.5rem, 1.25rem + 5.6vw, 7.5rem)` |
| Panels | soft shadow | hairline, no shadow |
| Logo wall | dashed boxes | quiet grey names or logos |

Unchanged: indigo, red, violet, lilac, the page and card surfaces, Poppins, the 18px body, 2px button corners, the
focus ring, and underlined running-text links.
