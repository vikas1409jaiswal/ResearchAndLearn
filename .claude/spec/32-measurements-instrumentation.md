# 32 · Measurements & Instrumentation

Branch: `feature/course-measurements-instrumentation`

## Overview
A new course for Electrical Engineering: 11 lessons in 3 groups, 5 of them with a 3D lab.

Reference: Doebelin, Measurement Systems; Golding & Widdis, Electrical Measurements.

## Depends on
- To build: specs 01 to 07.
- For the student (listed in the catalogue, not needed to build): [Basic Electrical Circuits](26-basic-electrical-circuits.md), [Analog Electronics](34-analog-electronics.md).

## Requirements
1. The lessons are exactly those below, in this order and in these groups.
2. Every lesson meets [LESSON-STANDARD.md](LESSON-STANDARD.md) and is marked `standard: 1`. Rows that say "no derivation" are exempt.
3. "Derive or prove" is the minimum. Items marked "stated" or "outlined" need the idea and a citation, not a full proof.
4. The lab column gives the type and subject. Controls and readouts are set in the plan.
5. The course ends with a concept quiz of at least three questions per lesson, and the overview page gives the road map and the key results.

## Lessons

### A · Foundations

| Page | Lesson | Derive or prove | Lab |
|---|---|---|---|
| new | Error and uncertainty | propagation law; Gaussian errors; least squares | 2D: Monte-Carlo uncertainty |
| new | Dynamic response of instruments | zero-, first- and second-order instruments | 2D: response and error |

### B · Electrical measurement

| Page | Lesson | Derive or prove | Lab |
|---|---|---|---|
| new | Moving-coil and moving-iron meters | deflection torque; shunts and multipliers | 3D: meter movement |
| new | Wattmeters and energy meters | induction-meter torque proportional to power; errors | 3D: induction disc |
| new | DC and AC bridges | balance of Kelvin, Maxwell, Hay and Schering bridges | 2D: phasor balance |
| new | Oscilloscope and digital meters | deflection sensitivity; probe compensation; dual-slope conversion | 3D: electron beam in a tube |
| new | Instrument transformers | ratio and phase-angle errors | 2D: phasor diagram |

### C · Sensors

| Page | Lesson | Derive or prove | Lab |
|---|---|---|---|
| new | Strain gauges and load cells | gauge factor; bridge output; temperature compensation | 3D: gauged cantilever |
| new | Temperature sensors | Seebeck effect and thermocouple laws; RTD; thermistor linearisation | 2D: sensor comparison |
| new | Displacement, flow and level | LVDT; capacitive sensor; electromagnetic flowmeter | 3D: LVDT with a moving core |
| new | Signal conditioning | instrumentation amplifier; CMRR; lock-in detection; shielding | 2D: noise and filtering |

## Files to change or create
- `measurements-instrumentation/` made with `npm run new`: `src/lessons.ts`, `src/content/`, `src/labs/`, `src/lib/`
- The catalogue entry, `package.json` (workspace), `README.md`, `COURSES.md`
- `tests/measurements-instrumentation/`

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
- [ ] All 11 pages are present in the order above, and the lesson checker passes for each that is not exempt
- [ ] Every item under "Derive or prove" is present, step by step, and was checked by a second reading
- [ ] 5 pages have a working 3D lab
- [ ] Lab functions are tested, including one limiting case each
- [ ] The browser test passes for this course: sliders at both ends, no console errors, no `NaN`
- [ ] Worked examples and practice answers were recomputed independently
- [ ] Typecheck, all tests and the build pass
