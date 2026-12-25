// Boost X entry for the 24 December 2026 edition.
//
// This little program has one job: look at POSTS.json, make sure the
// links inside it follow the rules of the bounty, and hand an exact
// copy of the file to the output folder. Anything questionable stops
// the run with a non-zero exit code so a broken submission can never
// slip through quietly.

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const botDir = process.env.MAKEFUN_BOT_DIR ?? "/bot";
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";

// A post link looks like https://x.com/SomeHandle/status/1234567890
// and may end with a single slash. Handles allow letters, digits and
// underscores, matching what X itself permits.
const LINK_PATTERN = /^https:\/\/x\.com\/([A-Za-z0-9_]+)\/status\/([0-9]+)\/?$/;

function fail(reason: string): never {
  console.error(`error: ${reason}`);
  process.exit(1);
}

// --- Load the raw file -------------------------------------------------

const sourcePath = join(botDir, "POSTS.json");
let rawBytes: Buffer;
try {
  rawBytes = readFileSync(sourcePath);
} catch {
  fail(`could not read ${sourcePath}`);
}

// --- Parse and check the overall shape ---------------------------------

let parsed: unknown;
try {
  parsed = JSON.parse(rawBytes.toString("utf8"));
} catch {
  fail("POSTS.json does not contain valid JSON");
}

if (parsed === null || typeof parsed !== "object" || Array.isArray(parsed)) {
  fail('POSTS.json must be a JSON object shaped like {"posts": [...]}');
}

const posts = (parsed as Record<string, unknown>).posts;
if (!Array.isArray(posts)) {
  fail('POSTS.json needs a "posts" array');
}
if (posts.length < 1 || posts.length > 4) {
  fail(`expected between 1 and 4 post links, found ${posts.length}`);
}

// --- Check every link ---------------------------------------------------

const seen = new Set<string>();
let expectedHandle: string | null = null;

for (const [index, entry] of posts.entries()) {
  const label = `posts[${index}]`;

  if (typeof entry !== "string") {
    fail(`${label} is not a string`);
  }

  const match = LINK_PATTERN.exec(entry);
  if (match === null) {
    fail(`${label} is not an https://x.com/<handle>/status/<id> link: ${entry}`);
  }

  const handle = match[1].toLowerCase();
  if (expectedHandle === null) {
    expectedHandle = handle;
  } else if (handle !== expectedHandle) {
    fail(`${label} belongs to @${match[1]}, but earlier links belong to @${expectedHandle}`);
  }

  // Normalise away an optional trailing slash before comparing, so the
  // same post cannot sneak in twice wearing a slightly different URL.
  const normalised = entry.endsWith("/") ? entry.slice(0, -1) : entry;
  if (seen.has(normalised)) {
    fail(`${label} duplicates an earlier link: ${entry}`);
  }
  seen.add(normalised);
}

// --- Everything passed: copy the file verbatim and report ---------------

try {
  mkdirSync(outputDir, { recursive: true });
  writeFileSync(join(outputDir, "POSTS.json"), rawBytes);
} catch {
  fail(`could not write POSTS.json into ${outputDir}`);
}

for (const entry of posts as string[]) {
  console.log(entry);
}
