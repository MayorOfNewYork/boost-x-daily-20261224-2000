# Boost X — 24 December 2026 entry

[![make.fun · boost-x-daily-20261224-2000](https://make.fun/badge/boost-x-daily-20261224-2000.svg)](https://make.fun/bounty/boost-x-daily-20261224-2000?utm_source=github&utm_medium=readme&utm_campaign=boost-x-daily-20261224-2000)
[![rank](https://make.fun/badge/boost-x-daily-20261224-2000/MayorOfNewYork/boost-x-daily-20261224-2000/rank.svg)](https://make.fun/bounty/boost-x-daily-20261224-2000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=boost-x-daily-20261224-2000)
[![reward](https://make.fun/badge/boost-x-daily-20261224-2000/MayorOfNewYork/boost-x-daily-20261224-2000/reward.svg)](https://make.fun/bounty/boost-x-daily-20261224-2000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=boost-x-daily-20261224-2000)

This repository is my entry for the daily Boost X bounty on make.fun,
covering the edition that opened on 24 December 2026. The idea behind
the bounty is simple: quote-post a handful of the project's posts on X,
gather the links to those quotes, and prove the work with a small
program that a checker can run.

## What is in here

- `POSTS.json` — the list of quote-post links, stored as an object with
  a single `posts` array.
- `main.ts` — a short TypeScript program, run directly by Node 22,
  that vets the list before anything is submitted.
- `.makefun/owner.json` — identifies the wallet tied to this entry.

## How the checker works

When `main.ts` runs, it reads `POSTS.json` from the directory named by
the `MAKEFUN_BOT_DIR` environment variable (falling back to `/bot`).
It insists that the file holds between one and four links, that every
link points at a post on x.com, that all of them come from the same
account, and that none of them repeat. A single trailing slash on a
link is tolerated and does not disguise a duplicate.

If every rule passes, the program creates the output directory named by
`MAKEFUN_OUTPUT_DIR` (default `/output`), drops a byte-for-byte copy of
`POSTS.json` into it, and prints each link on its own line. If anything
is off, it explains the problem on stderr and exits with status 1, so
an invalid list can never be mistaken for a good one. Only Node's
standard library is used, and nothing touches the network.

## Trying it locally

From the root of this repository:

```sh
mkdir -p out && MAKEFUN_BOT_DIR=. MAKEFUN_OUTPUT_DIR=out node main.ts
```

You should see the post links printed in your terminal and find an
identical copy of `POSTS.json` waiting in the `out/` folder. Swap in a
malformed list — say, two links from different accounts — and the run
fails with an explanatory message instead.

## License

Released under the MIT license; see `LICENSE` for the full text.
