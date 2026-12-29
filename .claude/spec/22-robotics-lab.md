# 22 · Robotics

Branch: `feature/course-robotics-lab`

## Overview
The course has 40 pages besides the overview and quiz, with 60 short derivations and 25 3D labs. This spec brings every lesson to the standard, adds 1 missing topic and gives 36 of the 41 pages a 3D lab.

Reference: Craig, Introduction to Robotics: Mechanics and Control.

## Depends on
- To build: specs 01 to 07.
- For the student (listed in the catalogue, not needed to build): [Engineering Mechanics](13-engineering-mechanics.md), [Control Systems](31-control-systems.md).

## Requirements
1. The lessons are exactly those below, in this order and in these groups.
2. Every lesson meets [LESSON-STANDARD.md](LESSON-STANDARD.md) and is marked `standard: 1`. Rows that say "no derivation" are exempt.
3. "Derive or prove" is the minimum. Items marked "stated" or "outlined" need the idea and a citation, not a full proof.
4. The lab column gives the type and subject. An existing 2D lab stays beside its new 3D view when it still teaches something; otherwise it is replaced.
5. The quiz grows to at least three questions per lesson, and the overview page gives the road map and the key results.
6. Page ids do not change. New pages take the next free id.

## Lessons

### A · Foundations

| Page | Lesson | Derive or prove | Lab |
|---|---|---|---|
| `notation` | Notation cheat-sheet | no derivation: reference page | 2D: existing lab kept |
| `01` | What is a robot? | mobility from Gruebler's formula | 3D: existing lab kept |
| `02` | Joints, DOF & workspace | workspace area of a 2R arm | 3D: existing lab kept |
| `02b` | Workspace gallery | reach limits of the standard arms | 3D: existing lab kept |
| `03` | Actuators, sensors, grippers | encoder resolution; grasp force and friction cone | 3D: gripper with friction cones |

### B · Position and orientation

| Page | Lesson | Derive or prove | Lab |
|---|---|---|---|
| `04` | Frames: position & orientation | RᵀR = I and det R = 1 | 3D: existing lab kept |
| `05` | Homogeneous transformation | inverse in closed form; group properties of SE(3) | 3D: existing lab kept |
| `06` | Rotation matrices & composition | fixed and moving axis order; Euler's rotation theorem | 3D: existing lab kept |
| `07` | Cylindrical & spherical | inverse map and its singular lines | 3D: existing lab kept |
| `08` | Roll-pitch-yaw & Euler | inverse formulas; gimbal lock proof | 3D: existing lab kept |
| `23` | Axis–angle & quaternions | Rodrigues' formula; double cover; slerp | 3D: existing lab kept |

### C · Kinematics

| Page | Lesson | Derive or prove | Lab |
|---|---|---|---|
| `09` | Denavit–Hartenberg | four parameters suffice | 3D: existing lab kept |
| `10` | DH table & forward kinematics | product of link transforms | 3D: existing lab kept |
| `11` | FK of spatial arms | SCARA, Stanford and PUMA arms | 3D: existing lab kept |
| `12` | Inverse kinematics | two-link solution; existence and number of solutions | 3D: existing lab kept |
| `32` | Closed-form IK with orientation | Pieper's wrist-centre result | 3D: wrist-centre construction on a 6R arm; existing 2D lab kept |
| `36` | Velocity propagation | link-to-link recursion | 3D: angular and linear velocity vectors on each link; existing 2D lab kept |
| `13` | Jacobian & singularity | geometric and analytic Jacobian; singular values | 3D: existing lab kept |
| `24` | Statics & force ellipse | τ = JᵀF from virtual work; velocity–force duality | 3D: force and velocity ellipsoids on a spatial arm; existing 2D lab kept |
| `25` | Redundancy & null space | pseudoinverse as least norm; damped least squares | 3D: 7R arm moving in its null space; existing 2D lab kept |

### D · Motion planning

| Page | Lesson | Derive or prove | Lab |
|---|---|---|---|
| `14` | Trajectory planning | cubic, quintic and trapezoidal profiles | 3D: existing lab kept |
| `31` | Via points & splines | continuity system for cubic splines | 2D: existing lab kept |
| `26` | Path planning | potential-field local minima; A* optimality; RRT completeness in probability | 3D: planner among 3D obstacles |

### E · Dynamics and control

| Page | Lesson | Derive or prove | Lab |
|---|---|---|---|
| `15` | Robot dynamics | Lagrange equations of a 2R arm | 3D: existing lab kept |
| `37` | Mass matrix, Coriolis, gravity | M is positive definite; Ṁ − 2C is skew-symmetric | 3D: inertia ellipsoid that changes with pose; existing 2D lab kept |
| `30` | Inverse dynamics | Newton–Euler recursion and its O(n) cost | 3D: existing lab kept |
| `33` | Gear reduction & reflected inertia | n²J reflection; optimum ratio | 2D: existing lab kept |
| `29` | Joint servo control | PD gains; steady error under gravity | 2D: existing lab kept |
| `34` | Computed-torque control | error dynamics; Lyapunov proof for PD plus gravity | 3D: arm tracking a path; existing 2D lab kept |
| `35` | Force control & compliance | impedance and hybrid control | 3D: arm pressing on a compliant wall; existing 2D lab kept |

### F · Perception and mobile robots

| Page | Lesson | Derive or prove | Lab |
|---|---|---|---|
| `27` | Camera & vision | pinhole model; calibration; epipolar constraint | 3D: existing lab kept |
| `28` | Mobile robots | non-holonomic constraint; odometry error growth | 3D: differential-drive robot on a floor; existing 2D lab kept |
| new | State estimation and SLAM | Kalman filter as the minimum-variance estimate; extended filter | 3D: robot with covariance ellipsoids and landmarks |
| `38` | Programming pick-and-place | approach and retreat frames | 3D: pick-and-place cell; existing 2D lab kept |

### G · Challenges

| Page | Lesson | Derive or prove | Lab |
|---|---|---|---|
| `16` | DH playground | no derivation: practice page | 3D: existing lab kept |
| `17` | Pose Match | no derivation: practice page | 3D: existing lab kept |
| `18` | IK Challenge | no derivation: practice page | 3D: existing lab kept |
| `19` | DH Detective | no derivation: practice page | 3D: existing lab kept |
| `20` | Singularity Hunter | no derivation: practice page | 3D: existing lab kept |
| `21` | Rotation Predictor | no derivation: practice page | 3D: existing lab kept |
| `progress` | Progress & skills | no derivation: progress page | none |

## Files to change or create
- `robotics-lab/src/`: `lessons.ts`, `content/`, `labs/`, `lib/`
- The catalogue entry, `README.md`, `COURSES.md`
- `tests/robotics-lab/`

## New dependencies
None.

## Rules
- Build and commit one group at a time; typecheck and tests pass at each commit.
- Equations go in `src/lib/` with tests whose expected values are worked by hand.
- A part that a second course needs moves to `shared/`; no course imports another.
- Original text and figures only; books are cited by chapter.

## Out of scope
- Topics not in the tables. Suggestions go in the pull request as a possible later spec.
- Randomised numeric problems, until spec 09 is merged.

## Definition of done
- [ ] All 41 pages are present in the order above, and the lesson checker passes for each that is not exempt
- [ ] Every item under "Derive or prove" is present, step by step, and was checked by a second reading
- [ ] 36 pages have a working 3D lab
- [ ] Lab functions are tested, including one limiting case each
- [ ] The browser test passes for this course: sliders at both ends, no console errors, no `NaN`
- [ ] Worked examples and practice answers were recomputed independently
- [ ] Typecheck, all tests and the build pass
