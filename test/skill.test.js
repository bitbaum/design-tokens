/**
 * The bitbaum-design agent skill ships inside this package. These tests keep
 * the parts an agent or an installer relies on from silently breaking: the
 * frontmatter agents match on, every file the skill links to, the manifest
 * entries that put it in the tarball, and the Claude Code plugin manifests.
 */
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const root = path.join(__dirname, '..');
const dir = path.join(root, 'skills', 'bitbaum-design');
const skill = fs.readFileSync(path.join(dir, 'SKILL.md'), 'utf8');
const pkg = JSON.parse(fs.readFileSync(path.join(root, 'package.json'), 'utf8'));

test('SKILL.md has the frontmatter agents match on', () => {
  const m = skill.match(/^---\n([\s\S]*?)\n---\n/);
  assert.ok(m, 'SKILL.md must start with a --- frontmatter block');
  const name = m[1].match(/^name:\s*(.+)$/m);
  const description = m[1].match(/^description:\s*(.+)$/m);
  assert.equal(name && name[1].trim(), 'bitbaum-design');
  assert.ok(description, 'description is required');
  assert.ok(description[1].length <= 1024, 'description must stay within 1024 characters');
});

test('every relative link in the skill resolves to a shipped file', () => {
  for (const file of ['SKILL.md', 'directions.md', 'critique.md']) {
    const text = fs.readFileSync(path.join(dir, file), 'utf8');
    for (const [, href] of text.matchAll(/\]\(([^)#:]+)\)/g)) {
      assert.ok(fs.existsSync(path.join(dir, href)), `${file} links to missing ${href}`);
    }
  }
  const html = fs.readFileSync(path.join(dir, 'examples', 'gallery.html'), 'utf8');
  for (const [, href] of html.matchAll(
    /(?:href|src)=["']([^"':]+?)["']|url\(['"]?([^'")]+)['"]?\)/g,
  )) {
    if (!href) continue;
    assert.ok(
      fs.existsSync(path.join(dir, 'examples', href)),
      `gallery.html links to missing ${href}`,
    );
  }
});

test('every font face the skill names is self-hosted in this package', () => {
  const faces = JSON.parse(fs.readFileSync(path.join(root, 'fonts', 'faces.json'), 'utf8'));
  const known = new Set(Object.values(faces).map((f) => f.family));
  known.add('Instrument Serif'); // shipped as flat files in fonts/, the default display face
  const directions = fs.readFileSync(path.join(dir, 'directions.md'), 'utf8');
  for (const family of directions.matchAll(
    /\b(Inter|Geist Mono|Geist|Space Grotesk|IBM Plex Mono|JetBrains Mono|Fraunces|Cormorant Garamond|DM Sans|Montserrat|Instrument Serif)\b/g,
  )) {
    assert.ok(known.has(family[1]), `${family[1]} is not shipped in fonts/`);
  }
});

test('the skill is in the tarball, exported, and installable', () => {
  assert.ok(pkg.files.includes('skills'));
  assert.ok(pkg.files.includes('.claude-plugin'));
  assert.equal(pkg.exports['./skills/*'], './skills/*');
  assert.equal(pkg.bin['design-tokens-skill'], './skills/install.mjs');
  assert.ok(fs.existsSync(path.join(root, 'skills', 'install.mjs')));
});

test('Claude Code plugin manifests point at this repository root', () => {
  const plugin = JSON.parse(
    fs.readFileSync(path.join(root, '.claude-plugin', 'plugin.json'), 'utf8'),
  );
  const market = JSON.parse(
    fs.readFileSync(path.join(root, '.claude-plugin', 'marketplace.json'), 'utf8'),
  );
  assert.equal(plugin.name, 'bitbaum-design');
  assert.equal(plugin.version, pkg.version, 'plugin version follows the package version');
  assert.deepEqual(
    market.plugins.map((/** @type {{ name: string, source: string }} */ p) => [p.name, p.source]),
    [['bitbaum-design', './']],
  );
});

test('the in-page audit is shipped and loadable as one function', () => {
  const src = fs.readFileSync(path.join(dir, 'audit.js'), 'utf8');
  assert.match(src, /function bitbaumDesignAudit\(/);
  const look = fs.readFileSync(path.join(dir, 'look.mjs'), 'utf8');
  assert.match(look, /audit\.js/);
  assert.match(look, /--strict/);
  // Compiles as a standalone script, the way look.mjs injects it.
  new Function(`${src}\nreturn bitbaumDesignAudit;`);
});

test('every direction named in SKILL.md exists in directions.md', () => {
  const directions = fs.readFileSync(path.join(dir, 'directions.md'), 'utf8');
  for (const name of [
    'house',
    'frontier',
    'gallery',
    'editorial',
    'swiss',
    'instrument',
    'warm',
    'luxe',
  ]) {
    assert.match(directions, new RegExp(`^## ${name} — `, 'm'), `directions.md has no ${name}`);
  }
});
