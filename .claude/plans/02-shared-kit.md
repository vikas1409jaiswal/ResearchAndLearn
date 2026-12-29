# Plan 02 · One shared kit

Spec: `../spec/02-shared-kit.md` · Branch: `feature/shared-kit`

The pull request is squashed into one commit on `main`. On the branch, the mechanical moves (steps 2, 3 and 6)
and the 352 definitions (step 4) are separate commits, so that each can be reviewed alone.

## Where versions differ, and what is kept

| Code | Difference | Kept |
|---|---|---|
| `lib/vals.ts` | Four courses have no `lin` | The version with `lin` |
| `useVals` | Robotics also returns `setV` as a third value | The robotics version. Code that takes two values is not affected |
| `useRaf` | Robotics also passes the elapsed time; both limit `dt` to 0.1 s | The robotics version. A callback that takes only `dt` is not affected |
| `div` and `cdiv` | `cdiv` replaces a zero divisor by 1e-30; `div` gives `NaN` or infinity | `cdiv`. The results differ only for a zero divisor. The five labs that change are opened at such values (step 7) |
| Other names in `cx.ts` | `add`, `mul`, `abs`, `arg` are `cadd`, `cmul`, `cabs`, `carg` in `numeric.ts`; `par` and `polar` are missing there | The `numeric.ts` names, plus new `cpar` and `cpolar` |
| `Curve` in `ui.tsx` | The one in `draw.ts` also has `dash` | The one in `draw.ts`. `plots` passes `dash` on |
| Menu entries | Robotics shows "04 · " before a title when the id has two characters | An optional `numbered` setting in `CourseConfig`, set only by robotics. Spec 04 replaces it |
| Page without a lab | Robotics shows "Page not found"; the shared shell shows the text | The shared shell. Every robotics page has a lab |
| Loading text | "Loading 3D lab…" and "Loading lab…" | "Loading lab…" |

The private `fmt` in `draw.ts` formats axis ticks and is a different function. It stays private and is renamed
`tick`, so that `fmt` means one thing.

## Steps

### 1. Record the state before
Files: none (output goes to a temporary folder outside the repository).
- Save the typecheck, test, lint and build results of `main`, and keep its `dist/`.
- Write a temporary browser script that drives the installed Chrome through its debugging port, with no new
  dependency. It opens each page, moves every slider to both ends and records console errors, uncaught
  exceptions, `NaN` or infinity in readouts, and the readout text. It is not committed; spec 07 adds the real one.
- Courses run in parallel in a few browsers, so that a full run is short without overloading the computer.
- Run it on the old `dist/`. This is the reference for step 7.

### 2. Move the helpers
Files: `shared/src/vals.ts` (new), `shared/src/draw.ts`, `shared/src/numeric.ts`,
`shared/src/components/Controls.tsx`; imports in `*/src/labs/`; deleted: `lib/vals.ts` (20), `lib/ui.tsx` (10),
`lib/cx.ts` (2), `fluid-mechanics/src/lib/hooks.ts`.
- `useVals`, `useRaf`, `fmt` and `lin` go to `vals.ts`; `plots` and `PlotSpec` to `draw.ts`; `Sl` to
  `Controls.tsx`; `cpar` and `cpolar` to `numeric.ts`.
- Imports are changed by a temporary script. The five labs that use `cx.ts` are changed by hand.
- `robotics-lab/src/lib/hooks.ts` keeps only `usePresetArm`.
- Check: typecheck; a search finds no import of a deleted file.

### 3. Make definitions required
Files: `shared/src/components/Controls.tsx`.
- `Sl` takes a required `def`.
- `Slider` accepts either both `name` and `def`, or neither, in which case the glossary supplies them. One without
  the other is a type error.
- Check: typecheck now lists exactly the 352 `Sl` uses, and nothing else.

### 4. Write the 352 definitions
Files: labs in communication-systems (21), electromagnetics (42), heat-transfer (29), ic-engines-refrigeration (37),
machine-design (38), manufacturing-processes (40), microprocessors (33), power-electronics (39),
power-systems (39) and theory-of-machines (34).
- Each lab is read first. The definition says what the quantity is in that lab and, where it helps, what
  changing it does. One or two short sentences, plain text, because the tooltip does not typeset formulas.
- Written from general textbook knowledge, with no text copied from a book.
- Check, after each course: typecheck; no definition is missing, equals its name or is used for two different
  quantities. Then the list of symbol, name, unit and definition is read through once for wrong engineering.

### 5. Split the shell and fix the menu
Files: `shared/src/CourseApp.tsx`, `shared/src/components/Lesson.tsx`, `Sidebar.tsx` and `Shell.tsx` (new),
`shared/src/styles.css`.
- `CourseApp` only puts the three together. `lazy`, `Page`, `Group` and `CourseConfig` are still exported from it.
- `Shell` owns `open` and passes it to `Sidebar`. The button gets `aria-expanded` and `aria-controls`. Escape closes
  the menu and returns focus to the button. A link closes it.
- Below 980 px a closed menu is hidden from the keyboard and screen readers, not only moved off the screen.
- The four overlapping CSS rules for the open menu become one.
- Check: at 400 px in a shared-shell course: open, close by button, link and Escape. At full width nothing changes.

### 6. Move robotics and remove unused files
Files: `robotics-lab/src/App.tsx` and five files in `robotics-lab/src/components/` (deleted; `three.tsx` stays),
`robotics-lab/src/main.tsx`, `robotics-lab/src/lessons.ts`, imports in `robotics-lab/src/labs/`;
`*/vite.config.ts` and `robotics-lab/tsconfig.node.json` (deleted), `robotics-lab/tsconfig.json`,
`*/package.json`, `tools/new-course.cjs`, `CLAUDE.md`.
- `lessons.ts` exports a `cfg` like every other course, with the lab list from `App.tsx`. `main.tsx` registers the
  glossary, which `components/Controls.tsx` does today.
- The home page still takes the robotics title from `vite.config.mjs`; spec 03 changes that.
- Dependencies in the course `package.json` files stay as they are, so `package-lock.json` does not change.
- `robotics-lab/src/lib/progress.ts` is not touched, so its key stays `rlab.progress.v1`.
- Check: `npm run typecheck` still covers 21 courses, `git diff package-lock.json` is empty, and `npm run new`
  makes a course without `vite.config.ts` that passes typecheck, lint and format check.

### 7. Test
Files: `tests/shared/vals.test.ts`, `numeric.test.ts`, `circuit.test.ts`; `tests/project/shared-kit.test.ts`,
`tests/project/code-quality.test.ts`.
- `test-writer` writes the tests from the spec. Slider tests read the code with the parser that Vite exports, so
  no dependency is added. They cover `Sl` and `Slider`, and also run on small wrong examples, to prove they fail.
- In `code-quality.test.ts`, the test that the `ui.tsx` copies are identical goes. The robotics Oxlint test
  reads `scripts.lint`, which must also work when a `package.json` has no scripts.
- `npm run typecheck`, `npm test`, `npm run build`, `npm run lint` and `npm run format:check` pass. Those that do
  not depend on each other run at the same time.
- Run the browser script on the new `dist/` for all 21 courses and compare it with step 1. Every readout must be the
  same, except where the table above explains it.
- By hand, in the browser: the menu at 400 px in one shared-shell course and in robotics; a tooltip in each of the 10
  courses; scores written with the old `dist/` appear in the new one, for a shared-shell course and for robotics.

### 8. Review and ship
As in `/build-feature`: `security-reviewer` and `quality-reviewer`, fixes, pull request, checks. The status in
`.claude/spec/README.md` is updated in the same pull request.

## Main risk
A wrong definition: no test can tell that a sentence is bad engineering. So each one is written with its lab open,
read again as a list in step 4, and `quality-reviewer` is asked to look at them in particular.

Second risk: the import changes touch most labs. Typecheck finds a missing name, and comparing readouts before and
after finds a changed result.
