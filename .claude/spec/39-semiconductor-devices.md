# 39 · Semiconductor Devices

Branch: `feature/course-semiconductor-devices`

## Overview
A new course for Electronics Engineering: 13 lessons in 4 groups, 11 of them with a 3D lab. It is needed by: Analog Electronics, VLSI Design.

Reference: Streetman & Banerjee, Solid State Electronic Devices; Sze & Ng, Physics of Semiconductor Devices.

## Depends on
- To build: specs 01 to 07.
- For the student (listed in the catalogue, not needed to build): [Electromagnetic Fields](27-electromagnetics.md), [Engineering Mathematics I: Calculus, Linear Algebra & Differential Equations](11-engineering-mathematics-1.md).

## Requirements
1. The lessons are exactly those below, in this order and in these groups.
2. Every lesson meets [LESSON-STANDARD.md](LESSON-STANDARD.md) and is marked `standard: 1`. Rows that say "no derivation" are exempt.
3. "Derive or prove" is the minimum. Items marked "stated" or "outlined" need the idea and a citation, not a full proof.
4. The lab column gives the type and subject. Controls and readouts are set in the plan.
5. The course ends with a concept quiz of at least three questions per lesson, and the overview page gives the road map and the key results.

## Lessons

### A · Carriers

| Page | Lesson | Derive or prove | Lab |
|---|---|---|---|
| new | Quantum basics | particle in a well; tunnelling probability | 3D: wavefunction meeting a barrier |
| new | Energy bands | Kronig–Penney model; effective mass | 3D: E–k surface with band gap |
| new | Carrier statistics | density of states; Fermi–Dirac; np = nᵢ² | 3D: doping and temperature against carrier density |
| new | Drift, diffusion and recombination | Einstein relation, with proof; continuity equation; Haynes–Shockley experiment | 3D: carrier packet drifting and spreading |

### B · Junctions

| Page | Lesson | Derive or prove | Lab |
|---|---|---|---|
| new | p–n junction electrostatics | built-in potential; depletion width | 3D: band diagram as a surface under bias |
| new | Diode current | Shockley's equation; breakdown; capacitances | 3D: carriers crossing the junction |
| new | Metal–semiconductor contacts | Schottky barrier; ohmic contact | 2D: band diagram |

### C · Transistors

| Page | Lesson | Derive or prove | Lab |
|---|---|---|---|
| new | Bipolar transistor | minority-carrier profiles; Ebers–Moll; Early effect | 3D: carriers through the base |
| new | MOS capacitor | accumulation, depletion and inversion; threshold voltage | 3D: band bending under the gate |
| new | MOSFET | gradual-channel derivation; subthreshold slope limit of 60 mV per decade | 3D: device with a pinching channel |
| new | Scaling and FinFET | constant-field scaling; short-channel effects | 3D: planar, FinFET and gate-all-around devices |

### D · Optoelectronics

| Page | Lesson | Derive or prove | Lab |
|---|---|---|---|
| new | LED, laser and photodetector | direct gap; laser threshold condition | 3D: laser cavity |
| new | Solar cell | fill factor; detailed-balance limit | 2D: I–V under illumination |

## Files to change or create
- `semiconductor-devices/` made with `npm run new`: `src/lessons.ts`, `src/content/`, `src/labs/`, `src/lib/`
- The catalogue entry, `package.json` (workspace), `README.md`, `COURSES.md`
- `tests/semiconductor-devices/`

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
- [ ] All 13 pages are present in the order above, and the lesson checker passes for each that is not exempt
- [ ] Every item under "Derive or prove" is present, step by step, and was checked by a second reading
- [ ] 11 pages have a working 3D lab
- [ ] Lab functions are tested, including one limiting case each
- [ ] The browser test passes for this course: sliders at both ends, no console errors, no `NaN`
- [ ] Worked examples and practice answers were recomputed independently
- [ ] Typecheck, all tests and the build pass
