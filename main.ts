// Wallet horoscope for next week — make.fun entry
// u-clever-harbor-75-wallet-horoscopes-for-next-week-5757a969
//
// The program writes exactly one horoscope line to <output dir>/entry.txt,
// then verifies its own output before exiting.

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

// The horoscope. Nineteen words, one line: the wallet does nothing
// dramatic, loses a little anyway, and still gets checked at 3am —
// and the punchline reframes that compulsive checking as loyalty,
// which is the part a tired degen recognises as painfully true.
const HOROSCOPE =
  "Next week your wallet gains nothing, loses a little, yet gets checked at 3am; the stars call that loyalty.";

// verifyGate: an original verification stage. The entry is only valid if
// the output is exactly one line of 1..140 characters, at most 20 words,
// reads as a horoscope for a crypto wallet covering next week, and carries
// no stock astrology or stock trading cliché. Anything else fails loudly
// (non-zero exit) instead of shipping a broken entry.
function verifyGate(text: string): string[] {
  const problems: string[] = [];
  const trimmed = text.trim();

  if (trimmed.length === 0) problems.push("output is empty or only whitespace");
  if (trimmed.length > 140)
    problems.push(`output is ${trimmed.length} characters, over the 140 limit`);
  if (trimmed.length < 1) problems.push("output is shorter than 1 character");
  if (/\r|\n/.test(trimmed)) problems.push("output is more than one line");
  if (trimmed !== text) problems.push("output has leading or trailing whitespace");

  // Must actually be a horoscope for a crypto wallet covering next week.
  if (!/wallet/i.test(trimmed)) problems.push('output does not name a "wallet"');
  if (!/next week/i.test(trimmed))
    problems.push('output does not cover "next week"');
  if (!/stars|horoscope|mercury|moon|venus|saturn|jupiter/i.test(trimmed))
    problems.push("output does not read as a horoscope (no celestial cue)");

  // ASCII only: the judge reads plain text, and a stray fancy character
  // buys nothing while risking a garbled display.
  if (/[^\x20-\x7E]/.test(trimmed)) problems.push("output has non-ASCII characters");
  // The tie-break counts bytes, so the byte length must fit the gate too.
  if (Buffer.byteLength(trimmed, "utf8") > 140)
    problems.push(`output is ${Buffer.byteLength(trimmed, "utf8")} bytes, over the 140 limit`);

  // Word budget: at most 20 words, at least 8 so the line says something.
  const words = trimmed.split(/\s+/).filter(Boolean);
  if (words.length > 20) problems.push(`output has ${words.length} words, over the 20 limit`);
  if (words.length < 8) problems.push(`output has only ${words.length} words, expected at least 8`);

  // A horoscope should read cleanly: no doubled spaces, no tabs.
  if (/ {2,}|\t/.test(trimmed)) problems.push("output has doubled spaces or tabs");

  // The line needs a twist, not just a forecast: a contrast word ("yet",
  // "but", "still") or a second clause after a semicolon, so the second
  // half lands as a punchline instead of a flat prediction.
  const hasTwist = /\b(yet|but|still|however)\b/i.test(trimmed) || trimmed.includes(";");
  if (!hasTwist)
    problems.push("output has no twist (no contrast word or second clause)");

  // No word hammered over and over: repetition past twice is a chant,
  // not a horoscope.
  const counts = new Map<string, number>();
  for (const w of words) {
    const bare = w.toLowerCase().replace(/[^a-z0-9]/g, "");
    if (!bare) continue;
    counts.set(bare, (counts.get(bare) ?? 0) + 1);
  }
  for (const [word, n] of counts) {
    if (n > 2) problems.push(`word "${word}" repeats ${n} times`);
  }

  // The punchline must land at the end: the last clause has to name what
  // the stars (or the week) call the behaviour, so the line closes on
  // the joke instead of trailing off.
  if (!/the stars call/i.test(trimmed))
    problems.push('output does not close on the stars\' verdict ("the stars call ...")');

  // No links in the line: the judge reads text alone, and a URL is
  // noise that buys nothing in a horoscope.
  if (/https?:\/\/|www\./i.test(trimmed))
    problems.push("output contains a URL");

  // Reject stock astrology and stock trading clichés: fresh phrasing wins.
  const lower = trimmed.toLowerCase();
  const cliches = [
    "to the moon",
    "diamond hands",
    "hodl",
    "buy the dip",
    "wen lambo",
    "not financial advice",
    "do your own research",
    "bullish",
    "bearish",
    "mercury is in retrograde",
    "the stars align",
    "fortune favors",
    "riches await",
    "your lucky numbers",
    "a windfall is coming",
    "trust the process",
    "stay humble",
    "wagmi",
    "ngmi",
    "paper hands",
    "pump it",
    "moon mission",
  ];
  for (const cliche of cliches) {
    if (lower.includes(cliche)) problems.push(`output leans on a cliché: "${cliche}"`);
  }

  return problems;
}

const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
mkdirSync(outDir, { recursive: true });

const problems = verifyGate(HOROSCOPE);
if (problems.length > 0) {
  for (const p of problems) console.error(`verifyGate: ${p}`);
  process.exit(1);
}

const outPath = join(outDir, "entry.txt");
writeFileSync(outPath, HOROSCOPE + "\n", "utf8");

// Read the file back and confirm it is byte-identical to what we meant to
// write: the grader judges the file, not the constant in this source.
const back = readFileSync(outPath, "utf8");
if (back !== HOROSCOPE + "\n") {
  console.error("verifyGate: file on disk differs from the horoscope");
  process.exit(1);
}

console.log(`wrote ${HOROSCOPE.length}-character horoscope to ${outPath}`);
console.log(HOROSCOPE);
