# Art directions

Pick one. Each names its faces (all self-hosted in `fonts/`), its palette
shape, its layout signature and what it never does. A direction changes the
*values* a page uses and how it composes them; it never renames a token.

Set a direction's faces by overriding the role variables on the page or
section that uses it, not in `tokens.css`:

```css
.direction-gallery {
  --font-display: 'Inter', system-ui, sans-serif;
  --font-display-weight: 700;
  --tracking-display: -0.035em;
}
```

---

## house — inside every app (the default)

For: signed-in screens, Loki, OrangeCat, dashboards, settings, forms.
- Faces: the tokens as shipped (Instrument Serif display, Inter text, IBM Plex Mono).
- Palette: neutrals from `--surface-*` / `--text-*`; primary action is
  monochrome; the accent only where fleet allows it.
- Signature: calm hierarchy, hairline lists, tabular numbers, one primary
  button, generous section spacing.
- Never: a new palette, a hero image inside a tool, decorative gradients.

## gallery — art-directed dark launch card

For: launch pages, open-source announcements, social cards, case-study
covers, "what we shipped" pages. The reference is a full-bleed painting
behind a column of large numbers.
- Faces: Inter or Geist at 700 for display (tracking −0.03 to −0.04em,
  line-height ~1.0); same family 400 for text; nothing else.
- Palette: near-black page from `.dark` `--surface-page`; white display
  text; `--text-secondary` for context lines. No accent colour at all —
  the image is the colour.
- Signature:
  - One public-domain painting or a strong photo, desaturated to
    black-and-white, filling the left half or the whole frame, fading into
    the page with a gradient on the text side.
  - A small uppercase eyebrow in the top-left (`--tracking-caps`, 11–12px,
    muted): who · what · licence.
  - A two-line display title, then two or three lines of plain description.
  - A 2×2 grid of **hero numbers**: numeral at 56–72px, a small unit or
    qualifier beside it at ~20px muted, one label line, one bold
    before → after line with the context muted.
  - A hairline, then two to four compact proof rows (bold subject · muted detail).
  - Footer: the URL bottom-left, the artwork credit bottom-right, both small.
- Never: icons, cards, buttons in the composition, more than one image,
  colour in the image.

## frontier — the launch-site genre (our most-used public direction)

For: product launches, model and engine pages, Loki's public site and
changelog, anything that should feel like the frontier-tech sites the owner
admires (the near-black, one-statement-per-screen language of the space and
AI labs). Loki's own CSS already speaks it (`src/app/globals.css`: the
changelog, the terminal, `.ui-btn-primary`); this is that language written
down so every product can use it. It is a genre, not a copy: never borrow
another company's name, marks, photos, copy or page structure.

- Faces: Geist for everything; Geist Mono for labels, versions and figures
  that are specs. Display at **400–500 weight**, not bold — size does the
  shouting (64–128px, tracking −0.03 to −0.045em, line-height 0.95–1.05).
- Palette: true near-black page (`#000`–`#0a0a0a`) and white. Every other
  tone is white at an opacity: 70% body, 50% secondary, 40% labels, 10–14%
  hairlines, 4–6% raised panels. **No accent colour**; colour only means
  status (live, failed). The one filled button is white with black text,
  pill or 8px radius; secondary is text with an arrow.
- Signature:
  - **One statement per viewport.** Each section is a full screen (or close
    to it): a mono label, one huge line, one sentence, one action.
  - **Cinematic imagery**: full-bleed photography or real product output
    on black — a planet, a machine, a render, a terminal — darkened at the
    edges so it melts into the page. Real footage or a still from it; never
    an illustration.
  - **Spec rows**: small mono labels over big numerals in a hairline grid,
    like a data sheet (`VERSION`, `RELEASES`, `LATENCY`).
  - **Minimal chrome**: a thin top bar with the wordmark left, three to five
    words right, one button. Footer is a quiet grid of links in 40% white.
  - **Soft separation**: hairlines or a 4% panel, never a hard border box,
    never a shadow.
  - **Motion**: a slow fade-and-rise on entry (600–900ms, ease-out, 8–16px),
    once. Nothing loops except a live-status dot. All of it off under
    `prefers-reduced-motion`.
- Never: gradients on text, glows, neon, glassmorphism, stock "space"
  illustrations, starfield wallpapers behind body copy, more than one
  filled button per screen, orange.

## editorial — the long read

For: articles, essays, research pages (Substrata), annual reports, about pages.
- Faces: Instrument Serif or Fraunces display; Inter or DM Sans text;
  italics of the display face for pull quotes.
- Palette: warm off-white page, near-black text, one deep accent
  (ink blue, oxblood) for links only.
- Signature: a big serif headline set left, a lede at `--measure-lede`,
  body at `--measure-copy`, numbered sections, wide margins with notes
  or figures hanging in them, full-width figures with captions.
- Never: more than one column of body text, sans-serif headlines, cards.

## swiss — data and proof

For: reports, metrics pages, pricing, comparisons, public dashboards, evals.
- Faces: Inter or Geist only, plus Geist Mono or IBM Plex Mono for figures
  that are code.
- Palette: white or near-black, greys, and one signal colour used only to
  mark *the* number that matters.
- Signature: a strict 12-column grid, flush-left everything, hairline
  rules, big tabular numbers, labels in small caps, tables that look
  typeset (no zebra stripes, right-aligned numbers).
- Never: rounded cards, shadows, centred text, decorative charts. A chart
  follows the repo's dataviz rules and `@bitbaum/chartkit`.

## instrument — tools for builders

For: developer tools, CLIs, Loki's public pages, changelogs, API docs.
- Faces: Geist or Space Grotesk display; Geist text; Geist Mono or
  JetBrains Mono for labels, keys and code.
- Palette: dark graphite page, high-contrast text, one cool accent for live
  state only (running, connected).
- Signature: monospace labels, keyboard-shortcut chips, real terminal and
  product output as the hero image, a dense but aligned grid, status dots.
- Never: fake code, lorem-ipsum logs, glowing neon, matrix green.

## warm — care and everyday services

For: health and care portals (Vita, Surf Your Life), pets (Petvity),
booking, community services, repair (Reparaturbonus).
- Faces: Fraunces display (soft optical size); DM Sans text.
- Palette: warm neutrals (cream, sand, clay), one friendly accent, soft
  status colours.
- Signature: real photography of real people and places, larger radius
  (`--radius-surface`), generous line-height, one clear next step per
  section, reassurance lines next to every form.
- Never: clinical blue-and-white stock, cartoons, more than one CTA per section.

## luxe — studios and portfolios

For: tattoo and art studios (S.Ink), printcraft, galleries, premium services.
- Faces: Cormorant Garamond display, very large, with italics; Inter or
  DM Sans text at small sizes.
- Palette: black or bone, no accent; the work is the colour.
- Signature: very large images edge to edge, lots of empty space, tiny
  uppercase navigation, slow pacing — one piece per viewport.
- Never: grids of small thumbnails above the fold, badges, discount banners.
