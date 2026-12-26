---
name: design-taste
description: "kYem's design taste: what they approve, what they reject, and how to show them options. Use for any design, redesign, mockup, landing page, hero, empty state or 'make this look better' request, when writing a design brief for another agent or model (Fable included), and when they react to a design ('so basic', 'boring', 'too busy', 'gimmicky', 'dont like either'). Load it alongside impeccable or frontend-design: those supply the craft, this says which result to aim for."
user-invocable: true
---

# Design taste

The target is narrow and it can be missed on both sides. Most rejected work was too plain. "Just be bolder" misses on the other side.

| Too little | The target | Too much |
|---|---|---|
| "so basic", "too boring and plain, and the color is muddy", "very bland… verbose", "too boxy", "very table like" | "calm, but clear, not overloaded", "stand out, but easy to understand what the app does for you" | "looks gimmicky", "don't overcomplicate… clean and not overly busy", "bold does not mean crazy colors" |

What the two sides look like:

- **Approved:** a full-bleed scene or one oversized brand shape, a short headline at very large size, one clear button, and the real product visible and moving in the first screen.
- **Rejected:** a title, a grey subtitle, then bordered boxes and rows on a plain background. Tidy, correct and forgettable. If your screen could be described that way, start again. The same palette has produced both an approved page and a rejected one, so changing colors won't fix it.

## What to aim for

1. **One idea carries the screen.** Boldness comes from scale, imagery, type and one strong concept, not from more colors or more sections. A calm photograph beat loud color blocks. One brand shape repeated at different scales can hold a whole page together.
2. **Show the product doing its job.** Real UI, live or moving, beats a claim, a feature list or a table. They asked for "actual visual parts" in place of a comparison table and called a product film that zooms into each feature "very nice".
3. **Clear in five seconds.** What it is, what it does for me, what to do next. "Give key insight faster": lead with the verdict and follow with the numbers. Plain labels, no internal names.
4. **Motion that explains.** They ask for animation often and keep it when it walks through the product: playable demos, a process that runs itself, a scroll that moves into the next scene. They cut it when it repeats something already on the page. Pace matters as much as the idea: "laggy", "still feels slow" and "looks sped-up 10x" all sent work back. Watch motion at full speed before showing it, because still frames hide all three faults.
5. **Say less.** Verbose screens get rejected ("cut down on the text, it seems overwhelming"). One line where you have three, and no sections nobody asked for.
6. **Characterful display type.** They ask to replace common fonts and icons. Approved pages have a large headline with its own character, whether an elegant serif or a tight heavy sans. Pick per brand; body text can stay neutral.

## What gets rejected

- Boxes inside boxes, and tables as the main visual. Cards are fine when each one holds a small working demo, not a paragraph.
- Decoration that announces itself, such as a "Live" badge on something that is visibly live.
- The same thing shown twice, such as live widgets below a live demo.
- Muddy color, and a bright white bar or panel cutting across a dark scene.
- Art below the bar. A hand-drawn vector imitation of a painterly style was refused; find a better source or drop the art.
- A restyle of the current layout when they asked for a redesign.

## Signed-in screens

These are for app pages, where people come to work. They don't apply to marketing pages, and a project's own design rules win.

- State each fact once per page, and call each concept by the same name everywhere.
- Badges mark exceptions. The normal state gets none.
- Drop KPI tiles, counts and timestamps the user can't act on.
- One filled primary button per view. Never open a modal from a modal.
- One skeleton, shaped like the final layout. Never flash an empty state while loading.
- Tabs and filters live in the URL, so a view survives a refresh and can be shared.
- No eyebrow labels, "01/02" numbering, sparkle icons or colored left borders.

## How to work

1. **Confirm the screen.** Name the route and who sees it in your first line. "Landing page" has meant the first screen after sign-up, and a whole design was wasted on the wrong one. Ask only if two readings are both plausible.
2. **Look outside first.** Open 5 to 8 real examples: saaspo.com, apps in the same category, and any link they gave. Say in one line each what you're taking. Skipping this is what led to the plainest work.
3. **Show 2 or 3 directions as rendered screens.** They must differ in the idea, not the color or the arrangement. Show them side by side on desktop and phone, with your pick and its main risk. Then stop.
4. **Expect a mix or "none".** "I like A, but not quite right" means keep A's idea and vary it. "Don't like either" means new ideas, not new versions of those two.
5. **Build out the pick only.** States, phone layout and edge cases come after the direction is approved.
6. **Critique it with impeccable before they see it**, then compare it with the approved and rejected descriptions above.

Use real data and true capabilities only. Put 'what the product can't do' in the brief so nothing gets invented.

**Briefing another agent:** paste the target table, the approved and rejected descriptions, "What to aim for" and "What gets rejected" into the brief. Attach screenshots of work they approved in that project, if there are any. Don't tell it to stay quiet or match the current look unless they asked for that. That instruction produced the "so basic" screen.

## Check before showing

- Would a stranger remember this tomorrow, and could they say what it does?
- Cover the logo. Could it be any SaaS app?
- Is there one idea, or several competing?
- What can be removed? Remove it.

If it fails the first two it's too plain. If it fails the last two it's too busy.

## Not settled

Say so when one of these decides the design, and ask:

- **Bold inside an app.** Every approved bold design so far is a marketing page. No bold signed-in screen has been approved, so treat the first one as an experiment and show it early.
- **Leaving the design system.** Whether a bold app screen may go beyond the project's tokens in DESIGN.md.

## Keeping it current

When they react to a design, quote the reaction and propose the one line it changes here. Update this file only once they agree. Rules for a single product go in that project's DESIGN.md (`learn-taste` does this). Keep this file free of project names, screenshots and brand details.
