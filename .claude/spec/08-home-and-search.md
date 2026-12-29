# 08 · Home page, learning paths and search

Branch: `feature/home-and-search`

## Overview
The home page is one HTML file with inline scripts, its own copy of the colours, and a search that matches
only course names. With four branches and more than 40 courses, students need a path and a real search.

## Depends on
03, 04.

## Requirements
1. The home page is a small React page using the shared styles and the catalogue from spec 03.
2. It shows the four branches: Mechanical, Electrical, Electronics, Computer Science. Each lists its courses in
   study order, with the shared mathematics courses first.
3. A learning-path view draws the prerequisite graph of a branch. Choosing a course highlights what must
   come before it.
4. A course card shows lessons, 3D labs, the student's progress and "Continue" with the last page read.
5. Search covers course, lesson title, subtitle, section headings and symbol names. It opens with `/` or
   Ctrl+K on every page, works offline, tolerates one typing error, and puts lesson titles first.
6. A lesson lists its prerequisites and "used later in", across courses.
7. Light and dark themes follow the system and can be fixed by the student.

## Files to change or create
- `index.html`, `home/src/`, `vite.config.mjs`, `shared/src/search/`, `shared/src/styles.css`
- `tests/shared/search.test.ts`, `tests/project/`

## New dependencies
None. The index is built by Vite and searched by a small function in `shared/`.

## Rules
- Course addresses stay the same.
- The home page does not load three.js or lesson text.

## Out of scope
Accounts, servers, analytics.

## Definition of done
- [ ] Every course is reachable from its branch, and shared courses appear in each branch that uses them
- [ ] Ten sample searches (listed in the plan) give the expected first result
- [ ] The search index is under 300 kB compressed and loads only when search opens
- [ ] Everything works with the keyboard alone and at 400 px width
