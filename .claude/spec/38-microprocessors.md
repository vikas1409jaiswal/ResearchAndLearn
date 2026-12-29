# 38 · Microprocessors & Microcontrollers

Branch: `feature/course-microprocessors`

## Overview
The course has 12 pages besides the overview and quiz, with 12 short derivations and no 3D labs. This spec brings every lesson to the standard, adds 3 missing topics and gives 5 of the 15 pages a 3D lab.

Reference: Gaonkar, Microprocessor Architecture, Programming, and Applications with the 8085; Yiu, The Definitive Guide to ARM Cortex-M3 and Cortex-M4.

## Depends on
- To build: specs 01 to 07.
- For the student (listed in the catalogue, not needed to build): [Digital Electronics](35-digital-electronics.md).

## Requirements
1. The lessons are exactly those below, in this order and in these groups.
2. Every lesson meets [LESSON-STANDARD.md](LESSON-STANDARD.md) and is marked `standard: 1`. Rows that say "no derivation" are exempt.
3. "Derive or prove" is the minimum. Items marked "stated" or "outlined" need the idea and a citation, not a full proof.
4. The lab column gives the type and subject. An existing 2D lab stays beside its new 3D view when it still teaches something; otherwise it is replaced.
5. The quiz grows to at least three questions per lesson, and the overview page gives the road map and the key results.
6. Page ids do not change. New pages take the next free id.

## Lessons

### A · The processor

| Page | Lesson | Derive or prove | Lab |
|---|---|---|---|
| `01` | A tiny CPU | fetch–decode–execute as a state machine | 3D: datapath with moving data |
| `05` | ALU flags | why carry and overflow differ | 2D: flag lab |
| `13` | BCD & DAA | correctness of the decimal adjust | 2D: BCD adder |
| `07` | The stack | nested calls and stack discipline | 3D: stack growing in memory |
| `06` | T-states & delays | loop-delay formula; bus cycles | 2D: timing diagram |

### B · Memory and I/O

| Page | Lesson | Derive or prove | Lab |
|---|---|---|---|
| `02` | Address decoding | full and partial decoding; mirrors | 3D: memory map as a stacked block |
| `08` | Interrupts | priority; latency | 2D: interrupt timeline |
| `09` | 8255 PPI | control word; handshake | 2D: port lab |
| `12` | DMA | cycle stealing and burst throughput | 3D: bus traffic |

### C · Peripherals

| Page | Lesson | Derive or prove | Lab |
|---|---|---|---|
| `03` | Timers | reload value and its error; PWM | 2D: timer |
| `10` | A/D conversion | successive approximation as binary search | 2D: conversion steps |
| `11` | Serial I/O | framing; tolerated baud error; SPI and I²C | 2D: logic analyser |

### D · Modern microcontrollers

| Page | Lesson | Derive or prove | Lab |
|---|---|---|---|
| new | ARM Cortex-M architecture | register file; exception entry; pipeline | 3D: pipeline with bubbles |
| new | Assembly and C on Cortex-M | calling convention; compiled loop cost | 2D: instruction stepper |
| new | Real-time scheduling | rate-monotonic bound n(2^(1/n) − 1), with proof; priority inversion | 2D: task timeline |

## Files to change or create
- `microprocessors/src/`: `lessons.ts`, `content/`, `labs/`, `lib/`
- The catalogue entry, `README.md`, `COURSES.md`
- `tests/microprocessors/`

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
- [ ] All 15 pages are present in the order above, and the lesson checker passes for each that is not exempt
- [ ] Every item under "Derive or prove" is present, step by step, and was checked by a second reading
- [ ] 5 pages have a working 3D lab
- [ ] Lab functions are tested, including one limiting case each
- [ ] The browser test passes for this course: sliders at both ends, no console errors, no `NaN`
- [ ] Worked examples and practice answers were recomputed independently
- [ ] Typecheck, all tests and the build pass
