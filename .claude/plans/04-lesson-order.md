# Plan 04 · Put every lesson in learning order

Spec: `../spec/04-lesson-order.md` · Branch: `feature/lesson-order`

## Choices

| Question | Choice | Why |
|---|---|---|
| Where a number comes from | `lessonNumbers(groups)` in `shared/src/course.ts` counts the pages in order | One function serves the menu, Previous/Next, the road map and every reference |
| Which pages have no number | The overview, the page titled "Concept quiz" and `progress` | The rule `countLessons` already uses for the home page. A test compares the two |
| How a number looks | `7 · Fins`, without a leading zero | An address such as `#/02` keeps its zero, so the two are not mistaken for each other |
| A reference in lesson text | `{{lesson:07}}`, or `{{Lesson:07}}` at the start of a sentence. It becomes `<a href="#/07">lesson 2</a>` | Same style as `{{title}}`, and readable in the HTML file |
| A reference in a lab | `<LessonLink id="07" />`, which gets the page list from a React context set in `Shell.tsx` | No lab has to import `lessons.ts`, which would be a circular import |
| An unknown id in a reference | The build does not check it; a test does. The page shows "lesson ?" | One typing error must not leave a student with an empty page |
| Road map | `{{roadmap}}` in the overview text: a heading per group, then a numbered list | It keeps its place between the introduction and the core equations |
| Order of quiz topics | Written in order in each quiz; a test checks it | The list stays readable, and a component that sorts would hide mistakes |

## Steps

### 1. Record the present state
Files: `tests/support/lessonOrder.ts` (new). Outside the repository: a build of `main`.
- A temporary script lists every page id, title, subtitle, content file and lab of `main`, and every lesson reference
  with the id it means.
- `lessonOrder.ts` holds the approved order per course, taken from the tables in the spec.
- Check: 21 courses, 349 pages and 21 overviews; the ids equal those in `main`.

### 2. Shared code
Files: `shared/src/course.ts`, `shared/src/courseText.ts` (new), `shared/src/components/LessonLink.tsx` (new),
`Shell.tsx`, `Sidebar.tsx`, `Lesson.tsx`, `shared/src/styles.css`.
- `course.ts` gets `lessonNumbers` and loses `numbered`.
- `courseText.ts` fills in `{{roadmap}}`, `{{lesson:id}}` and `{{Lesson:id}}`. It is plain text in, text out, so that
  Node can test it. Titles and subtitles are escaped.
- The menu, Previous/Next and `LessonLink` show the number from `lessonNumbers`.
- Check: typecheck.

### 3. Page lists
Files: `src/lessons.ts` of all 21 courses.
- A temporary script rewrites only `groups`, from the tables in the spec. Titles lose their number; ids, subtitles,
  labs and content stay as they are. "Concept Quiz" in Robotics becomes "Concept quiz".
- Check, by script: against step 1, only order, groups and numbers differ.

### 4. References and overviews
Files: `src/content/*.html` with a reference; `home.0.html` of all courses; `robotics-lab/src/content/home.1.html`;
`L10Mesh`, `L14Fsm`, `L24ShiftReg`, `L21Manning`, `L18IkChallenge`, `L29JointServo`, `L36VelocityProp`;
`robotics-lab/src/labs/Progress.tsx`, `robotics-lab/src/lib/presets.ts` and the three labs that show its descriptions.
- A script replaces the 35 references in the text and the old road maps. The labs are changed by hand.
- A preset keeps its description as text and gets an optional `lesson`; the three labs show the link after it.
- The ten contradicting outlines and the outdated "can be added later" statements are corrected by hand. The rest of
  each introduction stays. The four cards on the Robotics overview are removed.
- Check: a search finds no typed lesson number; every reference has the same target as in step 1.

### 5. Quiz topics
Files: the quiz lab of 20 courses, `robotics-lab/src/lib/progress.ts`.
- Topics are sorted by the place of the lesson they link to. Topic ids stay, because saved scores use them.
- "Torsion" in Strength of Materials links to `08`.
- Check, by script: the same topic ids as before; only that one link differs.

### 6. Tools and documents
Files: `tools/content-lib.cjs`, `tools/new-course.cjs`, `CLAUDE.md`, `.claude/spec/README.md`.
- A new course starts with `{{roadmap}}` in its overview. `home()` in `content-lib.cjs` writes it too and no longer
  takes a list.
- `CLAUDE.md` says how to refer to a lesson. The status of spec 04 becomes "merged" in the pull request itself.
- Check: `npm run new` in a temporary copy.

### 7. Tests
Files: `tests/project/lesson-order.test.ts` (new), `tests/shared/courseText.test.ts` (new), `structure.test.ts`,
`new-course.test.ts`.
- Written by the `test-writer` from the spec: the order is kept and new pages are allowed between; no typed numbers, no
  "Textbook extras" group, no plain "lesson NN"; every reference has a target; quiz topics are in order; the last
  number equals the count on the home page.
- Each rule is also tried on a deliberately wrong example, so that the test is known to fail when it should.

### 8. Full check
- Typecheck, tests, lint, format check and build, side by side.
- In headless Chrome, driven by a script outside the repository, with courses in parallel: open all 370 pages of the
  old and the new build. Each address has the same heading, text and lab as before, apart from the changes in the spec.
- On every page the number in the menu, the road map and Previous/Next agree. Every reference is followed.
- The sliders of the changed labs go to both ends without a console error.
- Look at overviews at full width and at 400 px. A quiz score saved with the old build is still shown.

## Main risk
A reference that points to the wrong lesson, because old numbers and new numbers look alike. References are therefore
converted once, by id, before anyone reads a new number, and steps 4 and 8 compare each target with step 1. In courses
where old titles disagreed with ids (Thermodynamics, Control Systems, Signals & Systems) each reference would need
reading by hand; the search found none there.
