# 0004: Trimmed Bootstrap CSS served from the theme, replacing the CDN stylesheet

- **Status:** Accepted
- **Date:** 28/12/2026
- **Decided by:** Project owner ("yes", 28/12/2026, after the Lighthouse audit below)
- **Roles affected:** Code, Design, Testing, WordPress ops
- **Changes:** ADR 0001 for the front-end stylesheet only. Bootstrap's JavaScript and the block editor's stylesheet still follow ADR 0001.

## Context

Lighthouse (mobile, live site, 28/12/2026) scored Performance 90 to 97 on Home, /solution, /capabilities and /ai. On every page its largest finding was the Bootstrap stylesheet from jsDelivr:

- **Unused CSS:** about 21 of its 22 KB over the wire (227 KB minified) is unused on any one page.
- **Render-blocking:** it's the only stylesheet on another host, so the first paint waits for a new connection to `cdn.jsdelivr.net` (DNS, TLS) before the download. Estimated cost on mobile: 0.75 to 0.9 s.

ADR 0001 expected this ("If it becomes a problem, move to a self-hosted … build of only the parts we use").

## Decision

Serve a **trimmed copy of the unchanged Bootstrap 5.3.9 CSS from the theme**:

- `npm run build:bootstrap` (`scripts/build-bootstrap.mjs`) runs **PurgeCSS** on `node_modules/bootstrap/dist/css/bootstrap.rtl.min.css` and `bootstrap.min.css`. The npm package is pinned to 5.3.9 and its files are byte-identical to the jsDelivr files (same SHA-384 as ADR 0001).
- It keeps a rule when its selectors match something in:
  - the theme and plugin code;
  - every page in the live sitemap, so Bootstrap classes typed in wp-admin content survive;
  - a short safelist of classes that Bootstrap's JavaScript adds at run time (`show`, `showing`, `hiding`, `fade`, `active`, `collapsing`, `pointer-event`, `offcanvas-backdrop`, `carousel-item-*`).
- It keeps every custom property (`--bs-*`, which the brand layer overrides), keyframe and font face.
- The output is committed: `wp-content/themes/novidea-israel/assets/css/vendor/bootstrap.rtl.trim.css` and `bootstrap.trim.css`, 33 KB each (7.7 KB with gzip).
- `inc/assets.php` enqueues the file for the page direction with a file-time version, like our other CSS.
- No Sass, no custom Bootstrap build. Breakpoints, spacers and components are exactly 5.3.9. Only unused rules are gone.
- **Unchanged (ADR 0001):**
  - **Bootstrap JavaScript** (`bootstrap.bundle.min.js`, deferred, SRI) stays on jsDelivr, with its preconnect. The mobile menu and the quotes carousel use it.
  - **The block editor** keeps the full Bootstrap stylesheet from jsDelivr (`inc/setup.php`). Speed in wp-admin doesn't matter, and the full file covers any class an editor preview needs.

## Verification (28/12/2026)

All 17 live URLs (the sitemap, `/blog` and a 404) were compared at 1440 px, at 375 px, and at 375 px with the mobile menu open. Each page was loaded once with the full CDN file and once with the trimmed file swapped in:

- **Pixel diff:** identical, apart from lazy-loaded pictures that arrived at different times (in either version).
- **Computed styles and boxes of every element:** identical. The only differences were margins reported on off-screen sections the browser hadn't laid out yet; their positions match.

## Update (31/12/2026): a tighter trim

- **Unread variables are dropped.** The build no longer keeps every `--bs-*` property, only those read by the trimmed CSS, our CSS, templates and scripts, or Bootstrap's JavaScript.
- **A blocklist** drops components we don't use whose names are ordinary words in our code (`card`, `alert`, `badge`, `progress` and others). To use one of them, first remove its name from `blocklist` in `scripts/build-bootstrap.mjs`, then rebuild.
- **Result:** 34 KB to 26 KB per file. Computed styles of every element on 11 live URLs were identical at 1440 and 390 px, and so were the open mobile menu and the cookie dialog.

## Consequences

- **Good:**
  - No render-blocking request to another host. One stylesheet fewer to fetch from a cold connection.
  - About 15 KB less over the wire, and less CSS to parse.
  - Visitors' browsers no longer request the stylesheet from jsDelivr. The JavaScript request remains, so the privacy note in ADR 0001 still applies.
- **New rule:** when code or content starts using a Bootstrap class that no page used before, run `npm run build:bootstrap` and commit the two files. Otherwise that class has no styles on the site (it still looks right in the editor, which has the full file). The build reads the live site, so run it after the content is published, or add the class to the code first.
- **Upgrades:** to change the Bootstrap version, bump the `bootstrap` devDependency, the CDN version and hashes for the JS and editor (`inc/assets.php`), then rebuild.
- **CSP:** `style-src` still needs `https://cdn.jsdelivr.net` for wp-admin (the editor stylesheet). `script-src` still needs it for the JavaScript.
- **Bootstrap 6:** unchanged, revisit when it's stable (ADR 0001).
