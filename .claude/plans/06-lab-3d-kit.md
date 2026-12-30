# Plan 06 · 3D lab kit

Spec: [06-lab-3d-kit.md](../spec/06-lab-3d-kit.md)

## Layout
```
shared/src/three/
  math/       plain functions, tested in Node: colour map, surface mesh, contour lines, field-line tracing,
              displacement, layout of graphs and grids, camera positions
  parts/      Surface, VectorField, FieldLines, Particles, Body, Section, Deformed, Graph3D, Cells,
              Dimension, Label, Legend, and the parts moved from robotics
  Scene.tsx   the canvas: drawing on change, visibility, WebGL message, camera buttons
  useClock.ts, ClockControls.tsx, LabSplit.tsx
  kit/        the page `#/kit` and its examples
```

## Steps

1. **Draw only on change.** This comes first, because it can break all 25 existing 3D labs. `Scene.tsx` takes the canvas
   out of `Lab.tsx`: it draws on demand, not at all while off screen or in a hidden tab, and again after every change
   of the lab's state. The canvas gets two functions for tests: draw now, and report frames and geometries. The blank
   check in `tests/browser/inPage.ts` draws before it reads.
   - Check: browser test of `robotics-lab`; its animated labs still move; a lab left alone draws no frames.

2. **Move the robotics parts** to `parts/`, with their own vector and matrix types. `three.tsx` keeps `Arm` and
   passes the moved names on, so the 25 labs do not change. A part that changes an object directly asks for a redraw.
   - Check: screenshots of all 25 labs before and after, side by side; typecheck.

3. **The frame of a lab:** camera buttons, the WebGL message, `useClock` with reduced motion, `LabSplit`, styles.
   The three robotics labs that start by themselves start paused when motion is reduced.
   - Check: Chrome with WebGL switched off, with reduced motion, at 400 px and in full screen.

4. **The mathematics** in `math/`, using `rk4` from `shared/src/numeric.ts`.
   - Check: `tests/shared/three/` against known solutions: field lines of a point charge are straight and of a line
     current are closed circles; contours of x² + y² are circles; the colour map gets steadily lighter.

5. **The new parts.** Geometry built by hand is freed when the part closes or changes.
   - Check: the examples of step 6; the geometry count stays level while sliders move.

6. **The page `#/kit`:** a route in `Shell.tsx`, loaded only when opened, with each example and its code beside it.
   The browser test visits it once.
   - Check: every part appears, without console errors.

7. **The pilot labs**, one at a time, each with its equations in `lib/` and tests worked by hand:
   - `electromagnetics` `05`: flux summed over a movable sphere;
   - `strength-of-materials` `02`: deflected shape beside the three diagrams, with the deflection checked against the
     closed formulas for beams;
   - `heat-transfer` `07`: cut-away pipe coloured by temperature beside the loss plot, and the lesson text checked
     against it.
   - Check: tests, browser test, and a look at both widths.

8. **Measure:** frames per second while turning each pilot in a visible Chrome window at 1080p, after confirming that
   it uses the graphics chip; idle and off-screen frames; 20 openings and closings; WebGL off; reduced motion.

9. **Everything.** Stages 4 to 6 of the workflow, with the browser test for all courses.

Order: 1, 2, 3, 4, 5, 6, then 7 to 9.

## Main risk
**Drawing on demand.** A part that moves something without telling the renderer leaves an old picture on screen, and no
error says so. Step 1 therefore redraws after every change of a lab's state, and step 2 compares pictures of every
existing lab.

A smaller risk is size: the kit has many parts, and only three labs use them so far. Each part stays as small as its
example needs; a course spec adds what it is missing.
