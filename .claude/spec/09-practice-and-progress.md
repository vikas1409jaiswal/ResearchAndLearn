# 09 · Practice problems, tests and progress

Branch: `feature/practice-and-progress`

## Overview
Each course has one quiz of 12 to 46 multiple-choice questions and nothing that trains calculation. This spec adds
numeric problems with new numbers each time, two more question types, timed tests, revision, progress per lesson
and a printable formula sheet. The kit goes in `shared/`; Heat Transfer is the one course that uses all of it.

## Depends on
05, 07 (merged). Builds on the visit record and theme of 08.

## Requirements

### Numeric problems
1. A problem has a permanent id, the id of its lesson, a statement, a range and step for each value, a solving
   function, the unit of the answer, a tolerance (2 % unless stated) and solution steps written with the drawn values.
2. The student types a number and a unit. Any unit of the same dimension is accepted: `1.5 kN` and `1500 N` are both
   right. A unit of another dimension, or a missing one, is pointed out and the answer is not yet marked. A
   dimensionless answer needs no unit.
3. A problem may list known mistakes (for example a missed factor of 2), each a function and a hint. A wrong answer
   that matches one shows its hint.
4. "New numbers" draws again. The solution is shown after an answer, or when asked for, which counts as wrong.

### Question types and test
5. Single choice, several choices (right only when exactly the right set is chosen), numeric, and "put the steps of
   the proof in order" (move steps up and down, by mouse or keyboard).
6. Course test: the student chooses lessons, number of questions and minutes. Marking follows GATE: each question is
   worth 1 or 2 marks; a wrong single choice loses a third of its marks; the other types lose nothing and give no
   part marks; unanswered gives 0.
7. A running test survives leaving the page or closing the browser. The clock keeps running; when time is up the
   test is submitted with the answers given. The review shows each question, the answer given, the right answer, the
   solution and the marks. One test per course at a time; the student can abandon it.

### Revision and progress
8. Every marked answer is recorded against its question and lesson. A question answered wrong is due again a day
   later; each right answer given when it is due moves it to 3, 7, 14 and then 30 days (an earlier one changes no
   date). A wrong answer starts again. The revision page offers the due questions, oldest first, and says when the
   next one is due.
9. Per lesson: **read** (the lesson was opened), **lab used** (a control of its lab was operated), **problems
   solved** (different problems answered right at least once) and **mastery** (share of right answers in the last 10
   on that lesson). The progress page lists these for every lesson of the course.
10. Old quiz scores are kept where they are and still count. They are per topic, not per lesson, so the progress page
    shows them by topic; they are not divided among lessons. The home page's mastery includes old and new results.
11. The home page can export all progress of all courses to one file and import it. Import asks first, then replaces
    what is stored. A file that is not such an export, is damaged or is too new is refused with a message and nothing
    changes.

### Formula sheet
12. A lesson marks a key result with `class="key"` and a `data-label`. The formula sheet lists the marked results of
    the course by lesson, with a link to each lesson, and prints cleanly in light colours.

### Heat Transfer (pilot)
13. 20 numeric problems, at least one for each of its 13 lessons; at least 6 several-choice and 3 step-order
    questions; the 26 quiz questions tagged with their lesson; key results marked in every lesson.
14. New pages "Course test", "Revision", "Progress" and "Formula sheet" under "Test yourself", and a "Practice this
    lesson" block with its numeric problems at the end of each lesson. The new pages get no lesson number.

## Files to change or create
- `shared/src/practice/` (types, units, marking, test, revision, their components), `shared/src/progress.ts`
  (records, export and import)
- `shared/src/quiz.tsx`, `visits.ts`, `course.ts` (which pages have numbers), `components/{Lesson,Lab}.tsx`,
  `styles.css`; `home/src/` (export and import)
- `heat-transfer/src/practice.ts`, `lessons.ts`, `content/`, `labs/`
- `tests/shared/practice/`, `tests/heat-transfer/`, `tests/browser/visit.ts`
- `.claude/spec/LESSON-STANDARD.md` (the `key` markup)

## New dependencies
None.

## Rules
- Everything stays in the browser's local storage. Nothing is sent anywhere.
- Every solving function is tested over its whole range of values.
- Stored data carries a version; broken or missing storage never breaks a page.
- An imported file is data only: it is checked field by field and never run or shown as HTML.

## Out of scope
Accounts, leaderboards, marking of written answers, syncing between computers, and practice content for courses
other than Heat Transfer (the others keep their quiz as it is).

## Definition of done
- [x] 1,000 random draws of each pilot problem give a finite answer with its own solution marked right
- [x] Unit conversion is tested, including wrong dimensions
- [x] Each of the four question types can be answered with the keyboard and is marked correctly
- [x] A timed test can be taken, left, resumed and reviewed, and is submitted when time runs out
- [x] A wrong answer comes back for revision on the next day, and later at the longer intervals
- [x] The progress page shows read, lab used, problems solved and mastery for each lesson
- [x] Scores saved by today's app appear after the change
- [x] Export followed by import restores the same progress; a bad file changes nothing
- [x] The formula sheet lists every marked result and prints without menus or buttons
- [x] The new pages have no number, and the other courses' quizzes work as before
- [x] Every changed page fits a screen 400 px wide
