# 49 · Computer Networks

Branch: `feature/course-computer-networks`

## Overview
A new course for Computer Science: 12 lessons in 4 groups, 7 of them with a 3D lab. It is needed by: Cryptography & Information Security, Distributed Systems & Cloud.

Reference: Kurose & Ross, Computer Networking: A Top-Down Approach; Tanenbaum & Wetherall, Computer Networks.

## Depends on
- To build: specs 01 to 07.
- For the student (listed in the catalogue, not needed to build): [Programming & Data Structures](43-programming-data-structures.md).

## Requirements
1. The lessons are exactly those below, in this order and in these groups.
2. Every lesson meets [LESSON-STANDARD.md](LESSON-STANDARD.md) and is marked `standard: 1`. Rows that say "no derivation" are exempt.
3. "Derive or prove" is the minimum. Items marked "stated" or "outlined" need the idea and a citation, not a full proof.
4. The lab column gives the type and subject. Controls and readouts are set in the plan.
5. The course ends with a concept quiz of at least three questions per lesson, and the overview page gives the road map and the key results.

## Lessons

### A · Foundations

| Page | Lesson | Derive or prove | Lab |
|---|---|---|---|
| new | Layers, delay and throughput | delay components; bandwidth–delay product | 3D: packet passing through layers |
| new | Physical layer | Nyquist and Shannon limits; line codes | 2D: signal on a wire |

### B · Link layer

| Page | Lesson | Derive or prove | Lab |
|---|---|---|---|
| new | Error control | CRC detection properties, with proof; Hamming codes | 2D: polynomial division |
| new | Sliding windows | utilisation; window against sequence space, with proof | 3D: window over time |
| new | Medium access | ALOHA 18.4 % and 36.8 %; CSMA/CD minimum frame; CSMA/CA | 3D: stations sharing a medium |
| new | Switching | learning bridges; spanning tree | 3D: switched network |

### C · Network layer

| Page | Lesson | Derive or prove | Lab |
|---|---|---|---|
| new | IP addressing | CIDR; longest-prefix match; NAT; IPv6 | 3D: prefix tree |
| new | Routing | link state and distance vector; count to infinity; BGP | 3D: routes converging on a network |

### D · Transport and application

| Page | Lesson | Derive or prove | Lab |
|---|---|---|---|
| new | TCP reliability | round-trip estimation; handshake; flow control | 2D: sequence diagram |
| new | Congestion control | AIMD fairness; throughput ∝ 1/(RTT√p); CUBIC and BBR | 3D: competing flows |
| new | DNS, HTTP and the web | caching; HTTP/2 and HTTP/3 multiplexing | 2D: page-load waterfall |
| new | Network security | TLS handshake; IPsec; firewalls | 2D: handshake stepper |

## Files to change or create
- `computer-networks/` made with `npm run new`: `src/lessons.ts`, `src/content/`, `src/labs/`, `src/lib/`
- The catalogue entry, `package.json` (workspace), `README.md`, `COURSES.md`
- `tests/computer-networks/`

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
- [ ] All 12 pages are present in the order above, and the lesson checker passes for each that is not exempt
- [ ] Every item under "Derive or prove" is present, step by step, and was checked by a second reading
- [ ] 7 pages have a working 3D lab
- [ ] Lab functions are tested, including one limiting case each
- [ ] The browser test passes for this course: sliders at both ends, no console errors, no `NaN`
- [ ] Worked examples and practice answers were recomputed independently
- [ ] Typecheck, all tests and the build pass
