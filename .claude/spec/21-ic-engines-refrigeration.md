# 21 · IC Engines & Refrigeration

Branch: `feature/course-ic-engines-refrigeration`

## Overview
The course has 12 pages besides the overview and quiz, with 13 short derivations and no 3D labs. This spec brings every lesson to the standard, adds 4 missing topics and gives 7 of the 16 pages a 3D lab.

Reference: Heywood, Internal Combustion Engine Fundamentals; Stoecker & Jones, Refrigeration and Air Conditioning.

## Depends on
- To build: specs 01 to 07.
- For the student (listed in the catalogue, not needed to build): [Thermodynamics](15-thermodynamics.md), [Heat Transfer](17-heat-transfer.md).

## Requirements
1. The lessons are exactly those below, in this order and in these groups.
2. Every lesson meets [LESSON-STANDARD.md](LESSON-STANDARD.md) and is marked `standard: 1`. Rows that say "no derivation" are exempt.
3. "Derive or prove" is the minimum. Items marked "stated" or "outlined" need the idea and a citation, not a full proof.
4. The lab column gives the type and subject. An existing 2D lab stays beside its new 3D view when it still teaches something; otherwise it is replaced.
5. The quiz grows to at least three questions per lesson, and the overview page gives the road map and the key results.
6. Page ids do not change. New pages take the next free id.

## Lessons

### A · Engine fundamentals

| Page | Lesson | Derive or prove | Lab |
|---|---|---|---|
| `06` | Engine cycles | Otto, Diesel and dual efficiency, and how they compare | 3D: four-stroke engine linked to p–V |
| `05` | Fuel–air mixtures | stoichiometry; products for lean and rich mixtures | 2D: product composition |
| `01` | Engine performance | IP, BP, FP; mean effective pressure; Willans line | 2D: performance map |
| `07` | Gas exchange | valve flow; volumetric efficiency; Mach index | 3D: ports and valves in motion |
| `13` | Turbocharging | compressor–turbine power balance; intercooling | 3D: turbocharger with its map |

### B · Combustion and losses

| Page | Lesson | Derive or prove | Lab |
|---|---|---|---|
| `08` | SI combustion | heat-release analysis; Wiebe function; MBT | 3D: flame front in the chamber |
| new | CI combustion | ignition delay; spray penetration; heat-release phases | 3D: diesel spray |
| `09` | Knock | Livengood–Wu integral, derived | 2D: end-gas induction integral |
| `10` | Emissions | extended Zeldovich rate; three-way catalyst window | 2D: NO against mixture strength |
| `11` | Heat transfer | Woschni correlation and its scaling | 2D: heat flux over the cycle |
| `12` | Friction | fmep; Chen–Flynn model | 2D: friction breakdown |

### C · Refrigeration and air conditioning

| Page | Lesson | Derive or prove | Lab |
|---|---|---|---|
| new | Vapour-compression systems | COP; optimum intermediate pressure of two stages; refrigerant choice | 3D: working refrigeration loop |
| `02` | Air refrigeration | reversed Brayton COP; aircraft cycles | 2D: T–s with ram effect |
| new | Vapour absorption | COP bound for a three-temperature machine | 2D: NH₃–H₂O and LiBr–H₂O cycle |
| `03` | Psychrometrics | sensible heat factor; bypass factor; cooling-coil line | 2D: chart with process lines |
| new | Cooling load | wall and solar gains; supply-air quantity | 3D: room with sun path and heat gains |

## Files to change or create
- `ic-engines-refrigeration/src/`: `lessons.ts`, `content/`, `labs/`, `lib/`
- The catalogue entry, `README.md`, `COURSES.md`
- `tests/ic-engines-refrigeration/`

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
- [ ] 7 pages have a working 3D lab
- [ ] Lab functions are tested, including one limiting case each
- [ ] The browser test passes for this course: sliders at both ends, no console errors, no `NaN`
- [ ] Worked examples and practice answers were recomputed independently
- [ ] Typecheck, all tests and the build pass
