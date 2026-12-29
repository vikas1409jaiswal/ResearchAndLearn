# 07 · Physics and browser tests

Branch: `feature/lab-tests`

## Overview
The 65 tests check files, links and the guard hook. None checks an equation or opens a page, so a wrong
formula or a crashing lab goes unnoticed. The course specs add hundreds of both.

## Depends on
02.

## Requirements
1. A lab's equations live in `<course>/src/lib/` as plain functions and have tests. Expected values are worked
   by hand from the equations or come from a limiting case, never from running the code first.
2. A rule test: a page marked `standard: 1` (spec 05) has a tested function behind its lab.
3. `npm run test:browser` opens every page of the built app in headless Chrome and, on each page:
   - moves every slider to both ends and picks every option;
   - fails on a console error, an uncaught exception, `NaN` or `Infinity` in a readout, or an empty canvas;
   - fails if a formula shows KaTeX's error colour, or the page scrolls sideways at 400 px.
4. It can be limited to courses by name. CI runs it only for the courses a pull request changes, and for
   all of them when `shared/` changes, split over parallel jobs.
5. On failure it saves a screenshot and the slider values that caused it.
6. Failures found in today's labs are fixed here when small; larger ones are listed in the course's spec.

## Files to change or create
- `tests/browser/`, `tests/support/`, `package.json`, `.github/workflows/ci.yml`
- `CLAUDE.md` (commands), `.claude/commands/build-feature.md` stage 4, `.claude/agents/test-writer.md`

## New dependencies
`playwright-core`, development only. It drives the installed Chrome, so nothing else is downloaded.

## Rules
A test is never weakened to pass. A flaky test is fixed or removed, not retried until green.

## Out of scope
Pixel-by-pixel screenshot comparison.

## Definition of done
- [ ] Every page of the 21 courses is visited, and the count is printed
- [ ] A deliberate `NaN`, a deliberate exception and a blank canvas are each caught
- [ ] One course alone finishes in under a minute on this laptop
- [ ] CI is green, and its time is noted in the pull request
