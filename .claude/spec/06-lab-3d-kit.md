# 06 · 3D lab kit

Branch: `feature/lab-3d-kit`

## Overview
Only `robotics-lab/` has 3D labs: 25 of its 42. The other 20 courses have none. This spec builds the parts the
course specs need, so that a new 3D lab is mostly its physics.

## Depends on
02, 05, 07.

## Requirements
1. **Move what exists.** The parts in `robotics-lab/src/components/three.tsx` that any course can use (`Frame`,
   `Arrow`, `Label`, `Axes`, `Pt`, `Box`, `Seg`, `Path`, `arcPoints`, `Cloud`) move to `shared/src/three/`, with
   their own types. `Arm` stays in robotics. The 25 robotics labs look and behave as before.
2. **New parts**, each typed, shown by one example, and with Z up:

| Part | For |
|---|---|
| `Surface` | z = f(x, y) with a colour map, contour lines and a cutting plane: potentials, loss surfaces, state diagrams |
| `VectorField`, `FieldLines` | arrows and traced lines in a volume: E, B, velocity, heat flux |
| `Particles` | many moving points: molecules, carriers, packets, diffusion |
| `Body` | solids with cut-away, transparency and an exploded view: machines, engines, devices |
| `Deformed` | a mesh moved by a displacement function, with a magnification factor: beams, modes, finite elements |
| `Graph3D` | nodes and links with states and animated messages: trees, networks, automata |
| `Cells` | grids of labelled boxes: memory, caches, matrices, lattices |
| `Section` | a movable plane that cuts a body and shows the section |
| `Dimension`, `Label`, `Legend` | readable text that always faces the camera, with a colour bar and units |

3. **Time.** `useClock` gives play, pause, step, speed and a time slider. A lab that shows a 3D view and a graph
   runs both from the same clock.
4. **Two views.** `LabSplit` shows a 3D view beside a 2D plot of the same state; on a phone the plot goes under it.
5. **Camera.** Every 3D lab has buttons for front, side, top and isometric views and for reset.
6. **Economy.** A lab draws only when something changes, does not draw while off screen or in a hidden tab, and
   frees its geometry when closed. The check of the browser test for a blank canvas must keep working with this.
7. **No WebGL.** If WebGL is missing or its context is lost, the lab shows a message and its controls and readout
   still work.
8. **Reduced motion.** With `prefers-reduced-motion`, nothing moves until the student presses play. This also
   holds for the robotics labs that start by themselves today.
9. **Page for authors.** `#/kit` in any course shows every part with its code. It is not in the menu, and it is
   loaded only when opened.
10. **Three pilot labs** prove the kit. Their equations move to `lib/` with tests worked by hand.
    - `electromagnetics` `05`, Gauss's law: a charged sphere and a spherical Gaussian surface whose radius and
      centre the student moves. The flux through the surface is summed numerically and compared with the enclosed
      charge over ε₀, also when the surface is off centre.
    - `strength-of-materials` `02`, beam bending: the beam with its loads, supports and magnified deflected shape,
      beside the shear, moment and deflection diagrams.
    - `heat-transfer` `07`, radial conduction: a cut-away insulated pipe coloured by temperature, beside the plot
      of heat loss against radius. The lesson's text stays true to the new lab.

## Files to change or create
- `shared/src/three/`, `shared/src/components/Lab.tsx`, `Shell.tsx`, `shared/src/styles.css`
- `robotics-lab/src/components/three.tsx` and the labs that import it
- The three pilot labs, their `lib/` files and, where they describe the lab, their lessons
- `tests/shared/three/`, `tests/<course>/` for the pilots, `tests/browser/`
- `CLAUDE.md` (layout), `.claude/spec/README.md` (status)

## New dependencies
None. `three`, `@react-three/fiber` and `@react-three/drei` are already installed.

## Rules
- Geometry is generated in code. No downloaded models or textures.
- Mathematics (field-line tracing, marching, mesh building) is in plain functions that Node can test.
- Colour is never the only sign of a value; colour maps are readable with colour blindness.

## Out of scope
Virtual reality, imported CAD files, server rendering. New 3D labs beyond the three pilots, and new lesson text:
the course specs do those. Loading three.js only when a lab is near the screen: spec 10.

## Definition of done
- [x] Every part appears on `#/kit`, without console errors
- [x] Each pilot lab holds 50 frames per second or more while turned by the mouse, at 1080p in Chrome on this
      laptop's graphics chip, measured and noted in the pull request
- [x] A lab left alone draws no new frames, and neither does one scrolled off screen
- [x] Opening and closing a 3D lab 20 times does not raise the renderer's geometry count
- [x] With WebGL disabled the pilots show the message and a correct readout
- [x] With reduced motion set, no lab moves until asked
- [x] Field-line and surface functions are tested against known solutions
- [x] Robotics 3D labs look the same as before, apart from the camera buttons
- [x] `npm run test:browser` passes for all courses
