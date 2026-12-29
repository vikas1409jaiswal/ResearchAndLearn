# 19 · Machine Design

Branch: `feature/course-machine-design`

## Overview
The course has 13 pages besides the overview and quiz, with 13 short derivations and no 3D labs. This spec brings every lesson to the standard, adds 4 missing topics and gives 15 of the 17 pages a 3D lab.

Reference: Budynas & Nisbett, Shigley's Mechanical Engineering Design.

## Depends on
- To build: specs 01 to 07.
- For the student (listed in the catalogue, not needed to build): [Strength of Materials](14-strength-of-materials.md), [Theory of Machines](18-theory-of-machines.md).

## Requirements
1. The lessons are exactly those below, in this order and in these groups.
2. Every lesson meets [LESSON-STANDARD.md](LESSON-STANDARD.md) and is marked `standard: 1`. Rows that say "no derivation" are exempt.
3. "Derive or prove" is the minimum. Items marked "stated" or "outlined" need the idea and a citation, not a full proof.
4. The lab column gives the type and subject. An existing 2D lab stays beside its new 3D view when it still teaches something; otherwise it is replaced.
5. The quiz grows to at least three questions per lesson, and the overview page gives the road map and the key results.
6. Page ids do not change. New pages take the next free id.

## Lessons

### A · Strength and failure

| Page | Lesson | Derive or prove | Lab |
|---|---|---|---|
| `06` | Failure theories | von Mises from distortion energy; Tresca; Coulomb–Mohr | 3D: yield surfaces in principal-stress space |
| `07` | Stress concentration | Kt, notch sensitivity, Kf | 3D: notched bar coloured by stress |
| `01` | Fatigue & Goodman | S–N line; Marin factors; Goodman, Gerber and Soderberg; Miner's rule | 2D: S–N and Goodman diagrams |
| new | Fracture and crack growth | Griffith energy criterion; stress intensity; life from Paris' law | 3D: growing crack with its stress field |
| `03` | Shaft design | DE–Goodman diameter; critical speed | 3D: stepped shaft with bending and torque |
| `14` | Column buckling | Euler and Johnson, with the tangency point | 2D: load against slenderness |

### B · Joints

| Page | Lesson | Derive or prove | Lab |
|---|---|---|---|
| `05` | Bolted joints | joint stiffness; preload; separation load; fatigue benefit | 3D: exploded joint with pressure cone |
| new | Power screws | raising torque; self-locking condition; efficiency | 3D: screw and nut |
| `10` | Welded joints | eccentric loading by weld as a line | 3D: bracket weld with stress vectors |

### C · Machine elements

| Page | Lesson | Derive or prove | Lab |
|---|---|---|---|
| `02` | Helical springs | Wahl factor; stiffness from Castigliano; surge | 3D: compressing spring |
| `08` | Rolling bearings | L₁₀ life; Weibull reliability; equivalent load | 3D: ball bearing with its load zone |
| new | Hertz contact | contact ellipse and subsurface shear | 3D: two bodies in contact with pressure dome |
| `13` | Journal bearings | Petroff; Reynolds equation; long- and short-bearing solutions | 3D: oil-film pressure round a journal |
| `09` | Gear bending stress | Lewis equation; AGMA bending and contact stress | 3D: loaded gear tooth |
| `11` | Clutches | uniform wear and uniform pressure; energy of engagement | 3D: disc clutch |
| new | Brakes | self-energising shoe; band brake; temperature rise | 3D: drum brake with pressure distribution |
| `12` | Belt drives | centrifugal tension; speed for maximum power | 3D: open and crossed belt drive |

## Files to change or create
- `machine-design/src/`: `lessons.ts`, `content/`, `labs/`, `lib/`
- The catalogue entry, `README.md`, `COURSES.md`
- `tests/machine-design/`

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
- [ ] All 17 pages are present in the order above, and the lesson checker passes for each that is not exempt
- [ ] Every item under "Derive or prove" is present, step by step, and was checked by a second reading
- [ ] 15 pages have a working 3D lab
- [ ] Lab functions are tested, including one limiting case each
- [ ] The browser test passes for this course: sliders at both ends, no console errors, no `NaN`
- [ ] Worked examples and practice answers were recomputed independently
- [ ] Typecheck, all tests and the build pass
