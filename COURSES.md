# Courses and recommended books

One course per folder in this repo, each paired with one well-regarded English textbook on the same topic.

| # | Course (folder) | NPTEL reference | Best book (author) |
|---|---|---|---|
| 1 | Robotics (`robotics-lab/`) | IIT Kharagpur, Prof. D. K. Pratihar | ✅ *Introduction to Robotics: Mechanics and Control* — John J. Craig |
| 2 | Fluid Mechanics (`fluid-mechanics/`) | IIT Kharagpur | ✅ *Fluid Mechanics* — Frank M. White |
| 3 | Basic Electrical Circuits (`basic-electrical-circuits/`) | IIT Madras | ✅ *Fundamentals of Electric Circuits* — Charles K. Alexander & Matthew N. O. Sadiku |
| 4 | Digital Circuits and Systems (`digital-electronics/`) | IIT Madras | ✅ *Digital Design* — M. Morris Mano |
| 5 | Control Engineering (`control-systems/`) | IIT Madras | ✅ *Modern Control Engineering* — Katsuhiko Ogata |
| 6 | Basic Thermodynamics (`thermodynamics/`) | IIT KGP / IISc | ✅ *Fundamentals of Engineering Thermodynamics* — Moran & Shapiro |
| 7 | Strength of Materials (`strength-of-materials/`) | IIT KGP / IIT Madras | ✅ *Mechanics of Materials* — Ferdinand P. Beer & E. Russell Johnston Jr. |
| 8 | Electrical Machines (`electrical-machines/`) | NPTEL | ✅ *Electric Machinery Fundamentals* — Stephen J. Chapman |
| 9 | Analog Electronic Circuits (`analog-electronics/`) | NPTEL | ✅ *Microelectronic Circuits* — Adel S. Sedra & Kenneth C. Smith |
| 10 | Signals and Systems (`signals-and-systems/`) | NPTEL | ✅ *Signals and Systems* — Alan V. Oppenheim & Alan S. Willsky |
| 11 | Engineering Mechanics (`engineering-mechanics/`) | IIT Madras | ✅ *Engineering Mechanics: Statics and Dynamics* — J. L. Meriam & L. G. Kraige |
| 12 | Heat and Mass Transfer (`heat-transfer/`) | IIT KGP | ✅ *Fundamentals of Heat and Mass Transfer* — Incropera & DeWitt |
| 13 | Kinematics of Machines & Vibrations (`theory-of-machines/`) | NPTEL | ✅ *Theory of Machines and Mechanisms* — Shigley & Uicker |
| 14 | Design of Machine Elements (`machine-design/`) | IIT KGP | ✅ *Shigley's Mechanical Engineering Design* — Richard G. Budynas & J. Keith Nisbett |
| 15 | Manufacturing Processes (`manufacturing-processes/`) | NPTEL | ✅ *Fundamentals of Modern Manufacturing* — Mikell P. Groover |
| 16 | IC Engines, Refrigeration & AC (`ic-engines-refrigeration/`) | NPTEL | ✅ *Internal Combustion Engine Fundamentals* — John B. Heywood |
| 17 | Power System Analysis (`power-systems/`) | NPTEL | ✅ *Power System Analysis and Design* — J. Duncan Glover, Mulukutla Sarma & Thomas Overbye |
| 18 | Power Electronics (`power-electronics/`) | NPTEL | ✅ *Power Electronics: Converters, Applications, and Design* — Mohan, Undeland & Robbins |
| 19 | Electromagnetic Field Theory (`electromagnetics/`) | NPTEL | ✅ *Engineering Electromagnetics* — William H. Hayt Jr. & John A. Buck |
| 20 | Analog & Digital Communication (`communication-systems/`) | NPTEL | ✅ *Communication Systems* — Simon Haykin |
| 21 | Microprocessors & Microcontrollers (`microprocessors/`) | NPTEL | ✅ *Microprocessor Architecture, Programming, and Applications with the 8085* — Ramesh S. Gaonkar |

✅ = the whole book has been covered course-side (every chapter has a page with theory, collapsed derivations and a playground).

## Book-coverage workflow (instructions for future sessions)

Work **one course at a time**, in table order. For the chosen course:

1. **Map the book.** List the book's chapters and compare with the course's existing `src/lessons.ts` pages. Write down which chapters are missing or only thinly covered. The content comes from textbook knowledge (the book cannot be read literally); tag each page with the chapter, e.g. `Craig · Ch. 7 Trajectory generation`.
2. **Add pages in chapter order** for every gap. Each page uses the same pattern as the existing ones:
   - **Topic info**: tag, title, lede, numbered sections with the key equations and tables.
   - **Playground**: a `src/labs/L<NN><Name>.tsx` with `Lab2D` (or 3D `Lab`), `Slider` (name + def for every symbol), `Choice`/`Note`, plots via `plotBox` from `@shared/draw`, and a live KaTeX `readout`.
   - **Try this** experiments and a **Check yourself** `<details>` question.
   - **Derivations** in collapsed `<details class="deriv">` blocks (`D()` helper in `tools/content-lib.cjs`).
   - Add a quiz question or two where the course has a quiz.
3. **Wire it up**: lazy import in `App.tsx` (robotics) or `src/lessons.ts` (others), page entries in chapter order, home roadmap, and the course row in the root `README.md`.
4. **Verify**: `npx tsc --noEmit -p tsconfig.app.json` (plain `-p .` checks nothing), `npx vite build`, then screenshot new pages with headless Chrome against the built `dist`.
5. **Tick** the course's book with ✅ in the table above once every chapter is covered, then ask before committing/pushing.

Notes:
- Each pick is a standard English-language university text for that subject; editions change, so check the latest one.
- Lesson pages cite chapters from these textbooks but are written from general textbook knowledge, not copied from the books.
