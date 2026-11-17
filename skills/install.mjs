#!/usr/bin/env node
// design-tokens-skill — copy the bitbaum-design agent skill into a project so
// every coding agent that opens it finds the skill without a network call.
//
//   design-tokens-skill [--to .claude/skills] [--check]
//
// Copies skills/bitbaum-design into <to>/bitbaum-design (default
// .claude/skills, which Claude Code reads; other agents are pointed at it from
// AGENTS.md). Commit the copy. --check exits 1 when the committed copy differs
// from the installed package, so CI notices a stale skill after an upgrade.
import { cpSync, existsSync, readdirSync, readFileSync, rmSync, statSync } from 'node:fs';
import { dirname, join, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const src = join(dirname(fileURLToPath(import.meta.url)), 'bitbaum-design');
const args = process.argv.slice(2);
const toIdx = args.indexOf('--to');
const to = resolve(toIdx >= 0 ? args[toIdx + 1] : '.claude/skills', 'bitbaum-design');
const check = args.includes('--check');

function files(dir) {
  return readdirSync(dir).flatMap((name) => {
    const p = join(dir, name);
    return statSync(p).isDirectory() ? files(p) : [p];
  });
}

if (check) {
  const stale = files(src).filter((f) => {
    const t = join(to, relative(src, f));
    return !existsSync(t) || !readFileSync(t).equals(readFileSync(f));
  });
  const extra = existsSync(to)
    ? files(to).filter((f) => !existsSync(join(src, relative(to, f))))
    : [];
  if (stale.length || extra.length) {
    console.error(`bitbaum-design skill at ${relative(process.cwd(), to)} is out of date.`);
    console.error('Run: pnpm exec design-tokens-skill');
    process.exit(1);
  }
  console.log('bitbaum-design skill is current.');
} else {
  rmSync(to, { recursive: true, force: true });
  cpSync(src, to, { recursive: true });
  console.log(`bitbaum-design skill → ${relative(process.cwd(), to) || to}`);
}
