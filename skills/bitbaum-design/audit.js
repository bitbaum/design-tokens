/* global document, window, getComputedStyle -- runs inside the page */
// audit.js — the measurable half of the critique, run in the page by look.mjs.
// Kept as a plain function with no imports so it can be serialised into the
// browser. Returns { errors: [], warnings: [], stats: {} }; each finding is
// { rule, detail, sample } and names the element it saw.
// eslint-disable-next-line no-unused-vars
function bitbaumDesignAudit(opts) {
  const errors = [];
  const warnings = [];
  const phone = opts && opts.phone;
  const BANNED =
    /\b(unlock|supercharge|seamless(ly)?|elevate|revolution(ise|ize|ary)|effortless(ly)?|next-generation|lorem ipsum|cutting-edge|game-?changer)\b/i;

  const visible = (el) => {
    const r = el.getBoundingClientRect();
    if (r.width === 0 || r.height === 0) return false;
    const cs = getComputedStyle(el);
    return cs.visibility !== 'hidden' && cs.display !== 'none' && Number(cs.opacity) > 0.05;
  };
  const describe = (el) => {
    const text = (el.textContent || '').trim().replace(/\s+/g, ' ').slice(0, 60);
    const cls =
      typeof el.className === 'string' && el.className
        ? '.' + el.className.trim().split(/\s+/)[0]
        : '';
    return `<${el.tagName.toLowerCase()}${cls}> ${text}`;
  };
  const parse = (c) => {
    const m = c.match(/rgba?\(([^)]+)\)/);
    if (!m) return null;
    const p = m[1]
      .split(/[\s,/]+/)
      .filter(Boolean)
      .map(Number);
    return { r: p[0], g: p[1], b: p[2], a: p.length > 3 ? p[3] : 1 };
  };
  const lum = ({ r, g, b }) => {
    const f = (v) => ((v /= 255) <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);
    return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b);
  };
  const blend = (top, under) => ({
    r: top.r * top.a + under.r * (1 - top.a),
    g: top.g * top.a + under.g * (1 - top.a),
    b: top.b * top.a + under.b * (1 - top.a),
    a: 1,
  });
  // The colour actually behind an element: walk up compositing translucent
  // layers. A background image on the way means "on an image": skipped, since
  // only a screenshot can judge it (the critique step does).
  const backdrop = (el) => {
    const layers = [];
    for (let n = el; n; n = n.parentElement) {
      const cs = getComputedStyle(n);
      if (cs.backgroundImage && cs.backgroundImage !== 'none' && /url\(/.test(cs.backgroundImage))
        return null;
      const c = parse(cs.backgroundColor);
      if (c && c.a > 0) {
        layers.push(c);
        if (c.a >= 1) break;
      }
    }
    let base = { r: 255, g: 255, b: 255, a: 1 };
    const root = parse(getComputedStyle(document.documentElement).backgroundColor);
    if (root && root.a > 0) base = root;
    return layers.reverse().reduce((under, top) => blend(top, under), base);
  };

  // Text: size floor, contrast, families, sizes, words.
  const families = new Set();
  const sizes = new Set();
  const walker = document.createTreeWalker(document.body, 4 /* SHOW_TEXT */);
  const seen = new Set();
  for (let t = walker.nextNode(); t; t = walker.nextNode()) {
    const el = t.parentElement;
    if (!el || seen.has(el) || !t.textContent.trim()) continue;
    if (['SCRIPT', 'STYLE', 'NOSCRIPT'].includes(el.tagName)) continue;
    seen.add(el);
    if (!visible(el)) continue;
    const cs = getComputedStyle(el);
    const px = parseFloat(cs.fontSize);
    const weight = Number(cs.fontWeight) || 400;
    families.add(cs.fontFamily.split(',')[0].replace(/["']/g, '').trim());
    sizes.add(Math.round(px));
    if (px < 12)
      errors.push({
        rule: 'text-floor',
        detail: `${px}px text (floor is 12px)`,
        sample: describe(el),
      });
    const fg = parse(cs.color);
    const bg = backdrop(el);
    if (fg && bg) {
      const c = blend(fg, bg);
      const [a, b] = [lum(c) + 0.05, lum(bg) + 0.05];
      const ratio = Math.max(a, b) / Math.min(a, b);
      const large = px >= 24 || (px >= 18.66 && weight >= 700);
      const need = large ? 3 : 4.5;
      if (ratio < need)
        errors.push({
          rule: 'contrast',
          detail: `${ratio.toFixed(2)}:1, needs ${need}:1`,
          sample: describe(el),
        });
    }
    const banned = t.textContent.match(BANNED);
    if (banned)
      warnings.push({
        rule: 'generic-words',
        detail: `"${banned[0]}": say what it does, with a number`,
        sample: describe(el),
      });
  }
  if (families.size > 3)
    warnings.push({
      rule: 'too-many-faces',
      detail: `${families.size} faces: ${[...families].join(', ')}`,
      sample: '',
    });
  if (sizes.size > 9)
    warnings.push({
      rule: 'type-scale',
      detail: `${sizes.size} text sizes (${[...sizes].sort((x, y) => x - y).join(', ')}px); a designed page uses a few`,
      sample: '',
    });

  // Targets: 44px on phones (fleet "Phone first").
  if (phone) {
    for (const el of document.querySelectorAll(
      'a[href], button, input:not([type=hidden]), select, textarea, [role=button]',
    )) {
      if (!visible(el)) continue;
      const r = el.getBoundingClientRect();
      const inline =
        el.tagName === 'A' && getComputedStyle(el).display === 'inline' && el.closest('p, li');
      if (!inline && (r.height < 44 || r.width < 44))
        warnings.push({
          rule: 'tap-target',
          detail: `${Math.round(r.width)}×${Math.round(r.height)}px (44px minimum)`,
          sample: describe(el),
        });
    }
  }

  // Images: alt text, and nothing broken.
  for (const img of document.images) {
    if (!img.hasAttribute('alt'))
      errors.push({
        rule: 'img-alt',
        detail: 'image without alt',
        sample: img.currentSrc || img.src,
      });
    if (img.complete && img.naturalWidth === 0)
      errors.push({
        rule: 'img-broken',
        detail: 'image failed to load',
        sample: img.currentSrc || img.src,
      });
  }

  if (document.documentElement.scrollWidth > window.innerWidth + 1)
    errors.push({
      rule: 'overflow',
      detail: `page is ${document.documentElement.scrollWidth}px wide in a ${window.innerWidth}px viewport`,
      sample: '',
    });

  if (!document.querySelector('h1'))
    warnings.push({ rule: 'no-h1', detail: 'no <h1>: what is this page?', sample: '' });
  if (document.querySelectorAll('h1').length > 1)
    warnings.push({
      rule: 'many-h1',
      detail: `${document.querySelectorAll('h1').length} <h1>s`,
      sample: '',
    });

  return {
    errors,
    warnings,
    stats: { faces: [...families], sizes: [...sizes].sort((x, y) => x - y) },
  };
}
