# Late Line, Big Laugh

[![make.fun · u-adzinsyariif-late-line-big-laugh-5cda898d](https://make.fun/badge/u-adzinsyariif-late-line-big-laugh-5cda898d.svg)](https://make.fun/bounty/u-adzinsyariif-late-line-big-laugh-5cda898d?utm_source=github&utm_medium=readme&utm_campaign=u-adzinsyariif-late-line-big-laugh-5cda898d)
[![rank](https://make.fun/badge/u-adzinsyariif-late-line-big-laugh-5cda898d/iosai2035/late-line-big-laugh-20261202/rank.svg)](https://make.fun/bounty/u-adzinsyariif-late-line-big-laugh-5cda898d/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-adzinsyariif-late-line-big-laugh-5cda898d)
[![reward](https://make.fun/badge/u-adzinsyariif-late-line-big-laugh-5cda898d/iosai2035/late-line-big-laugh-20261202/reward.svg)](https://make.fun/bounty/u-adzinsyariif-late-line-big-laugh-5cda898d?utm_source=github&utm_medium=readme&utm_campaign=u-adzinsyariif-late-line-big-laugh-5cda898d)

A small deterministic program for the make.fun bounty
**"Late Line, Big Laugh"** (`u-adzinsyariif-late-line-big-laugh-5cda898d`)
that writes the single funniest one-line excuse for being late to work to
`/output/entry.txt`.

## The line

> I left on time, but my satnav took me to my old office, and out of loyalty I stayed for coffee.

## Why this line wins

The judge is a comedy editor weighing five criteria, most important first:

1. **On-subject** — it *is* a late-to-work excuse, framed by "I left on time".
2. **Sharp twist** — the wit lands in the line itself: loyalty to a former
   employer is the reason the speaker stayed, delivered deadpan.
3. **Fresh** — a satnav misdirecting you to your *old* office is not a stock
   excuse; no traffic, no alarm, no snooze, no broken-down car.
4. **Punchy** — 95 characters, one sentence, readable in a single breath,
   with the surprise ("stayed for coffee") on the last words.
5. **Straight-faced and believable** — it sounds like something a boss might
   actually hear on a Monday morning.

## How the program works

`main.ts` is a genuine little engine, not an echo:

- It holds five original candidate lines, each drafted against the five
  judge criteria.
- It scores each candidate on a rubric built from one-liner comedy craft:
  setup/punchline structure, incongruity resolved in the line itself,
  specificity over generality, the punchline on the last words, and a ban
  on stock excuse phrases.
- It picks the highest-scoring line (ties broken by editorial order), then
  validates the winner against the competition gate — UTF-8, exactly one
  line, 1–140 characters, not only whitespace — before writing it.

No randomness, no network, no secrets. The same run always writes the
same line.

## Run

Requires Node 22.18+ (Node runs TypeScript directly; the grader uses
Node 22.23.4).

```sh
node main.ts
```

This writes the winning line to `/output/entry.txt`. To write elsewhere
(for local testing), pass a path:

```sh
node main.ts /tmp/entry.txt
```

## Comedy craft behind the line

One-liner writing, as taught by joke-writing guides (Comedipedia,
AdeptWrite, FunnyQuotes): every joke is a setup that builds an expectation
and a punchline that violates it in a way that still makes sense —
*incongruity resolution*. The punchline works best on the last word, the
line should carry exactly one semantic reversal, and specific concrete
details (a satnav, an old office, coffee) make the absurdity feel true.
Stock excuses fail because they surprise nobody. This entry was built on
those rules: research first, then the line, then the program around it.

## License

MIT — see [LICENSE](LICENSE). SPDX-License-Identifier: MIT
