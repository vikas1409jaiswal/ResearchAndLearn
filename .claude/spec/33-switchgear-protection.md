# 33 · Switchgear, Protection & High Voltage

Branch: `feature/course-switchgear-protection`

## Overview
A new course for Electrical Engineering: 12 lessons in 3 groups, 7 of them with a 3D lab.

Reference: Paithankar & Bhide, Fundamentals of Power System Protection; Kuffel, Zaengl & Kuffel, High Voltage Engineering.

## Depends on
- To build: specs 01 to 07.
- For the student (listed in the catalogue, not needed to build): [Power Systems](29-power-systems.md).

## Requirements
1. The lessons are exactly those below, in this order and in these groups.
2. Every lesson meets [LESSON-STANDARD.md](LESSON-STANDARD.md) and is marked `standard: 1`. Rows that say "no derivation" are exempt.
3. "Derive or prove" is the minimum. Items marked "stated" or "outlined" need the idea and a citation, not a full proof.
4. The lab column gives the type and subject. Controls and readouts are set in the plan.
5. The course ends with a concept quiz of at least three questions per lesson, and the overview page gives the road map and the key results.

## Lessons

### A · Circuit interruption

| Page | Lesson | Derive or prove | Lab |
|---|---|---|---|
| new | Arc interruption | Cassie and Mayr models; current zero | 3D: contacts parting with an arc |
| new | Recovery voltage | TRV and its rate of rise; resistance switching; current chopping | 2D: TRV waveform |
| new | Circuit breakers | ratings; SF₆ and vacuum designs | 3D: cut-away breaker |

### B · Protection

| Page | Lesson | Derive or prove | Lab |
|---|---|---|---|
| new | Overcurrent protection | inverse-time curves; grading of relays | 2D: coordination plot |
| new | Differential protection | through-fault stability; percentage bias; inrush restraint | 2D: bias characteristic |
| new | Distance protection | impedance, reactance and mho circles; zones; power swings | 3D: R–X plane against time |
| new | Generator, transformer and busbar schemes | fraction of winding protected; restricted earth fault | 2D: scheme explorer |
| new | Numerical relays | Fourier phasor estimation; filter response | 2D: sampled fault record |

### C · High voltage

| Page | Lesson | Derive or prove | Lab |
|---|---|---|---|
| new | Breakdown of gases | Townsend criterion; Paschen's law and its minimum | 3D: electron avalanche |
| new | Insulation and grading | string efficiency; guard rings; cable grading | 3D: insulator string with potentials |
| new | Overvoltages and lightning | travelling waves; Bewley lattice; surge arresters | 3D: wave reflecting along a line |
| new | Generation and testing | Cockcroft–Walton ripple and drop; Marx generator | 3D: Marx generator firing |

## Files to change or create
- `switchgear-protection/` made with `npm run new`: `src/lessons.ts`, `src/content/`, `src/labs/`, `src/lib/`
- The catalogue entry, `package.json` (workspace), `README.md`, `COURSES.md`
- `tests/switchgear-protection/`

## New dependencies
None.

## Rules
- Build and commit one group at a time; typecheck and tests pass at each commit.
- Equations go in `src/lib/` with tests whose expected values are worked by hand.
- A part that a second course needs moves to `shared/`; no course imports another.
- Original text and figures only; books are cited by chapter.

## Out of scope
- Topics not in the tables. Suggestions go in the pull request as a possible later spec.
- Randomised numeric problems, until spec 09 is merged.

## Definition of done
- [ ] All 12 pages are present in the order above, and the lesson checker passes for each that is not exempt
- [ ] Every item under "Derive or prove" is present, step by step, and was checked by a second reading
- [ ] 7 pages have a working 3D lab
- [ ] Lab functions are tested, including one limiting case each
- [ ] The browser test passes for this course: sliders at both ends, no console errors, no `NaN`
- [ ] Worked examples and practice answers were recomputed independently
- [ ] Typecheck, all tests and the build pass
