# Research & Learn

Interactive B.Tech engineering notes: lessons, worked derivations, playgrounds and quizzes, one course
per folder, served as one app.

## Stack
React (TypeScript, TSX) with Vite, npm workspaces, KaTeX, React Three Fiber for 3D labs. Node 22.12 or newer.

## Layout
- `index.html`, `home/src/`: the home page (cards, learning paths)
- `vite.config.mjs`: the one app that serves every course, and the modules it generates from them
- `catalogue.json`: every course (title, subtitle, home branch, prerequisites, book, live or planned) and the
  study order of each branch
- `<course>/src/`: `lessons.ts` (pages and labs), `content/<id>.0.html` (before the lab) and `<id>.1.html`
  (after), `labs/` (playgrounds), `lib/`
- `shared/src/`: what two or more courses use (app shell, `components/`, `draw.ts`, `numeric.ts`, quiz, `three/` for the parts of 3D labs, shown with their code on `#/kit`, `search/`)
- `tests/`: the same folders as the source, plus `support/`, `project/` (rules of the repository) and `browser/`
- `tools/`: `catalogue.cjs`, `new-course.cjs`, `content-lib.cjs`, `serve.cjs`, `typecheck.cjs`, `lessons.ts`, `site-index.mts`
  (what the home page, lesson links and search know about the courses)
- `.claude/spec/`: one spec per feature; `.claude/plans/`: its plan
- `robotics-docs/`: the old static version; leave it alone

## Commands
- `npm install` (at the root)
- `npm run dev`
- `npm run build` (into `dist/`; `launch.cmd` serves it)
- `npm run typecheck`
- `npm test`
- `npm run test:browser` (needs Chrome; builds, then opens every page and uses its controls), or
  `npm run test:browser -- <course> ...`
- `npm run lint` (errors fail, warnings do not)
- `npm run format` (rewrites the code), `npm run format:check`
- `npm run new -- <slug>` for a planned course; for one that is not in the catalogue,
  `npm run new -- <slug> "<Title>" "<subtitle>" [Mechanical|Electrical|Electronics|"Computer Science"]`
- `npm run lessons` (how many lessons of each course meet the standard), or `npm run lessons -- <course>` for its
  problems
- `npm run catalogue` (writes the course names in the tables of `README.md` and `COURSES.md`)

## Conventions
- A course title is written only in `catalogue.json`; pages use `{{title}}`. After changing one, run
  `npm run catalogue`.
- A page id is a permanent name, not a number. Numbers come from the order in `lessons.ts`: never type one. Refer to
  a lesson as `{{lesson:07}}` (or `{{Lesson:07}}`) in text and `<LessonLink id="07" />` in a lab; `{{roadmap}}` is
  the list of lessons. A lesson of another course is
  `{{lesson:heat-transfer/07}}`. The links in a lesson's "goals" part become its "Needs" list, and "Used later in"
  on the lessons they name.
- The equations of a new or upgraded lab are plain functions in `<course>/src/lib/` with tests in `tests/<course>/`.
- A course imports no other course; `shared/` imports no course.
- Components are `PascalCase`; other code is `camelCase.ts`.
- A finished lesson follows `.claude/spec/LESSON-STANDARD.md` and is marked `standard: 1` in `lessons.ts`.
- Each slider has a name and a definition for its symbol. Derivations go in `<details class="deriv">`.

## Rules
- One feature = one spec = one branch. Spec and plan are reviewed before code.
- Lessons are written from general textbook knowledge. Never copy text or figures from a book or
  lecture; cite the chapter.
- Ask before adding a dependency not listed in the spec.
- Never commit or push on `main`. Changes go through a branch and a pull request.
- Merge only after the user says yes.

## Workflow
`/build-feature <request>` runs spec, plan, build, test, review, pull request and merge.
Book coverage, one course at a time, is described in `COURSES.md`.
