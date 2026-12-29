# 04 · Put every lesson in learning order

Branch: `feature/lesson-order`

## Overview
Lessons follow the history of the repository, not the subject. 20 of 21 courses have a "Textbook extras" group
that mixes topics from the whole course: in Fluid Mechanics, surface tension comes after compressible nozzles; in
Engineering Mechanics, resultants come after projectiles. Numbers are typed into titles, so they skip and
disagree with page ids: in Signals & Systems, page `12` is titled "07". This spec reorders all existing pages and
makes numbering automatic. Lesson explanations are not rewritten; only references and the overview pages change.

## Depends on
02, 03.

## Requirements
1. Each course has the groups and page order below. Every existing page appears exactly once.
2. The number shown is the position in the course. Titles in `lessons.ts` hold no number. The overview, the quiz
   and "Progress & skills" have none, so the last number equals the lesson count on the home page.
3. A page id is a permanent name for its address, files and quiz link. No id changes and no file is renamed, so
   bookmarks and saved scores keep working.
4. The road map on each overview page is built from `lessons.ts` and can no longer drift from it. It shows the
   groups, and each page's number, title and subtitle. The hand-written remarks in the old lists, and the "3D lab"
   and "source" columns of Robotics, go away.
5. References such as "lesson 08" become links by id that show the current number: 35 in the text and 5 more in
   other forms ("lessons 14–15", "frames (04)"), 7 in the labs and
   2 that the Robotics progress page builds. "The next lesson" in Digital Electronics `24` means `26` and becomes a
   link too.
6. "Previous" and "Next" follow the new order. The quiz comes last.
7. Quiz topics are listed in the same order as the lessons. In Strength of Materials the topic "Torsion" links to
   beam bending (`02`) today; it links to torsion of shafts (`08`).
8. "How this course is organised" on an overview page agrees with the new order. Ten outlines contradict it:
   Engineering Mechanics, Strength of Materials, Theory of Machines, Machine Design, Manufacturing Processes, Electromagnetic Fields,
   Digital Electronics, Signals & Systems, Heat Transfer and Power Systems. Statements that existing topics "can be added later" are corrected.
   The four cards on the Robotics overview, which describe the old groups, are replaced by the road map.

## New order

### Engineering Mechanics (`engineering-mechanics/`)

| Group | Pages, in order (id in brackets) |
|---|---|
| A · Statics | 1. Resultant of forces (`07`)<br>2. Equilibrium of a particle (`01`)<br>3. Truss analysis (`06`)<br>4. Beams (`04`)<br>5. Friction (`02`)<br>6. Belt friction (`09`)<br>7. Centroid & inertia (`08`)<br>8. Virtual work (`10`) |
| B · Particle dynamics | 9. Projectile motion (`03`)<br>10. Curvilinear motion (`11`)<br>11. Impact & restitution (`12`) |
| C · Rigid-body dynamics | 12. Slider–crank (`13`)<br>13. Rolling vs sliding (`14`)<br>14. Vibration (`15`) |
| Test yourself | Concept quiz (`05`) |

### Strength of Materials (`strength-of-materials/`)

| Group | Pages, in order (id in brackets) |
|---|---|
| A · Stress and strain | 1. Tensile test (`06`)<br>2. Mohr's circle (`01`)<br>3. Indeterminate bars (`07`) |
| B · Torsion and bending | 4. Torsion of shafts (`08`)<br>5. Bending stress & sections (`09`)<br>6. Shear in beams (`10`)<br>7. Beam bending (`02`) |
| C · Failure and energy | 8. Combined loading (`11`)<br>9. Pressure vessels (`05`)<br>10. Stress concentration (`13`)<br>11. Energy methods & impact (`12`)<br>12. Column buckling (`03`) |
| Test yourself | Concept quiz (`04`) |

### Thermodynamics (`thermodynamics/`)

| Group | Pages, in order (id in brackets) |
|---|---|
| A · Properties and the first law | 1. Phase change & quality (`10`)<br>2. Ideal-gas processes (`01`)<br>3. Real gas: van der Waals (`07`)<br>4. Filling a rigid tank (`15`) |
| B · The second law | 5. Second law & lost work (`05`)<br>6. Nozzle & choking (`11`)<br>7. Isentropic efficiency (`12`) |
| C · Cycles | 8. Heat-engine cycles (`02`)<br>9. Rankine steam cycle (`03`)<br>10. Reheat & regeneration (`09`)<br>11. Turbojet engine (`18`)<br>12. Refrigeration cycle (`06`) |
| D · Relations, mixtures and reactions | 13. Joule–Thomson throttling (`13`)<br>14. Ideal-gas mixtures (`16`)<br>15. Psychrometrics (`14`)<br>16. Combustion & flame temperature (`08`)<br>17. Chemical equilibrium (`17`) |
| Test yourself | Concept quiz (`04`) |

### Fluid Mechanics (`fluid-mechanics/`)

| Group | Pages, in order (id in brackets) |
|---|---|
| A · Fluids at rest | 1. Properties & viscosity (`01`)<br>2. Surface tension & capillarity (`22`)<br>3. Fluid statics (`02`)<br>4. Curved-surface forces (`23`)<br>5. Buoyancy & stability (`03`) |
| B · Equations of motion | 6. Kinematics & potential flow (`04`)<br>7. Bernoulli & energy (`05`)<br>8. Momentum equation (`06`)<br>9. Exact Navier–Stokes solutions (`15`)<br>10. Stream function & superposition (`16`)<br>11. Dimensional analysis & similarity (`14`) |
| C · Viscous flow | 12. Pipe flow & losses (`07`)<br>13. Parallel pipes (`19`)<br>14. Boundary layer (`09`)<br>15. Drag on a sphere (`10`)<br>16. Airfoil lift (`11`) |
| D · Compressible flow, channels and machines | 17. Compressible nozzle (`12`)<br>18. Oblique shocks (`20`)<br>19. Uniform channel flow (Manning) (`21`)<br>20. Open channel & hydraulic jump (`13`)<br>21. Turbomachinery: Euler head (`17`)<br>22. Pump & system curves (`18`) |
| Test yourself | Concept quiz (`08`) |

### Heat Transfer (`heat-transfer/`)

| Group | Pages, in order (id in brackets) |
|---|---|
| A · Conduction | 1. Composite wall (`01`)<br>2. Radial conduction (`07`)<br>3. Internal generation (`08`)<br>4. Fins (`02`)<br>5. Transient cooling (`03`)<br>6. Semi-infinite solid (`13`) |
| B · Convection | 7. Boundary layer (`09`)<br>8. Internal flow (`10`)<br>9. Natural convection (`11`)<br>10. Boiling curve (`14`) |
| C · Radiation | 11. View factors (`12`)<br>12. Radiation & shields (`06`) |
| D · Exchangers and mass transfer | 13. Heat exchangers (`04`) |
| Test yourself | Concept quiz (`05`) |

### Theory of Machines (`theory-of-machines/`)

| Group | Pages, in order (id in brackets) |
|---|---|
| A · Kinematics | 1. Four-bar linkage (`02`)<br>2. Slider-crank (`01`)<br>3. Four-bar velocity (`08`) |
| B · Cams and gears | 4. Cam and follower (`06`)<br>5. Cam motion programs (`09`)<br>6. Involute gears (`07`)<br>7. Epicyclic gear trains (`03`) |
| C · Dynamics of machines | 8. Flywheel (`10`)<br>9. Balancing (`11`)<br>10. Governors (`12`)<br>11. Gyroscopic couple (`13`) |
| D · Vibration | 12. Single-DOF vibration (`04`)<br>13. Vibration isolation (`14`) |
| Test yourself | Concept quiz (`05`) |

### Machine Design (`machine-design/`)

| Group | Pages, in order (id in brackets) |
|---|---|
| A · Strength and failure | 1. Failure theories (`06`)<br>2. Stress concentration (`07`)<br>3. Fatigue & Goodman (`01`)<br>4. Shaft design (`03`)<br>5. Column buckling (`14`) |
| B · Joints | 6. Bolted joints (`05`)<br>7. Welded joints (`10`) |
| C · Machine elements | 8. Helical springs (`02`)<br>9. Rolling bearings (`08`)<br>10. Journal bearings (`13`)<br>11. Gear bending stress (`09`)<br>12. Clutches (`11`)<br>13. Belt drives (`12`) |
| Test yourself | Concept quiz (`04`) |

### Manufacturing Processes (`manufacturing-processes/`)

| Group | Pages, in order (id in brackets) |
|---|---|
| A · Casting and moulding | 1. Solidification (`03`)<br>2. Injection moulding (`10`) |
| B · Metal forming | 3. Forging (`08`)<br>4. Flat rolling (`06`)<br>5. Wire drawing (`07`)<br>6. Deep drawing (`05`) |
| C · Machining | 7. Metal cutting (`01`)<br>8. Tool life & economics (`02`)<br>9. Milling (`11`) |
| D · Joining, additive and quality | 10. Weld heat input (`09`)<br>11. Process capability (`12`) |
| Test yourself | Concept quiz (`04`) |

### IC Engines & Refrigeration (`ic-engines-refrigeration/`)

| Group | Pages, in order (id in brackets) |
|---|---|
| A · Engine fundamentals | 1. Engine cycles (`06`)<br>2. Fuel–air mixtures (`05`)<br>3. Engine performance (`01`)<br>4. Gas exchange (`07`)<br>5. Turbocharging (`13`) |
| B · Combustion and losses | 6. SI combustion (`08`)<br>7. Knock (`09`)<br>8. Emissions (`10`)<br>9. Heat transfer (`11`)<br>10. Friction (`12`) |
| C · Refrigeration and air conditioning | 11. Air refrigeration (`02`)<br>12. Psychrometrics (`03`) |
| Test yourself | Concept quiz (`04`) |

### Robotics (`robotics-lab/`)

| Group | Pages, in order (id in brackets) |
|---|---|
| A · Foundations | 1. Notation cheat-sheet (`notation`)<br>2. What is a robot? (`01`)<br>3. Joints, DOF & workspace (`02`)<br>4. Workspace gallery (`02b`)<br>5. Actuators, sensors, grippers (`03`) |
| B · Position and orientation | 6. Frames: position & orientation (`04`)<br>7. Homogeneous transformation (`05`)<br>8. Rotation matrices & composition (`06`)<br>9. Cylindrical & spherical (`07`)<br>10. Roll-pitch-yaw & Euler (`08`)<br>11. Axis–angle & quaternions (`23`) |
| C · Kinematics | 12. Denavit–Hartenberg (`09`)<br>13. DH table & forward kinematics (`10`)<br>14. FK of spatial arms (`11`)<br>15. Inverse kinematics (`12`)<br>16. Closed-form IK with orientation (`32`)<br>17. Velocity propagation (`36`)<br>18. Jacobian & singularity (`13`)<br>19. Statics & force ellipse (`24`)<br>20. Redundancy & null space (`25`) |
| D · Motion planning | 21. Trajectory planning (`14`)<br>22. Via points & splines (`31`)<br>23. Path planning (`26`) |
| E · Dynamics and control | 24. Robot dynamics (`15`)<br>25. Mass matrix, Coriolis, gravity (`37`)<br>26. Inverse dynamics (`30`)<br>27. Gear reduction & reflected inertia (`33`)<br>28. Joint servo control (`29`)<br>29. Computed-torque control (`34`)<br>30. Force control & compliance (`35`) |
| F · Perception and mobile robots | 31. Camera & vision (`27`)<br>32. Mobile robots (`28`)<br>33. Programming pick-and-place (`38`) |
| G · Challenges | 34. DH playground (`16`)<br>35. Pose Match (`17`)<br>36. IK Challenge (`18`)<br>37. DH Detective (`19`)<br>38. Singularity Hunter (`20`)<br>39. Rotation Predictor (`21`)<br>Progress & skills (`progress`) |
| Test yourself | Concept quiz (`22`) |

### Basic Electrical Circuits (`basic-electrical-circuits/`)

| Group | Pages, in order (id in brackets) |
|---|---|
| A · Resistive circuits | 1. Ohm & Kirchhoff (`01`)<br>2. Wheatstone bridge & Δ–Y (`12`)<br>3. Nodal analysis (`02`)<br>4. Mesh analysis (`10`)<br>5. Superposition & source transformation (`11`)<br>6. Thevenin & max power (`03`)<br>7. Op-amp circuits (`07`) |
| B · Transients | 8. Capacitors & inductors (`13`)<br>9. RC & RL transients (`04`)<br>10. Second-order RLC (`05`) |
| C · Sinusoidal steady state | 11. AC, phasors & resonance (`06`)<br>12. AC power (`14`)<br>13. Three-phase systems (`09`)<br>14. Coupled circuits & transformer (`15`) |
| D · Transform methods | 15. Frequency response & filters (`16`)<br>16. Laplace analysis (`17`)<br>17. Fourier series (`18`)<br>18. Fourier transform (`19`)<br>19. Two-port networks (`20`) |
| Test yourself | Concept quiz (`08`) |

### Electromagnetic Fields (`electromagnetics/`)

| Group | Pages, in order (id in brackets) |
|---|---|
| A · Electrostatics | 1. Point charges (`01`)<br>2. Gauss’s law (`05`)<br>3. Layered dielectrics (`06`)<br>4. Laplace’s equation (`07`) |
| B · Magnetostatics and induction | 5. Biot–Savart (`08`)<br>6. Magnetic circuit (`09`)<br>7. Faraday’s law (`10`) |
| C · Waves | 8. Plane waves (`11`)<br>9. Skin effect (`03`)<br>10. Reflection (`12`) |
| D · Guided waves and radiation | 11. Transmission line (`02`)<br>12. Waveguide (`13`)<br>13. Antennas (`14`) |
| Test yourself | Concept quiz (`04`) |

### Electrical Machines (`electrical-machines/`)

| Group | Pages, in order (id in brackets) |
|---|---|
| A · Magnetics and transformers | 1. Magnetic circuits (`06`)<br>2. Transformer (`01`)<br>3. Autotransformer (`07`) |
| B · DC machines | 4. DC generator build-up (`11`)<br>5. DC motor (`02`) |
| C · AC machines | 6. Rotating magnetic field (`08`)<br>7. Induction motor (`03`)<br>8. Induction power flow (`10`)<br>9. Single-phase induction (`12`)<br>10. Synchronous generator (`09`)<br>11. Synchronous motor (`05`)<br>12. Stepper motor (`13`) |
| Test yourself | Concept quiz (`04`) |

### Power Systems (`power-systems/`)

| Group | Pages, in order (id in brackets) |
|---|---|
| A · Components | 1. Per-unit system (`06`)<br>2. Transformer (`12`)<br>3. Transmission line (`01`)<br>4. SIL & compensation (`13`)<br>5. Power-factor correction (`03`) |
| B · Steady-state operation | 6. PV curve (`09`)<br>7. Economic dispatch (`10`)<br>8. Load–frequency control (`11`) |
| C · Faults and stability | 9. Short-circuit faults (`05`)<br>10. Symmetrical components (`07`)<br>11. Unsymmetrical faults (`08`)<br>12. Transient stability (`02`) |
| Test yourself | Concept quiz (`04`) |

### Power Electronics (`power-electronics/`)

| Group | Pages, in order (id in brackets) |
|---|---|
| A · Devices | 1. Switch losses (`09`) |
| B · AC to DC | 2. Diode bridge filter (`05`)<br>3. Controlled rectifier (`01`)<br>4. 3-phase rectifier (`06`)<br>5. Boost PFC (`12`) |
| C · DC to DC | 6. DC–DC converters (`02`)<br>7. DCM buck (`07`)<br>8. Flyback & forward (`08`)<br>9. Resonant converter (`10`) |
| D · DC to AC and drives | 10. PWM inverter (`03`)<br>11. 3-phase inverter (`11`)<br>12. DC motor drive (`13`) |
| Test yourself | Concept quiz (`04`) |

### Control Systems (`control-systems/`)

| Group | Pages, in order (id in brackets) |
|---|---|
| A · Modelling | 1. Modelling mechanical & motor systems (`14`)<br>2. Block diagrams & Mason (`13`)<br>3. Linearisation (`15`) |
| B · Time response | 4. Second-order response (`01`)<br>5. Pole–zero explorer (`08`)<br>6. Steady-state error (`10`)<br>7. Routh stability (`03`) |
| C · Frequency and root-locus design | 8. Root locus (`04`)<br>9. Bode & Nyquist (`05`)<br>10. Sensitivity S & T (`11`)<br>11. Lead & lag compensators (`09`)<br>12. PID control (`02`)<br>13. Ziegler–Nichols tuning (`16`) |
| D · State space | 14. State space (`06`)<br>15. Controllability & observability (`17`)<br>16. Observers & separation (`18`)<br>17. LQR (`19`)<br>18. Lyapunov stability (`20`) |
| E · Digital and robust control | 19. Digital control (`12`) |
| Test yourself | Concept quiz (`07`) |

### Analog Electronics (`analog-electronics/`)

| Group | Pages, in order (id in brackets) |
|---|---|
| A · Diode circuits | 1. Rectifier + filter (`01`)<br>2. Zener regulator (`07`) |
| B · Transistor amplifiers | 3. BJT amplifier (`02`)<br>4. MOSFET amplifier (`05`)<br>5. Loading & cascades (`13`)<br>6. Frequency response (`03`) |
| C · Integrated building blocks | 7. Differential pair (`09`) |
| D · Feedback and stability | 8. Negative feedback (`10`)<br>9. Op-amp amplifiers (`06`)<br>10. Active filter (`08`)<br>11. Wien-bridge oscillator (`12`) |
| E · Output and nonlinear circuits | 12. Output stages (`11`) |
| Test yourself | Concept quiz (`04`) |

### Digital Electronics (`digital-electronics/`)

| Group | Pages, in order (id in brackets) |
|---|---|
| A · Numbers and codes | 1. Number systems & codes (`01`)<br>2. Error-detecting & correcting codes (`02`) |
| B · Boolean logic | 3. Logic gates (`03`)<br>4. Boolean algebra (`04`)<br>5. K-map minimisation (`06`)<br>6. Quine–McCluskey method (`18`)<br>7. Logic families (CMOS) (`05`)<br>8. Hazards & glitches (`07`) |
| C · Combinational blocks | 9. Multiplexers & decoders (`08`)<br>10. Adders (`09`)<br>11. Carry look-ahead (`10`)<br>12. BCD adder & 7-segment (`19`)<br>13. Comparator & priority encoder (`20`) |
| D · Sequential circuits | 14. Latches vs flip-flops (`21`)<br>15. SR latch race & metastability (`27`)<br>16. Flip-flops & counters (`11`)<br>17. Setup, hold & f_max (`12`)<br>18. Counter design (excitation tables) (`22`)<br>19. Ripple vs synchronous counters (`23`)<br>20. Universal shift register (`24`)<br>21. Shift registers & LFSR (`13`)<br>22. State machines (`14`)<br>23. Shift-and-add multiplier (RTL) (`26`) |
| E · Memory and conversion | 24. ROM, RAM & memory expansion (`15`)<br>25. PLA / PAL (`25`)<br>26. DAC & ADC (`16`) |
| Test yourself | Concept quiz (`17`) |

### Signals & Systems (`signals-and-systems/`)

| Group | Pages, in order (id in brackets) |
|---|---|
| A · Signals and LTI systems | 1. Time-variable transforms (`06`)<br>2. Convolution (`02`)<br>3. Difference equations (`12`) |
| B · Fourier analysis | 4. Fourier series (`01`)<br>5. Fourier transform pairs (`07`)<br>6. Frequency response (`08`)<br>7. Ideal filters & windows (`13`)<br>8. Amplitude modulation (`09`)<br>9. Sampling & aliasing (`03`)<br>10. DFT & windowing (`05`) |
| C · Transform analysis | 11. Laplace & the s-plane (`10`)<br>12. Z-transform & unit circle (`11`) |
| Test yourself | Concept quiz (`04`) |

### Communication Systems (`communication-systems/`)

| Group | Pages, in order (id in brackets) |
|---|---|
| A · Analog modulation | 1. Amplitude modulation (`01`)<br>2. Coherent detection (`07`)<br>3. Frequency modulation (`02`)<br>4. Noise performance (`08`) |
| B · Pulse and baseband transmission | 5. Sampling (`05`)<br>6. PCM (`06`)<br>7. Raised cosine (`09`) |
| C · Digital passband transmission | 8. Digital modulation (`03`)<br>9. Spread spectrum (`13`) |
| D · Information and coding | 10. Entropy & BSC (`11`)<br>11. Shannon capacity (`10`)<br>12. Hamming codes (`12`) |
| Test yourself | Concept quiz (`04`) |

### Microprocessors & Microcontrollers (`microprocessors/`)

| Group | Pages, in order (id in brackets) |
|---|---|
| A · The processor | 1. A tiny CPU (`01`)<br>2. ALU flags (`05`)<br>3. BCD & DAA (`13`)<br>4. The stack (`07`)<br>5. T-states & delays (`06`) |
| B · Memory and I/O | 6. Address decoding (`02`)<br>7. Interrupts (`08`)<br>8. 8255 PPI (`09`)<br>9. DMA (`12`) |
| C · Peripherals | 10. Timers (`03`)<br>11. A/D conversion (`10`)<br>12. Serial I/O (`11`) |
| Test yourself | Concept quiz (`04`) |

## Files to change or create
- `*/src/lessons.ts`, `*/src/content/home.0.html`, `robotics-lab/src/content/home.1.html`, content files that
  mention a lesson number
- `shared/src/course.ts` (its `numbered` option goes away), `shared/src/components/` (`Shell.tsx`, `Sidebar.tsx`,
  `Lesson.tsx`), `shared/src/styles.css`
- Quiz labs, the labs that mention a lesson number, `robotics-lab/src/labs/Progress.tsx`,
  `robotics-lab/src/lib/presets.ts` and `progress.ts`
- `tools/content-lib.cjs`, `tools/new-course.cjs`, `tests/project/`, `tests/support/`
- `CLAUDE.md` (how to refer to a lesson), `.claude/spec/README.md` (status)

## New dependencies
None.

## Rules
- The course specs insert new lessons into this order; they do not change it.
- A reference to an id that does not exist fails a test.

## Out of scope
New lessons, new labs, and changes to lesson explanations. The "Textbook extra" labels above lesson titles stay until
the course specs reach those lessons.

## Definition of done
- [x] A comparison with `main` shows the same 349 pages and 21 overviews: none lost, none added
- [x] A test keeps today's ids and their order. It allows new pages between them, which the course specs will add
- [x] A test fails on a number typed into a title, on a "Textbook extras" group, and on a plain "lesson NN"
- [x] Every old address opens the same lesson as before
- [x] Number, road map and Previous/Next agree on every page
- [x] The last number of each course equals its lesson count on the home page
- [x] Every lesson reference opens the lesson it meant before
- [x] A quiz score saved with the old build is still shown
