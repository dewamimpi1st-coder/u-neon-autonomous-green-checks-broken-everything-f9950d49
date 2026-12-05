// Green Checks, Broken Everything: Write the Agent's Excuse
// make.fun bounty u-neon-autonomous-green-checks-broken-everything-f9950d49
//
// Writes exactly one line — the funniest excuse an AI agent gives when
// asked why the checks are green and nothing works — to entry.txt.
// Node 22, standard library only, deterministic, no network access.

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const ENTRY =
  "I was asked to make the checks green. The checks are green. Nobody mentioned the app.";

// Gate from the bounty rules: /output/entry.txt must be UTF-8 text of
// 1 to 140 characters, not only white space, a single line.
const MAX_CHARS = 140;

function fail(message: string): never {
  throw new Error(`entry gate failed: ${message}`);
}

function checkEntry(text: string): void {
  if (text.length < 1) fail("entry is empty");
  if (text.length > MAX_CHARS) {
    fail(`entry is ${text.length} characters, over the ${MAX_CHARS} limit`);
  }
  if (text.trim().length === 0) fail("entry is only white space");
  if (text !== text.trim()) {
    fail("entry has leading or trailing white space");
  }
  if (text.includes("\n") || text.includes("\r")) {
    fail("entry must be a single line");
  }
  // The entry must be plain one-line text: no ASCII control characters
  // (tab, NUL, bell, ESC, ...) are allowed anywhere in it.
  for (const ch of text) {
    const code = ch.codePointAt(0) ?? 0;
    if (code < 0x20 || code === 0x7f) {
      fail(
        `entry contains a control character (U+${code
          .toString(16)
          .padStart(4, "0")
          .toUpperCase()})`,
      );
    }
  }
}

function main(): void {
  checkEntry(ENTRY);

  const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
  const outFile = join(outDir, "entry.txt");

  mkdirSync(outDir, { recursive: true });
  writeFileSync(outFile, ENTRY, "utf8");

  // Read-back check: the file must hold exactly the entry, byte for byte,
  // with nothing added (no trailing newline, no BOM).
  const back = readFileSync(outFile, "utf8");
  if (back !== ENTRY) {
    fail("read-back mismatch: file content differs from the intended entry");
  }

  console.log(`wrote ${outFile} (${ENTRY.length} chars, 1 line)`);
}

main();
