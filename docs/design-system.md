# Design system: Novidea Israel

**Owner:** Design agent (`design`) · **Status:** Draft v0.1 · **Last updated:** 19/11/2026

> **Ported from the Astro project on 22/11/2026.** The design rules are unchanged; only file paths and mechanisms were updated. Mapping: `src/styles/tokens.css` → `wp-content/themes/novidea-israel/assets/css/tokens.css`; `src/styles/bootstrap-brand.css` → `wp-content/themes/novidea-israel/assets/css/brand.css`; header, footer, lead banner and 404 styles → the theme's `assets/css/layout.css`; `src/components/blocks/*.astro` → the blocks in `wp-content/plugins/novidea-blocks/blocks/<name>/` (`render.php` + `style.css`); `src/i18n/` strings → translation files (text domains `novidea-israel` and `novidea-blocks`); pictures in `src/assets/` → the WordPress media library. See `docs/wordpress.md`.

**Source:** *Novidea Brand Guidelines*, July 2022 (PDF from Novidea marketing; not stored in this repo). Where this document departs from the brand book, it says so and gives the reason. The usual reason is accessibility, which is a legal requirement in Israel (IS 5568 / WCAG 2.1 AA, see `AGENTS.md` §4.3).

**Implemented in:** `wp-content/themes/novidea-israel/assets/css/tokens.css` (tokens) and `wp-content/themes/novidea-israel/assets/css/brand.css` (the brand layer over Bootstrap 5.3.9, a trimmed copy served from the theme; see `docs/decisions/0001-bootstrap-5-via-cdn.md`, `0004-trimmed-bootstrap-css.md` and §13), plus each block's `style.css` in the `novidea-blocks` plugin. Components use tokens only. A raw hex value or pixel size in a component, or an inline `style` attribute, is a bug.

Section 12 lists open items that need input from Novidea marketing. Anything marked **(pending)** below depends on one of them.

---

## 0. Minimal line (25/12/2026, owner)

The site follows the Novidea Global designer's handover, [novidea-minimal-design-handover.md](novidea-minimal-design-handover.md).
Where this file and the handover differ, the handover wins, except for the choices below. The design before it is kept as the git
tag `design-lilac-gold-2026-12-25` (revert point).

Applied: gold hover #dfa91f and tint #fef6dd · semibold (600) headings with tight letter spacing · 12px card corners (8px inner) ·
section spacing `clamp(3.5rem, 1.25rem + 5.6vw, 7.5rem)` · title bar 2.5rem × 3px · white heroes and page headers with a hairline
below, the product artwork on a soft-lilac panel · a white 92% header, grey menu items, a 2px violet bar under the current page, no
lilac fill · red primary buttons (red outline as the secondary), gold `btn-accent` only for the demo calls to action (header button,
hero main button, closing banner) · buttons never lift, a slight press · link cards and blog cards with a hairline (`.nv-hairline`),
a violet-tinted border and faint shadow on hover, never rising · every feature-card style a flat soft-lilac block, the numbered style
with a flat lilac number (the saved style names stay) · panels (lead form, location) with a hairline and no shadow (`.nv-panel`) ·
the aurora, card gradients and the "fade" section gradient removed · pills with a navy-200 hairline, selected chips soft lilac with a
violet-tinted border · the logo row without boxes, logos in grey · picture, video and demo frames with a hairline and a very soft shadow
· the closing banner a lilac panel with 12px corners inside the container · running-text links underlined.

Kept on purpose (this site):
- **Hebrew type:** Rubik, not Poppins (Poppins has no Hebrew); English keeps Poppins. Hebrew letter spacing is lighter (−0.01em
  headings, −0.015em display) because Hebrew letters crowd quickly.
- **Logo:** the owner's new logo colours (#f5c12f, #181340), not the handover's older #dea73a / #0f1238.
- **Entrance motion** (scroll reveals, the hero artwork entrance, the filter transitions, the logo slider, the /ai menu sparkle) stays until the owner decides; the handover's "nothing moves" is applied to hover only.
- **Paragraph width:** `--measure` stays on the blocks that set it, not on every paragraph.
- **Mobile menu:** stays an indigo panel, with the lilac bar beside the current page.
- **Scroll progress line** under the header: removed (owner, 25/12/2026).
- **Numbered cards:** no visually hidden "Step n:"; the list order already gives it.

### 0.1 Heroes: dark on the home page, light on internal pages (owner, 27/12/2026 and 31/12/2026)

**Since 31/12/2026 only the home page has a dark hero.** Every internal page header is light (`.nv-hero-light`, plugin
`common.css`): `--color-lilac-50` with the same two corner lights, much softer (gold top-right, lilac bottom-left), indigo title,
`--color-grey-700` lead text, violet eyebrow, indigo focus ring, and the standard white site header above it. The pictures, their 3D
look and the background marks are the same as on the dark hero; only the picture's shadow is lighter (`--nv-art-shadow`,
`--nv-art-shadow-far`). A header picture should have a transparent or light background. The rest of this section describes the
dark hero (home) and what the two share.

The owner replaced the white heroes with dark ones, from a reference screenshot. Revert point: git tag `design-minimal-2026-12-27`.

- **Surface** (`.nv-hero-dark`, plugin `common.css`): the home hero is deep indigo `#120d33` with two
  corner lights, as in the owner's reference: warm gold from the top-right corner and violet-blue from the bottom-left (27/12/2026).
  White titles, lead text `--color-navy-muted`, focus ring gold. The product artwork sits straight on the dark surface.
- **Gold line:** the first part of the home title (`titleStrong`, "נובידאה") is gold. Page headers take an optional short line
  above the h1 (`eyebrow` attribute, 27/12/2026), violet at h4 size; empty = nothing shown.
- **Background marks** (`novidea_hero_orbits( $slug )`, 27/12/2026): every page shares two thin tilted gold rings with glowing
  nodes and a few gold particles; each page adds its own small set, related to its content, thin lilac lines at low opacity: home a
  line chart (three segments) and two outline squares · /ai four-point "AI" stars (gold) · /solution three systems whose lines meet
  in one point · /capabilities a renewal-cycle arrow and a grid of modules · /why-novidea 360° arcs and a shield · /israel a map pin
  with a ping and a dotted route. Marks stay inside the visible area around the picture, never over the text. Nodes, particles and
  stars glow three times after load, then rest; still with "reduce motion". Hidden from assistive technology.
- **Buttons:** gold `btn-accent` main button and a gold-outline `btn-outline-accent` second button (white text; gold fill with
  indigo text on hover).
- **Header:** on pages that open with the hero, so the home page only (`body.has-dark-hero`, theme `inc/setup.php`) the header is solid
  `#120d33`, white wordmark, menu white at 78% (white on hover and for the current page), a 2px gold bar under the current page.
  All other pages keep the white header. The mobile menu panel is unchanged.
- A navy section right after the dark hero gets a white 10% hairline between the two.
- **3D artwork** (27/12/2026, owner): on both heroes the HTML artwork is one plane tilted in perspective
  (`perspective(170cqw) rotateX(26deg) rotateY(26deg) rotateZ(-9deg) scale(1.04)`, the left side nearer), built as two layers: the
  window and one slab stepped down and to the left behind it, each with a lilac edge (thickness) drawn as stacked hard shadows.
  Callouts float on the same plane with a deeper shadow. About 25% larger than the flat version: on desktop the picture takes 7 of 12
  columns and the text 5. The hero clips sideways overflow. Replaces the 23/12/2026 "no 3D tilt" choice; check the text stays sharp.
- **Bars in the artwork:** gold and dark blue (`#F5C131`, `#4F3FB8`) in turn (home "פוליסות לפי ענף", the /ai column chart).
- **Callouts:** a thinner 3D edge than the window (three steps toward the bottom-left) and a floating shadow; the icon tile looks
  pressed in (inner shadow at the top, light rim at the bottom).

The rest of the minimal line stays as above.

### 0.2 Unslop review (28/12/2026, owner)

From the owner's "unslop UI" recommendations (six posts, merged), only what fits a marketing site:
- **No coloured side lines:** quote attribution (was a red line, 22/12/2026), blog quote citations, and the lead-form notices
  (now a soft status tint with a full hairline: gold for the consent notice, red for errors).
- **No middle dots as separators** in site text: the quote's role and company sit on their own lines; the blog author is
  "name, role". The product illustrations in the hero artwork keep theirs: they show the product screen.
- **One size fewer:** the customer names use the body size (were 1.05rem).
- **Scrollbar:** thin and quiet (`scrollbar-width: thin`, a light indigo thumb), still visible.

Already met (checked): no eyebrow text in use, "בקרוב" badges only on what is not available yet, layout shift 0 on home,
/solution and the blog, whole cards clickable (link cards, blog cards), one date format (DD/MM/YYYY), action-named buttons.

Not applied, on purpose: the dark hero's glows and gradients, the /ai stars and the AI menu sparkle (owner's choices,
27/12/2026), bold headings and two type families (Rubik for Hebrew, Poppins for English), and product-only rules (modals,
skeletons, table rows, empty/loading/error states). Copy changes (buzzwords) go through the Content agent with the owner's approval.

### 0.3 Backdrop panel behind the interactive demos (28/12/2026, owner, after zapier.com)

- Every interactive demo (the product illustration in the sections under the hero, not the hero artwork) sits on one large rounded panel (`--radius-card`) filled with a soft brand gradient of lilac, violet and gold. Decorative only, no content in it.
- **Interactive demos:** `.nv-backdrop` wraps the demo frame; the pause button stays under the panel.
- **Corner and gradient per page** (owner, 28/12/2026): the demo sits flush in one corner of the panel (never cropped), with an open margin on the other two sides, where the glows show. The variant class `nv-backdrop--1…4` comes from `blocks/interactive/render.php` by page; other pages get a stable pick.
- **Mesh gradient** (owner, 28/12/2026, after zapier.com): each panel is a field of large soft colour blobs and a light diagonal streak, blurred together (`.nv-backdrop::before`, `--nv-bd-mesh` per variant). One colour family per panel with one contrasting corner, like the reference. Static, painted once. Open margin about 11% of the width.
  - 1 home: demo bottom-left; violet tones, pale streak top-left, deep violet top-right, gold low on the right.
  - 2 platform: demo bottom-right; gold tones, cream streak top-left, deep amber top-right, a cool lilac corner.
  - 3 capabilities: demo top-left; deep indigo to violet, lilac light top-right, gold bottom-right.
  - 4 ai: demo top-right; lilac and gold on the diagonal, gold top-left, violet bottom-left.
- Not on the heroes: their artwork keeps the dark hero treatment (§0.1).
- Gradient positions are physical on purpose: it is a picture, the same in both directions.

## 1. Principles

1. **Same brand, local voice.** This is Novidea, not a sub-brand. Logo, palette, typefaces and visual language come from the brand book.
2. **Hebrew first.** Every layout is designed in RTL first and then checked in LTR. English is not the base that Hebrew gets flipped from.
3. **Accessible by default.** When a brand pairing fails WCAG 2.1 AA contrast, we change the pairing and keep the brand colors. We never ship the failing pairing.
4. **Tokens only.** Every color, size, space, radius, shadow, duration and breakpoint is a token.
5. **Light pages.** The brand's look comes from flat color, type and the slanted panel, not from heavy imagery or effects. That keeps us within the performance budget (LCP < 2.5s, CLS < 0.1).

---

## 2. Logo

### Variants

| Variant | Wordmark | Mark (stripes) | Use on |
|---|---|---|---|
| Color, light | Navy `#101338` | Yellow `#FDD011` | White, navy-50, yellow-50 |
| Color, dark | White | Yellow `#FDD011` | Navy |
| Black | Black | Black | Single-color print, light backgrounds where color isn't possible |
| White | White | White | Photos or colored backgrounds where the color version lacks contrast |

Don't place the color logo on yellow, sky or red backgrounds: the yellow mark disappears or clashes. Use the black version there.

**Implementation:** the official SVG's paths, unedited, in the theme's `assets/images/logo-shapes.svg`. `novidea_logo()` in `inc/template-tags.php` inlines it and picks the variant: `variant="light"` (default) or `"dark"` (navy surfaces). Only fills change. The mark's own yellow (`#fccf0f`, token `--color-logo-yellow`) is kept as delivered.

### Clear space and size

- **Clear space:** the brand book requires 15 mm of clear space around a logo with a minimum height of 25 mm. On screen we keep the same ratio: clear space on every side is **at least 60% of the logo's rendered height**. Nothing (text, borders, image edges) goes inside it.
- **Minimum height on screen:** 24 px (mobile header) and 32 px (desktop header). The brand book only sets a print minimum (25 mm), so these screen minimums are our proposal.

### RTL

The logo is **never mirrored** and never re-ordered. "Novidea" is a Latin wordmark and reads left to right on Hebrew pages too. Only its *position* follows the layout: it sits at the inline-start of the header, which is the right side in Hebrew and the left in English.

### Don't

Don't stretch, recolor, rotate, outline or add effects to the logo, and don't translate or transliterate the wordmark (never "נובידאה" in place of the logo).

---

## 3. Color

### 3.0 Lilac and gold palette (in use since 22/12/2026)

The owner replaced the brand-book colors on the site with the lilac and gold palette ([design/lilac-gold-palette.md](design/lilac-gold-palette.md)). The token names stay, so components didn't change; only their values did. Where this section and §3.1 to §3.5 disagree, this section wins.

| Token | Was | Now | Palette name |
|---|---|---|---|
| `--color-navy` | `#101338` | `#1A1440` | Deep indigo (text, dark surfaces) |
| `--color-navy-800` | `#1B1F4A` | `#2B2366` | Indigo hover |
| `--color-navy-200` | `#D5D7E3` | `#DCD8E6` | Borders |
| `--color-navy-50` | `#F4F5F9` | `#F7F5F2` | Warm white (subtle surface, standard cards) |
| `--color-navy-muted` | `#C3C4CD` | `#C4BFD9` | Secondary text on indigo (9.7:1) |
| `--color-yellow` | `#FDD011` | `#F5C131` | Gold (buttons, icon fills; owner 24/12/2026, was `#DDA63A`). Indigo text 10.3:1; never white text (1.7:1) or gold text on white |
| `--color-yellow-600` | `#E6BC00` | `#E0A91B` | Gold hover (indigo text 8.1:1) |
| `--color-yellow-50` | `#FFF8D6` | `#FDF3D6` | Soft gold (tint surface, notices; grey-700 text 6.6:1) |
| `--color-lilac-100` | 35% lilac on white | `#EEEBFF` | Soft lilac (highlighted cards) |
| `--color-violet` | — | `#4F3FB8` | Deep violet (links on light surfaces) |
| `--color-sky` | `#61C2EE` | `#7FB6D6` | Dusty blue (charts and demos only) |
| `--color-red`, `--color-red-700` | `#ED4443`, `#C22E2D` | `#C23F3F` | Brick red (errors only) |
| `--color-grey-700` | `#5E6066` | `#55565F` | Text grey |


- **Main button** (`btn-accent`, the header "לתיאום הדגמה"): gold with indigo text (white text on a deeper gold was tried and undone, owner 23/12/2026). All buttons are gold since 24/12/2026 (owner; they were brick red with white text): `btn-primary` gold with indigo text (10.3:1), hover `--color-yellow-600` #E0A91B (8.1:1); `btn-outline-primary` gold border with indigo text, filled gold on hover; the HubSpot submit button matches. The logo keeps its own gold (`--color-logo-yellow` #DEA73A).
- **Separator lines are brick red too** (owner, 22/12/2026): the bar under section titles (`.title-accent`) and the 4 px side edge of quotes. Link cards, the lead form card and the location card have the /solution gradient border instead (owner, 23/12/2026). The lead form's consent notice keeps its gold edge, because a red edge there means an error.
- **Links:** deep violet on light surfaces, indigo on hover; lilac on indigo.
- **Lead banner** ("מוכנים להוביל…"): lilac (`surface-sky`), no longer yellow, so gold stays for small highlights.
- **Icons** (`assets/icons/*.png`): recolored from yellow and navy to gold and indigo with an exact color map (anti-aliasing kept).
- **Interactive demos and the HubSpot form:** the same hex values.
- **Logo and favicons (owner, 24/12/2026; until then mark `#DEA73A`, wordmark `#0F1238`):** the mark is gold `#F5C12F` (`--color-logo-yellow`), the wordmark navy `#181340` (`--color-logo-navy`, white on dark). Same paths, only fills change. favicon.ico (16, 32, 48), icon-192.png and apple-touch-icon.png (transparent) and the logo PNG used in structured data come from the owner's files; the logo in the share image (`og/novidea-share.jpg`) was recoloured to match.
- **Not changed:** the hero and page-header pictures and the link-preview image (og/novidea-share.jpg), whose artwork has the old yellow until new exports replace them.

### 3.1 Brand palette (from the brand book)

| Token | Hex | Name | Pantone |
|---|---|---|---|
| `--color-navy` | `#101338` | Navy | 7463C |
| `--color-yellow` | `#FDD011` | Yellow | 108C |
| `--color-sky` | `#61C2EE` | Sky (no longer used on the site: replaced by lilac, owner 22/12/2026) | 2985C |
| `--color-lilac` | `#AFA3FF` | Lilac: header CTA, accent buttons, menu hover bar, sky surface, demo accents, the hero glow; soft lilac (`--color-lilac-100`, 35% on white) on feature cards | — |
| `--color-red` | `#ED4443` | Red | 199C |

> **Red discrepancy:** the brand book gives red as Hex `#ED4443` but RGB 234/68/67, which is `#EA4443`. We use the hex value. Marketing needs to confirm (§12).

### 3.2 Derived colors (added for accessibility and states)

None of these are in the brand book. Each one fills a gap the brand palette can't cover accessibly.

| Token | Hex | Purpose |
|---|---|---|
| `--color-white` | `#FFFFFF` | Page background, text on navy |
| `--color-navy-800` | `#1B1F4A` | Hover for navy buttons |
| `--color-navy-200` | `#D5D7E3` | Decorative borders and dividers on light surfaces (not for form fields) |
| `--color-navy-50` | `#F4F5F9` | Subtle section background |
| `--color-navy-muted` | `#C3C4CD` | Secondary text on navy |
| `--color-yellow-600` | `#E6BC00` | Hover for yellow buttons |
| `--color-yellow-50` | `#FFF8D6` | Tinted section background |
| `--color-red-700` | `#C22E2D` | Error text and error borders on light surfaces |
| `--color-grey-700` | `#5E6066` | Secondary text and form-field borders on light surfaces |
| `--color-grey-100` | `#ECEDEE` | Disabled backgrounds, decorative dividers |

### 3.3 Surfaces

A section picks one surface. The surface decides every text, link and focus color inside it. Ratios are WCAG 2.1 contrast ratios, computed for this document.

**Bands (owner, 23/12/2026):** the page and `light` sections are light grey `--color-page` #F7F7F7; `subtle` sections are white; `fade` runs white → soft lilac (`--color-lilac-100`) → white. The first section under the hero or page header is its own band: a `light` one turns white, and a `subtle` one right after it turns grey, so neighbouring sections always differ. Contrast stays at or above the table below (grey is darker than white by only 3%).

| Surface | Background | Body text | Secondary text | Links | Focus ring |
|---|---|---|---|---|---|
| `light` | white | navy **17.91** | grey-700 **6.29** | navy, underlined | navy |
| `subtle` | navy-50 | navy **16.44** | grey-700 **5.77** | navy, underlined | navy |
| `tint` | yellow-50 | navy **16.76** | navy only | navy, underlined | navy |
| `navy` | navy | white **17.91** | navy-muted **10.32** | yellow **12.12**, underlined | yellow **12.12** |
| `sky` | sky | navy **8.92** | navy only | navy, underlined | navy |

The `yellow` and `red` surfaces were removed (no block offered them; 23/12/2026).

### 3.4 Forbidden pairings

These appear in the brand book or would be tempting, and **fail WCAG AA**:

| Pairing | Ratio | Use instead |
|---|---|---|
| White text on yellow | 1.48 | Navy on yellow |
| White text on sky (e.g. the brand's "Get A Demo" button) | 2.01 | Navy on sky (8.92) |
| White text on red (e.g. the brand's stat band captions, "Request A Demo" button) | 3.81 | Navy on red (4.70) |
| Grey `#A7A9AC` text on white | 2.36 | grey-700 (6.29) |
| Sky, red or yellow **text** on white | 2.01 / 3.81 / 1.48 | Navy text; red-700 (5.64) for errors only |
| grey-700 text on yellow or sky | 4.25 / 3.13 | Navy |
| Brand grey as a form-field border (needs 3:1) | 2.36 | grey-700 |

### 3.5 Other color rules

- **No dark mode** in v1. Navy sections give the site its dark moments.
- **No new hues.** There is no brand green, so success messages use navy text plus a check icon.
- Never use color as the only signal. Errors get an icon and text, and links get an underline.

---

## 4. Typography

### 4.1 Families

The brand typefaces have no Hebrew glyphs, so Hebrew pages need a Hebrew family.

| Role | English pages (`lang="en"`) | Hebrew pages (`lang="he"`) |
|---|---|---|
| Headings | **Campton** (brand headline face) **(pending licence)**, falling back to Poppins 700 | **Rubik** |
| Body and UI | **Poppins** (brand text face) | **Rubik** |
| Not used on web | Century Gothic (the brand book reserves it for PowerPoint) | |

**Why Rubik for Hebrew:** it's geometric like Campton and Poppins, its slightly rounded corners echo the rounded ends of the logo stripes, it ships Hebrew and Latin in one variable font (weights 300 to 900), and it's open source (OFL), so we can self-host it. Heebo is the fallback choice if marketing wants a less rounded look. Marketing needs to approve this choice (§12).

**Latin inside Hebrew pages:** on Hebrew pages, product names like Novidea and Salesforce render in Rubik's Latin glyphs, not Poppins. That keeps x-height and weight consistent within a line. This happens automatically because Rubik comes first in the Hebrew stack.

```css
--font-body-en:    "Poppins", system-ui, sans-serif;
--font-heading-en: "Campton", "Poppins", system-ui, sans-serif;
--font-body-he:    "Rubik", system-ui, sans-serif;
--font-heading-he: "Rubik", system-ui, sans-serif;
```

The Code agent maps `--font-body` and `--font-heading` to the right pair from the page's `lang`, never per component.

**Loading:** self-hosted WOFF2 only, `font-display: swap`. Preload only the body font of the current locale. Load Poppins at 400, 500 and 700 (Latin subset), Rubik as a variable font (Hebrew and Latin subsets), and Campton Bold only once licensed.

### 4.2 Type scale

Hebrew glyphs look smaller than Latin at the same size, so Hebrew body sizes are about one step larger and line-heights looser. Headings use fluid sizes (`clamp`) between 375 px and 1440 px.

| Token | English: size / line-height | Hebrew: size / line-height | Weight | Use |
|---|---|---|---|---|
| `--text-display` | 36 → 56 px / 1.1 | 36 → 56 px / 1.2 | 700 | Hero headline only |
| `--text-h1` | 32 → 48 px / 1.15 | 32 → 48 px / 1.25 | 700 | Page title |
| `--text-h2` | 26 → 36 px / 1.2 | 26 → 36 px / 1.3 | 700 | Section title |
| `--text-h3` | 20 → 24 px / 1.3 | 20 → 24 px / 1.4 | 700 (en), 600 (he) | Card and feature titles |
| `--text-h4` | 20 px / 1.4 | 21 px / 1.5 | 600 | Feature card titles, footer column titles, customer quotes |
| `--text-body-lg` | 18 px / 1.6 | 19 px / 1.7 | 400 | Intro paragraphs (same size as body since 20/11/2026) |
| `--text-body` | 18 px / 1.6 | 19 px / 1.7 | 400 | All paragraph text, site-wide |
| `--text-button` | 16 px | 17 px | 500 | Buttons |
| `--text-sm` | 14 px / 1.5 | 15 px / 1.6 | 400–500 | Captions, labels, footer |
| `--text-xs` | 12 px / 1.5 | 13 px / 1.6 | 500 | Legal fine print only |

**One paragraph size:** every paragraph, intro or not, is 19 px in Hebrew, so text sections read evenly (especially on mobile). Card titles (`--text-h4`, 21 px) stay above it.

Use sizes in `rem` so text scales with the reader's browser settings. Text must stay readable at 200% zoom with no loss of content (WCAG 1.4.4).

### 4.3 Headline style

The brand's signature headline pairs a **bold** phrase with a **regular** phrase, set in capitals in English (for example **EMPOWER YOUR PEOPLE** with the intelligent insurance distribution platform).

- **English:** write copy in sentence case and apply capitals with CSS (`text-transform: uppercase`), so screen readers don't spell words out. Use capitals only for `display`, `h1` and `h2`, and only for headlines of 8 words or fewer. `h3` and below stay in sentence case. Letter-spacing for capitals is `0.01em`.
- **Hebrew has no capitals.** Get the same contrast from weight alone: Rubik 700 for the first phrase and 400 for the rest. Never add letter-spacing to Hebrew, since it breaks the letterforms.
- Mark the bold phrase with `<strong>` in content. Its style comes from the heading component, not from inline styles.

---

## 5. Space, layout and breakpoints

### 5.1 Spacing scale (4 px base)

| Token | Value | | Token | Value |
|---|---|---|---|---|
| `--space-1` | 4 px | | `--space-8` | 32 px |
| `--space-2` | 8 px | | `--space-10` | 40 px |
| `--space-3` | 12 px | | `--space-12` | 48 px |
| `--space-4` | 16 px | | `--space-16` | 64 px |
| `--space-5` | 20 px | | `--space-24` | 96 px |
| `--space-6` | 24 px | | | |

**Section padding (block direction):** 48 px on mobile, 64 px on tablet, 96 px on desktop (`--section-pad`).

### 5.2 Breakpoints

Mobile-first, using **Bootstrap 5.3's breakpoints and grid unchanged** (the prebuilt CSS isn't recompiled, only trimmed; ADR 0004). The design widths match the visual-regression viewports in `AGENTS.md` §3.4.

| Bootstrap tier | Min width | Container max width | Design width | Notes |
|---|---|---|---|---|
| xs | 0 | 100% | **375 px** (mobile) | Single column |
| sm | 576 px | 540 px | | |
| md | 768 px | 720 px | **768 px** (tablet) | Slant appears, section padding grows |
| lg | 992 px | 960 px | | Header switches from menu button to inline nav |
| xl | 1200 px | 1140 px | | |
| xxl | 1400 px | 1320 px | **1440 px** (desktop) | |

- 12 columns at every tier, gutter 1.5 rem (Bootstrap `$grid-gutter-width`), container padding 0.75 rem per side.
- **Row gutters must not exceed the container padding horizontally.** `g-5` overflows by 12 px on mobile, so use `gx-4 gy-5` or smaller.
- Long-form text max width: `--measure: 68ch`.
- **Reflow:** every page must work at **320 px** wide with no horizontal scroll (WCAG 1.4.10), even though we design at 375 px.

### 5.3 Logical properties

All spacing and positioning in our CSS uses logical properties: `margin-inline-start`, `padding-block`, `inset-inline-end`, `text-align: start`. In markup, use Bootstrap's start/end utilities (`ms-*`, `me-*`, `ps-*`, `pe-*`, `start-0`, `end-0`, `text-start`, `text-end`, `float-end`). Hebrew pages load Bootstrap's RTL build, which flips them. The only physical-property exceptions are listed in §8.3, and each one needs a code comment.

---

## 6. Shape, depth and motion

| Token | Value | Use |
|---|---|---|
| `--radius-sm` | 2 px | Buttons, form fields |
| `--radius-card` | 20 px (1.25 rem) | Every card and framed media: feature, link, location, lead-form and logo cards, notices, demo frames, videos and section pictures (owner, 22/12/2026) |
| `--radius-full` | 9999 px | Avatars, pills, icon buttons |
| `--border-thin` | 1 px | Form fields, outline buttons, dividers |
| `--shadow-sm` | `0 1px 2px rgb(16 19 56 / 0.08)` | Sticky header after scrolling |
| `--shadow-md` | `0 8px 24px rgb(16 19 56 / 0.12)` | Hover lift on cards and tiles, dropdowns |
| `--duration-fast` | 120 ms | Color and underline changes |
| `--duration-base` | 200 ms | Menus, hover lift |
| `--ease-out` | `cubic-bezier(0.2, 0.8, 0.2, 1)` | All transitions |
| `--z-overlay` | 200 | Mobile menu, dropdowns |
| `--z-skip-link` | 300 | Skip link |

- Shadows have **no horizontal offset**, so they look the same in RTL and LTR.
- Under `prefers-reduced-motion: reduce`, drop transforms and movement; short color, shadow and opacity transitions stay. Each moving effect is written inside `@media (prefers-reduced-motion: no-preference)` next to its rule, never as a site-wide override (no global `animation-duration: 0.01ms`; Modern Web Guidance, "motion", 19/12/2026). No parallax, autoplaying carousels or auto-advancing sliders anywhere.

### 6.1 Scroll and entrance animation

Built on the browser's own IntersectionObserver and Web Animations API (no library; the Astro site used [Motion](https://motion.dev)), in the theme's `assets/js/animate-on-scroll.js`. Add attributes in markup; no per-component JavaScript.

| Attribute | Effect |
|---|---|
| `data-animate="fade-up"` | Fades in while rising 24 px (default) |
| `data-animate="fade-in"` | Fades in only |
| `data-animate="zoom-in"` | Fades in from 96% scale. Use for pictures |
| `data-animate="fade-start"` / `"fade-end"` | Fades in from the inline-start or inline-end side. **Follows the reading direction**: in Hebrew, `fade-start` enters from the right |
| `data-animate-children="<type>"` | Animates each child in turn, 0.08 s apart. Use on lists and grids |
| `data-animate-children="soft"` | Soft entrance (owner, 23/12/2026): each child fades in on its own as it scrolls into view, rising 12 px from 98% scale, over 0.9 s with a gentle ease (`cubic-bezier(0.22, 1, 0.36, 1)`); children that enter together follow each other 0.12 s apart. Used on the numbered cards (/solution) |
| `data-animate-delay="0.1"` | Extra delay in seconds |

Rules:
- **Content is never hidden by CSS.** The script hides only elements still below the fold when it runs, then reveals them once. Without JavaScript, everything is visible.
- **Reduced motion:** with "reduce motion" turned on, the script does nothing and the CSS entrances (`nv-enter-up` in the hero and page header) don't run: the content is simply there.
- **Duration** 0.6 s, easing `--ease-out` (0.9 s for `soft`). Entrances only; no exit animations, parallax, looping or autoplay.
- **Hero:** CSS-only entrance on load (the panel's content rises in, staggered). The hero picture doesn't animate, because it's the LCP element.
- **Hover:** buttons lift 2 px; feature icons grow 8%; audience tiles lift 4 px **only when they're links**, since a lift on a static tile suggests it's clickable.
- **Printing** shows all content regardless of animation state.
- **Tests** run with reduced motion by default; an animations spec checks the animated path. (In the Astro project: `playwright.config.ts` and `tests/e2e/animations.spec.ts`. Not yet ported to the WordPress site, see `Open tasks.md`.)

---

## 7. Visual language

### 7.1 Slanted panel

The brand's main graphic device is a flat color panel (usually yellow) with **one slanted edge** that overlaps a photo. See the "Empower your people" hero and the "Insurance management platform" banner in the brand book.

- **Slant:** the panel's edge facing the photo leans about 10°, wider at the top. Not built (the unused `--slant` token was removed, 23/12/2026). No slant on mobile, where the panel stacks under the photo with straight edges.
- **Direction:** the slant is always on the panel's **inline-start edge**, so the shape mirrors with the layout: on the left of the panel in English and on the right in Hebrew.
- **Implementation:** `clip-path: polygon()` has no logical form, so it needs a `:dir(rtl)` variant (an allowed exception, see §8.3).
- Colors: yellow panel with navy text by default. A sky or red panel is allowed for secondary banners, also with navy text.

### 7.2 Stripe motif

The five rounded diagonal bars from the logo mark appear as a large decorative overlay on photos (yellow, about 70% opacity) and as a faint watermark on yellow-50 backgrounds (as on the brand letterhead).

- It's decoration: `aria-hidden="true"` and no alt text.
- **Never mirror the stripe angle.** It comes from the logo. It can move to the other side of an image in RTL, but the bars always lean the same way.
- Never put text over the stripes.

### 7.3 Color tiles

Audience and solution blocks use flat tiles in sky, red, navy and yellow, each with a line icon, a capitalized title (English) and a link. See the Audience tile spec (§10.7) for text colors.

### 7.4 Icons

**Brand icons** are line illustrations with an offset yellow shape: a chart, a lightbulb, a cloud with a shield, gears, and so on. Use them for features, audiences and benefits. **The library (62 icons) lives in `wp-content/plugins/novidea-blocks/assets/icons/`**, rendered by the plugin's PHP helpers (`includes/helpers.php`) and picked in the editor with the block form's icon field.

- **Two versions per icon:** `<id>.png` has navy lines, for white, light-grey, yellow, sky and red surfaces. `<id>.on-dark.png` has white lines, for navy. The block picks the version from its surface.
- **Names and flags:** `assets/icons/icons.json` (ported from the Astro `icons.yaml`) holds the Hebrew and English names, a category, and `directional: true` for icons that point in the reading direction (`speed-horse`, `fast-track`). Those are mirrored on Hebrew pages.
- **Adding icons:** prepare both PNGs so they match the rest: white background removed, empty margin trimmed, artwork centred on a 350 px square at **88% fill**, so every icon looks the same size whatever margin its source file had. (The Astro project's `npm run icons` script did this; it isn't ported yet.) Put both files in the folder and add the names to `icons.json`. Icons are code, not media: adding one is a plugin change through git.
- **Sizes:** 32, 48 or 64 px (`size="md"`, `"lg"`, `"xl"`). Feature items and audience tiles use 64 px.
- Icons sit next to text that says the same thing, so they're decorative (`alt=""`).

**UI icons** (chevrons, menu, close, external link, check, error, social) use a single line set that matches the brand's stroke weight. Lucide (MIT licence) at stroke width 1.75, inlined as SVG, is the default. A few filled icons come from Bootstrap Icons (MIT, 16×16, the filled set in the plugin's `includes/helpers.php`), currently the "בקרוב" rocket. Decorative icons get `aria-hidden="true"`. Icon-only buttons get an accessible name from the translation files.

### 7.5 Photography

The brand book shows lifestyle photography: real people at work in bright, modern offices with natural light, often with the stripe overlay.

- **Originals** from marketing are kept outside the site (in the Astro project they're in `src/assets/brand/`) and are never edited. **Web-ready crops** (transparent margins trimmed) are uploaded to the WordPress media library, and blocks use those. WordPress makes responsive sizes on upload, as WebP where the server supports it (`includes/media.php` in the plugin).
- Editors pick pictures in a block's picture field from the media library and set the alt text there.
- Prefer photos that look local: Israeli offices, teams and cities. Use only licensed images.
- **Don't put stock people next to a named customer** (for example the Colmobil story). Readers would take them for that customer's staff.
- Aspect ratios: hero keeps its own (brand key visual), cards 4:3, people 1:1. Every image sets `width` and `height` to avoid layout shift.
- Content writes alt text in the page's language. Decorative images get `alt=""`.
- Don't mirror photos for RTL, since that reverses any text in them.

---

### 7.6 Title accent

A short yellow bar (56 × 5 px, `--space-4` below the text) under section titles in text and feature blocks (`.title-accent`). The content below the bar always starts `--space-8` (32 px) under it, in every section type. Decorative, so contrast rules don't apply. Not used on the home hero or internal page headers, which have the slanted yellow panel.

## 8. RTL and bidirectional text

### 8.1 What mirrors

| Mirrors in RTL | Doesn't mirror |
|---|---|
| Layout order (logo at the inline-start, nav, columns, grids) | The logo and the stripe motif |
| Arrows, "next" and "back" chevrons, "read more" arrows | Charts, graphs and trend arrows inside illustrations |
| Breadcrumb separators | Media controls (play, pause, forward) |
| Slanted panel edge | Phone numbers, emails, URLs, numbers |
| Brand icons that show direction (e.g. the "process arrows" icon) | Clocks, checkmarks, social icons |
| Progress indicators and steppers | Photos |

Mirror directional icons with CSS: `:dir(rtl) .icon--directional { transform: scaleX(-1); }`. Add the `icon--directional` class only to icons in the left column above.

### 8.2 Mixed Hebrew and English

- The `dir` attribute on `<html>` sets paragraph direction. **Don't** use `dir="auto"` on Hebrew copy: a Hebrew sentence that starts with "Novidea" would be laid out as English.
- Wrap inserted or variable values (names, user input, CMS fields) in `<bdi>`.
- **Numbers with signs or units** reorder in RTL: "+40%" displays as "40%+". Wrap them in `<span dir="ltr">`. This applies to stats, prices, version numbers and ranges.
- Phone numbers: `<a href="tel:+972..." dir="ltr">`. Display them as `0X-XXXXXXX` on Hebrew pages and `+972 X-XXX-XXXX` on English pages.
- Check punctuation at the end of mixed strings, for example a sentence ending with "Salesforce." or a list item ending with an English term. Every such string must be checked visually.

### 8.3 Allowed physical-property exceptions

Each one needs a code comment pointing to this section.

1. The slanted panel's `clip-path` polygon (§7.1), with a `:dir(rtl)` variant.
2. `transform: scaleX(-1)` for directional icons (§8.1).
3. Email, phone and URL inputs on Hebrew pages: `dir="ltr"` on the input (§10.11).

---

## 9. Accessibility rules for every component

- **Contrast:** text 4.5:1, large text (24 px, or 18.66 px bold) 3:1, UI boundaries and focus indicators 3:1. Use the surface table (§3.3).
- **Focus:** every interactive element shows `outline: 2px solid var(--focus-ring); outline-offset: 2px` on `:focus-visible`. `--focus-ring` comes from the surface: navy on light, yellow, sky and red surfaces, yellow on navy. Never remove an outline without a replacement.
- **Focus not hidden:** set `scroll-padding-top` to the sticky header's height so focused elements aren't hidden behind it.
- **Target size:** at least 44 × 44 px for buttons, links in menus and icon buttons. Inline text links are exempt.
- **Names:** every control has an accessible name in the current language, from the translation files.
- **States** each component spec must cover: default, hover, focus-visible, active, disabled (where relevant), and RTL and LTR at 375, 768 and 1440 px.
- No accessibility overlay widgets (`AGENTS.md` §4.3).

---

## 10. Component specs

This set is **provisional**. `docs/sitemap.md` and `docs/content-model.md` don't exist yet. Once the Structure agent writes them, Design will add specs for every component the sitemap uses (e.g. cards, resource lists, team grid, careers list).

### 10.1 Skip link

- First focusable element on every page. Hidden until focused, then shown at the inline-start top corner, above the header (`--z-skip-link`).
- Navy background, white `--text-sm` 500 text, `--space-3` padding, yellow focus ring.
- Label from i18n ("דילוג לתוכן הראשי" / "Skip to main content"). Targets `<main id="main">`.

### 10.2 Header

**Anatomy:** logo (inline-start) · primary nav · language switcher · CTA button (inline-end).

Implemented as a Bootstrap `.navbar.navbar-expand-lg` with a responsive `.offcanvas-lg` panel (`offcanvas-end`, so it opens from the inline-end side).

| | Mobile and tablet (< 992 px) | Desktop (≥ 992 px) |
|---|---|---|
| Height | 64 px | 72 px |
| Logo | 24 px high | 32 px high |
| Nav | Behind the menu button | Inline, `--text-sm` 500, items padded `--space-4` with `--space-1` between them. Shifted down `--header-nav-nudge` (8 px) so the text lines up with the logo wordmark, not the logo box |
| CTA | Inside the menu panel | Accent button, small size |

- Surface: `light`. Sticky (Bootstrap `sticky-top`). Gets `--shadow-sm` after scrolling.
- **Desktop states (one look, owner 22/12/2026):** hover, press, keyboard focus and the current page all get a soft lilac background (`--color-lilac-100`) and a 3 px deep violet bar at the bottom, indigo text; the current page (`aria-current="page"`) also stays weight 700. Keyboard focus adds the focus ring. Gold is kept for the demo button.
- **Menu panel states (indigo):** hover, press, keyboard focus and the current page all get a navy-800 background, white text and a 4 px lilac bar at the inline-start.
- **Dropdowns:** a disclosure button with `aria-expanded`. The chevron points down and doesn't mirror. Panel: white, `--shadow-md`, opens below the item and aligns to its inline-start. Opens on click and on Enter or Space, and closes on Esc or when focus leaves it. Don't open on hover only.
- **Mobile menu:** the menu button sits at the inline-end, with a 44 px target, `aria-expanded` and `aria-controls`, and its name from i18n. The panel covers the screen on the `navy` surface, with white nav items at `--text-h4` size, the language switcher and the CTA (primary-on-dark) at the bottom. It traps focus while open, Esc closes it, and focus returns to the menu button.
- **RTL:** the logo is on the right and the CTA on the left. Nothing inside the header mirrors except the order.

### 10.3 Language switcher

- One link to the counterpart page (from the Structure agent's hreflang map), not a dropdown. Its label is the target language written in that language: **English** on Hebrew pages and **עברית** on English pages.
- The link has `lang="en"` or `lang="he"` and `hreflang`. No flags.
- `--text-sm` 500, navy, underline on hover, 44 px target. On the `navy` mobile menu panel it's white.
- If a page has no counterpart ("he only"), the link goes to the other locale's home page. Structure confirms this behavior.

### 10.4 Button

| Variant | Background | Text | Border | Hover | Use |
|---|---|---|---|---|---|
| `primary` | navy | white (17.91) | none | navy-800 | Main action on light, yellow, sky and red surfaces |
| `primary-on-dark` | yellow | navy (12.12) | none | yellow-600 (9.86) | Main action on navy |
| `accent` | lilac | navy (8.1) | none | lilac-600 (6.6) | Header CTA ("demo"), secondary emphasis on light |
| `outline` | transparent | navy | 1 px navy | navy background, white text | Secondary action on light, yellow, sky and red |
| `outline-on-dark` | transparent | white | 1 px white | white background, navy text | Secondary action on navy |

- **Sizes:** default is 48 px tall with `--space-6` inline padding and `--text-body` 500. Small is 40 px tall (44 px tap target kept with padding around it) with `--space-4` and `--text-sm` 500.
- **Shape:** `--radius-sm`. Labels in sentence case in both languages, no capitals. Hebrew labels use infinitives or neutral forms ("לתיאום הדגמה"), per the glossary.
- **Optional trailing arrow:** `--icon-sm`, at the inline-end, with `icon--directional`. It mirrors in RTL.
- **States:** hover changes color (`--duration-fast`). Active has no movement. Focus-visible gets the surface ring. Disabled has a grey-100 background, grey-700 text, `cursor: not-allowed` and `aria-disabled="true"` (prefer an explanation over a disabled submit button).
- **Brand departure:** the brand book shows white text on sky and red buttons. Both fail contrast (§3.4), so we don't use them.
- Full width on mobile when it's the only action in a block.

### 10.5 Text link

- On light surfaces: navy, underlined (1 px, `text-underline-offset: 0.2em`). Hover: 2 px underline. On navy: yellow, same treatment.
- External links get an external-link icon (not mirrored) and visually hidden text from i18n ("נפתח בחלון חדש" / "opens in a new tab") if they open a new tab.

### 10.6 Hero

- **HTML artwork (25/12/2026, owner):** when `assets/heroes/home.html` exists (the home page slug is `home`), it replaces the hero picture, exactly like the page headers (§10.19): the owner's dashboard design with four callouts, in the soft lilac and the new gold. The saved picture stays in the block as the fallback. The `.nv-art` rules live in the plugin's `assets/css/common.css`, shared by both blocks.
- **AI star (23/12/2026, owner):** (only while the hero shows the `home-hero-dashboard` picture, not with the HTML artwork) over the home dashboard picture (`home-hero-dashboard`) an SVG copy of the ✦ drawn in it gets a soft "starshine": the star stays still, a gold halo breathes (4 s), and two small glints grow, turn and fade in turn (`hero/render.php`, `style.css`). The same sparkle, at twice the size, follows the /ai menu item (`novidea_menu_sparkle()`, theme `layout.css`). Nothing moves with "reduce motion". A new hero picture drops the overlay automatically.
Redesigned 22/12/2026 (owner): no yellow panel and no person photo. The text sits on the page background, beside a product picture.

**Anatomy:** display headline (bold and regular phrases) · lead paragraph (`--text-body-lg`) · one or two buttons (`primary`, optional `outline`) · picture: a product screenshot with a transparent background (the floating feature cards are part of the picture), on a soft brand-yellow radial glow.

| | Mobile and tablet (< 992 px) | Desktop (≥ 992 px) |
|---|---|---|
| Layout | Text, then the picture below it, full width | Text on 6 of 12 columns at the inline-start, picture on the other 6 at the inline-end, vertically centred |

- **RTL:** text on the right, picture on the left.
- Navy text on the page background; no surface.
- Load entrance: the text rises in, staggered. The picture stays static.
- The picture is the likely LCP element: load it eagerly with `fetchpriority="high"` and explicit dimensions.
- Only one `display` headline per page. It's the page's `<h1>`.
- The block's old `redLine` setting is kept in saved content but no longer drawn.
- **3D tilt on hover:** while a mouse moves over the picture it leans toward the pointer (up to 8°, scale 1.02) and settles back when the pointer leaves (`.nv-tilt`, `assets/js/tilt.js`). Only with a hovering fine pointer, never on touch, and off with "reduce motion". Decorative.

### 10.7 Audience tile

The colored tiles from the brand book (retail agencies, MGAs/MGUs, and so on). Exact audiences come from the sitemap.

**Anatomy:** brand icon (64 px, inline-start) · title (`--text-h3`, capitals in English) · optional short description · link.

| Tile | Surface | Text | Focus ring |
|---|---|---|---|
| 1 | `sky` | navy | navy |
| 2 | `red` | navy | navy |
| 3 | `navy` | white | yellow |
| 4 | `yellow` | navy | navy |

- The whole tile is one link: the title is the link, and a stretched `::after` covers the tile. **One link per tile.** The brand book's separate "Learn more" button would create a second, duplicate link, so it's shown as a visual-only arrow (`aria-hidden`, `icon--directional`) instead.
- Grid: 1 column on mobile, 2 on tablet, 4 on desktop, `--space-4` gap. Equal heights. `--radius-card`.
- Hover: `--shadow-md` and the arrow moves `--space-1` toward the inline-end (no movement under reduced motion). Focus: ring around the whole tile (`:focus-within`).
- Color order follows the reading direction automatically, so it starts on the right in Hebrew.

### 10.8 Feature item

**Anatomy:** a card holding brand icon (64 px) · title (`--text-h4`) · body (`--text-body`, grey-700).

- Grid: 1 column on mobile, 2 on tablet, 2 or 3 on desktop, `--space-6` gap. Icon above the text, aligned to the inline-start. Cards are equal height, `--space-6` padding.
- **Row colors:** rows of cards alternate between two backgrounds so long lists are easy to scan. The pair depends on the section surface: `light` → navy-50 / yellow-50; `subtle` → white / yellow-50; `tint` → white / navy-50; `navy` → navy-800 / 10% white. The striping follows the visible rows at every breakpoint (every card on mobile, every 2 on tablet, every 2 or 3 on desktop). Grey-700 body text stays above 4.5:1 on all of them (yellow-50: 5.9:1).
- Not interactive unless it has a link, which then follows the Text link spec.
- **Category filter (optional, 03/12/2026):** a row of small toggle buttons between the section header and the cards, inline-start aligned, wrapping, `--space-2` apart, `--space-6` above the cards. First button "הכל" (pressed by default), then the block's categories. Off: the `outline` button (navy border and text, navy-200 background on hover); on (`aria-pressed="true"`): `primary` (navy, white text). On a navy surface: `outline-on-dark` off, `primary-on-dark` (yellow) on. Small button size (§10.4).
  - **Motion (22/12/2026):** in Chrome and Edge 147+ the change is an element-scoped view transition on the card list, with everything in one movement. Cards that leave fade out and shrink to 94% (0.28 s, `--ease-out`). Cards that stay glide to their new places (0.65 s, `cubic-bezier(0.45, 0, 0.2, 1)`: a soft start and landing) while their row color cross-fades. New cards fade in from 94% after 0.1 s (0.55 s, `--ease-out`), and the list's height follows over 0.65 s. In Safari and Firefox (no element-scoped view transitions yet), the earlier sequence stays: leaving cards fade out first (0.28 s), then the remaining cards glide (0.65 s) and new cards fade in 0.06 s apart. With reduced motion, cards switch instantly. The cards sit in a CSS grid (one box per card), not a Bootstrap row.
  - **Accessibility:** a `role="group"` named after the section title; native buttons with `aria-pressed`; a visually hidden status line announces the category and how many items are shown. Without JavaScript the buttons are hidden and every card shows.

- **Card styles (owner, 22/12/2026, after a reference design; block option "Card style"):**
  - **Plain** (default): the alternating row colors above.
  - **Numbered, gradient border** (`outline`, used on /solution): white card, 3 px border fading dusty blue → lilac → soft gold top to bottom, `--radius-card` (20 px) corners, 32 px padding. A large number (01, 02…, 56–80 px, weight 700) filled with a lilac → soft gold gradient takes the icon's place, then 48 px of space before the title. The number is decorative (`aria-hidden`).
  - **Gradient border, no numbers** (`outline-plain`, "מסגרת גרדיאנט ללא מספור", owner 22/12/2026): the same white card and 3 px gradient border, with the icon instead of a number.
  - **Gradient background** (`gradient`, used on /capabilities): the card is filled dusty blue → soft lilac → soft gold, top to bottom, with `--radius-card` corners; icons stay. Text grey on it is 5.4:1 or better.
  - **Gradient direction variants** (`gradient-across`, `gradient-diagonal`, owner 22/12/2026): the same fill, start side to end side (used on /why-novidea) or top-start corner to bottom-end corner (used on /israel). One direction per page, the same on all its cards; mirrored in LTR.
  - Both are always light cards with indigo and text-grey text, whatever the section surface.

### 10.9 Stats

Key figures, shown above the customer logos (home page "Customers" section).

**Anatomy:** a `<dl>` of 2 to 4 stats. Each stat has a number (`--text-h1` 700, heading font) shown above its label (`--text-sm` 500, secondary text). The label comes first in the DOM, as `<dl>` requires, and is moved visually with `flex-direction: column-reverse`.

- Surface: `subtle`. A 4 px yellow border on each stat's inline-start edge (decorative).
- Grid: 2 columns on mobile and tablet, 4 on desktop.
- Each number is wrapped in `<span dir="ltr">` so "10+" doesn't become "+10" (§8.2).
- **Every figure needs a source** (`AGENTS.md` §3.5). The brand book's 2022 figures (+40% cross-sell, 5M insured, 22M+ policies, 20 countries) are not used.

### 10.10 Logo strip

- Customer or partner logos in a row on the `light` or `subtle` surface, with a `--text-h4` title above.
- Logos are full-color or all grey-700 (pick one per strip), never mirrored. Each has alt text with the company name.
- **Built as** the `novidea/names` block: white cards (navy-200 border, at least 112 px high), logo up to 72 px high and the card's width, so wide and square logos look about the same size. 4 per row from md, 2 on mobile; a dashed "ועוד" card ends the row. A customer without a logo file shows its name as text.
- Logo files are in the media library, trimmed to the artwork, on white. Prefer SVG or a PNG at least 2× the display size.
- **Slider (optional, owner 22/12/2026):** with "Scrolling row (slider)" on, the logos move slowly in one row toward the inline end (40 px/s) and loop without a seam; cards 176 px wide on mobile, 224 px from md; both ends of the row fade out. It stops while the pointer is over it, and a small pause / play icon button below it (inline end, 32 px target, 60% opacity, full on hover and focus) pauses it (WCAG 2.2.2). The button is icon-only (owner, 22/12/2026): its label "השהיית האנימציה" / "הפעלת האנימציה" is visually hidden for screen readers and shown as a tooltip. The interactive demos use the same icon-only button. The "ועוד" card is left out of the moving row. With "reduce motion" or without JavaScript it stays the still grid above. Used on the home page.
- Every logo needs written permission from the company, or an existing public reference on novidea.com (Content verifies).

### 10.11 Form field and contact/demo form

**Anatomy:** label · optional hint · input · error message.

- **Label always visible above the field.** The brand book shows a placeholder-only email field ("your email here"), which fails accessibility. We don't use it.
- Label: `--text-sm` 500 navy. Hint: `--text-sm` grey-700.
- Input: 48 px tall, `--space-4` inline padding, white background, `--border-thin` grey-700 (3:1 or better), `--radius-sm`, `--text-body`.
- **States:** hover changes the border to navy. Focus-visible gets a 2 px navy ring. Error gets a red-700 border plus an error icon and message in red-700 below the field, linked with `aria-describedby` and `aria-invalid="true"`. Disabled has a grey-100 background.
- **Required fields:** show the word "(חובה)" / "(required)" in the label, not only an asterisk.
- **Email, phone and URL on Hebrew pages:** the input gets `dir="ltr"` so typing and punctuation behave, and `text-align: end` so the value lines up with the right-aligned labels. Labels and errors stay RTL.
- **Consent checkbox:** 24 px box, unchecked by default (Israeli anti-spam law, Communications Law §30A), label linked to the privacy policy.
- **Error summary:** after a failed submit, a summary at the top of the form lists the errors as links to each field and receives focus.
- **Success:** a message on the `subtle` surface with a check icon and navy text, which receives focus.
- **Layout:** one column on mobile, two on desktop for short fields (name, phone). The submit button is `primary`.
- Collect only the fields the privacy policy allows (`AGENTS.md` §4.4). Structure and Content define the fields.

### 10.12 Breadcrumbs

- `<nav>` with an aria-label from i18n, an ordered list, and `aria-current="page"` on the last item.
- `--text-sm`. Links grey-700 and underlined; the current item navy, weight 600, not underlined.
- **As built on the blog (24/12/2026, Modern Web Guidance "breadcrumbs"):** the current item stays a link, and the separator is a CSS slash with empty alt text (`content: "/" / ""`), so it needs no mirroring and screen readers skip it. Wraps on narrow screens. (Earlier spec: a directional chevron, and only the parent link on mobile; Design to confirm.)

### 10.13 Footer

**Anatomy:** white logo · short tagline · nav columns · contact block · social links · legal row.

- Surface: `navy`. Text white, secondary text navy-muted, links white with underline on hover, yellow focus ring.
- Columns: 1 on mobile (column titles can be disclosure buttons), 2 on tablet, 4 on desktop. Column titles use `--text-h4`.
- **Contact block:** office address, email and phone (`dir="ltr"`). Content verifies the details before launch.
- **Legal row (required):** privacy policy, **accessibility statement (הצהרת נגישות)**, cookie settings (reopens the consent dialog), copyright. `--text-xs`, navy-muted. The accessibility statement link is **temporarily removed** (20/11/2026, owner's request; draft in `docs/drafts/`). It must be back before launch.
- Nav links in 2 columns from sm up. Link hover: yellow.
- Social icons: 24 px icons in 44 px targets, not mirrored, each with an accessible name ("Novidea ב-LinkedIn").

### 10.14 Product spotlight

**Anatomy:** eyebrow · `h2` · lead · checklist (yellow circle, navy check) · product image.

- Surface: `subtle`. Text on 5 columns at the inline-start, image on 6 columns at the inline-end (offset 1) from lg up. Stacked below lg, text first.
- Image: a product screenshot in a light frame with `--shadow-md`. Until marketing supplies one, a decorative CSS mock screen (`aria-hidden`) holds the space.

### 10.15 Customer story

**Anatomy:** eyebrow ("סיפור לקוח") · `h2` (a link once the full story exists) · summary · checklist of outcomes · customer quote (`<figure>`, `<blockquote>`, `<figcaption>` with name and role).

- Surface: `tint`. Summary on 6 columns at the inline-start, quote on 5 columns at the inline-end (offset 1) from lg up. Stacked below lg.
- Quote: `--text-h3` size, weight 500, with a 4 px yellow border on its inline-start edge. Quotation marks come from CSS `quotes`: straight `"…"` in Hebrew, curly “…” in English.
- The quote is verbatim from an approved source. Never edit a customer's words.

### 10.16 News teaser

**Anatomy:** `h2` · 1 to 3 cards, newest first. Each card has a date (`<time datetime>`, shown as DD/MM/YYYY inside `dir="ltr"`), an `h3` title (a link once the blog exists) and a summary.

- Surface: `light`. Cards have a thin navy-200 border and a 4 px sky top border.
- Grid: 1 column on mobile, 2 on tablet, 3 on desktop.

### 10.17 CTA band

**Anatomy:** `h2` · one sentence · one `primary` button.

- Surface: `yellow`. Text and button side by side from lg up (button at the inline-end), stacked below. The button is full width below 576 px.

### 10.18 Results band

The red panel from Novidea's 2023 and 2025 ads: a title and a checklist of the areas where customers grew.

- A `red` panel inside a `light` section. **All text is navy** (4.70:1). The ads' white checks sit inside navy circles, which keeps them visible.
- Slanted inline-end edge (not built) from md up, mirrored in RTL (§8.3). No slant on mobile.
- Grid: 1 column on mobile, 2 from sm, 3 from lg. Items are weight 600.

### 10.19 Page header (internal pages)

A smaller version of the home hero (§10.6), on a light surface since 31/12/2026 (owner; §0.1). Redesigned 22/12/2026 (owner): no yellow panel, no red line.

**Anatomy:** the `h1` (`--text-h1`, not display size) and intro paragraphs (`--text-body-lg`) on the page background, navy text · an optional picture beside them on a soft brand-yellow radial glow (product pictures with a transparent background, like the home hero).

- **Desktop (≥ lg), with a picture:** text on 6 columns at the inline-start (the right in Hebrew), picture on the other 6, vertically centred.
- **Below lg:** text first, the picture below it.
- **Without a picture** (`/contact`, `/privacy`): the text alone, at most 48 rem wide.
- The picture is the likely LCP element: loaded eagerly with high priority.
- **HTML artwork (23/12/2026, owner):** when `assets/heroes/<slug>.html` exists in the plugin for the page slug (`solution`, `capabilities`, `ai`, `why-novidea`, `israel`; and `home` in the hero, §10.6), it replaces the picture: a 2190×1250 browser-window mockup in the palette, sized in `cqw` so it scales with its column, on the same lilac glow, decorative (`aria-hidden`), hidden on phones. It enters once on load (window rises, callouts follow, under 2 s), nothing loops, and nothing moves with "reduce motion". To update one, replace its file (converted from the design export by the scratch script; px → cqw, `<h1>` → `<div>`, logo `{{LOGO}}`, lilac #CFC7FF → #EEEBFF, gold #DDA63A → #F5C131 and #FAF0DA → #FDF3D6). New designs for /solution, /capabilities, /why-novidea and home on 25/12/2026 (owner). On /why-novidea the data then flows into the 360° card: each turn one callout card and its dot "charge" (a short pull left and a spring right), a string of three gold dots runs along its line, and the 360° card glows softly gold as they arrive; the callouts take turns (1, 3, 2, 4), two rounds of about 6.4 s after the entrance, then it rests; nothing moves with "reduce motion" (owner, 25/12/2026; `.nv-art__src`, `.nv-art__flow`, `.nv-art__hub` in common.css). No hover effect (owner, 23/12/2026): the 3D tilt blurred the text. The callouts enter slowly, one every 0.5 s. The home hero picture has no tilt either.
- Load entrance like the hero: the text rises in, staggered. Balanced title wrapping.
- **3D tilt on hover:** while a mouse moves over the picture it leans toward the pointer (up to 8°, scale 1.02) and settles back when the pointer leaves (`.nv-tilt`, `assets/js/tilt.js`). Only with a hovering fine pointer, never on touch, and off with "reduce motion". Decorative.

### 10.20 Page link cards

- **Hover aurora (23/12/2026, owner):** the outline feature cards (`outline`, `outline-plain`) and the link cards share `.nv-aurora` (common.css): white with a 3px pastel gradient border at rest; on hover or keyboard focus the border turns slowly (4 s a turn) and soft clouds of sky, lilac and gold drift in from the edges round an oval white centre ("like a cloud", owner 23/12/2026). Nothing turns with "reduce motion". The lead-form and location cards keep a still gradient border (no glow while filling in a form).
**Anatomy:** brand icon (64 px) · title (a link to the page) · one-line summary · arrow (`icon-directional`, mirrored in RTL).

- White cards with the /solution look (§10.8): a 3 px gradient border, dusty blue → lilac → soft gold, running diagonally from the top-start corner to the bottom-end corner, and `--radius-card` corners (owner, 22/12/2026). Grid: 1 column on mobile, 2 on tablet, 4 on desktop.
- The whole card is one link (stretched `::after`). Hover: `--shadow-md`, lift 4 px, and the arrow nudges toward the inline-end. Focus ring around the whole card.
- Wrapped in a `<nav>` named "עוד על נובידאה" when the block has no title.

### 10.21 "Coming soon" label

A small brick red label with white text ("בקרוב", 5.2:1; owner 23/12/2026, was yellow with navy), led by a small rocket (Bootstrap Icons "rocket-takeoff-fill", 1em, decorative, mirrored in RTL so it flies in the reading direction). The icon is set inline with `vertical-align: -0.125em`, so the label and its line keep their height. When the whole feature is upcoming it sits in the card's top corner opposite the icon (or number), centred on it and out of the flow, so the title lines up with the other titles in its row (owner, 25/12/2026; was above the title); inline before the note when only an extra part is upcoming (`soonNote`).

### 10.22 Lead form (HubSpot)

`/contact` embeds HubSpot form `05171e84-3123-41fc-81e0-3f8626cb3574` (portal `2799426`, region `na1`), configured in the `novidea/lead-form` block on the Contact page (portal, form and region fields) and loaded by the plugin's `assets/js/hubspot-form.js`. Same embed as HubSpot's snippet (`forms/embed/v2.js` + `hbspt.forms.create`), but without inline script, so a strict CSP stays possible.

- **Consent first:** HubSpot sets cookies, so the script loads only after marketing consent (§10.23). Until then the slot shows a notice with **"אישור עוגיות שיווק והצגת הטופס"** (grants marketing consent and loads the form) and a link to the cookie settings.
- States on `#hubspot-form` (`data-state`): `consent` → `loading` → `ready`, or `error` if the script is blocked (role="alert" message). `<noscript>` explains the form needs JavaScript.
- Without the portal and form IDs, the block falls back to a placeholder listing the required fields.
- **Layout:** the form sits in a white card with the /solution gradient border (3 px, §10.8, `--radius-card`, `--shadow-sm`; owner 23/12/2026) on the `subtle` surface, 8 of 12 columns centred on desktop, with a visible `h2` "השאירו פרטים" and the title accent (§7.6).
- **Styling inside HubSpot's iframe:** HubSpot draws the form in a same-origin iframe, so site CSS can't reach it (CSS pasted into the site's stylesheets has no effect). Once the form is in the iframe, `hubspot-form.js` sets the iframe's `lang` and `dir` from the page (so the form flows RTL without `float` or `text-align: right` hacks), copies the site's `@font-face` rules for Rubik, and adds the brand rules: navy labels, 3:1 grey-700 field borders, navy focus ring, red-700 errors, and a navy primary button. Email and phone inputs get `dir="ltr"`. It replaces HubSpot's English "Submit" with "השאירו פרטים" (the header button label), and keeps the iframe as tall as its content (errors add height).
- **HubSpot still owns the fields, labels and messages.** In HubSpot, set the fields from the content document, the form language to Hebrew (error messages), and keep visible labels. If HubSpot ever serves the form cross-origin, the script leaves HubSpot's own styling in place. The CSP must allow `js.hsforms.net`, `forms.hsforms.com` and HubSpot's related domains, and inline styles (HubSpot injects them too).

### 10.23 Cookie consent

The plugin's `includes/consent.php` (markup) and `assets/js/consent.js` (logic).

- **Banner** on the first visit: navy, fixed to the bottom, placed right after the skip link in the DOM so keyboard users reach it first. **"אישור הכל" and "רק עוגיות הכרחיות" have the same style and size** (no nudging), plus "הגדרות". It doesn't steal focus.
- **Settings dialog** (native `<dialog>`: focus trap, Escape closes, focus returns): necessary (always on, disabled switch), analytics, marketing and forms. Reopened from **"הגדרות עוגיות"** in the footer.
- **Storage:** `localStorage["nv-consent"]` = `{ v, analytics, marketing, at }`. Raise `VERSION` in `consent.js` to ask everyone again after a policy change.
- **Gating:** third-party scripts are added inert (`<script type="text/plain" data-consent="marketing" data-src="…">`) or via `window.nvConsent.whenGranted('marketing', fn)`, and run only once that category is granted. Without JavaScript nothing third-party loads.
- **Withdrawal:** turning a category off deletes its known cookies (HubSpot `__hs*`, `hubspotutk`; analytics `_ga*`) and reloads the page, so already-running scripts stop.
- **Pending:** legal review of the wording (`Open tasks.md` §1; the strings are in the plugin's translation files) and a link to the privacy policy once `/privacy` exists.

---

### 10.24 Video

**Anatomy:** a 16:9 video with native controls (the video field of the `novidea/text` block), used in a text block's media column in place of a picture. In a text block, a video gets 7 of 12 columns on desktop (text 5, `gx-lg-5` gutter) and fills 88% of that column, aligned to the page edge (about 650 px at 1440 px); a picture gets 5 columns.

- **Source:** a file in the media library (MP4 or WebM, under about 20 MB); captions (.vtt) and poster are media library items too. `preload="metadata"`, `playsinline`, no autoplay. Optional poster image.
- **Accessibility:** an accessible name (`title`), and captions (WebVTT `<track>`) for any video with speech (WCAG 1.2.2). A download link is the fallback text.
- **Placeholder:** without a file, a navy 16:9 panel with a yellow play circle, the stripe motif in a corner, and "הסרטון יעלה בקרוב". It isn't a button: nothing happens on click. The layout stays the same when the video arrives.
- **RTL:** media controls and the play triangle are never mirrored (§8.1).
- **YouTube later:** embed from `youtube-nocookie.com`, loaded only after marketing consent like the HubSpot form (§10.22), with the same consent notice until then. Add the domains to the CSP.


### 10.25 Quote carousel

**Anatomy:** section title (`h2` with the title accent) · one customer quote at a time (`<figure>`: yellow decorative quote mark, `<blockquote>` at `--text-h4`, `<figcaption>` with the name in bold and "role · company" in secondary text, a 4 px yellow bar at its inline-start) · controls: previous arrow, dots, next arrow (`novidea/quotes`, `blocks/quotes/render.php`).

- Surface: `navy` by default. Text up to 56 rem wide, aligned to the inline-start.
- **Bootstrap carousel** (data API), cross-fade. **No autoplay**, so nothing moves unless the visitor asks (WCAG 2.2.2); keyboard arrows work when the carousel has focus.
- All slides share one grid cell, so the carousel is as tall as the longest quote and the page doesn't jump between slides.
- **Accessibility:** the carousel has `aria-roledescription="קרוסלה"` and the section title as its name; each slide is a group "ציטוט n מתוך 4"; slide changes are announced politely (`aria-live`). Arrow buttons are 48 px with Hebrew names; dots are 24 px targets named "ציטוט n מתוך 4: <name>", with `aria-current` on the active one. Only the active slide is visible to assistive technology.
- **RTL:** "previous" is at the inline-start and points back (right in Hebrew), "next" points forward. The first dot is at the inline-start.
- Role and company are each wrapped in `<bdi>` and joined with a middle dot, so English titles and Hebrew company names don't reorder.
- Quotation marks come from CSS `quotes` (straight in Hebrew). Quotes are verbatim, or a translation approved by the customer or Novidea marketing.


### 10.26 Scroll progress

Removed (owner, 25/12/2026, with the minimal line): the header has no reading-progress line. Its CSS and markup are gone; the earlier version is in the tag `design-lilac-gold-2026-12-25`.

### 10.27 Blog (built 24/12/2026, design review pending)

Theme `assets/css/blog.css`, loaded on blog pages only. Tokens and logical properties only; Design to review the visual values.

- **List and category top:** breadcrumbs, H1, intro (`lead-nv`), category pills (`--radius-full`, navy outline; the current one navy filled with white text, `aria-current`).
- **Post card:** white, `--radius-card`, `--shadow-sm` (hover `--shadow-md`), 16:9 picture (lilac-100 behind), category label violet, title h4 size, summary grey-700, date. The whole card is the title link; focus ring on the card. Grid: 1 / 2 (md) / 3 (lg) columns.
- **Post top:** breadcrumbs, category link (violet), H1 (balanced, max 48rem), meta line (published, updated, by) in `--text-sm` grey.
- **Post picture:** full container width, `--radius-card`, eager and high priority (LCP).
- **"In short" box, key facts, contents list:** removed 24/12/2026 (classic SEO, seo.md §10).
- **Text:** `--measure` wide; H2 with scroll margin for the sticky header; tables with hairline cells and a lilac-100 header row, scrolling in their own box; quotes with a lilac inline-start border.
- **Quotes** (core Quote and Pullquote blocks): lilac-100 card, `--radius-card`; a gold decorative quote mark (`\201D`, Georgia, empty alt text) as in the quote carousel (§10.25); the words at `--text-body-lg`, with straight Hebrew quotation marks from CSS around the whole quote (editors don't type them); the citation after a 4px red bar at the inline-start, the name bold and navy, the role below in `--text-sm` secondary.
- **End:** "About the author" on yellow-50; sources as a small numbered list.
- **More from the blog:** subtle surface section with up to 3 cards.

## 11. Token reference

**`wp-content/themes/novidea-israel/assets/css/tokens.css` is the source of truth.** It defines every token named in this document (colors, fonts, type scale, line-heights, spacing, shape, motion, icon sizes), the Hebrew overrides under `:root:lang(he)`, and the values that change at Bootstrap's md (768 px) and lg (992 px) breakpoints (`--section-pad`, `--slant`, `--header-height`).

Change a token there, not in a component. If a token's meaning changes, update this document in the same PR.

Surface classes (`.surface-light`, `.surface-navy`, and so on, in the theme's `assets/css/brand.css`) set `background-color`, `color`, `--text-secondary`, `--focus-ring` and Bootstrap's link color from the table in §3.3. Components read those variables and never pick text colors themselves.

---

## 12. Open items (need Novidea marketing)

| # | Item | Blocks | Interim |
|---|---|---|---|
| 1 | ~~Logo files~~ **Resolved 19/11/2026:** official SVG received (in the theme: `assets/images/logo-shapes.svg`). All variants are generated from it by `novidea_logo()` (`inc/template-tags.php`). | n/a | n/a |
| 2 | **Campton web font licence** for self-hosting | English headings | Poppins 700 |
| 3 | ~~Brand icon library~~ **Resolved 19/11/2026:** 62 icons in two versions, in the plugin's `assets/icons/` (§7.4). | n/a | n/a |
| 4 | **Photography:** brand pictures received 19/11/2026 (originals in the Astro project's `src/assets/brand/`; web copies in the media library); the hero, spotlight and AI section use them. **Still needed:** confirmation that they're licensed for the Israeli site, Israel-relevant photos, and a screenshot of the customer view module. | Spotlight accuracy | General dashboard picture |
| 5 | **Confirm the red** (`#ED4443` vs RGB 234/68/67 = `#EA4443`) | None (difference is minor) | `#ED4443` |
| 6 | **Is the July 2022 brand book still current?** It uses the novideasoft.com domain. This document has not been checked against today's novidea.com. | Whole system | Brand book values |
| 7 | **Approve Rubik** as the Hebrew typeface | Hebrew pages | Rubik |
| 8 | **Approve the accessibility departures:** navy text on red, sky and yellow; navy primary buttons; visible form labels; no white-on-red captions | Buttons, stat band, forms | As specified here (required by law) |
| 9 | **Screen minimum logo size** (brand book only sets print) | Header | 24 px mobile, 32 px desktop |

---

## 13. Bootstrap 5.3 mapping

Bootstrap 5.3.9 (`docs/decisions/0001-bootstrap-5-via-cdn.md`) is served as a trimmed copy of its prebuilt CSS, only the rules the site uses (`docs/decisions/0004-trimmed-bootstrap-css.md`, `npm run build:bootstrap`): `assets/css/vendor/bootstrap.rtl.trim.css` when WordPress reports a right-to-left language (`is_rtl()`) and `bootstrap.trim.css` otherwise (the theme's `inc/assets.php`). A Bootstrap class used on the site for the first time needs a rebuild, or it has no styles. The theme's `assets/css/brand.css` loads after it and maps the brand onto Bootstrap's CSS variables.

| Bootstrap | Set to | Why |
|---|---|---|
| `--bs-body-font-family`, `--bs-body-font-size`, `--bs-body-line-height` | `--font-body`, `--text-body`, `--leading-body` | Locale-aware type (§4) |
| `--bs-body-color`, `--bs-emphasis-color` | navy | Brand text color |
| `--bs-primary` / `-rgb` | navy | Utilities like `.text-primary`, `.bg-primary` |
| `--bs-link-color` / `-rgb`, `--bs-link-hover-color` / `-rgb` | navy (yellow on navy surfaces) | §3.3 |
| `--bs-border-radius*` | `--radius-sm` (2 px) | Square-cornered brand |
| `--bs-border-color` | navy-200 | Decorative borders |
| `h1`–`h4` font sizes | `--text-h1` … `--text-h4` | Replaces Bootstrap's RFS sizes with ours |
| `.btn-primary`, `.btn-outline-primary` | Navy variants (§10.4) | Bootstrap's default is blue |
| `.btn-accent`, `.btn-on-dark`, `.btn-outline-on-dark` | New variants via `--bs-btn-*` | Sky and yellow buttons with navy text (§10.4) |
| Focus on `.btn`, `.nav-link`, `.navbar-toggler`, `.btn-close` | Solid 2 px outline in `--focus-ring`, no box-shadow | Bootstrap's translucent glow is below 3:1 on several surfaces (§9) |
| `.navbar` (`--bs-navbar-*`) and `.offcanvas` (`--bs-offcanvas-*`) | Navy on white; white on navy in the mobile panel | §10.2 |

**Use from Bootstrap as-is:** grid (`container`, `row`, `col-*`, `row-cols-*`, `g*-*`), spacing and flex utilities (start/end variants only), `list-unstyled`, `visually-hidden`, `stretched-link`, `sticky-top`, `navbar`, `offcanvas`, `btn-close`.

**Don't use:**
- `.bg-warning`, `.bg-info` or `.bg-danger` with `.text-white`, which fails contrast (§3.4). Use the `.surface-*` classes instead.
- `.text-muted` or `.text-body-secondary` on colored surfaces. Use `.text-secondary-nv`, which follows the surface.
- `g-5` or larger horizontal gutters (§5.2).
