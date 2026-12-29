# 28 · Electrical Machines

Branch: `feature/course-electrical-machines`

## Overview
The course has 12 pages besides the overview and quiz, with 18 short derivations and no 3D labs. This spec brings every lesson to the standard, adds 4 missing topics and gives 13 of the 16 pages a 3D lab.

Reference: Chapman, Electric Machinery Fundamentals.

## Depends on
- To build: specs 01 to 07.
- For the student (listed in the catalogue, not needed to build): [Basic Electrical Circuits](26-basic-electrical-circuits.md), [Electromagnetic Fields](27-electromagnetics.md).

## Requirements
1. The lessons are exactly those below, in this order and in these groups.
2. Every lesson meets [LESSON-STANDARD.md](LESSON-STANDARD.md) and is marked `standard: 1`. Rows that say "no derivation" are exempt.
3. "Derive or prove" is the minimum. Items marked "stated" or "outlined" need the idea and a citation, not a full proof.
4. The lab column gives the type and subject. An existing 2D lab stays beside its new 3D view when it still teaches something; otherwise it is replaced.
5. The quiz grows to at least three questions per lesson, and the overview page gives the road map and the key results.
6. Page ids do not change. New pages take the next free id.

## Lessons

### A · Magnetics and transformers

| Page | Lesson | Derive or prove | Lab |
|---|---|---|---|
| `06` | Magnetic circuits | reluctance; hysteresis and eddy-current loss formulas | 3D: core with flux and fringing |
| new | Energy conversion principles | force and torque from co-energy | 3D: relay and reluctance rotor |
| `01` | Transformer | equivalent circuit; regulation; maximum efficiency condition | 3D: core, windings and flux |
| `07` | Autotransformer | power advantage a/(a − 1) | 2D: tap position |
| new | Three-phase transformers | vector groups; third harmonics; open delta at 57.7 % | 3D: three-limb core |

### B · DC machines

| Page | Lesson | Derive or prove | Lab |
|---|---|---|---|
| new | Commutator and armature reaction | emf and torque equations; interpoles | 3D: armature with commutator switching |
| `11` | DC generator build-up | critical resistance; conditions for build-up | 2D: build-up staircase |
| `02` | DC motor | speed–torque curves; starting; braking | 3D: running motor |

### C · AC machines

| Page | Lesson | Derive or prove | Lab |
|---|---|---|---|
| `08` | Rotating magnetic field | Ferraris' theorem: constant 1.5 Bm; winding factors | 3D: stator with a rotating field vector |
| `03` | Induction motor | torque–slip; maximum torque independent of rotor resistance | 3D: cage rotor slipping behind the field |
| `10` | Induction power flow | P_AG : rotor loss : converted = 1 : s : 1 − s | 2D: power-flow diagram |
| `12` | Single-phase induction | double-revolving-field theory; capacitor start | 3D: forward and backward fields |
| `09` | Synchronous generator | round and salient rotor; Blondel's two-reaction theory; power angle | 3D: rotor with load angle |
| `05` | Synchronous motor | V-curves; hunting | 3D: rotor locked to the field |
| `13` | Stepper motor | step angle; resonance | 3D: stepping rotor |
| new | Permanent-magnet and brushless motors | Park transformation, with power invariance; d–q torque | 3D: field-oriented control in the rotating frame |

## Files to change or create
- `electrical-machines/src/`: `lessons.ts`, `content/`, `labs/`, `lib/`
- The catalogue entry, `README.md`, `COURSES.md`
- `tests/electrical-machines/`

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
- [ ] 13 pages have a working 3D lab
- [ ] Lab functions are tested, including one limiting case each
- [ ] The browser test passes for this course: sliders at both ends, no console errors, no `NaN`
- [ ] Worked examples and practice answers were recomputed independently
- [ ] Typecheck, all tests and the build pass
