# Interactive embeds and heavy JavaScript (Novidea Asset Studio)

Read this before adding any interactive asset, animation or third-party JavaScript to the site: an embed from
Novidea Asset Studio (p5.js), a looping video in place of one, or a new front-end script.

Sources, reproduced in full: Novidea's "Interactive Assets — Site & Implementor Builder Agent Performance Guide"
(Part 2, saved 17/12/2026) and "How to Load `p5.min.js` Quickly on WordPress" (Part 3, saved 18/12/2026).
Part 1 says how they apply to this WordPress site. Where they differ, `AGENTS.md` and Part 1 win.

---

## Part 1 — How this applies to the Novidea Israel site

**Built (17–18/12/2026): the `novidea/interactive` block.** How it works, so the next demo follows the same path:

| Piece | Where |
|---|---|
| Block (fields: demo, layout split 1/3–2/3 or full, title, screen-reader description, background, anchor) | `wp-content/plugins/novidea-blocks/blocks/interactive/` |
| Demo catalogue (id → default accessible name) | `novidea_interactive_assets()` in `includes/blocks.php` |
| Frame shape per demo (`aspect-ratio`) | `blocks/interactive/style.css` |
| Sandboxed frame page and its runtime (loads p5 then the sketch; pause on messages) | `assets/interactive/frame.html`, `frame.js` (its `ASSETS` list too) |
| Sketches, one file per demo, as exported from Asset Studio | `assets/interactive/sketches/<id>.js` |
| p5.js 1.9.4, self-hosted (from npm, integrity-checked), licence LGPL-2.1 | `assets/interactive/vendor/` |
| Page script: lazy mount, off-screen pause, pause button | `assets/js/interactive.js` |

**To add or replace a demo:** put the sketch in `sketches/<id>.js` (header comment: source file and date), add the
id to `novidea_interactive_assets()`, to `ASSETS` in `frame.js` (then bump `frame.js?v=` in `frame.html`), to the `asset` enum in `block.json` and to the
editor options in `src/schemas.js`, give it a shape in `style.css`, then `npm run build` and the Hebrew strings.
Replacing a sketch under the same id needs only the file: the `?v=` cache-buster comes from its modification time.
Sketches use p5 global mode (`setup`/`draw`), draw text with `textAlign(RIGHT, …)` for Hebrew, and must not
need motion sensors, cookies, storage or network calls (the sandbox blocks them).

Decisions and the rules behind them:

1. **Use a Novidea block, not a pasted Custom HTML block.** Part 2 Rule D (paste into Custom HTML) is the generic
   advice for other CMSs. Here, content lives in Novidea blocks so editors can't break accessibility, consent or
   performance (`AGENTS.md` §4.3, §4.7). An embed should be a dynamic block (for example `novidea/interactive`)
   whose `render.php` outputs the wrapper, the sandboxed iframe and the lazy-mount script, with fields the editor
   fills (the demo, its layout, a title and a localized description); the frame shape is fixed per demo in code.
   The block enqueues its script with `wp_enqueue_script()` (`defer`), only on pages that use it. No raw
   `<script>` in templates or content. Custom HTML blocks holding Asset Studio embeds are replaced by this block.
2. **p5.js is self-hosted (ADR 0003).** Asset Studio exports load `p5.min.js` from `cdnjs.cloudflare.com`, but the
   CSP allows only jsDelivr and HubSpot (`AGENTS.md` §4.6), so p5 1.9.4 is served from the plugin (Rule C): no
   new origin, no `preconnect`. WordPress ops: compress everything in
   `/wp-content/plugins/novidea-blocks/assets/interactive/` (Brotli or gzip). Cache by URL: requests with a
   version in the query (`frame.html?…&v=`, `vendor/p5.min.js?ver=`, `sketches/<id>.js?ver=`) may get
   `Cache-Control: public, max-age=31536000, immutable`. `frame.js` and `frame.css` carry a hand-bumped
   version in the static `frame.html` (`frame.js?v=N`, `frame.css?v=N`): bump it on every change, because the
   host and Cloudflare cache them for a year (28/12/2026: a new demo stayed blank behind a stale `frame.js`).
   `vendor/rubik.css` has no version and changes only with `npm run build:frame-fonts`: rename or version it then. Stay on 1.9.4, the version the sketches were made
   for; a newer p5 (Part 3 shows 1.11) is an upgrade to test, not a drop-in.
3. **Budgets: use the stricter number.** The site's Lighthouse budget (`AGENTS.md` §3.4: Performance ≥ 90,
   Accessibility = 100, LCP < 2.5s) still applies on pages with embeds. For CLS use this guide's target
   (< 0.05, aim for 0.00) rather than the site-wide 0.1. At most **1–2 interactive embeds per page**; any further
   animated slot is a muted looping video (`preload="none"`, WebP poster) or a static picture (Rule A).
4. **Keep the hero's LCP in native HTML.** The `<h1>` and the call to action stay in the hero block's markup,
   never inside the iframe (Rule B). Add the `preconnect` hint (only with cdnjs) through `wp_resource_hints`, only
   on pages that contain an embed.
5. **Never weaken what the export provides:** the `IntersectionObserver` lazy mount, the off-screen
   `NOVIDEA_SET_ACTIVE` pause, `sandbox="allow-scripts"` (never `allow-same-origin`), the wrapper's
   `aspect-ratio` and `contain: layout paint style`, `prefers-reduced-motion`.
6. **Hebrew and accessibility.** The iframe `title` comes from the block field in the page's language (for
   example "לוח בקרה אינטראקטיבי של נובידאה"). Claims, KPIs and buttons are real HTML beside the canvas, never
   only inside it (Rule F). Check the RTL section has no negative margins that clip the canvas.
7. **Caching and optimization plugins** (WP Rocket, LiteSpeed, Autoptimize) are not installed. If WordPress ops
   adds one at the host, exclude the embed's script from combining and delaying (Rule D).
8. **Testing** adds Part 2 §3's checks to the Playwright and Lighthouse suite: no `p5.min.js` request on load for
   below-the-fold embeds, CLS, the off-screen pause, and RTL at the site's widths (375, 768 and 1440px; the
   guide's 390px too). Checked by hand on 18/12/2026 (local site): no p5 request before scrolling near the demo,
   0 frames drawn off screen or paused, reduced motion stops after the entrance, no console errors, no
   horizontal scroll at 375px.
9. **Motion can be paused (WCAG 2.2.2).** The demos auto-advance forever, so a "Pause animation" button sits under
   each frame; with "reduce motion" on they start paused after the entrance. While paused, pointer movement and
   clicks still run the sketch for a moment so it answers.
10. **The iframe is not a keyboard stop** (`tabindex="-1"`): the sketches are pointer-only and their content is
    illustrative. Anything a visitor needs (claims, calls to action) is HTML outside the frame (item 6).
11. **Phones:** a sketch draws a desktop product UI scaled to the frame, so at 375px its text is too small to
    read. Acceptable for an illustration; if a page needs it readable on phones, use a looping video or a picture
    for small screens (Part 2, Rule A).
12. **Demo data on screen is content.** Names, emails, customers and figures drawn by a sketch follow `AGENTS.md`
    §3.5: no real people's details, no unverified customer names. Placeholders use `example.com`.
13. **Modern web guidance** (`AGENTS.md` §4.8). Before changing the block, the page script or the frame, retrieve
    the current guides: `npx -y modern-web-guidance@latest search "pause animation button"` returns `motion`
    (pause control, reduced motion) and `efficient-background-processing` (off-screen work); search again for
    iframe lazy loading and CLS. This guide's rules on budgets, sandboxing and p5 still win.
    Checked 18/12/2026 against `motion`, `efficient-background-processing` and `validate-origins`: the pause
    button follows `motion` (a real `<button>`, label changes, no `aria-pressed`, reduced motion starts paused
    and keeps the last frame); the off-screen pause uses `IntersectionObserver`, the guide's fallback, because
    `content-visibility` is only Baseline Newly available; the frame accepts messages only when
    `event.source === window.parent`, the guide's rule for sandboxed frames (whose origin is `"null"`). The page
    sends with target `'*'` because a sandboxed frame has no origin to name; the messages carry no data.
    Native `loading="lazy"` isn't used for the iframe because the browser picks the distance (often well over
    1,000 px), and this guide needs no p5 request before the visitor scrolls near the demo.
14. **The demos use the site font (Rubik Variable).** Asset Studio exports call `textFont('sans-serif')`; here they
    call `textFont(window.NOVIDEA_FONT || 'sans-serif')` (a new sketch gets the same one-line change). p5 quotes
    a name with a space, so pass **one family only**, never a list. `frame.js` waits for the font before it
    starts the sketch (canvas text doesn't redraw when a font arrives) and falls back to `sans-serif` after 2 s.
    The font is embedded as `data:` URLs in `vendor/rubik.css`, built from the theme's files by
    `npm run build:frame-fonts` (about 59 KB, Hebrew and Latin): the sandboxed frame has an opaque origin, and
    browsers refuse cross-origin font files without CORS headers. Rerun the build script if the theme's font
    files change.
    **CSP (WordPress ops, with Rule E):** `frame.html` has no inline styles or scripts (`frame.css`, `frame.js`), so
    the frame works under `default-src 'none'; script-src 'self'; style-src 'self'; font-src data:; img-src 'self'`
    (`img-src 'self'` since 23/12/2026, for the violet cursor in item 16), with no
    `'unsafe-inline'` (tested 19/12/2026 with a temporary meta CSP: demo, styles and font all fine, no violations).
    Without `font-src data:` only the font is refused and the demo falls back to `sans-serif`. The page needs
    `frame-src 'self'`, and the frame must not get `X-Frame-Options: DENY` or `frame-ancestors 'none'`: use
    `SAMEORIGIN` / `frame-ancestors 'self'` (Modern Web Guidance, "security" §1.4).
15. **Never before the page's load event.** On this site the demos sit just under the hero, within the 250 px
    margin, so they would start loading with the page and compete with the hero picture (LCP). `interactive.js`
    sets the iframe's `src` only after `load`, even when the demo is already near the screen. The pause button
    is rendered invisible (`is-pending`, `visibility: hidden`) instead of `hidden`, so it keeps its space and
    showing it moves nothing (CLS); Bootstrap's `[hidden] { display: none !important }` would remove the space.
    Measured 18/12/2026 (local, 1440 and 375px, Home, Capabilities, Platform): the frame is requested right
    after `load`; no layout shift from the demo; `interactive.js` is `defer`, in the footer, and only on pages
    with a demo (none on /contact).
16. **A violet arrow cursor shows the demo is interactive** (owner, 23/12/2026). Inside the frame the canvas
    uses `cursor-arrow.svg`: the brand violet `#4f3fb8` with a thin gold (`#dda63a`) outline, 24 px, so it shows
    on light and dark sketch backgrounds. The same arrow is used everywhere: the owner chose no hand cursor, so
    `frame.css` overrides the sketches' own `cursor()` choice, with the system arrow as fallback. Touch screens
    have no cursor. When `frame.css` changes, bump its `?v=` in `frame.html` and change `frame.js`, so the frame
    URL's version changes and caches load the new files. When the cursor SVG changes, bump its `?v=` in
    `frame.css` too.

---

## Part 2 — The guide as received

### 1. What Novidea Asset Studio already optimizes automatically

Every **Copy Responsive Embed** snippet exported from Novidea Asset Studio already includes these
zero-quality-loss optimizations out of the box:

- **Stripped and minified sketch payload:** analysis comments and redundant whitespace are stripped while keeping
  all visual detail, easing, and RTL/LTR formatting intact.
- **Viewport lazy-mounting (`IntersectionObserver`, `250px` rootMargin):** below-the-fold embeds do **not** inject
  `srcdoc` or download `p5.min.js` until the visitor scrolls near them.
- **Off-screen and hidden-tab pause (`noLoop()` / `loop()`):** rendering pauses automatically at ~0% CPU/GPU
  whenever an embed leaves the viewport or the browser tab is backgrounded, and resumes on return.
- **Retina cap (`pixelDensity <= 2`):** keeps visuals sharp on HiDPI displays while preventing 9x pixel fill-rate
  overhead on 3x mobile screens.
- **`prefers-reduced-motion` support:** settles motion after the initial entrance for visitors with reduced
  motion enabled.
- **Zero-CLS pre-sized container:** enforces `aspect-ratio`, brand background color (`#FFFFFF` / `#101338`), and
  CSS containment (`contain: layout paint style;`) so layout never shifts during hydration.
- **Unique container IDs:** every exported snippet uses a unique DOM ID so multiple embeds never collide.

### 2. Host-site and implementor builder agent rules

#### Rule A — Per-page interactive embed budget (critical)
Because each sandboxed `srcdoc` iframe parses its own copy of `p5.min.js` (~300 KB gzipped), enforce strict page
budgets:

| Page slot count | Recommended asset format |
| :--- | :--- |
| **1–2 hero or spotlight interactive modules** | **Copy Responsive Embed** (interactive hover/click p5.js) |
| **3+ animated modules on the same page** | Export **5s Loop (.webm)** from the Studio, convert to H.264 `.mp4` + `.webm`, and embed as a lightweight muted `<video>` |
| **Static cards / non-interactive backgrounds** | Use static WebP/AVIF or compressed `<video>`; never mount an interactive canvas if hover/click is unused |

Lightweight looping video pattern for non-interactive slots:
```html
<video
  autoplay
  muted
  loop
  playsinline
  preload="none"
  poster="/assets/novidea-hero-poster.webp"
  width="1280"
  height="720"
  style="width:100%;height:auto;border-radius:12px;display:block;"
>
  <source src="/assets/novidea-asset.webm" type="video/webm" />
  <source src="/assets/novidea-asset.mp4" type="video/mp4" />
</video>
```

#### Rule B — Above-the-fold hero placement (LCP protection)
When placing an interactive asset **above the fold** (hero section):
1. Add a `<link rel="preconnect">` hint once in the page `<head>` (only on pages that contain an interactive embed):
   ```html
   <link rel="preconnect" href="https://cdnjs.cloudflare.com" crossorigin />
   ```
2. **Do not make the iframe your sole LCP element.** Keep the hero headline (`<h1>`) and primary CTA rendered in
   native HTML/CSS outside the iframe so the browser paints LCP immediately before the interactive canvas
   initializes.
3. Optional instant-paint backdrop: place a tiny compressed static WebP/SVG preview behind the `<iframe>` inside
   the wrapper `<div>` (with `position:absolute;inset:0;width:100%;height:100%;object-fit:cover;pointer-events:none;`)
   so first-frame paint is instantaneous on slow 3G/4G connections.

#### Rule C — Self-host `p5.min.js` on Novidea's own CDN (recommended upgrade)
By default, exported embeds fetch `p5.min.js` from `https://cdnjs.cloudflare.com/ajax/libs/p5.js/1.9.4/p5.min.js`.
For faster TLS/HTTP3 reuse and corporate security compliance:
1. Mirror `p5.min.js` (v1.9.4) onto Novidea's primary domain/CDN (e.g.
   `https://www.novidea.com/assets/vendor/p5.1.9.4.min.js`).
2. Serve it with Brotli/Gzip compression and immutable caching:
   ```http
   Cache-Control: public, max-age=31536000, immutable
   ```
3. Replace the cdnjs URL with the self-hosted URL in the embed template during deployment.

#### Rule D — CMS and page-builder integration rules
- **Webflow:** paste into an **Embed** element inside a wrapper with explicit width (e.g. `100%` or
  `max-width: 1120px`). Do **not** wrap the embed in Webflow IX2 scroll-opacity `display: none` triggers (use
  `opacity` or `visibility` instead so `IntersectionObserver` fires cleanly).
- **WordPress / Elementor / HubSpot:** paste into a **Custom HTML** block (never a Rich Text / WYSIWYG widget,
  which strips `<script>` tags and breaks escaped quotes). If a caching/optimization plugin (WP Rocket, LiteSpeed,
  Autoptimize) delays or combines inline scripts, exclude `#novidea-asset-` inline blocks from JS
  concatenation/minification so `frame.srcdoc` is not double-escaped. *(On this site: see Part 1, item 1.)*
- **Next.js / React / Vue:** render the embed inside a dedicated client component that sets
  `iframeRef.current.srcdoc` inside `useEffect` (never via `dangerouslySetInnerHTML` with raw `<script>` tags,
  which React does not execute).
- **Hebrew / RTL pages:** verify the outer page section has `dir="rtl"` and does not apply negative horizontal
  margins that clip the rounded canvas border.

#### Rule E — Content Security Policy (CSP) and sandbox headers
If the production site enforces a strict CSP, pages hosting Novidea interactive embeds must allow:
- `script-src`: `'self'` `'unsafe-inline'` `https://cdnjs.cloudflare.com` (or the self-hosted CDN origin instead).
- `frame-src`: `'self'` (`srcdoc` iframes inherit parent origin policies; keep `sandbox="allow-scripts"` and
  **do not** add `allow-same-origin`).
- Never relax `sandbox` permissions beyond `allow-scripts`.

#### Rule F — Localization and accessibility
- Update the `<iframe title="...">` attribute to describe the asset in the page's language (e.g.
  `title="Novidea Interactive Policy Retention Dashboard"` for EN, or `title="לוח בקרה אינטראקטיבי של Novidea"`
  for HE; on this site write "נובידאה" in Hebrew text).
- Keep all critical marketing copy, KPI claims, and CTA buttons in real semantic HTML alongside the interactive
  canvas so search engines and screen readers index them reliably.

### 3. Implementor verification checklist

Before publishing any page containing a Novidea interactive embed, verify:

- [ ] **Page budget:** no more than 1–2 interactive p5.js embeds on the same URL (additional animated slots use
      compressed `.webm`/`.mp4` video).
- [ ] **Zero layout shift:** `CLS = 0.00` during initial load and scroll-in (wrapper keeps CSS `aspect-ratio`).
- [ ] **Below-the-fold lazy check:** on initial load (without scrolling), the network panel shows **0 requests**
      to `p5.min.js` for below-the-fold embeds until scrolled within ~250px.
- [ ] **Off-screen CPU check:** scrolling past the embed drops canvas frame activity to idle (`noLoop()`).
- [ ] **Core Web Vitals budget (mobile Lighthouse):** LCP < 2.5s; CLS < 0.05 (target 0.00); TBT < 150ms;
      INP < 200ms.
- [ ] **RTL and responsive check:** verified at 1440px desktop and 390px mobile with zero horizontal overflow or
      clipped text.

### 4. Drop-in rules for builder agents

1. Keep interactive p5.js embeds to max 1–2 per page; use muted looping WebM/MP4 videos (`preload="none"` + WebP
   `poster`) for additional animated slots.
2. Never remove the `IntersectionObserver` lazy-mount script, the `NOVIDEA_SET_ACTIVE` off-screen pause bridge,
   or the wrapper's `aspect-ratio` and `contain: layout paint style` rules.
3. For above-the-fold hero embeds, add `<link rel="preconnect" href="https://cdnjs.cloudflare.com" crossorigin />`
   (or self-host `p5.1.9.4.min.js` with `Cache-Control: public, max-age=31536000, immutable`) and keep H1/CTA text
   in native HTML so LCP paints immediately.
4. Keep `sandbox="allow-scripts"` on every embed iframe and localize the iframe `title` attribute (EN/HE).
5. Exclude the embed inline mount script from CMS JS concatenation/minification plugins (e.g. WP Rocket /
   LiteSpeed) so `srcdoc` HTML is never corrupted.
6. Verify mobile Lighthouse targets (LCP < 2.5s, CLS = 0.00, TBT < 150ms) and confirm zero `p5.min.js` network
   requests on initial load for below-the-fold embeds.

---

## Part 3 — "How to Load `p5.min.js` Quickly on WordPress" (received 18/12/2026)

### How this site meets it

The guide's three rules hold here, by a different route. Don't follow its code steps on this site:

| Guide | This site | Why |
|---|---|---|
| Rule 1: load p5 only on pages with a sketch (`is_page()` in `functions.php`) | p5 loads only inside the demo's frame, and only when a visitor scrolls within 250 px of it. No page-slug list to maintain | Pages are built from blocks in wp-admin; the block decides, not a list of slugs |
| Rule 2: fast pinned CDN (cdnjs 1.11.0) | Self-hosted p5 **1.9.4**, versioned URL, long cache at the host | CSP allows only jsDelivr and HubSpot; the sketches were made for 1.9.4 (Part 1, item 2) |
| Rule 3: `defer` | Never render-blocking: the page script is `defer`, and p5 runs in a sandboxed iframe that loads after the page | The demo can't delay the page's own LCP or block its main thread |
| Step 1: child theme `functions.php` or a Code Snippets / WPCode plugin | Not used. Code lives only in the plugin (`AGENTS.md` §4.7); no snippet plugins | Snippet plugins put code outside git and review |
| Step 2: `preconnect` to the CDN | Not needed: same origin | — |
| Step 3: exclude p5 from minify / combine / delay in a caching plugin | Still applies if WordPress ops adds one (Part 1, item 7): exclude `assets/interactive/` and `assets/js/interactive.js` | p5 is already minified; combining breaks load order |

### The guide as received

> If you are adding interactive visuals or animations built with **p5.js** (`p5.min.js`) to a WordPress website, it's
> important to load it efficiently. Because `p5.min.js` is a fairly large script (~250–300 KB compressed), loading it
> carelessly can slow down the entire site.

**The 3 golden rules**

1. **Only load it on pages that actually have a p5.js sketch.** Don't load `p5.min.js` site-wide in the header or
   theme settings. If only one or two pages have the animation, restrict the script to just those pages.
2. **Load it from a fast CDN (or your own server with caching).** Use a reliable, pinned CDN link (like cdnjs or
   jsDelivr) so visitors download it from the server closest to them.
3. **Defer the script so it doesn't block the page from rendering.** Use the `defer` strategy so the text, images,
   and layout load immediately while `p5.min.js` downloads quietly in the background.

**Step 1: add the script properly** (child theme `functions.php`, or a Code Snippets plugin such as WPCode).
Replace `'my-sketch-page'` with the page's slug or ID and `/js/sketch.js` with the sketch's path.

```php
function enqueue_p5_fast() {
    // 1. Load ONLY on pages that actually need it
    if ( ! is_page( 'my-sketch-page' ) && ! is_single( 'my-sketch-post' ) ) {
        return;
    }

    // 2. Load p5.min.js from a fast CDN with defer
    wp_enqueue_script(
        'p5js',
        'https://cdnjs.cloudflare.com/ajax/libs/p5.js/1.11.0/p5.min.js', // Pinned version
        array(),
        null, // Version is already included in the CDN URL
        array(
            'in_footer' => true,
            'strategy'  => 'defer', // Native WP 6.3+ defer support
        )
    );

    // 3. Load your own sketch right after, declaring p5js as a dependency
    wp_enqueue_script(
        'my-p5-sketch',
        get_stylesheet_directory_uri() . '/js/sketch.js',
        array( 'p5js' ),
        filemtime( get_stylesheet_directory() . '/js/sketch.js' ),
        array(
            'in_footer' => true,
            'strategy'  => 'defer',
        )
    );
}
add_action( 'wp_enqueue_scripts', 'enqueue_p5_fast' );
```

What this does: `is_page` / `is_single` keeps the script off every other page; `'strategy' => 'defer'` downloads
in parallel and runs after the HTML is ready; `array( 'p5js' )` makes the sketch run only after p5 has loaded.

**Step 2: speed up the CDN connection (optional)** with a `preconnect` hint on the sketch page:

```php
function add_p5_cdn_preconnect( $hints, $relation_type ) {
    if ( 'preconnect' === $relation_type && is_page( 'my-sketch-page' ) ) {
        $hints[] = array(
            'href'        => 'https://cdnjs.cloudflare.com',
            'crossorigin' => 'anonymous',
        );
    }
    return $hints;
}
add_filter( 'wp_resource_hints', 'add_p5_cdn_preconnect', 10, 2 );
```

**Step 3: check caching and optimization plugins** (WP Rocket, LiteSpeed Cache, Autoptimize, SiteGround
Optimizer): exclude `p5.min.js` from JavaScript minification and combination (it is already minified; combining
can break the animation or bloat the main bundle), and keep it out of "Delay JavaScript Execution" if the
animation must appear immediately above the fold.

**Quick checklist before launching**

- [ ] Does `p5.min.js` load **only** on the specific page(s) with the sketch?
- [ ] Is it loaded with `defer` and placed in the footer?
- [ ] Is `p5.min.js` excluded from minification/combining in your caching plugin?
- [ ] Did you test the page on mobile and desktop to ensure the sketch works and the page feels fast?
