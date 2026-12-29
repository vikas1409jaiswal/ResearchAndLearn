# 55 · Cryptography & Information Security

Branch: `feature/course-information-security`

## Overview
A new course for Computer Science: 12 lessons in 3 groups, 7 of them with a 3D lab.

Reference: Stallings, Cryptography and Network Security; Katz & Lindell, Introduction to Modern Cryptography.

## Depends on
- To build: specs 01 to 07.
- For the student (listed in the catalogue, not needed to build): [Discrete Mathematics](44-discrete-mathematics.md), [Computer Networks](49-computer-networks.md).

## Requirements
1. The lessons are exactly those below, in this order and in these groups.
2. Every lesson meets [LESSON-STANDARD.md](LESSON-STANDARD.md) and is marked `standard: 1`. Rows that say "no derivation" are exempt.
3. "Derive or prove" is the minimum. Items marked "stated" or "outlined" need the idea and a citation, not a full proof.
4. The lab column gives the type and subject. Controls and readouts are set in the plan.
5. The course ends with a concept quiz of at least three questions per lesson, and the overview page gives the road map and the key results.

## Lessons

### A · Symmetric cryptography

| Page | Lesson | Derive or prove | Lab |
|---|---|---|---|
| new | Secrecy | Shannon's perfect-secrecy theorem; computational security | 2D: key-reuse demonstration |
| new | Block ciphers and AES | arithmetic in GF(2⁸); S-box; avalanche | 3D: AES state through its rounds |
| new | Modes and authentication | CPA security of CTR, outlined; why ECB leaks; GCM | 2D: mode comparison |
| new | Hash functions | birthday bound; Merkle–Damgård theorem; HMAC | 3D: Merkle tree |

### B · Public-key cryptography

| Page | Lesson | Derive or prove | Lab |
|---|---|---|---|
| new | RSA | correctness by Euler's theorem; why padding is needed | 2D: worked key generation |
| new | Diffie–Hellman and discrete logarithms | hardness assumptions; man in the middle | 3D: cyclic group walk |
| new | Elliptic curves | group law, with derivation; ECDSA | 3D: points on a curve and on a torus |
| new | Signatures and certificates | unforgeability; chain of trust | 3D: trust tree |
| new | Post-quantum cryptography | learning with errors | 3D: lattice and nearest-vector problem |

### C · Systems security

| Page | Lesson | Derive or prove | Lab |
|---|---|---|---|
| new | Authentication and access control | password entropy and salting; Bell–LaPadula and Biba | 2D: policy explorer |
| new | Software security | memory-safety errors and their defences, conceptually | 3D: stack frame with canary |
| new | Web security | injection, XSS and CSRF: cause and fix | 2D: request inspector |

## Files to change or create
- `information-security/` made with `npm run new`: `src/lessons.ts`, `src/content/`, `src/labs/`, `src/lib/`
- The catalogue entry, `package.json` (workspace), `README.md`, `COURSES.md`
- `tests/information-security/`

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
