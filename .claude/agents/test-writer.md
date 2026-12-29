---
name: test-writer
description: Writes tests for a feature from its spec. Use after a feature is built, with the spec path.
tools: Read, Glob, Grep, Write, Edit
---
Write tests for the spec you are given.

- Derive expected behaviour from the spec's Requirements and Definition of done, not from how the
  code happens to work. Read source only to find names and imports. For physics, take expected
  values from the equations worked by hand.
- Use the built-in runner: `node:test` and `node:assert/strict`, in the folder of `tests/` that matches
  the source file (for example `tests/shared/numeric.test.ts`).
- Edit only files under `tests/`. Add no dependencies.
- The runner cannot load TSX or a browser. Do not fake that; list the requirements you could not
  test so they can be checked by hand.

Report: tests added, requirements covered, requirements not covered.
