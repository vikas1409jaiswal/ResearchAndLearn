# 02 · One shared kit

Branch: `feature/shared-kit`

## Overview
Remove copied code, and fix two defects the copies hide.

What is copied today:
- `lib/vals.ts`: byte-identical in 16 courses; a second version is identical in 4 more.
- `lib/ui.tsx`: byte-identical in 10 courses.
- `lib/cx.ts`: identical in 2 courses, and overlaps `shared/src/numeric.ts`.
- `robotics-lab/src/App.tsx`: a second app shell beside `shared/src/CourseApp.tsx`.

## Depends on
01.

## Requirements
1. `useVals`, `fmt` and `lin` move to `shared/src/vals.ts`; the plot grid moves to `shared/src/draw.ts`; the
   slider helper moves to `shared/src/components/Controls.tsx`. The course copies are deleted.
2. Where two versions differ, the difference is listed in the plan and settled there, not silently.
3. **Defect: sliders without a definition.** The copied `Sl` helper passes the name as the definition, so
   352 sliders in 10 courses show the same words twice. `def` becomes a required, separate property, and
   each of these sliders gets a real definition.
4. **Defect: menu on small screens.** In `CourseApp.tsx` the sidebar's own `open` state is never set, so
   the ☰ button does not open the menu below 980 px in the 20 courses that use it. It must open, close
   on a link, close on Escape, and report its state with `aria-expanded`.
5. `CourseApp` is split into `Lesson`, `Sidebar` and `Shell`, none defined inside another component.
6. `robotics-lab` uses `CourseApp` and the shared components. Its glossary, progress page and labs stay.
7. Complex-number helpers have one home: `shared/src/numeric.ts`.
8. Per-course `vite.config.ts` files are removed once the plan confirms nothing uses them;
   `tools/new-course.cjs` stops creating them.
9. Page addresses and saved progress (`rlab.<course>.progress.v1`) keep working.

## Files to change or create
- `shared/src/`: `vals.ts`, `draw.ts`, `numeric.ts`, `CourseApp.tsx`, `components/`
- `*/src/lib/`, imports in `*/src/labs/`, `robotics-lab/src/App.tsx`, `tools/new-course.cjs`
- `CLAUDE.md`: drop the line that says robotics has its own app shell
- `tests/shared/`: tests for `vals.ts`, `numeric.ts` and `circuit.ts`

## New dependencies
None.

## Rules
A course imports no other course. `shared/` imports no course.

## Out of scope
New 3D parts (spec 06). New labs.

## Definition of done
- [ ] No two files under `*/src/lib/` have the same content (checked by a test)
- [ ] A test fails when a slider's definition is missing or equals its name
- [ ] At 400 px width the menu opens and closes in a shared-shell course and in robotics
- [ ] Scores saved before the change still appear after it
- [ ] Typecheck, tests and build pass
