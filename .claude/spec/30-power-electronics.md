# 30 · Power Electronics

Branch: `feature/course-power-electronics`

## Overview
The course has 12 pages besides the overview and quiz, with 13 short derivations and no 3D labs. This spec brings every lesson to the standard, adds 4 missing topics and gives 6 of the 16 pages a 3D lab.

Reference: Mohan, Undeland & Robbins, Power Electronics.

## Depends on
- To build: specs 01 to 07.
- For the student (listed in the catalogue, not needed to build): [Basic Electrical Circuits](26-basic-electrical-circuits.md), [Analog Electronics](34-analog-electronics.md).

## Requirements
1. The lessons are exactly those below, in this order and in these groups.
2. Every lesson meets [LESSON-STANDARD.md](LESSON-STANDARD.md) and is marked `standard: 1`. Rows that say "no derivation" are exempt.
3. "Derive or prove" is the minimum. Items marked "stated" or "outlined" need the idea and a citation, not a full proof.
4. The lab column gives the type and subject. An existing 2D lab stays beside its new 3D view when it still teaches something; otherwise it is replaced.
5. The quiz grows to at least three questions per lesson, and the overview page gives the road map and the key results.
6. Page ids do not change. New pages take the next free id.

## Lessons

### A · Devices

| Page | Lesson | Derive or prove | Lab |
|---|---|---|---|
| new | Power semiconductor switches | diode, SCR, MOSFET and IGBT; on-resistance against blocking voltage | 3D: carrier flow inside each device |
| `09` | Switch losses | overlap losses; thermal network; snubbers | 2D: switching waveforms |

### B · AC to DC

| Page | Lesson | Derive or prove | Lab |
|---|---|---|---|
| `05` | Diode bridge filter | ripple; peak current; distortion | 2D: waveforms |
| `01` | Controlled rectifier | mean voltage; continuous current; inversion | 2D: firing-angle lab |
| `06` | 3-phase rectifier | six-pulse output; overlap; harmonic orders 6k ± 1 | 3D: conducting pair on the phasor wheel |
| `12` | Boost PFC | duty law; average-current control | 2D: input current shaping |

### C · DC to DC

| Page | Lesson | Derive or prove | Lab |
|---|---|---|---|
| `02` | DC–DC converters | volt-second and charge balance; ripple | 2D: buck, boost and buck-boost |
| `07` | DCM buck | boundary and discontinuous conversion ratio | 2D: inductor current |
| `08` | Flyback & forward | transformer reset; core sizing | 3D: core with stored energy |
| `10` | Resonant converter | zero-voltage and zero-current switching; tank gain | 3D: gain surface over frequency and load |
| new | Converter control | state-space averaging, with derivation; right-half-plane zero of the boost | 2D: closed-loop response |

### D · DC to AC and drives

| Page | Lesson | Derive or prove | Lab |
|---|---|---|---|
| `03` | PWM inverter | sinusoidal PWM spectrum | 2D: spectrum |
| `11` | 3-phase inverter | third-harmonic injection gain 2/√3; space-vector dwell times | 3D: space-vector hexagon |
| `13` | DC motor drive | four-quadrant chopper; cascaded loops | 2D: four-quadrant operation |
| new | AC motor drives | V/f law; field-oriented control | 3D: rotating d–q frame |
| new | Multilevel converters | level synthesis; voltage balancing | 2D: staircase output |

## Files to change or create
- `power-electronics/src/`: `lessons.ts`, `content/`, `labs/`, `lib/`
- The catalogue entry, `README.md`, `COURSES.md`
- `tests/power-electronics/`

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
- [ ] 6 pages have a working 3D lab
- [ ] Lab functions are tested, including one limiting case each
- [ ] The browser test passes for this course: sliders at both ends, no console errors, no `NaN`
- [ ] Worked examples and practice answers were recomputed independently
- [ ] Typecheck, all tests and the build pass
