/** Name + definition for slider symbols; matched against the TeX label (first match wins). */
export interface Gloss {
  name: string
  def: string
}
const G: [RegExp, Gloss][] = [
  [
    /Borg,x/,
    {
      name: 'origin of B, x',
      def: 'x-coordinate of the origin of frame B measured in the universal frame U (translation of the frame along x̂_U).',
    },
  ],
  [/Borg,y/, { name: 'origin of B, y', def: 'y-coordinate of the origin of frame B measured in U.' }],
  [/Borg,z/, { name: 'origin of B, z', def: 'z-coordinate of the origin of frame B measured in U.' }],
  [
    /^\\alpha\\ \(\\text\{roll/,
    {
      name: 'roll',
      def: 'Rotation about the x̂ axis (ship rolling side to side). First rotation in R = Rot(ẑ,ψ)·Rot(ŷ,β)·Rot(x̂,α).',
    },
  ],
  [
    /^\\beta\\ \(\\text\{pitch/,
    {
      name: 'pitch',
      def: 'Rotation about the ŷ axis (bow up/down). At β = ±90° the roll and yaw axes align — gimbal lock.',
    },
  ],
  [/^\\psi\\ \(\\text\{yaw/, { name: 'yaw', def: 'Rotation about the ẑ axis (turning left/right).' }],
  [
    /^q_x$/,
    {
      name: 'translate x',
      def: 'Translation along x̂ in Trans(q_x, q_y, q_z). Translations commute with each other.',
    },
  ],
  [/^q_y$/, { name: 'translate y', def: 'Translation along ŷ.' }],
  [/^q_z$/, { name: 'translate z', def: 'Translation along ẑ.' }],
  [
    /about \}\\hat z/,
    {
      name: 'rotation angle',
      def: 'Angle of the operator Rot(ẑ,θ) — a rotation about the z axis (right-hand rule).',
    },
  ],
  [
    /first, about/,
    { name: 'first rotation', def: 'Angle of the first rotation, about x̂. Applied first in both cubes.' },
  ],
  [
    /second, about/,
    {
      name: 'second rotation',
      def: 'Angle of the second rotation, about ŷ — fixed y (left cube) or the cube’s own y′ (right cube).',
    },
  ],
  [
    /polar, from/,
    {
      name: 'polar angle',
      def: 'Spherical coordinate α: angle of the radial direction measured down from the +z axis.',
    },
  ],
  [
    /azimuth/,
    { name: 'azimuth', def: 'Spherical coordinate β: rotation about ẑ giving the heading in the x–y plane.' },
  ],
  [
    /apply first/,
    {
      name: 'steps applied',
      def: 'How many of the three rotations are applied (0–3) so you can watch the orientation build up one rotation at a time.',
    },
  ],
  [
    /^\\theta_i$/,
    {
      name: 'joint angle',
      def: 'DH θᵢ: rotation about z_{i−1} from x_{i−1} to xᵢ. The variable of a revolute joint.',
    },
  ],
  [
    /^d_i$/,
    {
      name: 'link offset',
      def: 'DH dᵢ: distance along z_{i−1} from origin i−1 to where xᵢ meets that axis. The variable of a prismatic joint.',
    },
  ],
  [/^a_i$/, { name: 'link length', def: 'DH aᵢ: length of the common normal, measured along xᵢ.' }],
  [/^\\alpha_i$/, { name: 'link twist', def: 'DH αᵢ: angle from z_{i−1} to zᵢ measured about xᵢ.' }],
  [/^L_1$/, { name: 'link 1 length', def: 'Length L₁ of the first link (shoulder → elbow).' }],
  [/^L_2$/, { name: 'link 2 length', def: 'Length L₂ of the second link (elbow → tool).' }],
  [/x_\{target\}/, { name: 'target x', def: 'Desired x-coordinate of the tool tip for inverse kinematics.' }],
  [/y_\{target\}/, { name: 'target y', def: 'Desired y-coordinate of the tool tip.' }],
  [/z_\{target\}/, { name: 'target z', def: 'Desired height of the tool tip.' }],
  [
    /\\dot\\theta_(\d)/,
    {
      name: 'joint speed',
      def: 'Joint velocity θ̇. The tip velocity is ẋ = J(q)·q̇ (Jacobian times joint speeds).',
    },
  ],
  [/start\}/, { name: 'start pose', def: 'Joint angle at the start of the motion (blue ghost arm).' }],
  [/end\}/, { name: 'end pose', def: 'Joint angle at the end of the motion (green ghost arm).' }],
  [
    /^t_f$/,
    { name: 'duration', def: 'Total time t_f of the motion. Halving it quadruples the peak acceleration.' },
  ],
  [
    /t\/t_f/,
    { name: 'progress', def: 'Normalised time τ = t/t_f from 0 (start) to 1 (end). Drag it or press Play.' },
  ],
  [/^m_1$/, { name: 'mass 1', def: 'Mass of link 1 (centre of mass at the middle of the link).' }],
  [/^m_2$/, { name: 'mass 2', def: 'Mass of link 2 — acts like the payload on link 1.' }],
  [
    /damping/,
    { name: 'viscous friction', def: 'Joint friction torque −b·q̇. Zero keeps total energy constant.' },
  ],
  [
    /^\\tau_1$/,
    { name: 'torque 1', def: 'Constant motor torque at joint 1 (used in “constant torque” mode).' },
  ],
  [/^\\tau_2$/, { name: 'torque 2', def: 'Constant motor torque at joint 2.' }],
  [/q_\{d1\}/, { name: 'target angle 1', def: 'Desired angle of joint 1 for the PD controller.' }],
  [/q_\{d2\}/, { name: 'target angle 2', def: 'Desired angle of joint 2 for the PD controller.' }],
  [
    /^K_p$/,
    { name: 'stiffness', def: 'Proportional gain: torque per radian of error, τ = Kp(q_d − q) − Kd q̇.' },
  ],
  [/^K_d$/, { name: 'damping gain', def: 'Derivative gain: torque per rad/s, removes oscillation.' }],
  [
    /PPR/,
    {
      name: 'lines / rev',
      def: 'Encoder lines per revolution. With ×4 quadrature decoding you get 4·PPR counts per motor turn.',
    },
  ],
  [
    /Gear ratio/,
    {
      name: 'gear ratio',
      def: 'Motor turns per joint turn. Multiplies torque by N and divides speed and reflected inertia (÷N²).',
    },
  ],
  [
    /Joint angle \} \\theta/,
    { name: 'joint angle', def: 'Joint position used only to draw the A/B quadrature signals around it.' },
  ],
  [
    /^\\text\{angle\}$/,
    { name: 'rotation angle', def: 'Angle of the elementary rotation matrix generated for the chosen axis.' },
  ],
  [
    /^q_\d\\ \(\\theta\)$/,
    {
      name: 'joint variable',
      def: 'Slider value for a revolute joint; added to the θ column of the DH table.',
    },
  ],
  [
    /^q_\d\\ \(d\)$/,
    {
      name: 'joint variable',
      def: 'Slider value for a prismatic joint; added to the d column of the DH table.',
    },
  ],
  [
    /^\\theta_\d$/,
    { name: 'joint angle', def: 'Revolute joint variable θ — rotation about the joint axis z_{i−1}.' },
  ],
  [
    /^d_\d$/,
    { name: 'joint extension', def: 'Prismatic joint variable d — sliding along the joint axis z_{i−1}.' },
  ],
  [
    /^r$/,
    {
      name: 'radius / reach',
      def: 'Cylindrical: horizontal distance from the z axis. Spherical: distance from the origin.',
    },
  ],
  [
    /^\\theta$/,
    { name: 'rotation θ', def: 'Cylindrical coordinate θ: rotation about ẑ before moving out by r.' },
  ],
  [/^z$/, { name: 'height', def: 'Cylindrical coordinate z: lift along ẑ.' }],
  [/^a\\ /, { name: 'angle a', def: 'First rotation angle.' }],
]
export function gloss(label: string): Gloss | undefined {
  return G.find(([re]) => re.test(label))?.[1]
}
