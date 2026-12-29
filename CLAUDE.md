# Research & Learn

Interactive B.Tech engineering notes: lessons, worked derivations, playgrounds and quizzes, one course
per folder, served as one app.

## Stack
React (TypeScript, TSX) with Vite, npm workspaces, KaTeX, React Three Fiber for 3D labs. Node 22.12 or newer.

## Layout
- `index.html`, `vite.config.mjs`: the home page and the one app that serves every course
- `<course>/src/`: `lessons.ts` (pages and labs), `content/<id>.0.html` (before the lab) and `<id>.1.html`
  (after), `labs/` (playgrounds), `lib/`
- `shared/src/`: what two or more courses use (app shell, `components/`, `draw.ts`, `numeric.ts`, quiz)
- `tests/`: the same folders as the source, plus `support/` and `project/` (rules of the repository)
- `tools/`: `new-course.cjs`, `content-lib.cjs`, `serve.cjs`, `typecheck.cjs`
- `.claude/spec/`: one spec per feature; `.claude/plans/`: its plan
- `robotics-docs/`: the old static version; leave it alone

## Commands
- `npm install` (at the root)
- `npm run dev`
- `npm run build` (into `dist/`; `launch.cmd` serves it)
- `npm run typecheck`
- `npm test`
- `npm run lint` (errors fail, warnings do not)
- `npm run format` (rewrites the code), `npm run format:check`
- `npm run new -- <slug> "<Title>" "<subtitle>" [Mechanical|Electrical|Electronics]`

## Conventions
- In `lessons.ts`, `title`, `subtitle` and `branch` are single-quoted: the home page reads them.
- A course imports no other course; `shared/` imports no course.
- Components are `PascalCase`; other code is `camelCase.ts`.
- Each slider has a name and a definition for its symbol. Derivations go in `<details class="deriv">`.
- `robotics-lab/` has its own app shell and components; the other courses use `shared/`.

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
