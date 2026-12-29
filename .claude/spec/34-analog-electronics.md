# 34 · Analog Electronics

Branch: `feature/course-analog-electronics`

## Overview
The course has 12 pages besides the overview and quiz, with 19 short derivations and no 3D labs. This spec brings every lesson to the standard, adds 4 missing topics and gives 5 of the 16 pages a 3D lab.

Reference: Sedra & Smith, Microelectronic Circuits.

## Depends on
- To build: specs 01 to 07.
- For the student (listed in the catalogue, not needed to build): [Basic Electrical Circuits](26-basic-electrical-circuits.md), [Semiconductor Devices](39-semiconductor-devices.md).

## Requirements
1. The lessons are exactly those below, in this order and in these groups.
2. Every lesson meets [LESSON-STANDARD.md](LESSON-STANDARD.md) and is marked `standard: 1`. Rows that say "no derivation" are exempt.
3. "Derive or prove" is the minimum. Items marked "stated" or "outlined" need the idea and a citation, not a full proof.
4. The lab column gives the type and subject. An existing 2D lab stays beside its new 3D view when it still teaches something; otherwise it is replaced.
5. The quiz grows to at least three questions per lesson, and the overview page gives the road map and the key results.
6. Page ids do not change. New pages take the next free id.

## Lessons

### A · Diode circuits

| Page | Lesson | Derive or prove | Lab |
|---|---|---|---|
| `01` | Rectifier + filter | ripple; peak inverse voltage; conduction angle | 2D: rectifier waveforms |
| `07` | Zener regulator | line and load regulation | 2D: regulation lab |

### B · Transistor amplifiers

| Page | Lesson | Derive or prove | Lab |
|---|---|---|---|
| `02` | BJT amplifier | bias stability; hybrid-π gain | 3D: Ic–Vce–Vbe surface with the load line |
| `05` | MOSFET amplifier | square law; gm and ro; body effect | 3D: Id–Vgs–Vds surface with channel pinch-off |
| `13` | Loading & cascades | CE, CB and CC two-port models; cascode gain | 2D: cascade builder |
| `03` | Frequency response | Miller's theorem, with proof; open-circuit time constants | 2D: Bode lab |

### C · Integrated building blocks

| Page | Lesson | Derive or prove | Lab |
|---|---|---|---|
| new | Current mirrors and active loads | output resistance; Wilson and cascode mirrors | 2D: mirror compliance |
| `09` | Differential pair | tanh transfer curve; CMRR | 3D: output surface over both inputs |
| new | Two-stage op-amp | gain; Miller compensation; slew rate | 2D: compensation and step response |

### D · Feedback and stability

| Page | Lesson | Derive or prove | Lab |
|---|---|---|---|
| `10` | Negative feedback | four topologies; Blackman's impedance formula | 2D: gain–bandwidth trade |
| `06` | Op-amp amplifiers | finite gain, offset and bias-current errors | 2D: amplifier errors |
| `08` | Active filter | Sallen–Key; Butterworth and Chebyshev poles | 3D: \|H(s)\| surface with movable poles |
| `12` | Wien-bridge oscillator | Barkhausen condition; amplitude limiting | 3D: limit cycle growing in state space |

### E · Output and nonlinear circuits

| Page | Lesson | Derive or prove | Lab |
|---|---|---|---|
| `11` | Output stages | maximum efficiency: class A 25 %, class B 78.5 % | 2D: crossover distortion |
| new | Noise in amplifiers | thermal, shot and flicker noise; noise figure; Friis' formula | 2D: noise spectrum |
| new | Phase-locked loop | linear model; lock and capture range | 2D: loop acquisition |

## Files to change or create
- `analog-electronics/src/`: `lessons.ts`, `content/`, `labs/`, `lib/`
- The catalogue entry, `README.md`, `COURSES.md`
- `tests/analog-electronics/`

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
- [ ] All 16 pages are present in the order above, and the lesson checker passes for each that is not exempt
- [ ] Every item under "Derive or prove" is present, step by step, and was checked by a second reading
- [ ] 5 pages have a working 3D lab
- [ ] Lab functions are tested, including one limiting case each
- [ ] The browser test passes for this course: sliders at both ends, no console errors, no `NaN`
- [ ] Worked examples and practice answers were recomputed independently
- [ ] Typecheck, all tests and the build pass
