# Robotics Lab Notes (React + TypeScript)

Interactive companion to the NPTEL Robotics course (IIT Kharagpur) — 18 lessons, each with a 3D lab.

**Stack:** Vite · React 19 · TypeScript · react-three-fiber + drei (3D) · three.js · KaTeX · React Router (hash routes, so it works on GitHub Pages).

```bash
npm install
npm run dev      # development
npm run build    # type-check + production build into dist/
```

## Layout
- `src/lib/math.ts` – 4×4 transforms, DH, RPY, TeX formatting (all typed). `src/lib/presets.ts` – DH tables of 7 arm types.
- `src/components/` – `Lab` (3D view + controls + readout + full-screen button), `Controls`, `three` (Axes, Arm, Frame, …), `Tex`, `Prose`, `Plot`.
- `src/labs/` – one React component per lesson lab.
- `src/content/NN.0.html / NN.1.html` – lesson text before/after the lab (math as `$…$`).
- `src/lessons.ts` – page list; `src/App.tsx` – routes.

To add a lesson: add a lab in `src/labs/`, text in `src/content/`, and an entry in `lessons.ts` and the `labs` map in `App.tsx`.
