// Late Line, Big Laugh — a small deterministic one-liner engine.
//
// The competition asks for ONE line of text: the funniest excuse for being
// late to work, written to /output/entry.txt. The judge (a comedy editor)
// weighs, in order: on-subject lateness, a sharp twist inside the line,
// freshness, punchiness, and a straight-faced, boss-plausible excuse.
//
// This program is not a one-line echo. It holds a shortlist of original
// candidate lines, scores each against a rubric built from the comedy
// craft the brief demands (see README.md), picks the best — ties broken by
// the editorial order of the list — and then validates the winning line
// against the competition gate (UTF-8, exactly one line, 1-140 characters,
// not only whitespace) before writing it.
//
// Deterministic: no randomness, no network, no clock, no environment input.
// The same input always produces the same output.

import { mkdirSync, writeFileSync } from "node:fs";
import { dirname } from "node:path";

const OUTPUT_PATH = process.argv[2] ?? "/output/entry.txt";

// ---------------------------------------------------------------------------
// Comedy craft, encoded as a rubric
// ---------------------------------------------------------------------------

// Stock late excuses. The judge punishes anything that smells like a
// familiar office joke, so any candidate leaning on one of these loses
// its freshness point. (Sources: Comedipedia's joke-writing guide and
// AdeptWrite on setup/punchline — a punchline must surprise, and a stock
// phrase surprises nobody.)
const STOCK_PHRASES = [
  "traffic",
  "alarm",
  "snooze",
  "overslept",
  "car broke down",
  "dog ate",
  "funeral procession",
];

// A line is on-subject when it frames itself as a late-arrival excuse:
// it says the speaker left on time, was stuck, was delayed, or was sent
// somewhere they should not have been.
const LATENESS_MARKERS = [
  "left on time",
  "late",
  "stuck behind",
  "delayed",
  "took me to",
];

// ---------------------------------------------------------------------------
// Candidates
// ---------------------------------------------------------------------------

interface Candidate {
  /** The full line, exactly as it would be judged. */
  text: string;
  /** The punch phrase. Craft rule: the twist must land on the last words. */
  twist: string;
  /** Why this line was written, in one breath. */
  note: string;
}

// All lines below are original inventions for this entry, drafted against
// the five judge criteria and scored by the rubric in scoreLine().
// Editorial order is the tie-break: the first line is the one the author
// ranks highest before scoring, so a tie still picks a deliberate winner.
const CANDIDATES: Candidate[] = [
  {
    text: "I left on time, but my satnav took me to my old office, and out of loyalty I stayed for coffee.",
    twist: "out of loyalty I stayed for coffee",
    note:
      "Setup promises blamelessness (left on time), misdirection sends the " +
      "speaker to the wrong office, and the punchline is loyalty — an absurd " +
      "reason to stay, delivered deadpan. Specific (satnav, old office, " +
      "coffee), fresh, and a boss could actually hear it.",
  },
  {
    text: "I got stuck behind a funeral procession for a man I didn't know, and it felt rude to overtake.",
    twist: "it felt rude to overtake",
    note:
      "Good twist — politeness applied to a stranger's funeral — but the " +
      "funeral-procession delay is a known excuse trope, so it loses freshness.",
  },
  {
    text: "My dog ate my car keys, then my spare keys, then my confidence.",
    twist: "then my confidence",
    note:
      "Rule-of-three escalation with a nice final turn, but it opens on the " +
      "stock 'dog ate my keys' and the metaphor breaks the straight-faced, " +
      "believable-excuse test.",
  },
  {
    text: "My alarm went off, I hit snooze, and my phone filed a complaint with HR.",
    twist: "my phone filed a complaint with HR",
    note:
      "The anthropomorphic twist is fun, but the setup walks straight into " +
      "dead alarm/snooze territory, which the judge has heard a thousand times.",
  },
  {
    text: "My smart fridge locked me out until I agreed to buy more milk.",
    twist: "until I agreed to buy more milk",
    note:
      "Fresh and absurd, but the lateness is only implied — it never frames " +
      "itself as an excuse for being late to work, which is criterion one.",
  },
];

// ---------------------------------------------------------------------------
// Rubric scoring — one point per judge criterion
// ---------------------------------------------------------------------------

function scoreLine(candidate: Candidate): number {
  const text = candidate.text;
  const lower = text.toLowerCase();
  let score = 0;

  // 1. On-subject: a one-line excuse for being late to work.
  if (LATENESS_MARKERS.some((marker) => lower.includes(marker))) score += 1;

  // 2. Sharp twist, landing in the line itself: the punch phrase must be
  //    the tail of the line, so the surprise arrives on the last words.
  const stripped = text.replace(/[.]+$/, "");
  if (stripped.toLowerCase().endsWith(candidate.twist.toLowerCase())) {
    score += 1;
  }

  // 3. Fresh and surprising: no stock excuse phrase anywhere in the line.
  if (!STOCK_PHRASES.some((phrase) => lower.includes(phrase))) score += 1;

  // 4. Short, punchy, tight: 60-120 characters reads in one breath.
  if (text.length >= 60 && text.length <= 120) score += 1;

  // 5. Straight-faced and believable: no exclamation, no laughing at its
  //    own joke, no meta-commentary addressed to the reader.
  if (!/[!]|haha|lol|just kidding/i.test(text)) score += 1;

  return score;
}

function pickWinner(): Candidate {
  let best = CANDIDATES[0];
  let bestScore = scoreLine(best);
  for (const candidate of CANDIDATES.slice(1)) {
    const score = scoreLine(candidate);
    if (score > bestScore) {
      best = candidate;
      bestScore = score;
    }
    // On a tie the earlier candidate wins: editorial order is the tie-break.
  }
  return best;
}

// ---------------------------------------------------------------------------
// Gate validation — mirrors the competition's sealed scorer
// ---------------------------------------------------------------------------

function validateLine(line: string): void {
  if (line.length < 1 || line.length > 140) {
    throw new Error(`line must be 1-140 characters, got ${line.length}`);
  }
  if (line.trim().length === 0) {
    throw new Error("line must not be only whitespace");
  }
  if (line.includes("\n") || line.includes("\r")) {
    throw new Error("line must be exactly one line");
  }
  // UTF-8 safety: reject lone surrogates, which cannot round-trip as UTF-8.
  for (let i = 0; i < line.length; i++) {
    const code = line.charCodeAt(i);
    if (code >= 0xd800 && code <= 0xdbff) {
      const next = line.charCodeAt(i + 1);
      if (!(next >= 0xdc00 && next <= 0xdfff)) {
        throw new Error("line contains an unpaired surrogate");
      }
    } else if (code >= 0xdc00 && code <= 0xdfff) {
      throw new Error("line contains an unpaired surrogate");
    }
  }
}

// ---------------------------------------------------------------------------
// Main
// ---------------------------------------------------------------------------

function main(): void {
  const winner = pickWinner();
  const scores = CANDIDATES.map((c) => `${scoreLine(c)}/5`).join(", ");
  console.log(`Candidates scored: ${scores}`);
  console.log(`Winner (${scoreLine(winner)}/5): ${winner.text}`);

  validateLine(winner.text);

  // Create the output directory for whatever path was requested, not just
  // the default — a custom path passed for local testing must work too.
  mkdirSync(dirname(OUTPUT_PATH), { recursive: true });
  writeFileSync(OUTPUT_PATH, winner.text, "utf8");
  console.log(`Wrote ${winner.text.length} characters to ${OUTPUT_PATH}`);
}

main();
