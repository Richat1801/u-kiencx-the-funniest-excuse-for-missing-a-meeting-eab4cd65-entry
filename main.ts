// The Funniest Excuse for Missing a Meeting — make.fun entry.
//
// Strategy: a bank of original one-sentence excuses (all written for this
// entry), scored deterministically against the judge's published criteria,
// in order: (1) a sayable excuse aimed at a boss, (2) humor — a surprising
// twist / sharp punchline that lands on first read, (3) originality — no
// recycled dog-ate-my-homework or stuck-in-traffic cliches, (4) natural
// spoken delivery, (5) form — one crisp English sentence, at most 20
// words. The highest-scoring line is written to /output/entry.txt.
// No network, no randomness: same output on every run.

import { mkdirSync, writeFileSync } from "node:fs";
import { dirname } from "node:path";

interface Candidate {
  line: string;
  // Hand-rated 0..10 on the judge's criteria, in the judge's order.
  bossSafe: number; // sayable to a real boss without getting fired
  twist: number; // surprise / punchline strength on first read
  fresh: number; // originality vs. stock excuses
  spoken: number; // how naturally it comes out of a real mouth
}

const CANDIDATES: Candidate[] = [
  {
    line: "Sorry, I rehearsed this apology in the shower so thoroughly I convinced myself we'd already had the meeting.",
    bossSafe: 9, twist: 10, fresh: 9, spoken: 9,
  },
  {
    line: "I waited in the wrong meeting room, nodding at strangers and wondering why nobody mentioned our project.",
    bossSafe: 9, twist: 9, fresh: 9, spoken: 9,
  },
  {
    line: "My calendar reminded me, I snoozed it confidently, and apparently my confidence was the only thing that attended.",
    bossSafe: 8, twist: 8, fresh: 8, spoken: 8,
  },
  {
    line: "I treated the invite like a suggestion and my bed like a legally binding contract.",
    bossSafe: 7, twist: 8, fresh: 8, spoken: 9,
  },
  {
    line: "I got dressed, made coffee, sat down, and then my brain clocked out like it had tenure.",
    bossSafe: 8, twist: 8, fresh: 8, spoken: 9,
  },
  {
    line: "Honestly, I remembered at the exact moment remembering stopped being useful, which feels like a personal record.",
    bossSafe: 9, twist: 8, fresh: 8, spoken: 9,
  },
  {
    line: "My phone updated overnight and now it only reminds me about things I've already missed.",
    bossSafe: 9, twist: 7, fresh: 8, spoken: 9,
  },
  {
    line: "I prepared so many talking points that I accidentally used up all my meeting energy beforehand.",
    bossSafe: 9, twist: 7, fresh: 8, spoken: 8,
  },
  {
    line: "I stood outside the door rehearsing being early, then somehow became a cautionary tale about timing.",
    bossSafe: 8, twist: 8, fresh: 9, spoken: 8,
  },
  {
    line: "Sorry, my brain filed it under 'later' and later apparently has no forwarding address.",
    bossSafe: 9, twist: 7, fresh: 8, spoken: 8,
  },
  {
    line: "I showed up yesterday in my head, absolutely crushed it, and forgot the sequel was today.",
    bossSafe: 8, twist: 9, fresh: 9, spoken: 8,
  },
  {
    line: "I set three alarms and slept through them like they were a group project I wasn't part of.",
    bossSafe: 8, twist: 8, fresh: 9, spoken: 9,
  },
];

// Stock-excuse cliches the judge is briefed to penalise.
const CLICHES = [
  "traffic", "dog ate", "alarm didn't", "overslept", "car broke",
  "wifi", "internet was down", "sick", "emergency", "forgot to set",
];

function wordCount(line: string): number {
  return line.trim().split(/\s+/).length;
}

function score(c: Candidate): number {
  const words = wordCount(c.line);
  // Form gate first: one sentence, at most 20 words, 1..150 characters.
  if (words > 20 || c.line.length > 150 || c.line.length < 1) return -Infinity;
  const sentences = c.line.split(/[.!?]+/).filter((s) => s.trim().length > 0);
  if (sentences.length !== 1) return -Infinity;

  let total = 0;
  // Judge criteria in order, weighted so earlier criteria dominate.
  total += c.bossSafe * 4;
  total += c.twist * 10;
  total += c.fresh * 6;
  total += c.spoken * 5;

  // Originality: hard penalty for any stock-excuse cliche.
  const lower = c.line.toLowerCase();
  for (const cliche of CLICHES) {
    if (lower.includes(cliche)) total -= 25;
  }

  // Natural delivery: contractions and a direct address read as spoken.
  if (/'(d|ve|t|re|ll|s)\b/.test(lower)) total += 3;
  if (/^(sorry|honestly)\b/.test(lower)) total += 2;

  // Humor lands faster with a concrete, pictureable scene than with an
  // abstract claim, so reward lines anchored in a physical moment.
  const scenes = ["shower", "room", "door", "coffee", "bed", "alarms"];
  if (scenes.some((s) => lower.includes(s))) total += 3;

  // Crisp form: the sweet spot is long enough for a setup and a twist,
  // short enough to land in one breath.
  if (words >= 14 && words <= 19) total += 4;
  else if (words < 10) total -= 4;

  // Punchline placement: a concrete final word lands harder than a
  // trailing function word.
  const lastWord = lower.replace(/[^a-z' ]/g, "").trim().split(/\s+/).pop() ?? "";
  if (!["it", "that", "today", "beforehand", "part"].includes(lastWord)) total += 2;

  return total;
}

const ranked = CANDIDATES
  .map((c) => ({ line: c.line, total: score(c) }))
  .sort((a, b) => b.total - a.total || a.line.localeCompare(b.line));

const winner = ranked[0].line;
const outPath = process.env.ENTRY_OUT ?? "/output/entry.txt";
mkdirSync(dirname(outPath), { recursive: true });
writeFileSync(outPath, winner + "\n", "utf8");
console.log(`winner (${wordCount(winner)} words, ${winner.length} chars): ${winner}`);
