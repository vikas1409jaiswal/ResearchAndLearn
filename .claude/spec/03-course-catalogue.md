# 03 · Course catalogue and Computer Science branch

Branch: `feature/course-catalogue`

## Overview
Facts about a course are spread over `package.json`, a regular expression in `vite.config.mjs` that reads
`lessons.ts`, a special case for robotics, and a second list in `index.html`. There are three branches and no
Computer Science. The home page lists courses in the order they were built, not the order to study them.
This spec makes one catalogue and gives every branch a study order.

## Depends on
02 (merged).

## Requirements
1. `catalogue.json` at the root has one entry for each of the 47 courses: 21 `live`, 26 `planned`. An entry holds
   slug, title, subtitle, home branch, prerequisites (as slugs), reference book and status.
2. The study order per branch is stored beside the entries, as lists of slugs. A course belongs to every branch
   whose order names it; that list is not stored a second time.
3. The home branch is Mechanical, Electrical, Electronics or Computer Science. The two mathematics courses belong
   to no single branch: theirs is `Common`. `Common` has no button of its own on the home page.
4. The data comes from the specs: slug, title, prerequisites and book from the course's own spec (11 to 57). Live
   courses keep the subtitle they have now. Planned courses get a short one naming their main topics.
5. Three live courses take the title of their spec, in every place that shows it:

   | Folder | Title now | New title |
   |---|---|---|
   | `digital-electronics` | Digital Circuits & Systems | Digital Electronics |
   | `microprocessors` | Microprocessors | Microprocessors & Microcontrollers |
   | `robotics-lab` | Robotics (home page), Robotics Lab Notes (course) | Robotics |

6. These read the catalogue: the home page, the browser tab title, the menu heading, the heading of the overview
   page, `tools/new-course.cjs` and the tests. `title`, `subtitle` and `branch` leave `lessons.ts`. The regular
   expression, the robotics special case and the `PLANNED` list are removed.
7. `npm run catalogue` writes the course names in the tables of `README.md` and `COURSES.md` from the catalogue. The
   other columns stay hand-written. A test fails if the tables are out of date.
8. `workspaces` in `package.json` stays, because npm needs it. A test checks that it matches the live courses.
9. Computer Science is the fourth branch, with its own colour, on the home page and in `npm run new`.
10. A course used by several branches exists once and appears in each of them, in that branch's study order. "All"
    shows each course once.
11. The count on a card is the number of lessons: the pages of the course without the overview, quiz and progress
    pages. It is not the number of files in `labs/`.
12. Planned courses show as "planned" and are not links.
13. `npm run new` with the slug of a planned course makes it live and takes its facts from the catalogue. With a new
    slug it adds an entry, at the end of its home branch's order. The limit of 95 characters and the replacement of
    apostrophes go away; they existed only for the regular expression.
14. The study orders are those below.

## Study order

**Mechanical**

1. Engineering Mathematics I: Calculus, Linear Algebra & Differential Equations (common)
2. Engineering Mechanics
3. Thermodynamics
4. Materials Science
5. Strength of Materials
6. Engineering Mathematics II: Complex Analysis, Probability & Numerical Methods (common)
7. Fluid Mechanics
8. Theory of Machines
9. Heat Transfer
10. Manufacturing Processes
11. Machine Design
12. IC Engines & Refrigeration
13. Signals & Systems (shared, from Electronics)
14. Control Systems (shared, from Electrical)
15. Robotics
16. Finite Element Method
17. Industrial Engineering & Operations Research

**Electrical**

1. Engineering Mathematics I: Calculus, Linear Algebra & Differential Equations (common)
2. Basic Electrical Circuits
3. Electromagnetic Fields
4. Digital Electronics (shared, from Electronics)
5. Signals & Systems (shared, from Electronics)
6. Semiconductor Devices (shared, from Electronics)
7. Analog Electronics (shared, from Electronics)
8. Electrical Machines
9. Measurements & Instrumentation
10. Engineering Mathematics II: Complex Analysis, Probability & Numerical Methods (common)
11. Control Systems
12. Microprocessors & Microcontrollers (shared, from Electronics)
13. Power Systems
14. Power Electronics
15. Switchgear, Protection & High Voltage

**Electronics**

1. Engineering Mathematics I: Calculus, Linear Algebra & Differential Equations (common)
2. Basic Electrical Circuits (shared, from Electrical)
3. Digital Electronics
4. Electromagnetic Fields (shared, from Electrical)
5. Semiconductor Devices
6. Signals & Systems
7. Analog Electronics
8. Engineering Mathematics II: Complex Analysis, Probability & Numerical Methods (common)
9. Microprocessors & Microcontrollers
10. Control Systems (shared, from Electrical)
11. Communication Systems
12. Digital Signal Processing
13. VLSI Design
14. Microwave Engineering

**Computer Science**

1. Programming & Data Structures
2. Discrete Mathematics
3. Engineering Mathematics I: Calculus, Linear Algebra & Differential Equations (common)
4. Digital Electronics (shared, from Electronics)
5. Computer Organisation & Architecture
6. Design & Analysis of Algorithms
7. Engineering Mathematics II: Complex Analysis, Probability & Numerical Methods (common)
8. Operating Systems
9. Database Management Systems
10. Computer Networks
11. Theory of Computation
12. Compiler Design
13. Software Engineering
14. Artificial Intelligence
15. Machine Learning
16. Computer Graphics
17. Cryptography & Information Security
18. Distributed Systems & Cloud

## Files to change or create
- `catalogue.json` (new), `tools/catalogue.cjs` (new), `package.json` (the `catalogue` script)
- `vite.config.mjs`, `index.html`, `*/index.html` (tab title)
- `shared/src/course.ts`, `shared/src/components/`, `*/src/lessons.ts`, `*/src/main.tsx`,
  `*/src/content/home.0.html` (heading)
- `tools/new-course.cjs`, `README.md`, `COURSES.md`, `robotics-lab/README.md`, `CLAUDE.md` (the single-quote rule
  goes away, the branch list grows)
- `tests/project/catalogue.test.ts` (new)
- `tests/project/new-course.test.ts` and `structure.test.ts`: they check the regular expression, the 95-character
  limit and the quoted fields, which this spec removes. `tests/support/` learns to read the catalogue.

## New dependencies
None.

## Rules
- Course folders and addresses do not change.
- Quiz scores already saved in a browser are kept (they are stored by folder name).

## Out of scope
Search, showing prerequisites and the prerequisite graph (spec 08). Lesson order inside a course (spec 04). The new
courses themselves.

## Definition of done
- [x] A test fails if a live course has no folder, a folder has no entry, or a prerequisite is unknown or circular
- [x] A test fails if a course comes before its prerequisite in any branch, or its prerequisite is missing there
- [x] A test fails if the workspaces, `README.md` or `COURSES.md` do not match the catalogue
- [x] The home page shows 12 live courses under Mechanical, 10 under Electrical, 8 under Electronics and 1 under
      Computer Science, in study order, and all 21 open
- [x] Planned courses are shown as "planned" and cannot be opened
- [x] Each card shows the number of lessons
- [x] Changing a title in the catalogue changes it on the home page, tab, menu and overview, and in both tables
      after `npm run catalogue`
- [x] `npm run new` works for a planned course and for a new one, in all four branches
- [x] `npm run typecheck`, `npm test`, `npm run lint` and `npm run build` pass
