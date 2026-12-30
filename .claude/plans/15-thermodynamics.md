# Plan 15 · Thermodynamics

Spec: [15-thermodynamics.md](../spec/15-thermodynamics.md). One commit per lesson group.

New page ids: `19` first law for control volumes, `20` Carnot's theorem, `21` exergy, `22` Maxwell relations.

| Step | Files | Checked by |
|---|---|---|
| 1. Steam properties by IAPWS-IF97 | `lib/steam.ts`, `tests/thermodynamics/steam.test.ts` | the IF97 check values; 1 % against the tables |
| 2. Group A: 10, 01, 07, 19, 15 | `lib/` (phase, gas, vdw, devices), `labs/`, `content/` | lib tests, lesson checker, screenshots |
| 3. Group B: 20, 05, 21, 11, 12 | `lib/` (second law, nozzle), `labs/`, `content/` | the same |
| 4. Group C: 02, 03, 09, 18, 06 | `lib/` (cycles, jet), `labs/`, `content/` | the same |
| 5. Group D: 22, 13, 16, 14, 08, 17 | `lib/` (relations, mixtures, air, combustion), `labs/`, `content/` | the same |
| 6. Quiz (3 per lesson), overview, README | `labs/L04Quiz.tsx`, `content/home.0.html`, `README.md` | project tests |
| 7. Spec tests, browser test, review, pull request | `tests/thermodynamics/` | test-writer, test-runner, reviewers |

3D labs (10): `10`, `01`, `07`, `20`, `11`, `02`, `03`, `18`, `22`, `16`.

## Main risk
Wrong physics that still draws: a lab whose picture does not match its numbers. Each lab's equations are plain
functions in `lib/` with hand-worked tests, and each page is looked at in the browser.
