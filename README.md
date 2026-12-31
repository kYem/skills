# kYem skills

Agent skills for planning, review, design, and local verification. Packaged as the Claude Code plugin `kyem`.

## Install

### Skills CLI

```
npx skills add kYem/skills
```

That installs into the current project. Add `-g` to install for every project on this machine. The CLI asks which skills and which agents to use. To take every skill for one agent:

```
npx skills add kYem/skills --skill '*' -a claude-code -g
```

### Claude Desktop

Open **Plugins**, or **Customize** then **Plugins**. Choose **Add > Add marketplace** and enter `kYem/skills`. Then add the `kyem` plugin.

In the Code tab, click **+** next to the prompt, then **Add plugins**. If the marketplace is missing, add `kYem/skills` first.

### Claude Code

In a session:

```
/plugin marketplace add kYem/skills
/plugin install kyem@kyem
```

Or from a shell:

```
claude plugin install kyem --marketplace kYem/skills
```

## Skills

| Skill | What it does |
| --- | --- |
| `app-architecture` | Set up a new web app, or audit one, so it avoids mistakes that are expensive to undo later |
| `before-pr-open` | Review loop, PR review, and a local test, then stop before opening the PR |
| `code-review-loop` | Review and fix until a fresh pass finds nothing, then simplify |
| `question-premise` | List what a ticket or plan takes for granted before work starts |
| `change-impact` | Show a change before and after, score its value against its cost, and say ship, shrink, defer or drop |
| `researching-open-decisions` | Research a choice with no clear right answer and recommend one |
| `layout-shift-scan` | Find layout shifts, fix the cause, and prove each fix on video |
| `stitch-screenshots` | Combine labelled screenshots into one side-by-side image |
| `teaching-mode` | Teach the current session's work and quiz until it sticks |
| `design-taste` | kYem's design taste: what gets approved and what gets rejected |
| `kyem-mode` | Work in kYem's style. Invoke with `/kyem-mode` |

## Requirements

- `before-pr-open` and `code-review-loop` use `simplify`. `before-pr-open` also uses `pr-review-toolkit`.
- `code-review-loop` also uses `question-premise` and `change-impact`.
- `layout-shift-scan` needs Playwright in the app under test, plus `ffmpeg`.
- `stitch-screenshots` needs `ffmpeg`. Labels need `drawtext` and a font.

## License

MIT. See [LICENSE](LICENSE).
