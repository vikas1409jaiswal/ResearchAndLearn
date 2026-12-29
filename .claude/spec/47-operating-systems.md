# 47 · Operating Systems

Branch: `feature/course-operating-systems`

## Overview
A new course for Computer Science: 12 lessons in 3 groups, 8 of them with a 3D lab. It is needed by: Distributed Systems & Cloud.

Reference: Silberschatz, Galvin & Gagne, Operating System Concepts.

## Depends on
- To build: specs 01 to 07.
- For the student (listed in the catalogue, not needed to build): [Computer Organisation & Architecture](46-computer-architecture.md), [Programming & Data Structures](43-programming-data-structures.md).

## Requirements
1. The lessons are exactly those below, in this order and in these groups.
2. Every lesson meets [LESSON-STANDARD.md](LESSON-STANDARD.md) and is marked `standard: 1`. Rows that say "no derivation" are exempt.
3. "Derive or prove" is the minimum. Items marked "stated" or "outlined" need the idea and a citation, not a full proof.
4. The lab column gives the type and subject. Controls and readouts are set in the plan.
5. The course ends with a concept quiz of at least three questions per lesson, and the overview page gives the road map and the key results.

## Lessons

### A · Processes

| Page | Lesson | Derive or prove | Lab |
|---|---|---|---|
| new | Kernel, processes and system calls | context-switch cost; process states | 3D: address spaces and mode switch |
| new | CPU scheduling | SJF is optimal for mean waiting time, with proof; round robin; MLFQ | 2D: Gantt chart |
| new | Threads and synchronisation | critical-section conditions; Peterson's algorithm, with proof | 3D: interleavings as paths |
| new | Semaphores and monitors | bounded buffer, readers–writers and philosophers | 3D: dining philosophers |
| new | Deadlock | Coffman conditions; Banker's algorithm safety, with proof | 3D: resource-allocation graph |

### B · Memory

| Page | Lesson | Derive or prove | Lab |
|---|---|---|---|
| new | Paging and segmentation | effective access time; fragmentation | 3D: address translation |
| new | Page replacement | Belady's anomaly; optimality of OPT; LRU inclusion property | 2D: fault counter |
| new | Thrashing and working sets | locality model; working-set size | 2D: utilisation against load |

### C · Storage and protection

| Page | Lesson | Derive or prove | Lab |
|---|---|---|---|
| new | File systems | inode reach; journaling and crash consistency | 3D: blocks on disk |
| new | Disk scheduling | seek comparison of SSTF, SCAN and C-LOOK | 3D: moving head |
| new | Virtualisation and containers | Popek–Goldberg condition; nested paging | 3D: layers of a host |
| new | Protection | access matrix; safety is undecidable (HRU, stated) | 2D: permission explorer |

## Files to change or create
- `operating-systems/` made with `npm run new`: `src/lessons.ts`, `src/content/`, `src/labs/`, `src/lib/`
- The catalogue entry, `package.json` (workspace), `README.md`, `COURSES.md`
- `tests/operating-systems/`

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
- [ ] 8 pages have a working 3D lab
- [ ] Lab functions are tested, including one limiting case each
- [ ] The browser test passes for this course: sliders at both ends, no console errors, no `NaN`
- [ ] Worked examples and practice answers were recomputed independently
- [ ] Typecheck, all tests and the build pass
