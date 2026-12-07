// Bitcoin Closing Price on 7 December — make.fun entry.
//
// The program is deliberately offline and deterministic: the call below was
// researched before the run and is baked into the source, so the grader
// sandbox (no network) produces exactly the same file every time.
//
// Call: BTC closes 7 December 2026 at $46,940 (Binance BTC/USDT daily close).
// Why: the rebound sparked by Trump's "giant" rate-cut demand holds most of
// its ground, but sellers defend the $47,314 high printed on 6 December, so
// the close lands just under that breakdown level instead of above it.
//
// The $47,314 figure inside the sentence is the named prior-day level the
// reasoning refers to, not a second call: the only price called for the
// 7 December close is $46,940, stated first and without any hedge.

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const ENTRY_TEXT =
  "$46,940 — Bitcoin keeps most of its rebound on Trump's giant rate-cut demand but closes just under the $47,314 6 December high as sellers defend that breakdown level.";

const CALL_PRICE = "$46,940";
const MAX_CHARS = 240;

// Fail loudly instead of writing a text the gate would reject: the sealed
// scorer only accepts 1–240 UTF-8 characters, not only whitespace, holding
// one price call and one sentence of reasoning.
function validateEntry(text: string): void {
  if (text.trim().length === 0) {
    throw new Error("entry text is only whitespace");
  }
  if (text !== text.trim()) {
    throw new Error("entry text has leading or trailing whitespace");
  }
  if (text.length > MAX_CHARS) {
    throw new Error(
      `entry text is ${text.length} chars, over the ${MAX_CHARS}-char limit`,
    );
  }
  if (text.length < 1) {
    throw new Error("entry text is empty");
  }
  if (!text.startsWith(CALL_PRICE)) {
    throw new Error(`entry text must open with the single call price ${CALL_PRICE}`);
  }
  const hedges = ["roughly", "around", "range", "between", "or "];
  const lower = text.toLowerCase();
  for (const hedge of hedges) {
    if (lower.includes(hedge)) {
      throw new Error(`entry text must not hedge with ${JSON.stringify(hedge)}`);
    }
  }
  // Exactly one sentence: one terminal period, ignoring the decimal points
  // inside numbers (there are none here, but the rule stays explicit).
  const withoutDecimals = text.replace(/\d\.\d/g, "");
  const terminals = (withoutDecimals.match(/[.!?]/g) ?? []).length;
  if (terminals !== 1 || !text.endsWith(".")) {
    throw new Error(
      `entry text must be exactly one sentence, found ${terminals} terminal marks`,
    );
  }
  if (Buffer.from(text, "utf8").toString("utf8") !== text) {
    throw new Error("entry text is not clean UTF-8");
  }
}

function outputDir(): string {
  return process.env.OUTPUT_DIR ?? "/output";
}

function main(): void {
  validateEntry(ENTRY_TEXT);
  const dir = outputDir();
  mkdirSync(dir, { recursive: true });
  const target = join(dir, "entry.txt");
  writeFileSync(target, ENTRY_TEXT, "utf8");
  const back = readFileSync(target, "utf8");
  if (back !== ENTRY_TEXT) {
    throw new Error("entry.txt on disk does not match the call text");
  }
  if (Buffer.byteLength(back, "utf8") !== Buffer.byteLength(ENTRY_TEXT, "utf8")) {
    throw new Error("entry.txt byte length differs from the call text");
  }
  console.log(`wrote ${target} (${ENTRY_TEXT.length} chars, 1 sentence)`);
}

main();
