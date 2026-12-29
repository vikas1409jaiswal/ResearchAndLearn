# 37 · Communication Systems

Branch: `feature/course-communication-systems`

## Overview
The course has 12 pages besides the overview and quiz, with 14 short derivations and no 3D labs. This spec brings every lesson to the standard, adds 5 missing topics and gives 9 of the 17 pages a 3D lab.

Reference: Haykin, Communication Systems.

## Depends on
- To build: specs 01 to 07.
- For the student (listed in the catalogue, not needed to build): [Signals & Systems](36-signals-and-systems.md), [Engineering Mathematics II: Complex Analysis, Probability & Numerical Methods](12-engineering-mathematics-2.md).

## Requirements
1. The lessons are exactly those below, in this order and in these groups.
2. Every lesson meets [LESSON-STANDARD.md](LESSON-STANDARD.md) and is marked `standard: 1`. Rows that say "no derivation" are exempt.
3. "Derive or prove" is the minimum. Items marked "stated" or "outlined" need the idea and a citation, not a full proof.
4. The lab column gives the type and subject. An existing 2D lab stays beside its new 3D view when it still teaches something; otherwise it is replaced.
5. The quiz grows to at least three questions per lesson, and the overview page gives the road map and the key results.
6. Page ids do not change. New pages take the next free id.

## Lessons

### A · Analog modulation

| Page | Lesson | Derive or prove | Lab |
|---|---|---|---|
| `01` | Amplitude modulation | DSB, SSB and VSB; power efficiency; Hilbert transform | 3D: rotating phasor with its sidebands |
| `07` | Coherent detection | effect of phase and frequency error; Costas loop | 2D: detector output |
| `02` | Frequency modulation | Bessel spectrum; Carson's rule | 2D: spectrum |
| `08` | Noise performance | figure of merit of DSB, AM and FM; threshold | 2D: SNR curves |

### B · Pulse and baseband transmission

| Page | Lesson | Derive or prove | Lab |
|---|---|---|---|
| `05` | Sampling | natural and flat-top sampling; aperture effect | 2D: sampler |
| `06` | PCM | quantisation noise; companding; delta modulation | 2D: quantiser |
| new | Matched filter | maximum output SNR from the Cauchy–Schwarz inequality; error probability | 2D: filter output and eye |
| `09` | Raised cosine | Nyquist's zero-ISI criterion, with proof | 2D: eye diagram |

### C · Digital passband transmission

| Page | Lesson | Derive or prove | Lab |
|---|---|---|---|
| new | Signal space | Gram–Schmidt; maximum-likelihood decision regions | 3D: signal points and noise clouds |
| `03` | Digital modulation | error rate of BPSK, QPSK, FSK and QAM | 3D: I–Q trajectory in time |
| `13` | Spread spectrum | processing gain; code orthogonality; CDMA | 2D: spreading and despreading |
| new | OFDM | subcarrier orthogonality; cyclic prefix; peak-to-average ratio | 3D: time–frequency grid |
| new | Fading and MIMO | Rayleigh fading; diversity order; MIMO capacity from singular values | 3D: multipath scene with antenna arrays |

### D · Information and coding

| Page | Lesson | Derive or prove | Lab |
|---|---|---|---|
| `11` | Entropy & BSC | entropy bounds; source-coding theorem; BSC capacity | 3D: entropy over a three-symbol simplex |
| `10` | Shannon capacity | capacity formula by sphere packing; −1.59 dB limit | 3D: sphere packing |
| `12` | Hamming codes | syndrome decoding; coding gain | 3D: cube of code words |
| new | Convolutional and LDPC codes | Viterbi algorithm is maximum likelihood; belief propagation | 3D: trellis and Tanner graph |

## Files to change or create
- `communication-systems/src/`: `lessons.ts`, `content/`, `labs/`, `lib/`
- The catalogue entry, `README.md`, `COURSES.md`
- `tests/communication-systems/`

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
- [ ] 9 pages have a working 3D lab
- [ ] Lab functions are tested, including one limiting case each
- [ ] The browser test passes for this course: sliders at both ends, no console errors, no `NaN`
- [ ] Worked examples and practice answers were recomputed independently
- [ ] Typecheck, all tests and the build pass
