# Design elements: cards, bento visuals, demos, quotes and logos

This document is for designers and developers of other Novidea sites (Novidea 2027, Docomotion). It describes the design elements of novidea.co.il as they are on 30/12/2026, from design to code, so they can be rebuilt with the same look and behaviour. The scroll section "מליד ועד פוליסה" has its own document: [parallax-journey.md](parallax-journey.md).

The site is Hebrew-first (RTL). Every rule below uses logical CSS properties (`inline-start`, `block-end`), so the same CSS works in English (LTR). Where a value must stay physical (a chart, a shadow), the code says why.

Where things live in this repository:
- tokens: `wp-content/themes/novidea-israel/assets/css/tokens.css`
- shared panels, frames and backdrops: `wp-content/plugins/novidea-blocks/assets/css/common.css`
- each element: `wp-content/plugins/novidea-blocks/blocks/<block>/` (`render.php` + `style.css`)

---

## 1. Design line in one paragraph

Light, flat and quiet. White cards with large rounded corners and a thin grey edge sit on a white or very light grey page. Inside a card, visuals sit on a light grey panel with white rows and tiles. Indigo (`--color-navy`) is for text and "selected". Green is for "done". Lilac is for "on" or accents. Gold is for the main call to action only. Nothing jumps or bounces: motion is short, eased and plays once or on hover, and with "reduce motion" everything shows in its final state.

## 2. Tokens

| Token | Value | Use |
|---|---|---|
| `--radius-card-lg` | 2.25rem (36px) | content cards site-wide (feature, link, location, form cards) |
| `--card-pad` | `clamp(1.75rem, 3vw, 2.5rem)` | inner space of those cards |
| `--card-edge` | lilac 55% mixed with white (about #d3cbff) | the thin lilac line round every card, on every section background |
| `--measure` | 48ch | the longest line of running text: about 60–65 Hebrew characters at 19px (a Hebrew letter is about 0.65ch, so 68ch gave up to 94). Section intros, text blocks, feature card text |
| `--radius-card` | 0.75rem (12px) | rows, tiles, inner panels, notices |
| `--color-grey-50` | light grey | the panel behind a visual |
| `--color-green` | #1f7a4d | done, connected, positive change |
| `--color-coral` | #ff7a5c | chart series, negative change, the start of a progress bar. Never text |
| `--color-lilac` | #afa3ff | "on" switches, accents |
| `--color-red` | #c23f3f | errors only, never decoration |
| landscape-only colours | `--color-sky-bright` #1a9be6, `--color-sky-light`, `--color-mountain-far`, `--color-mountain`, `--color-hill`, `--color-hill-dark`, `--color-lake`, `--color-pine` | the Salesforce card picture only, never text |

## 3. The content card (one card for the whole site)

Taken from the designer's /solution sketch and applied to every card on the site:

- White background, 36px corners, 1px `--card-edge` line in light lilac, on every card and every section background (owner, 30/12/2026: the card edges must be clear), padding `--card-pad`.
- Title `clamp(1.375rem, 1.1rem + 0.8vw, 1.75rem)`, line-height 1.25, 0.75rem below; body in the secondary text colour.
- Brand icon (64px) above the title when the card has one. A "בקרוב" (coming soon) badge sits in the top corner opposite the icon, out of the flow, so titles in a row stay aligned.
- Link cards keep a hover: the edge turns light violet and a soft shadow appears. The card never rises.
- Cards on an indigo section keep their own dark style.

**Gotcha:** shared panel classes (`.nv-hairline`, `.nv-panel`) and the block styles can arrive in either order after a cache plugin combines files. Give the card rules two classes (`.link-card.nv-hairline`) so they win in any order.

## 4. Bento grid (/solution, "features" block, card style "bento")

- 1 column on phones, 2 from 768px (every sixth card full width), a 12-column grid from 992px: 7 + 5, then 4 + 4 + 4, then 12, repeating. Gap 1.25rem.
- Card: title and text on top, the visual at the bottom, at least 32px below the text. The full-width card puts the text beside the visual.
- The visual panel (`.fv`): `--color-grey-50`, 1.125rem corners, an inset 1px grey-100 line, 1rem padding, all sides. White rows and tiles inside: 12px corners, an inset hairline and a 1px soft shadow, text 15px semibold indigo, row start padding 1.5rem.

**Gotcha:** visuals built as lists also carry Bootstrap's `.list-unstyled`, which removes the start padding. Put it back (`.fv.list-unstyled { padding-inline-start: 1rem }`), otherwise the rows touch the panel edge on the right in RTL.

### The six visuals

| Card | Visual | Look | Motion |
|---|---|---|---|
| Dashboard BI | `dashboard` | Two chips (calendar "מתחילת החודש", filter "סינון"); one white strip of 4 cells, each a number, a change pill (↑ green, ↓ coral, 0% grey) and "מהתקופה הקודמת", no titles (2 × 2 on phones); a line chart with 4 series (indigo, green, coral, lilac, 1.6px lines), dashed gridlines, numbers 5 / 7.5 / 10 on the y-axis and four dates of one month on the x-axis. The chart stays left-to-right in Hebrew too | only the lines draw, one after another (0.9s each, 0.15s apart), on hover; on touch once in view |
| Open API | `switches` | 4 white rows, a switch at the end of each; rows 1 and 3 on (lilac, knob at the end), 2 and 4 off (grey) | hovering an off row turns its switch on and it **stays on**, row by row (a small script adds `is-on`); on touch all turn on once in view |
| Salesforce | `landscape` | the whole card is a flat drawn landscape (bright blue sky, mountains, hills, a lake, pines; no logo, no cloud), anchored to the bottom; the title and text sit in a white layer (92% opacity, 24px corners) at the bottom of the card, same sizes as the other cards, no chips | none |
| Paperless | `signature` | a white sheet with a hand-drawn signature, a hairline, then a green pill "נחתם ותויק" | the signature redraws, then the pill pops, **once**: on the first hover or focus (touch: once in view) |
| BPM | `progress` | 3 white rows "אוטומציה", "ניטור", "ניתוח", each a full green bar and a green ✓ | **once in view**, a sequence: row 1's bar fills while its colour runs coral → yellow → green (1.1s), its ✓ pops, then row 2, then row 3 (1.4s per row). A middle yellow stop avoids a muddy brown between red and green |
| Integrations | `status` | 6 white rows (2 columns from 768px, joined by thin lines): link icon chip, name, status pill "✓ מחובר" | no hover. **Once in view**, the last two rows of the end column show "מתחבר…", then turn "✓ מחובר" (0.9s and 1.5s); the others are connected from the start |

Rules for all visuals:
- **Built in their final state.** Without JavaScript or with "reduce motion", the visual shows finished.
- **Triggers:** hover or keyboard focus on pointer screens; once in view on touch screens (`(hover: none)`); some play once only. One small script (`assets/js/inview.js`) handles `data-nv-inview` (once in view, all screens), `data-nv-play` (hover; touch once in view) and `data-nv-once` (first hover; touch once in view).
- Only opacity, transforms, stroke and colours animate, so card heights never change.
- The visual is decorative (`aria-hidden`): the card text says what it shows.
- In an SVG, count series with a wrapping group (`.fv-series .fv-line:nth-child(n)`), not `nth-of-type`, which counts every path in the SVG.

## 5. Framed panel and frame ring

- **Framed panel** (`.nv-panel > .nv-panel__inner`): a white card with a hairline, an 8px gap, then a grey inner panel with its own hairline that holds a diagram or mockup. Outer radius = inner radius + gap, so the corners run parallel.
- **Frame ring:** the same look for elements with their own fill (demo backdrops, the journey window, section pictures, videos), drawn as two spread shadows: a gap in the section colour, then a 1px line. No extra markup, no layout change.

## 6. Interactive demo backdrops

The product demos (p5.js in a sandboxed iframe) sit on a soft mesh-gradient panel. Each page gets a different composition, **all violet and lilac** (no yellow backgrounds, owner, 30/12/2026):

| Variant | Page | Mix |
|---|---|---|
| 1 | home | base #b3a7ff; light lilac top-left, deep violet #5a49d6 top-right, a small gold glow at the side, violet low-left, a white streak |
| 2 | /solution, /platform | the home mix mirrored: deep violet top-left, light lilac at the side, violet low-right |
| 3 | /capabilities | deep violet base #6a5ae0, lilac and indigo corners |
| 4 | /ai | pale lilac base #d9d2ff, indigo and lilac corners |

### The quote demo's last step (/solution)

The demo walks through lead → price comparison → quote to the client. At the end the quote is sent (on its own after 3.8s, or by the gold "שליחה למבוטח" button), and the client's view appears:
- the whole demo window dims under translucent indigo (about 60%);
- a white card (20px corners) in the middle, drawn 1.4 times the demo's scale: title "הצעות הביטוח שלך מוכנות", a lilac chip "נשלחת אוטומטית", a hairline, one sentence, then three quote tiles (16px corners): the cheapest in gold, the others light grey-lilac, each "חברה א׳ • Best Plus" and the total in ₪;
- the layer fades in (0.6s), the card rises 18px, the tiles follow 0.12s apart.

It replaced a small "sent" notification at the bottom. All canvas text uses the site font (Rubik), which the demo frame loads before it draws.

## 7. Customer quote card

- No section heading when there is one quote (the section is named "ציטוטי לקוחות" for screen readers).
- A large white card, as wide as the container so it lines up with the cards in the next section, with the cards' 36px corners and thin lilac line, and generous padding, on the light grey page.
- Lilac quotation mark, the quote at h4 size, the name in bold, then the role and company on **one line** at body size, separated by a neutral dot: "COO · WTW Israel". A comma lands on the wrong side of Latin text in RTL ("WTW Israel ,COO").

## 8. Customer logo strip

- Logos in grey (`filter: grayscale(1)`, 75% opacity), in a row that scrolls slowly, with a pause button. With "reduce motion", a still grid.
- Each logo is limited by the card width or 4.5rem height, so they look about the same size. **Very wide, flat logos** (4:1 or wider, such as WTW Willis and Howden) drop the card's side padding and use its full width, otherwise they look smaller.
- A coloured logo can turn pale under the grey filter (WTW's purple). Use a dark one-colour version of the logo instead (here: solid indigo, same shape).

## 9. Lessons from this round

- **Cache-busting:** the version of each block stylesheet is its file's change time. WordPress names a block's second stylesheet `…-style-2`, so the version filter must match that suffix too, or browsers keep the old file for a year.
- **Specificity under a cache plugin:** combined and inlined styles can change order between local and live. Don't rely on order for overrides.
- **Reading:** body text 19px, line height 1.7, secondary text at least 7:1 on white; lines capped by `--measure`.
- **Contrast:** text on a green pill must be full white (0.85 opacity was 4.3:1, under AA).
- **Measured on live /solution (Lighthouse, mobile, 30/12/2026):** Performance 100, Best Practices 100, SEO 100, Accessibility 96 before the contrast fix (the only failure). First and largest paint 1.5s, no blocking time, no layout shift, 155 KB in total.
