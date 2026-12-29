# Lesson standard

Every course spec refers to this file. Spec 05 turns it into components and an automatic check.
Length is not a goal: a lesson is finished when a student can follow every step without another book.

## Parts of a lesson, in this order

| # | Part | What it must contain |
|---|---|---|
| 1 | Goals | What the reader can do afterwards, and links to the lessons needed first |
| 2 | Idea | The physical or intuitive picture, before any formula |
| 3 | Definitions | Every symbol with its meaning and SI unit; sign conventions |
| 4 | Assumptions | Listed one by one, each with what goes wrong when it fails |
| 5 | Derivation or proof | See below |
| 6 | Lab | One playground, placed next to the result it shows |
| 7 | Worked examples | At least two: one direct, one at exam level (GATE style), with units on every line |
| 8 | Limits | Limiting cases, range of validity, and one real engineering or software use |
| 9 | Mistakes | At least two common errors and why they are wrong |
| 10 | Practice | At least four problems, easy to hard, each with a final answer and a collapsed solution |
| 11 | Going further | One advanced result beyond the usual B.Tech syllabus, and the book chapter |

Reference, practice-only and progress pages are exempt. Each course spec marks them "no derivation".

## Derivations and proofs
- Start from a stated law, axiom or an earlier lesson (linked). Never from the result.
- One algebraic step per line, with the reason beside it. No "it can be shown that".
- A theorem has a statement, its hypotheses, a proof, and an example where a missing hypothesis breaks it.
- When a full proof is beyond the level, write "stated without proof", give the idea and cite the chapter.
- End with a check: units, a limiting case, or a numerical comparison with the lab.
- Derivations stay in `<details class="deriv">`; the statement and the result stay visible.

## Labs
- **3D** when the thing has a shape in space or is a surface over two variables. **2D** when it is a
  curve, circuit, timing diagram or table. A 3D view that adds no understanding is not used.
- The equations live in `<course>/src/lib/`, not in the component, so they can be tested.
- Every control has a symbol, a name, a unit and a definition that says more than the name.
- The lab opens in a state that already shows the main point.
- "Try this" gives three experiments: predict, change, explain.
- Extreme slider values give a sensible picture or a clear message, never `NaN` or a blank view.
- Every 3D lab has labelled axes or parts, a reset-view button, and a text readout of its numbers.

## Accuracy
- Numbers in examples are recomputed by a test or by the lab.
- Formulas valid only in a range say so where they appear.
- Text is original. The book is cited by chapter; nothing is copied from it.
