---
name: bitbaum-design
description: Make any screen, page, site or app look designed rather than generated. Use before building or restyling any UI, landing page, dashboard, deck or component in a bitbaum product, a Loki-built app or a client site, and whenever someone says it looks generic, plain, ugly, "AI-made", or asks for beauty, polish, style or a redesign. Commits to one art direction, builds on @bitbaum/design-tokens, then screenshots its own work and fixes it before handing it over.
---

# bitbaum design

The tokens make our products consistent. This skill makes them beautiful.
Consistency is `tokens.css` and fleet's "one shape per kind"; beauty is a
decision someone made on purpose, then checked with their eyes. An agent left
alone makes no decision (so every page is the same centred hero, three cards,
purple gradient) and never looks at what it built. This skill fixes both.

Work in four steps. Do not skip step 1 or step 4: they are the whole difference.

## 1. Decide: write the brief before any code

Write these five lines at the top of your plan (or in the PR description).
If you cannot fill one in, read the product's README and AGENTS.md again.

```
Who looks at this, and in what moment:   …
The one feeling it must leave:            … (one word: calm, sharp, warm, serious, alive)
Direction:                                 … (one from directions.md, or "house")
The hero element:                          … (the one thing the eye lands on first)
What we leave out:                         … (at least three things a generic page would add)
```

- **Pick exactly one direction** from [directions.md](directions.md). Mixing
  two directions is how a page ends up looking like nobody's.
- **Inside the app** (signed-in tools, Loki, OrangeCat, dashboards) the
  direction is always `house`: our tokens as they are, monochrome primary
  action, accent only where fleet allows it. Beauty there comes from
  hierarchy, spacing, numbers and restraint, not from a new palette.
- **Public surfaces** (landing pages, launch cards, READMEs rendered as
  pages, decks, case studies, client sites) may choose any direction. For
  our own products the default public direction is `frontier`; choose
  another only when the audience calls for it (care, editorial, a studio).
- **A client's site** keeps the token *names* and replaces the *values*
  (fleet `SHARED.md`, design-tokens row). The direction is applied to their
  values, never to ours.

## 2. Build on the system, never beside it

- Colours, faces, radius, tracking: `@bitbaum/design-tokens` variables
  (`--surface-*`, `--text-*`, `--border-*`, `--accent-*`, `--font-display`,
  `--font-sans`, `--font-mono`, `--tracking-*`, `--measure-*`,
  `--section-py`). Never a hex literal in a component.
- Layout rhythm and controls: `composition.css` (`bb-frame`, `bb-measure`,
  `bb-section`, `bb-stack`, `bb-grid`, `bb-keyline`, `bb-tabular`,
  `bb-button`, …).
- Typefaces: only the self-hosted faces in `fonts/` (`faces.json` lists them), loaded with
  `next-fonts.mjs`. No Google Fonts link tags.
- Chat, search, header, footer, comments, articles: the `@bitbaum/*` kits.
  A beautiful page that rebuilds a header by hand is a regression.

## 3. Compose: the rules that separate designed from generated

**Type does most of the work.**
- One display face, one text face, optionally one mono. Never a fourth.
- A real scale with big jumps: hero 3–5× body size, not 1.5×. The screenshot
  of a great page usually has two or three text sizes doing all the work.
- Display text: tight tracking (`--tracking-display`), line-height 0.95–1.1,
  short lines, deliberate breaks. Body: 1.5–1.65 line-height, 60–72ch
  (`--measure-copy`).
- Numbers are heroes. Large numerals, `bb-tabular`, a small unit beside them
  (`53 tok/s`, `4× 256K`), one muted line of context under each. A before →
  after (`297 → 628`) beats any adjective.
- Small caps labels (`--tracking-caps`, 11–12px, uppercase, wide tracking)
  for eyebrows and metadata, used sparingly.

**Space is the luxury.**
- Fewer things, larger. If a section has more than one idea, split it.
- Generous outer margins; tight inner grouping. Related items close,
  unrelated items far — the gap *is* the structure.
- Asymmetry over centring: a strong left edge, a two-column split
  (image | text, label | value), content aligned to one grid.

**Colour is a decision, not a decoration.**
- Mostly neutrals. One accent, used on one thing per screen.
- Dark pages: not pure black — use `--surface-page` in `.dark`, and let an
  image or a gradient of the page colour carry the depth.
- Never: purple-to-blue gradients, glassmorphism stacks, neon glows on
  everything, rainbow icon tiles.

**Imagery carries emotion; UI chrome does not.**
- One strong image beats ten icons. Public-domain art (museum open-access
  collections), real product screenshots, real photography of the real
  thing. Credit artwork in a quiet caption.
- Treat images: desaturate, darken toward the page, or fade into it with a
  gradient so text sits on calm ground and keeps WCAG AA.
- No stock-photo handshakes, no 3D blob illustrations, no emoji as icons.

**Separate with lines and space, not boxes.**
- Hairlines (`bb-keyline`, `--border-subtle`) and whitespace before cards.
  Cards only when the items really are separate objects you can act on.
- One radius language (`--radius-control`, `--radius-surface`). No mixing
  sharp and pill shapes on one screen.

**Motion is earned.** One entrance at most, under 300ms, ease-out, and none
with `prefers-reduced-motion`. No scroll-jacking, no parallax on text.

**Every fact is real.** Big numbers are only beautiful if they are true:
each one needs a source you opened (fleet: "Nothing made up").

Two worked examples, built only on these tokens, every fact sourced:
[examples/frontier.html](examples/frontier.html) (the launch-site genre) and
[examples/gallery.html](examples/gallery.html) (an art-directed card). Copy
their structure, not their words.

`tokens.css` ships a few global classes of its own (`.eyebrow`, `.wordmark`
among them). Name a page's classes after what they are in that page
(`.kicker`, `.brand`) so a token primitive does not restyle them; both
examples hit this, and only the screenshot showed it.

The full list of patterns that make a page look generated is in
[critique.md](critique.md). Read it before step 4.

## 4. Look: screenshot it, critique it, fix it — twice

You have not finished a visual change until you have looked at it.

```bash
# from the project root; use whichever path this skill was loaded from
node .claude/skills/bitbaum-design/look.mjs http://localhost:3000/your-page
node node_modules/@bitbaum/design-tokens/skills/bitbaum-design/look.mjs http://localhost:3000/your-page
```

`look.mjs` uses the project's Playwright (it tells you how to add it if the
project has none) to save phone (390px) and desktop (1440px) screenshots,
light and dark, into `.design-look/` — add that folder to `.gitignore`. It
also runs an audit in every shot (`audit.js`): text contrast against the
real backdrop, the 12px floor, 44px phone targets, sideways scroll, more than
three faces or nine sizes, alt text, broken images and generic marketing
words, written to `report.json`. `--strict` exits 1 on any error, for CI.
The audit measures; it cannot see. Open every image, then:

1. Fix every audit error. Then score it against the rubric in [critique.md](critique.md). Write the
   scores down.
2. Fix the lowest-scoring item. Re-run `look.mjs`. Look again.
3. Stop when every row scores 4+, or after three rounds, and say which rows
   are still weak.
4. Attach the final desktop and phone screenshots to the PR. A visual PR
   with no screenshot is not reviewable.

Then run the fleet checks as well (390px, siblings side by side, every label
aloud, one primary button, the repo's design gates).
