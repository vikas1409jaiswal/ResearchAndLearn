export interface Page {
  id: string
  title: string
  sub?: string
}
export interface Group {
  name: string
  pages: Page[]
}

export const GROUPS: Group[] = [
  {
    name: 'Start',
    pages: [
      { id: 'home', title: 'Overview & roadmap' },
      { id: 'notation', title: 'Notation cheat-sheet', sub: 'your symbols in one place' },
    ],
  },
  {
    name: 'A · Foundations',
    pages: [
      { id: '01', title: 'What is a robot?', sub: 'Lectures 1–4 · classification' },
      { id: '02', title: 'Joints, DOF & workspace', sub: 'Lectures 5–7 · workspace explorer' },
      { id: '02b', title: 'Workspace gallery', sub: 'compare robot types · playground' },
      { id: '03', title: 'Actuators, sensors, grippers', sub: 'Lectures 8–10' },
    ],
  },
  {
    name: 'B · Kinematics (your notes)',
    pages: [
      { id: '04', title: 'Frames: position & orientation', sub: 'Lecture 11' },
      { id: '05', title: 'Homogeneous transformation', sub: 'Lecture 12' },
      { id: '06', title: 'Rotation matrices & composition', sub: 'Lecture 13' },
      { id: '07', title: 'Cylindrical & spherical', sub: 'Lectures 13–14' },
      { id: '08', title: 'Roll-pitch-yaw & Euler', sub: 'Lecture 14' },
      { id: '09', title: 'Denavit–Hartenberg', sub: 'Lecture 15' },
      { id: '10', title: 'DH table & forward kinematics', sub: 'Lecture 16' },
    ],
  },
  {
    name: 'C · Beyond your notes',
    pages: [
      { id: '11', title: 'FK of spatial arms', sub: 'Lectures 17–20' },
      { id: '12', title: 'Inverse kinematics', sub: 'Lectures 17–20' },
      { id: '13', title: 'Jacobian & singularity', sub: 'Lecture 23' },
      { id: '14', title: 'Trajectory planning', sub: 'Lectures 21–22' },
      { id: '15', title: 'Robot dynamics', sub: 'Lectures 24–29' },
    ],
  },
  {
    name: 'C2 · Textbook extras (Craig · Spong · Siciliano)',
    pages: [
      { id: '23', title: 'Axis–angle & quaternions', sub: 'slerp vs Euler interpolation · 3D' },
      { id: '24', title: 'Statics & force ellipse', sub: 'τ = Jᵀ F · 2D' },
      { id: '25', title: 'Redundancy & null space', sub: 'pseudo-inverse, obstacle avoidance · 2D' },
      { id: '26', title: 'Path planning', sub: 'potential field vs A* · 2D' },
      { id: '27', title: 'Camera & vision', sub: 'pinhole projection · 3D' },
      { id: '28', title: 'Mobile robots', sub: 'differential drive, go-to-goal · 2D' },
      { id: '29', title: 'Joint servo control', sub: 'PID, gravity, saturation · 2D' },
      { id: '30', title: 'Inverse dynamics', sub: 'torque along a trajectory · 3D' },
      { id: '32', title: 'Closed-form IK with orientation', sub: 'Craig Ch.4 · 2D' },
      { id: '36', title: 'Velocity propagation', sub: 'Craig Ch.5 · 2D' },
      { id: '37', title: 'Mass matrix, Coriolis, gravity', sub: 'Craig Ch.6 · 2D' },
      { id: '31', title: 'Via points & splines', sub: 'Craig Ch.7 · 2D' },
      { id: '33', title: 'Gear reduction & reflected inertia', sub: 'Craig Ch.8 · 2D' },
      { id: '34', title: 'Computed-torque control', sub: 'Craig Ch.10 · 2D' },
      { id: '35', title: 'Force control & compliance', sub: 'Craig Ch.11 · 2D' },
      { id: '38', title: 'Programming pick-and-place', sub: 'Craig Ch.12–13 · 2D' },
    ],
  },
  { name: 'D · Experiment', pages: [{ id: '16', title: 'DH playground', sub: 'build any arm' }] },
  {
    name: 'E · Challenges (test yourself)',
    pages: [
      { id: '17', title: 'Pose Match', sub: 'frames & roll-pitch-yaw' },
      { id: '18', title: 'IK Challenge', sub: 'reach the target' },
      { id: '19', title: 'DH Detective', sub: 'rebuild a mystery arm' },
      { id: '20', title: 'Singularity Hunter', sub: 'where det J = 0' },
      { id: '21', title: 'Rotation Predictor', sub: 'order of rotations' },
      { id: '22', title: 'Concept Quiz', sub: '8 random questions' },
      { id: 'progress', title: 'Progress & skills', sub: 'your mastery per topic' },
    ],
  },
]
export const FLAT: Page[] = GROUPS.flatMap((g) => g.pages)

const raw = import.meta.glob('./content/*.html', { query: '?raw', import: 'default', eager: true }) as Record<
  string,
  string
>
export const content = (id: string, part: 0 | 1): string => raw[`./content/${id}.${part}.html`] ?? ''
