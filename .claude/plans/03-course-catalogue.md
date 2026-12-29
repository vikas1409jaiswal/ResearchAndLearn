# Plan 03 · Course catalogue and Computer Science branch

Spec: `../spec/03-course-catalogue.md` · Branch: `feature/course-catalogue`

## Choices

| Question | Choice | Why |
|---|---|---|
| Shape of the file | `{ "orders": { "<branch>": [slugs] }, "courses": { "<slug>": { title, subtitle, home, needs, book, status } } }` | A slug as the key cannot occur twice. The branches of a course are worked out from `orders` |
| How a course finds its facts | `slug` in its `cfg`; a small `shared/src/catalogue.ts` imports the JSON and looks it up | Typed, and the home page of spec 08 can use it too. It adds the whole catalogue, a few kB, to the shared code |
| Title in the overview heading and the browser tab | `{{title}}` in `home.0.html` and `index.html`, filled in by `Lesson.tsx` and by the Vite plugin | The heading stays in its place in the text. The tab is right before any script runs |
| Number of lessons | The build counts the pages in `lessons.ts`, without `home`, `progress` and the page titled "Concept quiz". It stops with an error if it finds none | Importing `lessons.ts` in the Vite config would load every lab. A test compares the count with the real page list |
| Subtitle of Robotics | The one on the home page, which names the professor and the 3D labs | It has two; this one says more |
| "All" on the home page | One group per home branch, after a "Common to all branches" group for mathematics | Each course appears once |
| A branch on the home page | One numbered list in study order, live and planned mixed. A shared course keeps the colour of its home branch and names it | The order is the point of the page |
| `README.md` table | The course column is split: "Course" is generated, "NPTEL reference" is hand-written | The two are mixed in one cell today |

## Steps

### 1. Catalogue
Files: `catalogue.json` (new).
- A temporary script fills it from specs 11 to 57 and from the current subtitles. The 26 subtitles of planned
  courses are written by hand, in at most 70 characters.
- Check, by script: 47 courses, 21 live; every prerequisite is known and comes earlier in each branch that uses the
  course; no cycle; titles and books equal those in the specs.

### 2. Tools
Files: `tools/catalogue.cjs` (new), `tools/new-course.cjs`, `package.json`, `README.md`, `COURSES.md`.
- `catalogue.cjs` reads and writes the catalogue, counts lessons, and rewrites the course names in both tables. It
  finds a row by its folder, leaves other cells alone, and adds a row for a live course that has none.
- `npm run catalogue` runs it. Other scripts and the Vite config import its functions.
- `new-course.cjs`: a planned slug becomes live, and a title given with it is refused rather than ignored. A new slug
  needs a title; the branch must be one of the four. Everything is checked before the first file is written. It then
  updates the workspaces, the catalogue and the tables, and reminds the user to fill in book and prerequisites.
- Check: run both in a temporary copy, for a planned course, a new course in each branch, and wrong input.

### 3. Courses
Files: `shared/src/catalogue.ts` (new), `shared/src/course.ts`, `shared/src/components/Sidebar.tsx`, `Lesson.tsx`;
for all 21 courses `src/lessons.ts`, `src/content/home.0.html` and `index.html`; `robotics-lab/README.md`.
- `CourseConfig` gets `slug` and loses `title` and `subtitle`. `branch` leaves `lessons.ts`.
- The 21 courses are changed by a temporary script. Characters such as `&` are escaped where the title enters HTML.
- Check: typecheck; a search finds no course title left in these places.

### 4. Home page
Files: `vite.config.mjs`, `index.html`.
- The plugin reads the catalogue for every request, so that `npm run dev` shows a change after a reload.
- `card()`, its regular expression, `META` and `PLANNED` are removed. The page gets the four branches, a violet for
  Computer Science, lesson counts, "planned" cards without a link, and an intro that names all four branches.
- `<` is escaped in the data placed inside the script, and text is escaped before it is placed in the page.
- Check: build; look at "All" and at each branch, at full width and at 400 px; search.

### 5. Documents
Files: `README.md`, `COURSES.md`, `CLAUDE.md`, `.claude/spec/README.md`.
- `CLAUDE.md`: the single-quote rule goes; the catalogue, `npm run catalogue` and the four branches are added.
- `README.md`: "Add a course" and the line "All planned courses are built" are corrected.
- The status of spec 03 becomes "merged" in the pull request itself, as for spec 02.

### 6. Tests
Files: `tests/project/catalogue.test.ts` (new), `new-course.test.ts`, `structure.test.ts`, `tests/support/`.
- Written by the `test-writer` from the spec. The checks for the regular expression, the 95-character limit and the
  quoted fields are replaced by checks of the new behaviour, not just removed.
- Each rule is also tried on a deliberately wrong catalogue (unknown or circular prerequisite, wrong order, missing
  folder), so that the test is known to fail when it should.

### 7. Full check
- Typecheck, tests, lint, format check and build, side by side.
- In the browser: open all 21 courses from the home page under each branch; compare every page and slider with the
  build of `main`. Only the three new titles and the Robotics subtitle may differ.
- Change one title for a moment, run `npm run catalogue`, and look at all six places. Then change it back.
- A quiz score saved with the old build is still shown.

## Main risk
A title that is still written somewhere else, so that the names drift apart again. Step 3 searches for all old and
new titles, and step 7 changes one to see it appear everywhere. The second risk is the lesson count, which reads
`lessons.ts` as text: spec 04 reorders those files, so a test compares the count with the real page list.
