# 10 · Speed, accessibility and offline use

Branch: `feature/speed-and-access`

## Overview
Every page of a course downloads three.js: each `main.tsx` imports it only to set the up direction, although few
labs are 3D, and the shared lab frame imports the 3D view even for 2D labs. Measured before this work, compressed
script before the lab: home page 81 kB, lessons 289 to 316 kB. Each course also
loads the text of all its lessons at once, which gets worse as lessons grow.

## Depends on
06, 08.

## Requirements
1. three.js loads only when a 3D lab comes near the screen. The up direction is set inside the 3D kit.
2. Lesson text loads per lesson, and the next lesson is fetched in advance.
3. Limits, checked by a test on the build: 150 kB of compressed script for the home page and 250 kB for a
   lesson before its lab. The plan measures first; if a limit is unrealistic, it proposes another with the numbers.
4. Accessibility, WCAG 2.2 AA: contrast, visible focus, landmarks, skip link, labelled controls, and slider
   values read with their units. Each lab has a text description of what it shows, built from its
   title, subtitle and controls unless the lab gives its own.
5. Opened pages work offline. A new version is offered, not forced in the middle of a lesson.
6. Lessons print cleanly: derivations open, the lab replaced by a still picture, no menus. A lab is loaded when
   it comes near the screen, so a lesson has a "Print" button that loads it first.

## Files to change or create
- `*/src/main.tsx`, `shared/src/CourseApp.tsx`, `shared/src/components/`, `shared/src/styles.css`
- `vite.config.mjs`, `sw.js`, `tests/project/build-size.test.ts`, `tools/new-course.cjs`

## New dependencies
None.

## Rules
The offline cache never holds an old page beside new scripts.

## Out of scope
Translation. Native mobile apps.

## Definition of done
- [x] A lesson without a 3D lab makes no request for three.js
- [ ] The size test passes in CI (passes locally; CI not yet run)
- [x] One lesson of each branch can be read and its lab used with the keyboard alone
- [x] With the network off, a visited lesson reloads with its lab
- [x] A printed lesson shows every derivation
