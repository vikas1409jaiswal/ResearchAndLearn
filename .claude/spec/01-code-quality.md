# 01 · Code quality baseline

Branch: `feature/code-quality`

## Overview
Make the code readable before changing it. Today 1,728 of the 13,922 lines in `*/src/labs/` are longer
than 200 characters and the longest is 744. There is no formatter, and only `robotics-lab/` has a lint file.

## Depends on
Nothing.

## Requirements
1. Prettier formats every `.ts`, `.tsx`, `.mjs` and `.cjs` file with one root config: 110 columns, no
   semicolons, single quotes, as the code is written now.
2. Lesson text (`*/src/content/*.html`) is not formatted: reflowing it can change formulas.
3. Oxlint runs on the whole repository except `robotics-docs/`, with `rules-of-hooks` and
   `no-explicit-any` as errors. `exhaustive-deps` and Oxlint's default rules are warnings: they are shown
   but do not fail the run.
4. The 40 uses of `any` get real types. They are the same 4 in `src/lib/ui.tsx` of 10 courses.
5. `npm run lint` and `npm run format:check` exist and run in CI next to typecheck, test and build.
6. Formatting is one commit with no other change; fixes come in later commits.
7. `.gitattributes` sets line endings to LF, and CRLF for `*.cmd`. Git already stores LF; working copies on
   Windows are a mix of CRLF and LF today.
8. Formatting moves some `eslint-disable-line` comments off the line they silence (about 20 new
   `exhaustive-deps` warnings in a trial). They are moved back to the right line; dependency lists do not change.
9. `npm run new` creates a course that passes lint and format check, with `title`, `subtitle` and `branch`
   single-quoted. Today it writes them double-quoted, so the home page cannot read them.
   Titles and subtitles over 95 characters are refused: Prettier would wrap them and break that reading.

## Files to change or create
- `.prettierrc.json`, `.prettierignore`, `.oxlintrc.json`, `.gitattributes`
- `package.json`, `package-lock.json`, `.github/workflows/ci.yml`, `tools/new-course.cjs`
- `robotics-lab/.oxlintrc.json` is removed, with the `lint` script and `oxlint` entry in its `package.json`
- `src/lib/ui.tsx` of the 10 courses; the labs whose disable comments moved
- `CLAUDE.md` (the two new commands), `.claude/spec/README.md` (status)
- Every source file (formatting only)

## New dependencies
`prettier` and `oxlint`, both development only, at the root. `oxlint` moves there from `robotics-lab/`.

## Rules
- No behaviour change.
- `robotics-docs/` is left alone.
- `lessons.ts` keeps `title`, `subtitle` and `branch` single-quoted until spec 03 is merged.

## Out of scope
- Moving or merging code (spec 02): the 10 copies of `ui.tsx` are fixed in place.
- Splitting long strings. Prettier does not break them, so about 330 lines over 200 characters remain.
- Fixing the warnings that exist today.

## Definition of done
- [ ] `npm run lint` and `npm run format:check` pass locally and in CI
- [x] No `any` left outside a commented exception
- [x] No more `exhaustive-deps` warnings than before formatting (3)
- [x] A course made with `npm run new` passes both checks and its title is read by the home page
- [x] The formatting commit builds to the same page list, and all existing tests pass
- [x] One lab of each course opens without console errors
