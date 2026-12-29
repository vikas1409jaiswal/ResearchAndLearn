# 35 · Digital Electronics

Branch: `feature/course-digital-electronics`

## Overview
The course has 26 pages besides the overview and quiz, with 77 short derivations and no 3D labs. This spec brings every lesson to the standard and gives 7 of the 26 pages a 3D lab.

Reference: Mano & Ciletti, Digital Design.

## Depends on
- To build: specs 01 to 07.
- For the student (listed in the catalogue, not needed to build): none.

## Requirements
1. The lessons are exactly those below, in this order and in these groups.
2. Every lesson meets [LESSON-STANDARD.md](LESSON-STANDARD.md) and is marked `standard: 1`. Rows that say "no derivation" are exempt.
3. "Derive or prove" is the minimum. Items marked "stated" or "outlined" need the idea and a citation, not a full proof.
4. The lab column gives the type and subject. An existing 2D lab stays beside its new 3D view when it still teaches something; otherwise it is replaced.
5. The quiz grows to at least three questions per lesson, and the overview page gives the road map and the key results.
6. Page ids do not change. New pages take the next free id.

## Lessons

### A · Numbers and codes

| Page | Lesson | Derive or prove | Lab |
|---|---|---|---|
| `01` | Number systems & codes | why two's complement works; overflow rule | 2D: number wheel |
| `02` | Error-detecting & correcting codes | Hamming distance theorem; Hamming bound | 3D: code words on a cube |

### B · Boolean logic

| Page | Lesson | Derive or prove | Lab |
|---|---|---|---|
| `03` | Logic gates | NAND and NOR are functionally complete, with proof | 2D: gate lab |
| `04` | Boolean algebra | theorems from Huntington's postulates; duality; Shannon expansion | 2D: equivalence checker |
| `06` | K-map minimisation | adjacency as the consensus rule | 3D: four-variable map on a torus |
| `18` | Quine–McCluskey method | finds every prime implicant, with proof | 2D: tabular method |
| `05` | Logic families (CMOS) | inverter transfer curve; noise margin; P = CV²f | 3D: CMOS inverter cross-section |
| `07` | Hazards & glitches | consensus terms remove static hazards | 2D: timing diagram |

### C · Combinational blocks

| Page | Lesson | Derive or prove | Lab |
|---|---|---|---|
| `08` | Multiplexers & decoders | any function on a multiplexer | 2D: function builder |
| `09` | Adders | ripple delay | 2D: adder |
| `10` | Carry look-ahead | recurrence; prefix adders in O(log n) | 3D: prefix tree |
| `19` | BCD adder & 7-segment | add-six correction | 2D: display |
| `20` | Comparator & priority encoder | iterative comparison | 2D: comparator |

### D · Sequential circuits

| Page | Lesson | Derive or prove | Lab |
|---|---|---|---|
| `21` | Latches vs flip-flops | transparency and edge triggering | 2D: timing |
| `27` | SR latch race & metastability | exponential escape; mean time between failures | 3D: marble on an energy ridge |
| `11` | Flip-flops & counters | characteristic equations | 2D: counter timing |
| `12` | Setup, hold & f_max | timing inequalities with skew | 2D: slack |
| `22` | Counter design (excitation tables) | excitation method; lock-out | 2D: state designer |
| `23` | Ripple vs synchronous counters | accumulated delay | 2D: decoding glitches |
| `24` | Universal shift register | mode logic | 2D: register |
| `13` | Shift registers & LFSR | period 2ⁿ − 1 for a primitive polynomial | 2D: sequence generator |
| `14` | State machines | Moore and Mealy; state minimisation, with proof | 3D: state graph |
| `26` | Shift-and-add multiplier (RTL) | correctness by loop invariant; Booth recoding | 2D: datapath |

### E · Memory and conversion

| Page | Lesson | Derive or prove | Lab |
|---|---|---|---|
| `15` | ROM, RAM & memory expansion | cell operation; address decoding | 3D: memory array with word and bit lines |
| `25` | PLA / PAL | shared product terms; FPGA look-up tables | 2D: fuse map |
| `16` | DAC & ADC | R–2R ladder; quantisation SNR 6.02N + 1.76 dB; ΣΔ noise shaping | 2D: converter |

## Files to change or create
- `digital-electronics/src/`: `lessons.ts`, `content/`, `labs/`, `lib/`
- The catalogue entry, `README.md`, `COURSES.md`
- `tests/digital-electronics/`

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
- [ ] All 26 pages are present in the order above, and the lesson checker passes for each that is not exempt
- [ ] Every item under "Derive or prove" is present, step by step, and was checked by a second reading
- [ ] 7 pages have a working 3D lab
- [ ] Lab functions are tested, including one limiting case each
- [ ] The browser test passes for this course: sliders at both ends, no console errors, no `NaN`
- [ ] Worked examples and practice answers were recomputed independently
- [ ] Typecheck, all tests and the build pass
