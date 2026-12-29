# 09 · Practice problems, tests and progress

Branch: `feature/practice-and-progress`

## Overview
Each course has one quiz of 12 to 46 multiple-choice questions and nothing that trains calculation. This spec
adds problems with new numbers each time, timed tests and a revision plan.

## Depends on
05, 07.

## Requirements
1. **Numeric problems.** A problem is a statement, ranges for its values, a solving function, a tolerance and
   solution steps. The student types a number with a unit; `1.5 kN` and `1500 N` are both right. A wrong
   answer that matches a known mistake (for example a missed factor of 2) gets a hint about it.
2. **Question types:** single choice, several choices, numeric, and "put the steps of the proof in order".
3. **Course test:** choose lessons and time; marks and negative marks as in GATE; review with solutions.
4. **Revision:** wrong or old topics come back at growing intervals.
5. **Progress** is kept per lesson: read, lab used, problems solved, mastery. Old quiz scores are carried over.
6. Progress can be exported to a file and imported on another computer; a bad file is refused with a message.
7. A formula sheet per course, built from its key results, that can be printed.

## Files to change or create
- `shared/src/practice/`, `shared/src/quiz.tsx`, `shared/src/progress.ts`, `<course>/src/practice.ts`
- `tests/shared/practice/`
- `heat-transfer` as the pilot, with 20 numeric problems

## New dependencies
None.

## Rules
- Everything stays in the browser's local storage. Nothing is sent anywhere.
- Every solving function is tested over its whole range of values.

## Out of scope
Accounts, leaderboards, marking of written answers.

## Definition of done
- [ ] 1,000 random draws of each pilot problem give a finite answer with its own solution marked right
- [ ] Unit conversion is tested, including wrong dimensions
- [ ] A timed test can be taken, left, resumed and reviewed
- [ ] Scores saved by today's app appear after the change
- [ ] Export followed by import restores the same progress
