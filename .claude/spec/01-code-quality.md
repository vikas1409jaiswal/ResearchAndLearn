# 01 · Code quality baseline

Branch: `feature/code-quality`

## Overview
Make the code readable before changing it. Today 1,762 of the 13,922 lines in `*/src/labs/` are longer
than 200 characters and the longest is 744. There is no formatter, and only `robotics-lab/` has a lint file.

## Depends on
Nothing.

## Requirements
1. Prettier formats every `.ts`, `.tsx`, `.mjs` and `.cjs` file with one root config: 110 columns, no
   semicolons, single quotes, as the code is written now.
2. Lesson text (`*/src/content/*.html`) is not formatted: reflowing it can change formulas.
3. Oxlint runs on the whole repository with the React hooks rule and `no-explicit-any` as errors.
4. The 32 uses of `any` in the courses and `shared/` get real types.
5. `npm run lint` and `npm run format:check` exist and run in CI next to typecheck, test and build.
6. Formatting is one commit with no other change; fixes come in later commits.
7. `.gitattributes` sets line endings to LF: files are mixed CRLF and LF today.

## Files to change or create
- `.prettierrc.json`, `.prettierignore`, `.oxlintrc.json`, `.gitattributes`
- `package.json`, `.github/workflows/ci.yml`; `robotics-lab/.oxlintrc.json` is removed
- Every source file (formatting only)

## New dependencies
`prettier` and `oxlint`, both development only.

## Rules
- No behaviour change.
- `robotics-docs/` is left alone.
- `lessons.ts` keeps `title`, `subtitle` and `branch` single-quoted until spec 03 is merged.

## Out of scope
Moving or merging code (spec 02).

## Definition of done
- [ ] `npm run lint` and `npm run format:check` pass locally and in CI
- [ ] No `any` left outside a commented exception
- [ ] The formatting commit builds to the same page list, and all existing tests pass
- [ ] One lab of each course opens without console errors
