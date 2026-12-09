# Research & Learn

Interactive B.Tech notes with playgrounds, worked derivations (collapsed by default) and quizzes, following NPTEL lecture series. One folder per course.

| Folder | Course (NPTEL reference) | Playgrounds |
|---|---|---|
| `robotics-lab/` | Robotics (IIT Kharagpur, Prof. D. K. Pratihar) — 3D | frames, DH, FK/IK, Jacobian, dynamics, challenges |
| `fluid-mechanics/` | Fluid Mechanics (IIT Kharagpur) | viscosity, hydrostatics, buoyancy, potential flow, Bernoulli, jets, pipe flow |
| `basic-electrical-circuits/` | Basic Electrical Circuits (IIT Madras) | Ohm/KVL/KCL, nodal, Thevenin, RC/RL, RLC, phasors, op-amps |
| `digital-electronics/` | Digital Circuits and Systems (IIT Madras) | number codes, gates, K-map solver, adders, flip-flops, FSM |
| `control-systems/` | Control Engineering (IIT Madras) | second-order response, PID, Routh, root locus, Bode/Nyquist, state space |
| `thermodynamics/` | Basic Thermodynamics (IIT KGP / IISc) | ideal-gas processes, Otto/Diesel/Brayton/Carnot, Rankine |
| `strength-of-materials/` | Strength of Materials (IIT KGP / IIT Madras) | Mohr circle, beam SFD/BMD/deflection, Euler buckling |
| `electrical-machines/` | Electrical Machines | transformer, DC motor, induction motor |
| `analog-electronics/` | Analog Electronic Circuits | rectifier + filter, BJT bias/gain, frequency response |
| `signals-and-systems/` | Signals and Systems | Fourier synthesis, convolution, sampling/aliasing |
| `shared/` | shared kit: lab shell (3D + 2D), sliders with hover definitions, quiz/progress, drawing helpers | — |

Planned next: thermodynamics, heat transfer, control systems, analog electronics, electrical machines, signals & systems, engineering mechanics, strength of materials, theory of machines, machine design, power systems.
(`robotics-docs/` is the older static-HTML version of the robotics notes.)

## Run

```bash
npm install                      # once, at the repo root (npm workspaces)
cd fluid-mechanics && npm run dev   # any course folder
npm run build:all                # builds every course into dist/<course>/ plus a hub page
```

## Add a course

```bash
node tools/new-course.cjs thermodynamics "Thermodynamics" "NPTEL · Thermodynamics (IIT ...)"
npm install
```

Then edit `<course>/src/lessons.ts` (page list + lazy lab imports), put lesson text in `src/content/<id>.0.html` (before the lab) and `<id>.1.html` (after; derivations go in `<details class="deriv">`), and write labs in `src/labs/` with `Lab2D` / `Lab` and `Slider` from `@shared/components`.
