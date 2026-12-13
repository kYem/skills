---
name: stitch-screenshots
description: Use whenever reporting two or more UI screenshots (viewports, themes, states, before/after) in a PR body, PR or issue comment, Linear, or chat, or when a `gh` command would pass `--attach` more than once. Stitches them into one labelled side-by-side image with ffmpeg so the reviewer compares them at a glance.
---

# Stitch screenshots

Report several screenshots as **one** image, each labelled (`Desktop · 1280`, `Phone · 390`, `Before`, `After`, `Dark`), never as a run of separate images. A single screenshot needs no stitching.

```bash
<this skill directory>/stitch.sh OUT.png "Desktop · 1280=desk.png" "Tablet · 768=tab.png" "Phone · 390=phone.png" [-h 900]
```

- Order left to right from widest to narrowest, or before → after.
- `-h` sets the common height (default 900); each shot is scaled to it, so take full-page shots of similar length or crop first.
- Keep the result under 10 MB for `gh --attach`; lower `-h` if it is larger.
- Look at the stitched image before posting it.
- Post it with `gh pr comment <n> --attach 'OUT.png#Desktop · Tablet · Phone'` (or `gh pr create|edit --attach`), referenced once in the body.
- Write the body reference with exactly the path you pass to `--attach` (`![Desktop · Phone](OUT.png)` with `--attach OUT.png`). A reference spelled differently, like `./OUT.png` against a full path, is left broken and gh appends a second copy of the image.
- Needs `ffmpeg` with `drawtext`; without a font file it stitches without labels.
