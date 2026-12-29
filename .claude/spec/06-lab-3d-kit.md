# 06 · 3D lab kit

Branch: `feature/lab-3d-kit`

## Overview
Only `robotics-lab/` has 3D labs: 25 of its 42. The other 20 courses have none. This spec builds the parts the
course specs need, so that a new 3D lab is mostly its physics.

## Depends on
02.

## Requirements
1. The parts in `robotics-lab/src/components/three.tsx` that any course can use move to `shared/src/three/`.
   Parts about robot arms stay in robotics.
2. New parts, each typed, documented by one example, and with Z up:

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

3. `useClock` gives play, pause, step, speed and a time slider. Labs that compare a 3D view with a graph
   run both from the same clock.
4. `LabSplit` shows a 3D view beside a 2D plot of the same state.
5. Camera presets (front, side, top, isometric) and reset.
6. A lab draws only when something changes, pauses when off screen or in a hidden tab, and frees its
   geometry when closed.
7. If WebGL is missing or its context is lost, the lab shows a message and its readout still works.
8. `prefers-reduced-motion` starts labs paused.
9. A hidden page `#/kit` shows every part with its code, for authors.
10. Three pilot labs prove the kit: Gauss's law with a movable surface (`electromagnetics` 05), beam bending
    with its deflected shape (`strength-of-materials` 02), and radial conduction (`heat-transfer` 07).

## Files to change or create
- `shared/src/three/`, `shared/src/components/Lab.tsx`, `shared/src/styles.css`
- `robotics-lab/src/components/three.tsx` and the labs that import it
- The three pilot labs and their `lib/` files; `tests/shared/three/` for the mathematics behind the parts

## New dependencies
None. `three`, `@react-three/fiber` and `@react-three/drei` are already installed.

## Rules
- Geometry is generated in code. No downloaded models or textures.
- Mathematics (field-line tracing, marching, mesh building) is in plain functions that Node can test.
- Colour is never the only sign of a value; colour maps are readable with colour blindness.

## Out of scope
Virtual reality, imported CAD files, server rendering.

## Definition of done
- [ ] Every part appears on `#/kit`, without console errors
- [ ] Each pilot lab holds 50 frames per second or more on this laptop at 1080p, measured and noted in the pull request
- [ ] Opening and closing a 3D lab 20 times does not raise the renderer's geometry count
- [ ] With WebGL disabled the pilots show the message and a correct readout
- [ ] Field-line and surface functions are tested against known solutions
