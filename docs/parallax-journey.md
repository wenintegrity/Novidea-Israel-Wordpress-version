# The scroll journey ("parallax") section: design to animation

*Source: the Novidea Israel WordPress site, page /solution, section "מליד ועד פוליסה". Built and tuned with the owner on 30/12/2026. This note describes it so another site can rebuild it.*

## 1. What it is

A two-column section that tells a process in five steps while the visitor scrolls:

- **Start column (right in Hebrew):** the section title, a short intro and five numbered step buttons.
- **End column (left in Hebrew):** one product "window", a small framed screen. It shows a short animated scene for the current step.

On desktop the section **sticks under the header**. Scrolling through it changes the step; it does not scroll the page past it. When the last step has shown, the page continues. On phones, or with reduced motion, nothing sticks: the step buttons switch the scene.

The five steps on /solution:

| # | Step | Scene | What the scene shows |
|---|---|---|---|
| 1 | תיאום הפגישה | `meeting` | A month calendar: a day is picked, the hours appear, an hour is picked, then "✓ הפגישה נקבעה 12/01 · 10:00" |
| 2 | משיכת נתונים לקראת הייעוץ | `data` | Three sources (הר הביטוח, המסלקה הפנסיונית, ממשקי הפרט). Each status pill goes ממתין → נשלחה בקשה → התקבל, all three together, then "✓ תיק הלקוח מוכן לייעוץ" |
| 3 | קליטת תוצרי הסימולטור | `simulator` | Two cards, "תוצרי הסימולטור" → "תיק הלקוח". "מנתח…" with dots, then four fields land one by one, each with its green tick, then "✓ תיק לקוח עודכן" (only after the fourth tick) |
| 4 | הצעת מחיר | `quotes` | Three insurer rows. Loading bars turn into prices one by one, then the best one is outlined and tagged "המשתלמת ביותר" |
| 5 | הפקה | `issued` | A workflow of three cards joined by a line that draws itself: הפקת פוליסה (a document fills in) → חתימה דיגיטלית (a signature draws) → שליחה למבוטח (an email with policy.pdf, then "✓ נשלח למבוטח") |

## 2. Layout and size rules

- **Columns:** from 992px, `5fr / 7fr` with a 4rem gap. The steps are vertically centred against the window.
- **The window:** a white frame with a 1px border (`#dcd8e6`), 12px corners and a soft shadow (`0 1px 2px rgb(26 20 64 / .04), 0 12px 32px rgb(26 20 64 / .06)`).
  - On top, a bar holds the step name and three dots (gold, lilac, light indigo).
  - Below the bar, the **stage**.
- **The stage:** light grey (`#f4f4f5`), edge to edge under the bar. It has no corners of its own and a 1px line on top.
  - The scene's white cards sit centred in it, in one column.
  - Column width per scene (`--scene-w`): 28rem by default, 100% for the calendar, 36rem for the simulator, 24rem for the workflow.
- **Fixed window height:** all five windows share one grid cell, so the tallest sets the height and switching never moves the page.
  - From 992px the stage has `min-block-size: 23.35rem`, so the window is 432px tall at 1024–1920px wide.
  - Every scene must fit inside it. Measure all five after each change.
- **Step buttons:**
  - Each is a full-width pill row with a 2.25rem round number.
  - Current step: grey row fill, gold number, bold label, and `aria-current="step"`, so colour isn't the only signal.

## 3. The design line: one set of parts for every scene

Every scene is built only from these parts. A scene lays them out; it never restyles them.

| Part | Look | Used for |
|---|---|---|
| **Surface** | white, 1px hairline (`#ecedee`), 12px corners, shadow `0 1px 2px rgb(0 0 0 / .04)` | rows (steps 2 and 4), the calendar card |
| **Row** | a surface; min height 3rem (3.5rem for quotes), padding 0.6rem 1rem, text 15px semibold, gap 0.75rem | data sources, insurer quotes |
| **Card with header** | white, 16px corners, hairline. Header: icon chip + title (15px semibold). Below a hairline, a white body that runs to the card's edges | simulator cards (step 3), workflow cards (step 5) |
| **Icon chip** | 24px square, 8px corners, white with a hairline, 16px indigo line icon | every row and card header |
| **Status pill** | 13px semibold, padding 2px 8px, fully round, grey fill with a hairline. Done state: green text with ✓ | ממתין / נשלחה בקשה / התקבל, the "best value" tag (gold fill) |
| **Done badge** | green circle (`#1f7a4d`), 20px (16px in lists), white ✓ (stroke 3) | one finished item: a workflow card, a record field |
| **Result pill** | green fill, white 15px semibold text, ✓ at 1em (stroke 2.5), padding 0.3rem 0.85rem, fully round, as wide as its words, 35px tall, aligned to the column start, 0.75rem extra space above | the one line that ends a scene: הפגישה נקבעה, תיק הלקוח מוכן לייעוץ, תיק לקוח עודכן, נשלח למבוטח |
| **Selected / best** | indigo (`#1a1440`): a filled day or hour, a 1px ring on the card in progress, a 1.5px ring on the best quote | one item per scene |
| **Joining line** | 1px, light indigo (`#dcd8e6`), from the item above | data rows, workflow cards |

**Rules that came out of the review:**
- One shape and one size for every green confirmation. Never a big green box in one step and a small pill in another.
- One tick icon everywhere: in pills at 1em, in done badges as white on green. No coloured ticks on dark cards.
- No dark (indigo) panels inside the scenes; indigo marks only the selected item.
- Gold is never a whole row. It's used only for the small "best value" tag and the step number.
- Cards on the grey stage are fully white. A grey panel inside a white card blends into the stage.
- Text inside icons and lists needs start padding, both chip-to-text and from the card edge.

**Colours** (tokens in `assets/css/tokens.css`): indigo `#1a1440`, gold `#f5c131`, success green `#1f7a4d` (white text 5.4:1), grey text `#55565f`, hairline `#ecedee`, stage `#f4f4f5`, light indigo `#dcd8e6`, lilac `#afa3ff` (the "thinking" dots only).

**Visual reference:** Cal.com, both its home-page feature cards and its /workflows page ("One workflow, top to bottom"). We took the layout logic and motion values, not its colours or assets.

## 4. Behaviour (scroll and steps)

Script: `assets/js/journey.js`. It's vanilla, deferred, with no library.

1. **Without the script:** every window shows, stacked. With it, the root gets `is-ready` and only the current window shows; the windows cross-fade over 350ms with a 0.75rem rise.
2. **Pinned mode:** desktop ≥ 992px, motion allowed, and the steps plus the window fit under the header.
   - The root gets `is-pinned` and the pin becomes `position: sticky`.
   - An empty track after it gives `(steps − 1) × 60vh` of scroll.
   - Scroll progress through the section, 0 to 1, × 5 gives the current step.
3. **Short laptop screens (e.g. 1366×657):** if only the title doesn't fit, the pin sticks higher. The title slides under the fixed header, and the steps and the window stay in view. Without this the section didn't pin on common laptops.
4. **Step buttons:** pinned, a click scrolls smoothly to the middle of that step's part of the section. Not pinned, a click switches the window.
5. **Scrolling is only listened to near the section** (IntersectionObserver with 200px margin), throttled to one update per animation frame.

**Decided against:**
- **Scroll-scrubbed scene animations:** scene time tied to the scroll position, so scrolling back plays them backwards. Tried, then dropped. Each scene's animation now plays on its own timer and restarts whenever its step becomes current. The scroll only chooses the step.
- **A tablet (iPad) frame** for the last step. It was tried and reverted.

## 5. Animation

**Principle:** every scene is written in its **final state** in the HTML. CSS animates it *from* the start state when the window has the class `is-playing`. So:
- with no script, or with `prefers-reduced-motion: reduce`, the visitor sees the finished scene;
- screen readers read the result. Intermediate states (ממתין, a loading bar, the "thinking" line) are `aria-hidden`.

**Trigger:** journey.js adds `is-playing` to the current window. It waits until the section's top has passed 60% of the screen (first view), then fires on every step change. Removing and re-adding the class restarts the CSS animations.

**Rules:**
- All keyframes use `animation-fill-mode: backwards` with a delay, staggered per row by `--i`, which render.php sets inline.
- Only `opacity`, `translate`, `scale`, `filter` and `stroke-dashoffset` are animated, never layout properties.
- Everything sits inside `@media (prefers-reduced-motion: no-preference)`.

**Shared keyframes:**

| Name | Does | From |
|---|---|---|
| `jin` | fade up | opacity 0, translate 0 0.75rem |
| `jshow` | Cal.com "story-show": fade up out of a slight blur | opacity 0, blur 2px, translate 0 2px; 0.28s, `cubic-bezier(.22,1,.36,1)` |
| `jfirst` / `jmid` / `jlast` | three states that share one grid cell: first visible 0–45%, middle 50–88%, last pops in at 90–100% | — |
| `jpop` | a tick or pill pops in | opacity 0, scale 0.4 |
| `jday` | the picked day or hour goes from grey to indigo with a 1.1× bump | — |
| `jdraw` | the joining line grows from the top | scale 1 0 |
| `jgrow` | a document line fills from the start side | scale 0 1 |
| `jsign` | the signature draws (`pathLength="1"`) | stroke-dashoffset 1 |
| `jring` | the card in progress has an indigo ring, which turns grey when its tick appears | — |
| `jshimmer` | loading-bar shimmer | — |
| `jdot` | the three "thinking" dots | — |

**Timelines** (seconds from the step becoming current):
- **Meeting:** day picked 0.5 → hours appear 1.0 → hour picked 1.7 → result 2.3.
- **Data:** each pill runs `jfirst/jmid/jlast` over 2.8s, starting 0.3 + 0.15 × row (ממתין ×3, then נשלחה בקשה ×3, then התקבל ×3) → result 3.6.
- **Simulator:** "thinking" for 0–1.3 → each field lands at 1.4 + 0.35 × row and its tick pops 0.3 later (last tick done at 3.05) → result at 3.6, a clear beat after the last tick. Scope the step 5 tick rule to its own cards (`.jscene__node .jscene__done`): left global, it also timed the simulator's ticks (1.35s apart) and the fourth one popped after the result.
- **Quotes:** each loading bar turns into its price at 1.0 + 0.5 × row → best row outlined 2.2 → "best value" tag 2.5.
- **Issued (about 4s):**

  | Time | What happens |
  |---|---|
  | 0.1 | card 1 appears |
  | 0.4–0.7 | its lines fill |
  | 1.0 | card 1 ✓ |
  | 1.1 | line 1 draws |
  | 1.45 | card 2 appears |
  | 1.6 | signature draws (0.8s) |
  | 2.35 | card 2 ✓ |
  | 2.45 | line 2 draws |
  | 2.8 | card 3 appears |
  | 3.0 | email row slides in |
  | 3.35 | "נשלח למבוטח" pops |
  | 3.7 | card 3 ✓ |

## 6. Accessibility, RTL and text

- **Steps:** real `<button>`s with a visible focus state and `aria-current="step"`. Each window is `role="group"` with the step name as its label.
- **Screen readers:** decorative parts are `aria-hidden` (calendar grid, document lines, signature, connector lines, intermediate statuses). Readers get the step titles and the result lines.
- **CSS:** logical properties only (`inset-inline-start`, `margin-block-start`, `padding-inline`). Two physical values are commented: the arrow rotation on phones, and `transform-origin` for the document lines in RTL.
- **Mixed text:** Latin text and numbers inside Hebrew sit in `<bdi>`: times, dates, plan names, "policy.pdf".
- **Locale:** the calendar uses the Israeli week (Sunday first; Sunday to Thursday free). It always shows next month, so it never goes stale.
- **Strings:** all scene text is in the code in English, through WordPress i18n. Hebrew comes from the plugin's translation file. Editors set the section title, intro and the step labels; the scenes themselves are illustration.

## 7. Where the code lives (Novidea Israel WordPress)

| File | Role |
|---|---|
| `wp-content/plugins/novidea-blocks/blocks/journey/block.json` | the block: `title`, `subtitle`, `intro`, `steps[]` (label + scene), `surface` |
| `.../blocks/journey/render.php` | markup; `novidea_journey_scene()` builds each scene in its final state |
| `.../blocks/journey/style.css` | layout, the design-line parts, keyframes and timelines |
| `wp-content/plugins/novidea-blocks/assets/js/journey.js` | pinning, scroll-to-step, `is-playing` |
| `wp-content/plugins/novidea-blocks/includes/helpers.php` | `novidea_ui_icon()`: check, file, pen, mail, user, link, arrow (24px line icons) |
| `wp-content/themes/novidea-israel/assets/css/tokens.css` | colours, radii, type sizes |

## 8. Lessons from shipping it

- **Measure the window at 1024, 1280, 1366, 1440, 1536 and 1920 wide** after any scene change. One tall scene grows every window.
- **Test pinning on short laptop heights** (1366×657, 1280×633), not only 1440×900.
- **Cache:** new markup with an old stylesheet makes unsized SVG icons huge and the window very tall. Version stylesheets by file time; the site's `style_loader_src` filter does this for block styles. After a deploy, purge the page cache (Breeze) and check both logged-in and logged-out views.
- **Specificity:** a generic `.scene p { margin: 0 }` reset beats a single-class margin, and Bootstrap's `list-unstyled` removes list padding. Scope part rules one level deeper.
- **Change one thing and show a screenshot of all five steps.** The design review was done step by step from screenshots.
