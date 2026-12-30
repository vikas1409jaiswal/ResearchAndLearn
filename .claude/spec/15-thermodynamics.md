# 15 · Thermodynamics

Branch: `feature/course-thermodynamics`

## Overview
The course has 17 pages besides the overview and quiz, with 32 short derivations and no 3D labs. This spec brings every lesson to the standard, adds 4 missing topics and gives 10 of the 21 pages a 3D lab.

Reference: Moran & Shapiro, Fundamentals of Engineering Thermodynamics.

## Depends on
- To build: specs 01 to 07.
- For the student (listed in the catalogue, not needed to build): [Engineering Mathematics I: Calculus, Linear Algebra & Differential Equations](11-engineering-mathematics-1.md).

## Requirements
1. The lessons are exactly those below, in this order and in these groups.
2. Every lesson meets [LESSON-STANDARD.md](LESSON-STANDARD.md) and is marked `standard: 1`. Rows that say "no derivation" are exempt.
3. "Derive or prove" is the minimum. Items marked "stated" or "outlined" need the idea and a citation, not a full proof.
4. The lab column gives the type and subject. An existing 2D lab stays beside its new 3D view when it still teaches something; otherwise it is replaced.
5. The quiz grows to at least three questions per lesson, and the overview page gives the road map and the key results.
6. Page ids do not change. New pages take the next free id.
7. Steam properties in `lib/steam.ts` are within 1 % of the steam tables wherever a slider reaches. Today superheated
   steam near saturation is wrong at high pressure: at 400 °C, h is 5 % low at 15 MPa and 12 % low at 20 MPa, and hf is
   4 % low at 360 °C. The test marked `todo` in `tests/thermodynamics/steam.test.ts` (spec 07) becomes a normal test.

## Lessons

### A · Properties and the first law

| Page | Lesson | Derive or prove | Lab |
|---|---|---|---|
| `10` | Phase change & quality | lever rule; Gibbs phase rule | 3D: p–v–T surface with a moving state point |
| `01` | Ideal-gas processes | boundary work; pVⁿ family; cp − cv = R | 3D: piston and cylinder linked to its path |
| `07` | Real gas: van der Waals | critical constants; Maxwell equal-area rule | 3D: van der Waals p–v–T surface with isotherms |
| new | First law for control volumes | steady-flow energy equation from the Reynolds transport theorem | 2D: device chooser: nozzle, turbine, throttle, mixer |
| `15` | Filling a rigid tank | transient energy balance; T = γT₀ for an evacuated insulated tank | 2D: tank filling against time |

### B · The second law

| Page | Lesson | Derive or prove | Lab |
|---|---|---|---|
| new | Carnot's theorem and absolute temperature | Kelvin–Planck and Clausius statements are equivalent; no engine beats a reversible one | 3D: Carnot cycle on the p–v–T surface |
| `05` | Second law & lost work | Clausius inequality; entropy as a property; Gouy–Stodola theorem | 2D: entropy generation in heat transfer |
| new | Exergy | closed-system and flow exergy; exergy balance | 2D: exergy flow diagram of a plant |
| `11` | Nozzle & choking | area–velocity relation; critical pressure ratio | 3D: nozzle coloured by Mach number |
| `12` | Isentropic efficiency | diverging isobars on T–s and h–s | 2D: turbine and compressor on T–s |

### C · Cycles

| Page | Lesson | Derive or prove | Lab |
|---|---|---|---|
| `02` | Heat-engine cycles | Otto, Diesel and Brayton efficiency | 3D: engine cylinder synchronised with p–v |
| `03` | Rankine steam cycle | effect of boiler and condenser pressure | 3D: animated plant loop linked to T–s |
| `09` | Reheat & regeneration | optimum reheat pressure; feed-heater balance | 2D: T–s with bleed fractions |
| `18` | Turbojet engine | thrust and propulsive efficiency | 3D: cut-away engine with station states |
| `06` | Refrigeration cycle | COP; subcooling and superheat | 2D: p–h diagram |

### D · Relations, mixtures and reactions

| Page | Lesson | Derive or prove | Lab |
|---|---|---|---|
| new | Maxwell relations | from exact differentials; Clapeyron equation; general cp − cv | 3D: tangent planes on a property surface |
| `13` | Joule–Thomson throttling | μ_JT from the Maxwell relations; inversion curve | 2D: isenthalps and inversion curve |
| `16` | Ideal-gas mixtures | Dalton and Amagat laws; entropy of mixing | 3D: two gases mixing as particles |
| `14` | Psychrometrics | humidity relations; adiabatic saturation | 2D: psychrometric chart |
| `08` | Combustion & flame temperature | adiabatic flame temperature | 2D: products against excess air |
| `17` | Chemical equilibrium | equilibrium constant from minimum Gibbs energy | 2D: Gibbs energy against extent of reaction |

## Files to change or create
- `thermodynamics/src/`: `lessons.ts`, `content/`, `labs/`, `lib/`
- The catalogue entry, `README.md`, `COURSES.md`
- `tests/thermodynamics/`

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
- [x] All 21 pages are present in the order above, and the lesson checker passes for each that is not exempt
- [x] Every item under "Derive or prove" is present, step by step, and was checked by a second reading
- [x] 10 pages have a working 3D lab
- [x] Lab functions are tested, including one limiting case each
- [x] The browser test passes for this course: sliders at both ends, no console errors, no `NaN`
- [x] Worked examples and practice answers were recomputed independently
- [x] Typecheck, all tests and the build pass
