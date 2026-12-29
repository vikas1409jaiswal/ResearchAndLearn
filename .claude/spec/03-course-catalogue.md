# 03 · Course catalogue and Computer Science branch

Branch: `feature/course-catalogue`

## Overview
Facts about a course are spread over `package.json`, a regular expression in `vite.config.mjs` that reads
`lessons.ts`, a special case for robotics, and a second list in `index.html`. There are three branches and no
Computer Science. The home page lists courses in the order they were built, not the order to study them.
This spec makes one catalogue and gives every branch a study order.

## Depends on
02.

## Requirements
1. `catalogue.json` at the root holds, per course: slug, title, subtitle, home branch, all branches that use it,
   prerequisites, reference book, and status (`live` or `planned`). The study order per branch is stored beside it.
2. The home page, course titles, `tools/new-course.cjs`, `README.md`'s course table and the tests read it.
   The regular expression, the robotics special case and the `PLANNED` list are removed.
3. Computer Science is the fourth branch, with its own colour, in the home page and in `npm run new`.
4. A course used by several branches exists once and appears in each of them.
5. The page count on a card counts lessons, not files in `labs/`.
6. Planned courses show as "planned" and are not links.
7. The study orders are those below.

## Study order

**Mechanical**

1. Engineering Mathematics I: Calculus, Linear Algebra & Differential Equations (shared, from mathematics)
2. Engineering Mechanics
3. Thermodynamics
4. Materials Science
5. Strength of Materials
6. Engineering Mathematics II: Complex Analysis, Probability & Numerical Methods (shared, from mathematics)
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

1. Engineering Mathematics I: Calculus, Linear Algebra & Differential Equations (shared, from mathematics)
2. Basic Electrical Circuits
3. Electromagnetic Fields
4. Digital Electronics (shared, from Electronics)
5. Signals & Systems (shared, from Electronics)
6. Semiconductor Devices (shared, from Electronics)
7. Analog Electronics (shared, from Electronics)
8. Electrical Machines
9. Measurements & Instrumentation
10. Engineering Mathematics II: Complex Analysis, Probability & Numerical Methods (shared, from mathematics)
11. Control Systems
12. Microprocessors & Microcontrollers (shared, from Electronics)
13. Power Systems
14. Power Electronics
15. Switchgear, Protection & High Voltage

**Electronics**

1. Engineering Mathematics I: Calculus, Linear Algebra & Differential Equations (shared, from mathematics)
2. Basic Electrical Circuits (shared, from Electrical)
3. Digital Electronics
4. Electromagnetic Fields (shared, from Electrical)
5. Semiconductor Devices
6. Signals & Systems
7. Analog Electronics
8. Engineering Mathematics II: Complex Analysis, Probability & Numerical Methods (shared, from mathematics)
9. Microprocessors & Microcontrollers
10. Control Systems (shared, from Electrical)
11. Communication Systems
12. Digital Signal Processing
13. VLSI Design
14. Microwave Engineering

**Computer Science**

1. Programming & Data Structures
2. Discrete Mathematics
3. Engineering Mathematics I: Calculus, Linear Algebra & Differential Equations (shared, from mathematics)
4. Digital Electronics (shared, from Electronics)
5. Computer Organisation & Architecture
6. Design & Analysis of Algorithms
7. Engineering Mathematics II: Complex Analysis, Probability & Numerical Methods (shared, from mathematics)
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
- `catalogue.json`, `vite.config.mjs`, `index.html`, `shared/src/CourseApp.tsx`, `*/src/lessons.ts`
- `tools/new-course.cjs`, `README.md`, `COURSES.md`, `CLAUDE.md` (the single-quote rule goes away)
- `tests/project/catalogue.test.ts`

## New dependencies
None.

## Rules
Course folders and addresses do not change.

## Out of scope
Search and the prerequisite graph (spec 08). The new courses themselves.

## Definition of done
- [ ] A test fails if a live course has no folder, a folder has no entry, or a prerequisite is unknown or circular
- [ ] A test fails if a course comes before its prerequisite in any branch
- [ ] All 21 live courses open from the home page under the right branches
- [ ] Changing a title in the catalogue changes it everywhere
