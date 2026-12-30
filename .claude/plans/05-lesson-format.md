# Plan 05 · Lesson format and checker

Spec: [05-lesson-format.md](../spec/05-lesson-format.md)

## The markup
```html
<section data-part="derivation">
  <h2>Heat flow through a cylinder</h2>
  <p>The result, which stays visible.</p>
  <details class="deriv"><summary>Derivation · …</summary>
    <ol class="steps">
      <li><div>$$…$$</div><div class="why">Fourier's law</div></li>
    </ol>
  </details>
</section>
```
| Block | Markup |
|---|---|
| Theorem, proof | `<div class="theorem">`, `<div class="proof">` (or a `<details class="deriv">` with steps) |
| Worked example | `<div class="example">` with an `<h3>` |
| Warning | `<div class="callout warn">`, which exists |
| Mistake | one `<li>` of the list in `mistakes` |
| Problem | `<li class="problem">`: statement, `<details class="answer">`, `<details class="solution">` |
| Book chapter | `<p class="source">` in `further` |

Headings hold no formulas, because the "On this page" list repeats them as plain text.

## Steps

1. **The parts, shared by app and checker.** `shared/src/lessonParts.ts`: the ten part names in order, the side of the
   lab each is on, and a function that reads the parts and headings from lesson text. `shared/src/course.ts`:
   `standard?: 1 | 'exempt'`.
   - Check: unit tests in `tests/shared/`; typecheck.

2. **The page.** `Lesson.tsx`: on a page at the standard, the text before the first part, then the list, then the
   parts, each with its address; the lab gets the address `lab`. `Shell.tsx`: one route for `/:id` and `/:id/:part`, so
   that a jump inside a page does not load the lab again. `Sidebar.tsx`: the menu marks the page at every part.
   The page scrolls to its part once more when the lab has loaded, because the lab pushes the text below it down.
   Pages without the mark take the same path through the code as today.
   - Check: Chrome opens `#/07/derivation` and `#/07/practice` in a new tab, from the list and with Back, in the `dev` server's
     build of a temporary copy; unknown parts open the top of the page.

3. **The styles.** `styles.css`: the blocks of the table, the steps grid, the list. One column at 400 px. New class names only,
   so old pages cannot change.
   - Check: screenshots at 400 and 1400 px, light and dark. Ten old pages in different courses are compared pixel by pixel with
     `main`.

4. **The checker.** `tools/lessons.ts`: a small reader that turns lesson text into a tree of tags and reports a tag that
   is not closed; a function `problems(page)` for the rules of requirement 5; the table and the list for `npm run lessons`.
   A lab counts as 3D when it draws with `Lab` or React Three Fiber.
   `tests/project/lessons.test.ts` runs it on all courses and on small broken lessons, one for each rule.
   `structure.test.ts` accepts an address with a known part.
   - Check: `npm run lessons`; each rule reports its broken sample and nothing else.

5. **The formulas.** `tests/project/formulas.test.ts` parses each lesson formula with KaTeX, `strict: 'error'`, with the
   app's macros and delimiters. It fails when it finds no formula, so that it cannot pass empty.
   - Check: a formula broken on purpose is reported with its file name, then restored.

6. **The reference lesson.**
   - `heat-transfer/src/lib/radial.ts`: resistances, heat loss and critical radius of a cylinder and a sphere. The lab
     uses it, and its marker stays on the curve.
   - `07.0.html` and `07.1.html`: all ten parts. Derivations of the cylinder and sphere resistance from the energy balance
     and Fourier's law, and of the critical radius with the second-derivative test. Two examples (an insulated steam pipe; a wire,
     at GATE level), five problems, original text, chapter cited.
   - `lessons.ts` gets `standard: 1`.
   - Check: `tests/heat-transfer/radial.test.ts` with values worked by hand, limiting cases, and every number in the
     examples and answers.

7. **The guides.** `LESSON-STANDARD.md` gets the markup with a sample; `CLAUDE.md` the command and the rule;
   `COURSES.md` points to the standard instead of the old page pattern. The 8 Robotics pages are marked `'exempt'`.
   - Check: `npm run lessons` prints 21 courses and one lesson at the standard.

8. **Everything.** Stage 4 of the workflow: `test-writer`, `test-runner`, typecheck, lint, build, and the browser test for
   all courses, because `shared/` changes. Then I remove each part of the reference lesson in turn and confirm that the test names it.

Order: 1, then 2 to 5 in any order, then 6 to 8.

## Main risk
**The scroll position.** The app uses `#` for page addresses, and labs load after the text, so a jump to a part below the lab
can end in the wrong place. Step 2 therefore tests a part below the lab in a new tab, where the lab is not yet
loaded.

A smaller risk is that this format turns out to be awkward for a long lesson. The reference lesson shows that before
46 courses depend on it, and spec 13 is the pilot course.
