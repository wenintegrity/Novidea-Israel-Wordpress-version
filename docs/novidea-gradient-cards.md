# Novidea gradient cards: CSS to reuse

From the Novidea Israel site (novidea.co.il), 23/12/2026. This file is self-contained: copy the CSS and HTML below into the Novidea Global site and they work as they are. They need no framework, build step or JavaScript.

There are two card families:

1. **Gradient border cards** (outline): white cards with a 3px pastel gradient border. On hover or keyboard focus, the border colours turn slowly round the card and soft coloured clouds drift in from the edges (the "aurora"). There are two variants:
   - **Numbered:** a large gradient number (01, 02, 03 …) above the title.
   - **Plain:** an icon instead of the number.
2. **Gradient fill cards:** the whole card is filled with a soft gradient, from pastel blue through soft lilac to soft gold. There are three directions: down, across and diagonal. Use one direction per page.

See them live: the outline cards are on https://novidea.co.il/solution and the home page. The gradient fill cards are on https://novidea.co.il/why-novidea and https://novidea.co.il/israel.

---

## 1. Palette tokens used by the cards

If the Global site already has these colours under other names, map them; otherwise paste this block.

```css
:root {
  --color-navy: #1a1440;      /* deep indigo: card text */
  --color-yellow: #dda63a;    /* gold */
  --color-sky: #7fb6d6;       /* dusty blue */
  --color-lilac: #afa3ff;     /* lilac */
  --color-lilac-100: #eeebff; /* soft lilac */
  --color-yellow-50: #faf0da; /* soft gold */
  --color-white: #fff;
  --color-grey-700: #55565f;  /* secondary text */

  --space-2: 0.5rem;
  --space-6: 1.5rem;
  --space-8: 2rem;
  --space-12: 3rem;
  --radius-card: 1.25rem;     /* 20px corners on every card */
  --font-heading: 'Campton', 'Poppins', system-ui, sans-serif;
}
```

---

## 2. HTML

### Card grid with numbered gradient border cards

```html
<ul class="nv-cards nv-cards--3 nv-cards--outline">
  <li>
    <div class="nv-card nv-aurora">
      <span class="nv-card__number" aria-hidden="true">01</span>
      <h3 class="nv-card__title">Policy administration</h3>
      <p class="nv-card__body">One place for quotes, binding, endorsements and renewals.</p>
    </div>
  </li>
  <li>
    <div class="nv-card nv-aurora">
      <span class="nv-card__number" aria-hidden="true">02</span>
      <h3 class="nv-card__title">Claims</h3>
      <p class="nv-card__body">…</p>
    </div>
  </li>
  <!-- more cards -->
</ul>
```

- **Plain variant (icon instead of number):** use the same markup with an `<img class="nv-card__icon" src="…" alt="">` (or an inline SVG) in place of the number span.
- **Number accessibility:** the number is decorative (`aria-hidden="true"`), because the list order already carries it for screen readers.

### Card grid with gradient fill cards

```html
<ul class="nv-cards nv-cards--3 nv-cards--gradient nv-cards--gradient-diagonal">
  <li>
    <div class="nv-card">
      <img class="nv-card__icon" src="icon.svg" alt="" width="48" height="48">
      <h3 class="nv-card__title">Built for insurance</h3>
      <p class="nv-card__body">…</p>
    </div>
  </li>
  <!-- more cards -->
</ul>
```

Direction classes, added next to `nv-cards--gradient`:

| Class | Direction |
|---|---|
| none | top to bottom |
| `nv-cards--gradient-across` | from the start side to the end side (left to right in English) |
| `nv-cards--gradient-diagonal` | from the top-start corner to the bottom-end corner |

### A whole card as a link

To make the whole card one link, put the link on the title and stretch it over the card:

```html
<div class="nv-card nv-aurora">
  <h3 class="nv-card__title"><a class="nv-card__link" href="/solutions/brokers">Brokers</a></h3>
  <p class="nv-card__body">…</p>
</div>
```

```css
.nv-card__link { color: inherit; text-decoration: none; }
.nv-card__link::after { content: ''; position: absolute; inset: 0; z-index: 1; } /* the whole card is clickable */
.nv-card__link:focus-visible { outline: none; } /* the card shows the focus ring instead (below) */
.nv-card:focus-within { outline: 2px solid var(--color-navy); outline-offset: 2px; }
```

---

## 3. CSS

```css
/* ---------- Grid: 1 column, 2 from 768px, 3 from 992px ---------- */
.nv-cards {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: var(--space-6);
  margin: 0;
  padding: 0;
  list-style: none;
}
@media (min-width: 768px) {
  .nv-cards { grid-template-columns: repeat(2, minmax(0, 1fr)); }
}
@media (min-width: 992px) {
  .nv-cards--3 { grid-template-columns: repeat(3, minmax(0, 1fr)); }
}

/* ---------- Card base ---------- */
.nv-card {
  position: relative;      /* keeps a stretched card link inside its own card */
  box-sizing: border-box;  /* padding and border inside the height (Bootstrap sets this globally) */
  block-size: 100%;
  padding: var(--space-6);
  border-radius: var(--radius-card);
  color: var(--color-navy);
}
.nv-card__title {
  margin: 0 0 var(--space-2);
  font-family: var(--font-heading);
  font-size: 1.25rem;
  font-weight: 600;
  line-height: 1.4;
  text-wrap: balance;
}
.nv-card__body {
  margin: 0;
  color: var(--color-grey-700);
}
.nv-card__icon {
  display: block;
  inline-size: 3rem;
  block-size: 3rem;
  margin-block-end: 1rem;
}

/* Pastel stops shared by both families */
.nv-cards--outline,
.nv-cards--gradient {
  --nv-grad-top: color-mix(in srgb, var(--color-sky) 45%, var(--color-white));
  --nv-grad-end: color-mix(in srgb, var(--color-yellow) 40%, var(--color-white));
}

/* ---------- 1. Gradient border card (outline) ---------- */
.nv-cards--outline .nv-card {
  display: flex;
  flex-direction: column;
  padding: var(--space-8);
}

/* Large number filled with the gradient */
.nv-card__number {
  display: block;
  margin-block-end: var(--space-12);
  font-family: var(--font-heading);
  font-size: clamp(3.5rem, 2.8rem + 3vw, 5rem);
  font-weight: 700;
  line-height: 1;
  background: linear-gradient(to bottom, var(--color-lilac), var(--nv-grad-end));
  -webkit-background-clip: text;
  background-clip: text;
  color: transparent;
}

/* The aurora: white card, 3px turning pastel border, clouds on hover.
   Layers: the card's own background (white padding-box over a conic gradient that shows in the
   transparent border); ::before the blurred clouds, clipped to the card; ::after an oval white
   centre so the text always sits on white. */
@property --nv-aurora {
  syntax: '<angle>';
  inherits: true;          /* must be true: the clouds follow the card's angle */
  initial-value: 0deg;
}

.nv-aurora {
  position: relative;
  isolation: isolate;
  overflow: clip;          /* keeps the blurred clouds inside the card */
  border: 3px solid transparent;
  background:
    linear-gradient(var(--color-white), var(--color-white)) padding-box,
    conic-gradient(
        from var(--nv-aurora),
        color-mix(in srgb, var(--color-sky) 45%, var(--color-white)),
        color-mix(in srgb, var(--color-lilac) 55%, var(--color-white)),
        color-mix(in srgb, var(--color-yellow) 40%, var(--color-white)),
        color-mix(in srgb, var(--color-lilac) 55%, var(--color-white)),
        color-mix(in srgb, var(--color-sky) 45%, var(--color-white))
      )
      border-box;
}

.nv-aurora::before,
.nv-aurora::after {
  content: '';
  position: absolute;
  pointer-events: none;
}

/* Clouds: five soft blobs, blurred, hidden until hover */
.nv-aurora::before {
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

/* Oval white centre, fading out softly: no straight edges */
.nv-aurora::after {
  inset: 0;
  z-index: -1;
  background: radial-gradient(ellipse 58% 52% at 50% 50%, var(--color-white) 25%, transparent 100%);
}

.nv-aurora:is(:hover, :focus-within)::before {
  opacity: 0.8;
}

/* Movement only for visitors who haven't asked for reduced motion */
@media (prefers-reduced-motion: no-preference) {
  .nv-aurora:is(:hover, :focus-within) {
    animation: nv-aurora 4s linear infinite;            /* the border turns */
  }
  .nv-aurora:is(:hover, :focus-within)::before {
    animation: nv-aurora-cloud 14s linear infinite;     /* the clouds drift */
  }
}

@keyframes nv-aurora {
  to { --nv-aurora: 360deg; }
}
@keyframes nv-aurora-cloud {
  to { rotate: 360deg; }
}

/* ---------- 2. Gradient fill card ---------- */
.nv-cards--gradient {
  --nv-grad-dir: to bottom;
}
.nv-cards--gradient-across {
  --nv-grad-dir: to right;           /* English (LTR): left to right */
}
.nv-cards--gradient-diagonal {
  --nv-grad-dir: to bottom right;    /* English (LTR): top-left to bottom-right */
}
/* Right-to-left languages: gradients have no logical keywords, so flip them by hand */
[dir='rtl'] .nv-cards--gradient-across { --nv-grad-dir: to left; }
[dir='rtl'] .nv-cards--gradient-diagonal { --nv-grad-dir: to bottom left; }

.nv-cards--gradient .nv-card {
  background: linear-gradient(
    var(--nv-grad-dir),
    var(--nv-grad-top),
    var(--color-lilac-100) 50%,
    var(--color-yellow-50)
  );
}
```

---

## 4. Rules that came out of design reviews

- **Text is always indigo and grey on these cards**, on any section background, because the cards are always light. Contrast was checked at every point of the fill gradient: grey text is 5.4:1 at the blue top, 6.2:1 on lilac and 6.4:1 at the gold end (WCAG AA needs 4.5:1).
- **One gradient direction per page**, the same on all of the page's cards.
- **Keep the oval white centre in the aurora.** Without it the clouds sit behind the text and look boxed. The owner wanted it to "spread like a cloud".
- **`inherits: true` on `@property --nv-aurora`** is required: with `false` the clouds stop following the border.
- **Reduced motion:** the clouds still fade in on hover (an opacity change), but nothing turns or drifts.
- **Hover and keyboard:** the aurora uses `:hover` and `:focus-within`, so keyboard users get the same effect when they tab into a card's link.
- **Browser support:** `@property`, `color-mix()` and `conic-gradient` are supported in all current browsers. Where `@property` isn't supported, the border simply doesn't turn; the card still looks right.
- **Corners:** 20px (`--radius-card`) on every card.
