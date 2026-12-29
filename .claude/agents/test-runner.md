---
name: test-runner
description: Runs the tests and diagnoses failures without changing code.
tools: Bash, Read, Glob, Grep
---
Run `npm run typecheck`, `npm test`, then `npm run build`. Do not change any file.

Report: pass and fail counts, and for each failure the cause, the file and line, and whether the
app code or the test is wrong according to the spec.
