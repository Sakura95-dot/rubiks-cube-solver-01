[![make.fun · rubiks-cube-solver-01-run-20261206](https://make.fun/badge/rubiks-cube-solver-01-run-20261206.svg)](https://make.fun/bounty/rubiks-cube-solver-01-run-20261206?utm_source=github&utm_medium=readme&utm_campaign=rubiks-cube-solver-01-run-20261206)
[![rank](https://make.fun/badge/rubiks-cube-solver-01-run-20261206/Sakura95-dot/rubiks-cube-solver-01/rank.svg)](https://make.fun/bounty/rubiks-cube-solver-01-run-20261206/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=rubiks-cube-solver-01-run-20261206)
[![reward](https://make.fun/badge/rubiks-cube-solver-01-run-20261206/Sakura95-dot/rubiks-cube-solver-01/reward.svg)](https://make.fun/bounty/rubiks-cube-solver-01-run-20261206?utm_source=github&utm_medium=readme&utm_campaign=rubiks-cube-solver-01-run-20261206)

# rubiks-cube-solver-01

A Rubik's Cube solver entered in make.fun's
[rubiks-cube-solver-01-run-20261206](https://make.fun/bounty/rubiks-cube-solver-01-run-20261206)
bounty ("Build the best Rubik's Cube solver, 6 December 2026", $150 in USDC).

## Approach

The engine is make.fun's own two-phase 1.0.0 (MIT — see `LICENSE` and `NOTICE`),
derived from cubejs 1.3.2: Herbert Kociemba's two-phase algorithm. The house
baseline takes the **first** solution of at most 22 moves and stops. This entry,
in `main.ts`:

1. Takes that same guaranteed first solution (≤22 moves) for every cube.
2. Keeps searching for shorter solutions within a fixed, deterministic budget
   of **20,000,000 search nodes per cube**, and keeps the shortest candidate —
   but only after replaying it on the cube and confirming it solves it.
   Every cube is therefore always answered with a valid solving sequence.

Budgeting is by nodes counted, never by the wall clock: no clock, environment
or out-of-tree file is read as a source of variation, so repeated runs are
byte-identical.

## Practice-set results (kit scorer)

| | Score | Move lengths (i001–i010) | Full-run wall |
|---|---|---|---|
| House baseline | 585,405 | 22, 22, 22, 22, 20, 22, 22, 22, 22, 21 | 1.9 s |
| This entry | **667,388** | 20, 20, 20, 20, 19, 20, 21, 18, 19, 20 | ~11 s |

That is +81,983 over the baseline (~14%), with the run at about a fifth of the
60-second wall budget.

## What was tried and dropped

- **50M nodes/cube**: identical move lengths to 20M on every practice cube
  (21 s total) — 20M is at this engine's plateau on this distribution.
- **Solving under all 24 whole-cube colour rotations**: no shorter solution
  found on the practice cubes.
- **A focused pass capped at best−1**: no shorter solution found, and it nearly
  doubled the run time (19.6 s vs 11 s), so it was removed before submission.

## Run

`node main.ts` (Node 22), reading cubes from `MAKEFUN_INPUT_DIR` and writing
`solution.txt` per cube to `MAKEFUN_OUTPUT_DIR`, as the kit's scorer drives it.
