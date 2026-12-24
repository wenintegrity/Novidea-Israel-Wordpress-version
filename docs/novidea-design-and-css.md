# Novidea web design and CSS: handover for Novidea Global

Last updated 23/12/2026. This file describes the visual design and the CSS behind the Novidea Israel site (novidea.co.il). It is written so the Novidea Global site can reuse the same look. Copy the tokens and patterns; adapt the names to your own stack.

Source of truth in the Israel repo:

| File | What it holds |
|---|---|
| `wp-content/themes/novidea-israel/assets/css/tokens.css` | Every colour, size, spacing and motion value |
| `wp-content/themes/novidea-israel/assets/css/brand.css` | Bootstrap overrides: typography, buttons, focus, section surfaces |
| `wp-content/themes/novidea-israel/assets/css/layout.css` | Header, menu, footer, AI sparkle |
| `wp-content/plugins/novidea-blocks/assets/css/common.css` | Shared pieces: "soon" badge, video frame, hover aurora |
| `wp-content/plugins/novidea-blocks/blocks/*/style.css` | One file per content block (hero, page header, feature cards, link cards …) |
| `docs/design-system.md` | The full spec, with contrast ratios and decisions |

---

## 1. Principles

1. **Tokens only.** Components use CSS variables from `tokens.css`, never raw hex values or pixel sizes.
2. **Bootstrap 5.3 underneath.** The site loads Bootstrap 5.3.9 from the jsDelivr CDN and changes it only through Bootstrap's own CSS variables (`--bs-*`). No Sass build is needed.
3. **Logical CSS properties.** `margin-inline-start`, `padding-block`, `inset-inline-end` and the like, never `left`/`right`. The Israel site is RTL (Hebrew) and the same CSS has to work LTR (English). The Global site is LTR, but keep this rule: it costs nothing and makes any later language easy.
4. **Accessibility first.** WCAG 2.1 AA. Every text and colour pair below has a checked contrast ratio. Every effect that moves respects `prefers-reduced-motion`. No accessibility overlay widgets.
5. **Calm motion.** Soft entrances on load or scroll, gentle hover effects, nothing that loops forever.

---

## 2. Colour

The palette is "lilac and gold": deep indigo, gold, lilac, dusty blue and brick red. The variable names come from the 2022 brand book (`navy`, `yellow`, `sky`), so `--color-yellow` is in fact the gold.

```css
:root {
  /* Core */
  --color-navy: #1a1440;      /* deep indigo: text, dark sections */
  --color-yellow: #dda63a;    /* gold: the main call-to-action button, logo mark */
  --color-sky: #7fb6d6;       /* dusty blue: charts and gradients only */
  --color-red: #c23f3f;       /* brick red: primary buttons, title accent bar, "soon" badge */
  --color-violet: #4f3fb8;    /* deep violet: links on light backgrounds (7.7:1 on white) */
  --color-lilac: #afa3ff;     /* lilac: highlight band, gradients */
  --color-lilac-100: #eeebff; /* soft lilac: card rows, menu hover, section fade */

  /* Neutrals */
  --color-white: #fff;
  --color-page: #f7f7f7;      /* page background, a soft off-white. Cards stay pure white */
  --color-navy-50: #f7f5f2;   /* warm white: standard cards */
  --color-navy-200: #dcd8e6;  /* borders */
  --color-navy-800: #2b2366;  /* hover of indigo things; cards on dark sections */
  --color-navy-muted: #c4bfd9;/* secondary text on indigo (10.3:1) */
  --color-grey-700: #55565f;  /* body grey text (6.3:1 on white) */
  --color-grey-100: #ecedee;  /* disabled backgrounds */

  /* Hover and soft tints */
  --color-yellow-600: #c8922a;/* gold hover (navy text 6.2:1) */
  --color-yellow-50: #faf0da; /* soft gold: tint sections, notices */
  --color-red-700: #c23f3f;   /* error text */
  --color-red-800: #a83434;   /* red hover (white text 6.6:1) */

  /* Logo only, as delivered: never use elsewhere */
  --color-logo-yellow: #f5c12f;
  --color-logo-navy: #181340;
}
```

**Colour rules (owner's decisions):**
- **Never white text on gold.** Gold buttons always have indigo text (7.9:1). White on gold fails contrast and was tried and rejected.
- **Red buttons have white text** (5.2:1).
- Links are violet on light sections and lilac on indigo sections.
- Text on lilac is always indigo.
- Pastel versions for gradients are made with `color-mix()`, for example `color-mix(in srgb, var(--color-lilac) 55%, var(--color-white))`.

---

## 3. Typography

| | English | Hebrew |
|---|---|---|
| Body | Poppins | Rubik (variable, self-hosted, weights 300–900) |
| Headings | Campton, falling back to Poppins | Rubik |

For the Global (English) site, use Poppins and Campton. Self-host the fonts (`woff2`) rather than loading them from Google Fonts.

```css
:root {
  /* Headings scale fluidly between 375px and 1440px viewports */
  --text-display: clamp(2.25rem, 1.81rem + 1.878vw, 3.5rem);
  --text-h1: clamp(2rem, 1.648rem + 1.502vw, 3rem);
  --text-h2: clamp(1.625rem, 1.405rem + 0.939vw, 2.25rem);
  --text-h3: clamp(1.25rem, 1.162rem + 0.376vw, 1.5rem);
  --text-h4: 1.25rem;
  --text-body: 1.125rem;   /* one paragraph size everywhere (18px) */
  --text-body-lg: 1.125rem;
  --text-button: 1rem;
  --text-sm: 0.875rem;
  --text-xs: 0.75rem;
  --leading-display: 1.1; --leading-h1: 1.15; --leading-h2: 1.2;
  --leading-h3: 1.3; --leading-h4: 1.4; --leading-body: 1.6; --leading-sm: 1.5;
  --tracking-caps: 0.01em;
}
```

- Headings are weight 700 (h4 is 600). Body is 400, buttons are 500.
- Headline pairing: a bold phrase followed by a regular phrase in the same heading (`<span class="headline-rest">`, weight 400).
- `h2` and card titles use `text-wrap: balance`, so a lone last word doesn't hang.
- English capitals are applied by CSS (`.caps { text-transform: uppercase }`), never typed in content.
- **Title accent:** a short brick red bar under page and section titles:

```css
.title-accent::after {
  content: "";
  display: block;
  inline-size: 3.5rem;
  block-size: 0.3125rem;
  margin-block-start: var(--space-4);
  background-color: var(--color-red);
}
```

---

## 4. Spacing, shape, depth, motion tokens

```css
:root {
  /* 4px base */
  --space-1: 0.25rem; --space-2: 0.5rem; --space-3: 0.75rem; --space-4: 1rem;
  --space-5: 1.25rem; --space-6: 1.5rem; --space-8: 2rem; --space-10: 2.5rem;
  --space-12: 3rem; --space-16: 4rem; --space-24: 6rem;
  --section-pad: var(--space-12);   /* 48px mobile → 64px from 768px → 96px from 992px */
  --measure: 68ch;                  /* max line length of text */
  --header-height: 4.5rem;          /* 6rem from 992px */

  --radius-sm: 2px;                 /* buttons, fields */
  --radius-card: 1.25rem;           /* every card, picture and video frame (20px) */
  --radius-full: 9999px;
  --border-thin: 1px;
  --shadow-sm: 0 1px 2px rgb(26 20 64 / 0.08);
  --shadow-md: 0 8px 24px rgb(26 20 64 / 0.12);

  --duration-fast: 120ms;
  --duration-base: 200ms;
  --ease-out: cubic-bezier(0.2, 0.8, 0.2, 1);
  --icon-sm: 1.5rem;
}
@media (min-width: 768px) { :root { --section-pad: var(--space-16); } }
@media (min-width: 992px) { :root { --section-pad: var(--space-24); --header-height: 6rem; } }
```

Breakpoints are Bootstrap's: md 768px, lg 992px.

---

## 5. Page background and section bands

The page is a soft off-white (`#f7f7f7`), not pure white. Each section picks one **surface**. The surface sets the background, text colour, secondary text colour, link colour and focus ring for everything inside it. Neighbouring sections should read as different bands.

| Surface class | Background | Text | Use |
|---|---|---|---|
| `.surface-light` | page grey `#f7f7f7` | indigo | default |
| `.surface-subtle` | white | indigo | alternate band |
| `.surface-fade` | white → soft lilac → white (vertical gradient) | indigo | a soft highlight band |
| `.surface-tint` | soft gold `#faf0da` | indigo | notices |
| `.surface-sky` | lilac `#afa3ff` | indigo | the closing "book a demo" banner |
| `.surface-navy` | indigo `#1a1440` | white; secondary `navy-muted`; links lilac; focus ring gold | strong sections, footer, mobile menu |

```css
.surface-light, .surface-fade, .surface-subtle, .surface-tint, .surface-sky {
  color: var(--color-navy);
  --focus-ring: var(--color-navy);
  --bs-link-color-rgb: 79, 63, 184;      /* violet */
  --bs-link-hover-color-rgb: 26, 20, 64; /* indigo */
}
.surface-light  { background-color: var(--color-page);  --text-secondary: var(--color-grey-700); }
.surface-fade   { background-color: var(--color-white);
                  background-image: linear-gradient(to bottom, var(--color-white), var(--color-lilac-100) 50%, var(--color-white));
                  --text-secondary: var(--color-grey-700); }
.surface-subtle { background-color: var(--color-white); --text-secondary: var(--color-grey-700); }
.surface-tint   { background-color: var(--color-yellow-50); --text-secondary: var(--color-navy); }
.surface-sky    { background-color: var(--color-lilac); --text-secondary: var(--color-navy); }
.surface-navy {
  background-color: var(--color-navy);
  color: var(--color-white);
  --text-secondary: var(--color-navy-muted);
  --focus-ring: var(--color-yellow);
  --bs-link-color-rgb: 175, 163, 255;
  --bs-link-hover-color-rgb: 175, 163, 255;
}

.section { padding-block: var(--section-pad); }

/* The first section under the hero is its own band: a light one turns white,
   and a subtle one right after it turns grey, so the bands keep alternating. */
:is(.hero, .page-header) + .section.surface-light { background-color: var(--color-white); }
:is(.hero, .page-header) + .section.surface-light + .section.surface-subtle { background-color: var(--color-page); }

/* Two touching sections with the same surface read as one: drop the second one's top padding */
.section.surface-light + .section.surface-light,
.section.surface-subtle + .section.surface-subtle,
.section.surface-navy + .section.surface-navy { padding-block-start: 0; }
```

Bootstrap's body background is set to the page colour: `--bs-body-bg: var(--color-page)`.

---

## 6. Buttons

All buttons are Bootstrap `.btn` with new variables: 3rem tall (2.5rem for `.btn-sm`), 2px corners, weight 500, and they lift by 2px on hover.

| Class | Background | Text | Hover | Use |
|---|---|---|---|---|
| `.btn-primary` | brick red | white | darker red `#a83434` | main action on light sections |
| `.btn-accent` | gold | indigo | darker gold `#c8922a` | the header "Book a demo" button: one per screen |
| `.btn-on-dark` | gold | indigo | darker gold | main action on indigo sections |
| `.btn-outline-primary` | transparent, red border | red | fills dark red, white text | secondary action |
| `.btn-outline-on-dark` | transparent, white border | white | fills white, indigo text | secondary action on indigo |

```css
.btn {
  --bs-btn-padding-y: 0.75rem;
  --bs-btn-padding-x: 1.5rem;
  --bs-btn-font-size: var(--text-button);
  --bs-btn-font-weight: 500;
  --bs-btn-border-radius: var(--radius-sm);
  --bs-btn-disabled-opacity: 1;
  display: inline-flex; align-items: center; justify-content: center;
  gap: var(--space-2);
  min-block-size: 3rem;
  transition: color var(--duration-fast) var(--ease-out),
              background-color var(--duration-fast) var(--ease-out),
              border-color var(--duration-fast) var(--ease-out),
              transform var(--duration-fast) var(--ease-out);
}
@media (prefers-reduced-motion: no-preference) {
  .btn:hover { transform: translateY(-2px); }
  .btn:active { transform: none; }
}
.btn-primary {
  --bs-btn-color: var(--color-white);
  --bs-btn-bg: var(--color-red);
  --bs-btn-border-color: var(--color-red);
  --bs-btn-hover-color: var(--color-white);
  --bs-btn-hover-bg: var(--color-red-800);
  --bs-btn-hover-border-color: var(--color-red-800);
  --bs-btn-active-color: var(--color-white);
  --bs-btn-active-bg: var(--color-red-800);
  --bs-btn-active-border-color: var(--color-red-800);
}
.btn-on-dark, .btn-accent {
  --bs-btn-color: var(--color-navy);
  --bs-btn-bg: var(--color-yellow);
  --bs-btn-border-color: var(--color-yellow);
  --bs-btn-hover-color: var(--color-navy);
  --bs-btn-hover-bg: var(--color-yellow-600);
  --bs-btn-hover-border-color: var(--color-yellow-600);
  --bs-btn-active-color: var(--color-navy);
  --bs-btn-active-bg: var(--color-yellow-600);
  --bs-btn-active-border-color: var(--color-yellow-600);
}
.btn-outline-primary {
  --bs-btn-color: var(--color-red);
  --bs-btn-border-color: var(--color-red);
  --bs-btn-hover-color: var(--color-white);
  --bs-btn-hover-bg: var(--color-red-800);
  --bs-btn-hover-border-color: var(--color-red-800);
  --bs-btn-active-color: var(--color-white);
  --bs-btn-active-bg: var(--color-red-800);
  --bs-btn-active-border-color: var(--color-red-800);
}
```

Disabled buttons use grey text on `grey-100`, not faded opacity.

---

## 7. Focus

A solid 2px ring, offset 2px, coloured by the surface (indigo on light, gold on indigo). Bootstrap's glow is turned off.

```css
:focus-visible { outline: 2px solid var(--focus-ring); outline-offset: 2px; }
.btn:focus-visible, .nav-link:focus-visible { outline: 2px solid var(--focus-ring); outline-offset: 2px; box-shadow: none; }
```

---

## 8. Header and menu

- The header sits on the page background with a 1px `navy-200` bottom border, sticky at the top.
- **Desktop menu states:** hover, press, keyboard focus and the current page all look the same: a soft lilac background and a 3px violet bar under the item.

```css
.site-header .nav-link { box-shadow: inset 0 -3px 0 transparent; }
.site-header .nav-link:is(:hover, :active, :focus-visible, [aria-current='page']) {
  color: var(--color-navy);
  background-color: var(--color-lilac-100);
  box-shadow: inset 0 -3px 0 var(--color-violet);
}
```

- **Mobile menu (below 992px):** a Bootstrap offcanvas panel on indigo. Items are h4 size; the active and hover item gets a `navy-800` background and a 4px lilac bar on its inline-start edge. The demo button stays gold with indigo text.
- **"Book a demo" button:** `.btn-accent` (gold, indigo text) at the inline-end of the header.
- **AI sparkle:** the "AI capabilities" menu item has a small gold four-point star after it (1.5rem). It glows softly a few times after load (a cream radial halo breathing plus two small glints that grow, turn and fade), about 7 seconds in all, then stops. Nothing moves with reduced motion.

```css
.nv-sparkle { display: inline-block; inline-size: 1.5rem; block-size: 1.5rem; margin-inline-start: 0.25rem; vertical-align: -0.35rem; overflow: visible; }
.nv-sparkle__star, .nv-sparkle__glint { fill: var(--color-yellow); }
.nv-sparkle__glint { opacity: 0; transform-box: fill-box; transform-origin: center; }
.nv-sparkle__halo { opacity: 0.3; } /* a radialGradient #fff6d6 → #fde9a6 inside the SVG; no blur */
@media (prefers-reduced-motion: no-preference) {
  .nv-sparkle__halo  { animation: nv-halo 1.75s ease-in-out 0.6s 4 alternate; }
  .nv-sparkle__glint { animation: nv-glint 3.5s ease-in-out 0.6s 2; }
  .nv-sparkle__glint--late { animation-delay: 2.35s; }
}
@keyframes nv-halo { to { opacity: 0.85; } }
@keyframes nv-glint {
  0%, 100% { opacity: 0; scale: 0.3; rotate: 0deg; }
  25%      { opacity: 1; scale: 1;   rotate: 90deg; }
  50%      { opacity: 0; scale: 0.3; rotate: 180deg; }
}
```

---

## 9. Footer

An indigo section (`.surface-navy`). The company description is `navy-muted` at body size. Link targets are at least 2.75rem tall; links are white and turn gold with an underline on hover. From the sm breakpoint the footer links sit in two columns.

---

## 10. Cards

All cards have 20px corners (`--radius-card`) and `var(--space-6)` padding (`--space-8` for outline cards). They sit in a CSS grid: 1 column, 2 from 768px, 3 from 992px for three-column blocks, with a `--space-6` gap.

### 10.1 Standard feature cards (striped rows)

Cards alternate by row between two colours, so rows read as stripes: warm white and soft lilac on light sections, white and soft lilac on white sections, `navy-800` and translucent white on indigo. The icon scales to 1.08 on hover.

### 10.2 Outline cards (the main card style)

White card, **3px pastel gradient border** (dusty blue → lilac → gold), 20px corners. On the outline variant, each card shows a large number filled with the same gradient (decorative, `aria-hidden`). On hover or keyboard focus the card gets the **aurora** (below).

### 10.3 Gradient cards

The whole card is filled with a soft gradient: pastel blue → soft lilac → soft gold. One direction per page: top to bottom, across, or diagonal. Text stays indigo and grey (contrast is checked at every point of the gradient).

```css
.features--gradient .feature-card {
  background: linear-gradient(var(--nv-grad-dir, to bottom),
    color-mix(in srgb, var(--color-sky) 45%, var(--color-white)),
    var(--color-lilac-100) 50%,
    var(--color-yellow-50));
}
```

### 10.4 Link cards

The same as outline cards (white, gradient border, aurora), with `--shadow-md` on hover. The whole card is clickable through its title link, and an arrow at the bottom nudges on hover.

### 10.5 Hover aurora (`.nv-aurora`)

The signature hover effect on outline cards and link cards. At rest: white with a 3px pastel gradient border. On hover or keyboard focus, the border colours turn slowly round the card, and soft clouds of dusty blue, lilac and gold drift in from the edges behind an oval white centre, so the text always stays on white. Nothing moves with reduced motion.

```css
@property --nv-aurora { syntax: '<angle>'; inherits: true; initial-value: 0deg; }

.nv-aurora {
  position: relative;
  isolation: isolate;
  overflow: clip;
  border: 3px solid transparent;
  background:
    linear-gradient(var(--color-white), var(--color-white)) padding-box,
    conic-gradient(from var(--nv-aurora),
      color-mix(in srgb, var(--color-sky) 45%, var(--color-white)),
      color-mix(in srgb, var(--color-lilac) 55%, var(--color-white)),
      color-mix(in srgb, var(--color-yellow) 40%, var(--color-white)),
      color-mix(in srgb, var(--color-lilac) 55%, var(--color-white)),
      color-mix(in srgb, var(--color-sky) 45%, var(--color-white))) border-box;
}
.nv-aurora::before, .nv-aurora::after { content: ''; position: absolute; pointer-events: none; }
.nv-aurora::before {               /* the clouds */
  inset: -40%;
  z-index: -2;
  background:
    radial-gradient(30% 35% at 22% 25%, var(--color-sky), transparent 70%),
    radial-gradient(32% 30% at 78% 22%, var(--color-lilac), transparent 70%),
    radial-gradient(34% 30% at 30% 80%, var(--color-yellow), transparent 70%),
    radial-gradient(30% 34% at 80% 76%, var(--color-lilac), transparent 70%),
    radial-gradient(22% 22% at 50% 50%, var(--color-sky), transparent 70%);
  filter: blur(28px);
  opacity: 0;
  transition: opacity 0.6s ease;
}
.nv-aurora::after {                /* the oval white centre */
  inset: 0;
  z-index: -1;
  background: radial-gradient(ellipse 58% 52% at 50% 50%, var(--color-white) 25%, transparent 100%);
}
.nv-aurora:is(:hover, :focus-within)::before { opacity: 0.8; }
@media (prefers-reduced-motion: no-preference) {
  .nv-aurora:is(:hover, :focus-within)         { animation: nv-aurora 4s linear infinite; }
  .nv-aurora:is(:hover, :focus-within)::before { animation: nv-aurora-cloud 14s linear infinite; }
}
@keyframes nv-aurora       { to { --nv-aurora: 360deg; } }
@keyframes nv-aurora-cloud { to { rotate: 360deg; } }
```

Add `border-radius: var(--radius-card)` on the card itself.

---

## 11. Small components

- **"Coming soon" badge:** brick red background, white text, `--text-xs`, weight 600, with a small rocket icon at 1em.
- **Video frame:** 16:9, 20px corners, `--shadow-md`, indigo behind it while loading. The play button is a 4.5rem gold circle with an indigo triangle. Captions use a dark translucent band.
- **Pictures in sections:** 20px corners.
- **Icons:** line icons in two versions, indigo lines for light sections and white lines for indigo. The AI brain icon has red dots. Directional icons (arrows) mirror in RTL with `transform: scaleX(-1)`.
- **Interactive demos (p5.js canvases):** the cursor over them is a small violet arrow (`cursor: url('cursor-arrow.svg') 5 3, default`).

---

## 12. Heroes

- **Home hero:** headline and buttons beside a product dashboard picture on a soft lilac glow. A small gold AI star sits on the picture and glows softly a few times after load (about 5 seconds), then stops, as in the menu sparkle.
- **Inner page heroes:** each page shows an **HTML illustration** instead of a picture: a browser window with the product screen, and two to four "callout" cards floating beside it. They are built in HTML and CSS, so the text is crisp and they're easy to update.
  - Sized with container query units (`container-type: inline-size` on the wrapper, all sizes in `cqw`), so the whole illustration scales as one.
  - Decorative: the wrapper has `aria-hidden="true"`.
  - Gold buttons inside the illustration have indigo text.
  - **Entrance, once on load:** the window rises in, then the callouts appear one by one, slowly. No hover animation: an earlier tilt on hover made the text blurry and was removed.

```css
@media (prefers-reduced-motion: no-preference) {
  .nv-art__window  { animation: nv-art-rise 0.9s var(--ease-out) 0.15s both; }
  .nv-art__callout { animation: nv-art-pop 1.2s cubic-bezier(0.22, 1, 0.36, 1) both;
                     animation-delay: calc(0.6s + (var(--i, 1) - 1) * 0.5s); } /* --i = 1, 2, 3 … */
}
@keyframes nv-art-rise { from { opacity: 0; translate: 0 1.5cqw; } }
@keyframes nv-art-pop  { from { opacity: 0; translate: 0 1cqw; scale: 0.94; } }
```

- If the illustrations are exported from a design tool, check that tables come out as real `<table>`, `<tr>`, `<td>` tags; some tools export their own tag names, which browsers lay out as plain text.

---

## 13. Motion rules

- **Scroll entrances:** content fades up gently as it enters the screen (a small script adds the animation; the keyframe is `from { opacity: 0; transform: translateY(1rem); }`). Printed pages always show everything.
- **Everything that moves sits inside `@media (prefers-reduced-motion: no-preference)`.** Colour, shadow and opacity transitions may stay under reduced motion; transforms and animations don't. Don't use a global `animation-duration: 0.01ms` override.
- **Nothing loops for long.** Anything that plays by itself stops within about 5–7 seconds (WCAG 2.2.2). Loops are allowed only on hover (the aurora).
- `body { overflow-x: clip; }` so entrance transforms never cause sideways scrolling (`clip`, not `hidden`, keeps a sticky header working).

---

## 14. Performance notes

- Bootstrap from the jsDelivr CDN with SRI; no jQuery. Small vanilla scripts, loaded with `defer`, only where needed.
- Fonts self-hosted as variable `woff2` files.
- Pictures in WebP with width and height set, so the layout doesn't shift.
- Analytics (Google Tag Manager) loads only after cookie consent.
- The Israel site scores 96–98 for mobile performance in Lighthouse, with 100 for accessibility and best practices.
