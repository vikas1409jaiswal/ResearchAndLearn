# Robotics Lab Notes (React + TypeScript)

Interactive companion to the NPTEL Robotics course (IIT Kharagpur) — 18 lessons, each with a 3D lab.

**Stack:** Vite · React 19 · TypeScript · react-three-fiber + drei (3D) · three.js · KaTeX · React Router (hash routes, so it works on GitHub Pages).

Run it from the root of the repository: see the root `README.md`.

## Layout
- `src/lib/math.ts` – 4×4 transforms, DH, RPY, TeX formatting (all typed). `src/lib/presets.ts` – DH tables of 7 arm types.
- `src/components/three.tsx` – 3D parts (Axes, Arm, Frame, …). `Lab`, `Controls`, `Tex`, `Prose` and `Plot` are in `shared/src/components/`.
- `src/labs/` – one React component per lesson lab.
- `src/content/NN.0.html / NN.1.html` – lesson text before/after the lab (math as `$…$`).
- `src/lessons.ts` – page list and labs. The app shell is `shared/src/CourseApp.tsx`.

To add a lesson: add a lab in `src/labs/`, text in `src/content/`, and an entry in the page list and the `labs` map of `src/lessons.ts`.
