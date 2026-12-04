// Entry program for make.fun's "Boost make.fun's newest posts on X" bounty.
//
// The entry itself is the four X posts listed in POSTS.json: quote posts
// by @LYDwf8a, each quoting a different @makefunai pool post, each with
// the make.fun tag and this account's play code in its own words, and a
// like on every quoted post. make.fun reads the posts and their counts
// from X directly; this program only has to hand POSTS.json to the
// grader by copying it into the output directory.
//
// Local check: mkdir -p out && MAKEFUN_BOT_DIR=. MAKEFUN_OUTPUT_DIR=out node main.ts

import { copyFileSync, mkdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

const botDir = process.env.MAKEFUN_BOT_DIR ?? '/bot';
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

const source = join(botDir, 'POSTS.json');
const parsed = JSON.parse(readFileSync(source, 'utf8')) as { posts?: unknown };
if (!Array.isArray(parsed.posts) || parsed.posts.length !== 4) {
  throw new Error('POSTS.json must hold exactly four posts');
}
const seenIds = new Set<string>();
const accounts = new Set<string>();
for (const post of parsed.posts) {
  const match =
    typeof post === 'string'
      ? /^https:\/\/x\.com\/([A-Za-z0-9_]{1,15})\/status\/(\d+)$/.exec(post)
      : null;
  if (!match) {
    throw new Error(`not an X post address: ${String(post)}`);
  }
  if (seenIds.has(match[2])) {
    throw new Error(`duplicate post id: ${match[2]}`);
  }
  seenIds.add(match[2]);
  accounts.add(match[1].toLowerCase());
}
if (accounts.size !== 1) {
  throw new Error('all four posts must come from one account');
}

mkdirSync(outputDir, { recursive: true });
copyFileSync(source, join(outputDir, 'POSTS.json'));
console.log(`handed in ${parsed.posts.length} post(s) from @${[...accounts][0]}`);
