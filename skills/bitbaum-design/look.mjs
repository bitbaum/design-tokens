#!/usr/bin/env node
// look.mjs — screenshot a page the way a person sees it, so the agent that
// built it has to look at it before calling it done.
//
//   node look.mjs <url> [<url> ...] [--out .design-look] [--viewport] [--strict]
//
// Saves phone (390px) and desktop (1440px) shots in light and dark for every
// URL, full page by default (--viewport for the first screen only), prints
// each file path, and runs audit.js in every shot: contrast, the 12px text
// floor, 44px phone targets, sideways scroll, face and size sprawl, alt text,
// broken images and generic marketing words. Findings go to stdout and to
// <out>/report.json. --strict exits 1 when any error is found (use it in CI). Playwright is resolved from the project you run it
// in, then from wherever Node can find it; nothing is installed for you.
import { createRequire } from 'node:module';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const auditSource = readFileSync(join(dirname(fileURLToPath(import.meta.url)), 'audit.js'), 'utf8');

const args = process.argv.slice(2);
const urls = [];
let out = '.design-look';
let fullPage = true;
let strict = false;
for (let i = 0; i < args.length; i++) {
  if (args[i] === '--out') out = args[++i];
  else if (args[i] === '--viewport') fullPage = false;
  else if (args[i] === '--strict') strict = true;
  else if (args[i] === '-h' || args[i] === '--help') usage(0);
  else urls.push(args[i]);
}
if (urls.length === 0) usage(1);

function usage(code) {
  console.log(
    'usage: node look.mjs <url> [<url> ...] [--out .design-look] [--viewport] [--strict]',
  );
  process.exit(code);
}

async function loadPlaywright() {
  for (const base of [join(process.cwd(), 'noop.js'), import.meta.url]) {
    try {
      return createRequire(base)('playwright');
    } catch {
      /* try the next place */
    }
  }
  try {
    return await import('playwright');
  } catch {
    console.error(
      'look.mjs needs Playwright. In this project run:\n' +
        '  pnpm add -D playwright && pnpm exec playwright install chromium',
    );
    process.exit(2);
  }
}

const { chromium } = await loadPlaywright();
const browser = await chromium.launch();
const shots = [
  { name: 'phone', width: 390, height: 844 },
  { name: 'desktop', width: 1440, height: 900 },
];
mkdirSync(resolve(out), { recursive: true });
const report = [];
let errorCount = 0;

try {
  for (const url of urls) {
    const slug =
      url
        .replace(/^https?:\/\//, '')
        .replace(/[^a-z0-9]+/gi, '-')
        .replace(/^-|-$/g, '')
        .slice(0, 80) || 'page';
    for (const scheme of ['light', 'dark']) {
      for (const s of shots) {
        const context = await browser.newContext({
          viewport: { width: s.width, height: s.height },
          deviceScaleFactor: 1,
          colorScheme: scheme,
          reducedMotion: 'reduce',
        });
        const page = await context.newPage();
        await page.goto(url, { waitUntil: 'networkidle', timeout: 45_000 });
        await page.evaluate('document.fonts && document.fonts.ready');
        const file = resolve(out, `${slug}--${s.name}-${scheme}.png`);
        await page.screenshot({ path: file, fullPage });
        const found = await page.evaluate(
          `(() => {\n${auditSource}\nreturn bitbaumDesignAudit(${JSON.stringify({ phone: s.name === 'phone' })});\n})()`,
        );
        report.push({ url, viewport: s.name, scheme, file, ...found });
        errorCount += found.errors.length;
        console.log(file);
        for (const f of found.errors)
          console.log(`  ✗ ${f.rule}: ${f.detail}${f.sample ? `  ${f.sample}` : ''}`);
        for (const f of found.warnings)
          console.log(`  ⚠ ${f.rule}: ${f.detail}${f.sample ? `  ${f.sample}` : ''}`);
        await context.close();
      }
    }
  }
} finally {
  await browser.close();
}

writeFileSync(resolve(out, 'report.json'), JSON.stringify(report, null, 2) + '\n');
console.log(
  `\n${errorCount} error(s) across ${report.length} shot(s). The audit measures; only looking judges. Score every image against critique.md.`,
);
if (strict && errorCount > 0) process.exit(1);
