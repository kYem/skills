---
name: layout-shift-scan
description: "Use when asked to find and fix layout shifts (CLS) in a web app: content that jumps when fonts, images or data arrive, buttons that move before a click, numbers that change width, or shifts after interaction. Loads every page throttled with the cache off at desktop and mobile widths, records each shift and the element that moved, fixes the root cause, and proves each fix with a before/after video. Triggers: /layout-shift-scan, \"scan for layout shifts\", \"CLS audit\", \"content jumps on load\"."
---

# Layout shift scan

Find every layout shift on load and after interaction, fix the cause rather than the symptom, and prove each fix on video.

## 1. Set up

- Start the app's dev server and sign in once. Save a Playwright `storageState` (signed-in cookies) for the role you scan as.
- Copy `config.example.mjs` from this skill's directory into the scratchpad. List every page (`pages`) and the main click-through flows (`flows`: tabs, filters, view toggles, switches, dialogs, typing into forms). Use real IDs from the seeded data and find them through the UI.
- Run the scripts from the app's package directory so Playwright resolves from its `node_modules`, or set `PLAYWRIGHT_FROM=<path>/package.json`.

## 2. Record the baseline (before any edit)

```bash
node <skill>/scan.mjs config.mjs before --out <artifacts>/layout-shift                      # page loads, desktop + mobile
node <skill>/scan.mjs config.mjs before --viewports tallD,tallM --out <artifacts>/layout-shift  # 3000px tall: shifts below the fold
node <skill>/scan.mjs config.mjs before --flows --out <artifacts>/layout-shift              # after each click
```

- Throttling: 400ms latency, 4/1 Mbps, cache disabled, with a video of every run. `--only a,b` reruns specific pages.
- Each JSON entry lists the shifts. Each shift has `sources[].node` (the element), `from`/`to` rects `[x,y,w,h]` and `mark` (the flow step that caused it).
- Console and hydration errors are captured in `errors`. A fix that adds a hydration error isn't done.
- In flows, look at every shift, even those marked `hadRecentInput` (they don't count toward CLS). The rule is that the control you clicked must not move. Content below a tab that changes is expected.

## 3. Find the cause, then fix it

Group the shifts by element and work out why each one moves. Typical causes and their fixes, best first:

| Cause | Fix |
|---|---|
| Client fetches data the server already has (user, org, role, feature flags, permissions), so the header, nav or buttons pop in | Load it on the server and pass it down (layout context, react-query `initialData`). Remove the loading state; don't size a skeleton for it |
| A skeleton is a different size from the content it stands in for | Measure the real element and match its height, width, gaps and grid. Render one skeleton per real item if the count is known |
| Content appears or disappears once data arrives (a card that hides itself, a banner) | Decide from data available at first paint, or reserve its box |
| A number changes width (counts, timers, prices) | `tabular-nums`, plus a reserved width (`min-width: Nch`) |
| A button wraps or moves when its label changes | Move it out of the flowing text or header row, or give it a fixed size |
| A switch changes a row's height (time pickers vs. "Unavailable") | Give both states the same height and line layout at every breakpoint |
| A view toggle sits below content the toggle hides | Put the toggle above whatever it hides or shows |
| Server and client render different markup (hidden native `<select>` from Radix Select, `space-y` margins shifting on hydration) | Fix the shared component once. Then check other pages' final frames are pixel-identical (ffmpeg `psnr` > 50 dB) |
| Images or embeds without dimensions | `width`/`height` or `aspect-ratio` |
| Late web font changes text metrics | `font-display: optional` or a metric-matched fallback (`size-adjust`) |

After each fix, rescan just those pages. A fix can expose the next shift that was hidden behind it, such as a strip that loads after the header now that the header is instant.

## 4. Verify

- Rescan every page at both widths, the tall viewports and the flows. The target is CLS 0 with no shifts and no console errors.
- Run the project's lint, typecheck and unit tests. Fix any E2E test that waited for a request the fix removed.

## 5. Record before/after clips

For each fix, cut a side-by-side clip from the matching before and after videos:

```bash
<skill>/clip.sh <artifacts>/layout-shift/clips/01-header-desktop.mp4 before/jobs-desktop.webm after/jobs-desktop.webm 1440:200:0:0 0 6 2
#                 out                                               before                   after                   crop w:h:x:y start dur slow [scale]
```

- Crop to the region that jumps, and slow it down 2× (3× for small shifts). Watch each clip before reporting it.
- Number the clips in report order.

## 6. Report

Keep it short:
- **One table:** what jumped (with its clip number), the cause, and the fix.
- **Surprises:** changes outside the pages (API or shared component), and any behaviour change such as a page that now waits longer to render.
- **Left as is:** shifts you kept because they're expected after an action, and pages out of scope.
- **Not covered:** flows you couldn't reach, plus states the local data couldn't produce.
- **Clip folder path,** and the outcome of the checks.

When opening a PR, attach the clips with repeated `gh pr create --attach <file>`. Videos take no `#alt` text.
