# Plan 10 · Speed, accessibility and offline use

Spec: `.claude/spec/10-performance-and-accessibility.md`

## Measured before (gzip, before the lab)
Home page 81 kB. Heat Transfer 289 kB, Digital Electronics 300 kB, Robotics 316 kB; 197 kB of each is the shared
course chunk, which holds three.js. The limits of the spec (150 and 250 kB) stay.

## Steps
| # | Step | Files | Checked by |
|---|---|---|---|
| 1 | Take three.js out of `main.tsx`; the 3D kit sets the up direction and the lab frame loads the 3D view lazily; a lab is loaded when it comes near the screen | `*/src/main.tsx`, `three/Scene.tsx`, `components/{Lab,Lesson}.tsx`, `tools/new-course.cjs` | size test |
| 2 | Lesson text per lesson, the next one fetched in advance | `*/src/lessons.ts`, `components/Lesson.tsx`, `practice/FormulaSheet.tsx` | existing tests, browser test |
| 3 | Size test on a build held in memory | `tests/project/build-size.test.ts` | itself |
| 4 | Skip link, focus, landmarks, slider values with units, lab descriptions, contrast | `components/`, `styles.css`, `home/` | browser test (every control has a name), contrast script, keyboard by hand |
| 5 | Offline: a worker written by the build; a new version is offered | `sw.js`, `vite.config.mjs`, `shared/src/offline.ts` | unit test of the built worker, browser with the network off |
| 6 | Printing | `shared/src/print.ts`, `styles.css` | browser in print view |

## Main risk
The offline cache showing an old page beside new scripts. The worker keeps the pages of one build together in a cache
named after that build, script file names carry their content's hash, and a new worker waits until the student accepts.
