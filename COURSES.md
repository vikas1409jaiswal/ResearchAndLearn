# Courses and recommended books

One course per folder in this repo, each paired with one well-regarded English textbook on the same topic.

| # | Course (folder) | NPTEL reference | Best book (author) |
|---|---|---|---|
| 1 | Robotics (`robotics-lab/`) | IIT Kharagpur, Prof. D. K. Pratihar | ✅ *Introduction to Robotics: Mechanics and Control* — John J. Craig |
| 2 | Fluid Mechanics (`fluid-mechanics/`) | IIT Kharagpur | ✅ *Fluid Mechanics* — Frank M. White |
| 3 | Basic Electrical Circuits (`basic-electrical-circuits/`) | IIT Madras | ✅ *Fundamentals of Electric Circuits* — Charles K. Alexander & Matthew N. O. Sadiku |
| 4 | Digital Electronics (`digital-electronics/`) | IIT Madras | ✅ *Digital Design* — M. Morris Mano |
| 5 | Control Systems (`control-systems/`) | IIT Madras | ✅ *Modern Control Engineering* — Katsuhiko Ogata |
| 6 | Thermodynamics (`thermodynamics/`) | IIT KGP / IISc | ✅ *Fundamentals of Engineering Thermodynamics* — Moran & Shapiro |
| 7 | Strength of Materials (`strength-of-materials/`) | IIT KGP / IIT Madras | ✅ *Mechanics of Materials* — Ferdinand P. Beer & E. Russell Johnston Jr. |
| 8 | Electrical Machines (`electrical-machines/`) | NPTEL | ✅ *Electric Machinery Fundamentals* — Stephen J. Chapman |
| 9 | Analog Electronics (`analog-electronics/`) | NPTEL | ✅ *Microelectronic Circuits* — Adel S. Sedra & Kenneth C. Smith |
| 10 | Signals & Systems (`signals-and-systems/`) | NPTEL | ✅ *Signals and Systems* — Alan V. Oppenheim & Alan S. Willsky |
| 11 | Engineering Mechanics (`engineering-mechanics/`) | IIT Madras | ✅ *Engineering Mechanics: Statics and Dynamics* — J. L. Meriam & L. G. Kraige |
| 12 | Heat Transfer (`heat-transfer/`) | IIT KGP | ✅ *Fundamentals of Heat and Mass Transfer* — Incropera & DeWitt |
| 13 | Theory of Machines (`theory-of-machines/`) | NPTEL | ✅ *Theory of Machines and Mechanisms* — Shigley & Uicker |
| 14 | Machine Design (`machine-design/`) | IIT KGP | ✅ *Shigley's Mechanical Engineering Design* — Richard G. Budynas & J. Keith Nisbett |
| 15 | Manufacturing Processes (`manufacturing-processes/`) | NPTEL | ✅ *Fundamentals of Modern Manufacturing* — Mikell P. Groover |
| 16 | IC Engines & Refrigeration (`ic-engines-refrigeration/`) | NPTEL | ✅ *Internal Combustion Engine Fundamentals* — John B. Heywood |
| 17 | Power Systems (`power-systems/`) | NPTEL | ✅ *Power System Analysis and Design* — J. Duncan Glover, Mulukutla Sarma & Thomas Overbye |
| 18 | Power Electronics (`power-electronics/`) | NPTEL | ✅ *Power Electronics: Converters, Applications, and Design* — Mohan, Undeland & Robbins |
| 19 | Electromagnetic Fields (`electromagnetics/`) | NPTEL | ✅ *Engineering Electromagnetics* — William H. Hayt Jr. & John A. Buck |
| 20 | Communication Systems (`communication-systems/`) | NPTEL | ✅ *Communication Systems* — Simon Haykin |
| 21 | Microprocessors & Microcontrollers (`microprocessors/`) | NPTEL | ✅ *Microprocessor Architecture, Programming, and Applications with the 8085* — Ramesh S. Gaonkar |
| 22 | Engineering Mathematics I: Calculus, Linear Algebra & Differential Equations (`engineering-mathematics-1/`) | — | *Advanced Engineering Mathematics* — Kreyszig; *Introduction to Linear Algebra* — Strang |
| 23 | Engineering Mathematics II: Complex Analysis, Probability & Numerical Methods (`engineering-mathematics-2/`) | — | *Advanced Engineering Mathematics* — Kreyszig; *Introduction to Probability and Statistics for Engineers and Scientists* — Ross |

✅ = the whole book has been covered course-side (every chapter has a page with theory, collapsed derivations and a playground).

## Book-coverage workflow (instructions for future sessions)

Work **one course at a time**, in table order. For the chosen course:

1. **Map the book.** List the book's chapters and compare with the course's existing `src/lessons.ts` pages. Write down which chapters are missing or only thinly covered. The content comes from textbook knowledge (the book cannot be read literally); tag each page with the chapter, e.g. `Craig · Ch. 7 Trajectory generation`.
2. **Add pages in chapter order** for every gap. Each lesson follows `.claude/spec/LESSON-STANDARD.md`, which gives its parts and markup, with `heat-transfer` page `07` as the example. Its playground is `src/labs/L<NN><Name>.tsx` (`Lab2D` or 3D `Lab`, `Slider` with name + def for every symbol, a live KaTeX `readout`), with the equations in `src/lib/`. Add quiz questions where the course has a quiz.
3. **Wire it up**: lazy import in `src/lessons.ts`, page entries in learning order, and the course row in the root `README.md`.
4. **Verify**: `npm run lessons -- <course>`, then `npx tsc --noEmit -p tsconfig.app.json` (plain `-p .` checks nothing), `npx vite build`, then screenshot new pages with headless Chrome against the built `dist`.
5. **Tick** the course's book with ✅ in the table above once every chapter is covered, then ask before committing/pushing.

Notes:
- Each pick is a standard English-language university text for that subject; editions change, so check the latest one.
- Lesson pages cite chapters from these textbooks but are written from general textbook knowledge, not copied from the books.
