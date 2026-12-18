# 0003: Interactive product demos as a block, with p5.js self-hosted

- **Status:** Proposed (owner to accept)
- **Date:** 18/12/2026
- **Decided by:** Project owner (pending)
- **Roles affected:** Code, Structure, Design, Testing, WordPress ops

## Context

Novidea Asset Studio exports interactive product demos as p5.js sketches. Three of them sat on the Cloudways site
(Home, Capabilities, Platform) as pasted Custom HTML blocks that load `p5.min.js` from `cdnjs.cloudflare.com`.
That conflicts with the project rules: content is built from Novidea blocks so editors can't break accessibility
or performance (`AGENTS.md` §4.3, §4.7), and the CSP allows only jsDelivr and HubSpot (§4.6). p5.js is about
1 MB minified (~260 KB compressed), so it must never load on pages that don't use it.

## Decision

- A dynamic block, **`novidea/interactive`**, shows one demo in a sandboxed iframe (`sandbox="allow-scripts"`,
  never `allow-same-origin`), with an optional title beside it (1/3 and 2/3) or above it (full width).
- The sketches are files in the plugin (`assets/interactive/sketches/`), one per demo; editors choose from a list.
- **p5.js 1.9.4 is self-hosted** in the plugin (`assets/interactive/vendor/`), taken from the npm package
  `p5@1.9.4` (registry integrity `sha512-dhiZ9mvX…FWw==`). Licence LGPL-2.1, GPL-compatible; its licence file
  ships beside it. No new third-party origin, so the CSP doesn't change.
- p5 and the sketch load only when the visitor scrolls near the demo; the demo stops drawing off screen and can
  be paused (WCAG 2.2.2). Details: `docs/interactive-embeds.md`.

## Alternatives considered

- **Keep Custom HTML embeds:** editors can paste scripts that break the page, CSP needs cdnjs, no shared
  pause/lazy logic. Rejected.
- **Load p5 from cdnjs or jsDelivr:** jsDelivr is already allowed, but a self-hosted copy reuses the site's
  connection and can't change under us. Rejected for now; revisit if the host can't cache plugin assets well.
- **Looping videos instead of sketches:** lighter and readable on phones, but not interactive. Still the
  fallback for a third demo on one page or for small screens (`docs/interactive-embeds.md`, Part 2 Rule A).

## Consequences

- Updating a demo is a code change (replace the sketch file, deploy), not a wp-admin edit.
- Upgrading p5 is a tested change: the sketches were written for 1.9.4.
- WordPress ops: long cache and compression for `assets/interactive/`; if a caching plugin is added, exclude
  these files from combining and delaying.
