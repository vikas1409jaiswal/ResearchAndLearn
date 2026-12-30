# Specs

One file per feature, `NN-<slug>.md`, approved before any code. The plan with the same number goes in
`../plans/`. Work done before 2026-12-29 has no spec. Build one with `/build-feature <number>`.

Goal: one app where students of Mechanical, Electrical, Electronics and Computer Science engineering find every core
topic with full derivations, proofs, worked problems and 3D labs, in the order they should learn it.

What every lesson must contain is in [LESSON-STANDARD.md](LESSON-STANDARD.md).

In total: 47 courses (21 existing, 26 new) and 708 pages, of which 380 are new and 479 have a 3D lab.

Status is `draft`, `approved`, `building` or `merged`. Update it in the pull request that changes it.

## Platform

| # | Spec | Needs | Status |
|---|---|---|---|
| 01 | [Code quality baseline](01-code-quality.md) | none | merged |
| 02 | [One shared kit](02-shared-kit.md) | 01 | merged |
| 03 | [Course catalogue and Computer Science branch](03-course-catalogue.md) | 02 | merged |
| 04 | [Put every lesson in learning order](04-lesson-order.md) | 02, 03 | merged |
| 05 | [Lesson format and checker](05-lesson-format.md) | 02, 04, 07 | merged |
| 06 | [3D lab kit](06-lab-3d-kit.md) | 02 | merged |
| 07 | [Physics and browser tests](07-lab-tests.md) | 02 | merged |
| 08 | [Home page, learning paths and search](08-home-and-search.md) | 03, 04 | merged |
| 09 | [Practice problems, tests and progress](09-practice-and-progress.md) | 05, 07 | merged |
| 10 | [Speed, accessibility and offline use](10-performance-and-accessibility.md) | 06, 08 | merged |

## Courses

All need specs 01 to 07.

### Mathematics for all branches

| # | Course | Pages | New pages | 3D labs | Status |
|---|---|---|---|---|---|
| 11 | [Engineering Mathematics I: Calculus, Linear Algebra & Differential Equations](11-engineering-mathematics-1.md) (new course) | 13 | 13 | 12 | merged |
| 12 | [Engineering Mathematics II: Complex Analysis, Probability & Numerical Methods](12-engineering-mathematics-2.md) (new course) | 13 | 13 | 10 | merged |

### Mechanical

| # | Course | Pages | New pages | 3D labs | Status |
|---|---|---|---|---|---|
| 13 | [Engineering Mechanics](13-engineering-mechanics.md) | 20 | 6 | 16 | merged |
| 14 | [Strength of Materials](14-strength-of-materials.md) | 16 | 4 | 13 | merged |
| 15 | [Thermodynamics](15-thermodynamics.md) | 21 | 4 | 10 | merged |
| 16 | [Fluid Mechanics](16-fluid-mechanics.md) | 26 | 4 | 21 | merged |
| 17 | [Heat Transfer](17-heat-transfer.md) | 17 | 4 | 15 | draft |
| 18 | [Theory of Machines](18-theory-of-machines.md) | 17 | 4 | 13 | draft |
| 19 | [Machine Design](19-machine-design.md) | 17 | 4 | 15 | draft |
| 20 | [Manufacturing Processes](20-manufacturing-processes.md) | 18 | 7 | 16 | draft |
| 21 | [IC Engines & Refrigeration](21-ic-engines-refrigeration.md) | 16 | 4 | 7 | draft |
| 22 | [Robotics](22-robotics-lab.md) | 41 | 1 | 36 | draft |
| 23 | [Materials Science](23-materials-science.md) (new course) | 12 | 12 | 9 | draft |
| 24 | [Finite Element Method](24-finite-element-method.md) (new course) | 12 | 12 | 9 | draft |
| 25 | [Industrial Engineering & Operations Research](25-operations-research.md) (new course) | 10 | 10 | 5 | draft |

### Electrical

| # | Course | Pages | New pages | 3D labs | Status |
|---|---|---|---|---|---|
| 26 | [Basic Electrical Circuits](26-basic-electrical-circuits.md) | 20 | 1 | 11 | draft |
| 27 | [Electromagnetic Fields](27-electromagnetics.md) | 17 | 4 | 17 | draft |
| 28 | [Electrical Machines](28-electrical-machines.md) | 16 | 4 | 13 | draft |
| 29 | [Power Systems](29-power-systems.md) | 15 | 3 | 7 | draft |
| 30 | [Power Electronics](30-power-electronics.md) | 16 | 4 | 6 | draft |
| 31 | [Control Systems](31-control-systems.md) | 21 | 2 | 12 | draft |
| 32 | [Measurements & Instrumentation](32-measurements-instrumentation.md) (new course) | 11 | 11 | 5 | draft |
| 33 | [Switchgear, Protection & High Voltage](33-switchgear-protection.md) (new course) | 12 | 12 | 7 | draft |

### Electronics

| # | Course | Pages | New pages | 3D labs | Status |
|---|---|---|---|---|---|
| 34 | [Analog Electronics](34-analog-electronics.md) | 16 | 4 | 5 | draft |
| 35 | [Digital Electronics](35-digital-electronics.md) | 26 | 0 | 7 | draft |
| 36 | [Signals & Systems](36-signals-and-systems.md) | 14 | 2 | 7 | draft |
| 37 | [Communication Systems](37-communication-systems.md) | 17 | 5 | 9 | draft |
| 38 | [Microprocessors & Microcontrollers](38-microprocessors.md) | 15 | 3 | 5 | draft |
| 39 | [Semiconductor Devices](39-semiconductor-devices.md) (new course) | 13 | 13 | 11 | draft |
| 40 | [Digital Signal Processing](40-digital-signal-processing.md) (new course) | 11 | 11 | 6 | draft |
| 41 | [VLSI Design](41-vlsi-design.md) (new course) | 12 | 12 | 8 | draft |
| 42 | [Microwave Engineering](42-microwave-engineering.md) (new course) | 11 | 11 | 8 | draft |

### Computer Science

| # | Course | Pages | New pages | 3D labs | Status |
|---|---|---|---|---|---|
| 43 | [Programming & Data Structures](43-programming-data-structures.md) (new course) | 13 | 13 | 11 | draft |
| 44 | [Discrete Mathematics](44-discrete-mathematics.md) (new course) | 12 | 12 | 8 | draft |
| 45 | [Design & Analysis of Algorithms](45-algorithms.md) (new course) | 14 | 14 | 12 | draft |
| 46 | [Computer Organisation & Architecture](46-computer-architecture.md) (new course) | 12 | 12 | 10 | draft |
| 47 | [Operating Systems](47-operating-systems.md) (new course) | 12 | 12 | 8 | draft |
| 48 | [Database Management Systems](48-database-systems.md) (new course) | 12 | 12 | 5 | draft |
| 49 | [Computer Networks](49-computer-networks.md) (new course) | 12 | 12 | 7 | draft |
| 50 | [Theory of Computation](50-theory-of-computation.md) (new course) | 12 | 12 | 8 | draft |
| 51 | [Compiler Design](51-compiler-design.md) (new course) | 11 | 11 | 7 | draft |
| 52 | [Machine Learning](52-machine-learning.md) (new course) | 13 | 13 | 12 | draft |
| 53 | [Artificial Intelligence](53-artificial-intelligence.md) (new course) | 10 | 10 | 9 | draft |
| 54 | [Computer Graphics](54-computer-graphics.md) (new course) | 11 | 11 | 10 | draft |
| 55 | [Cryptography & Information Security](55-information-security.md) (new course) | 12 | 12 | 7 | draft |
| 56 | [Distributed Systems & Cloud](56-distributed-systems.md) (new course) | 10 | 10 | 8 | draft |
| 57 | [Software Engineering](57-software-engineering.md) (new course) | 10 | 10 | 6 | draft |

## Suggested build order

1. **01 to 04**: clean code, one catalogue, lessons in order. The app is better at once, with no new lessons.
2. **05 to 07**: lesson format, 3D kit, tests.
3. **13 Engineering Mechanics** as the pilot course. Review it closely and correct
   the standard before repeating it 46 times.
4. **11, 43, 44**: the mathematics and Computer Science foundations others rely on.
5. **08**: home page and search, once there is more to find.
6. The remaining courses, following the study orders in spec 03 and alternating branches.
7. **09 and 10** at any time after what they need; before the last courses is best.
