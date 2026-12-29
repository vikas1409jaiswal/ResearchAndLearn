import { ProgressPanel, Quiz, type Q } from '@shared/quiz'
const BANK: Q[] = [
  {
    topic: 'statics',
    q: 'A particle is in equilibrium when…',
    o: [
      'the resultant force is zero',
      'the speed is zero',
      'only the vertical forces cancel',
      'the moment is non-zero',
    ],
    a: 0,
    why: '$\\sum\\vec F=0$ (a particle has no rotation to worry about).',
  },
  {
    topic: 'statics',
    q: 'Lami’s theorem applies to…',
    o: [
      'three concurrent coplanar forces in equilibrium',
      'any number of forces',
      'two parallel forces',
      'a rigid body with a couple',
    ],
    a: 0,
    why: 'Each force is proportional to the sine of the angle between the other two.',
  },
  {
    topic: 'statics',
    q: 'A 2D rigid body in equilibrium gives how many independent equations?',
    o: ['3', '2', '6', '1'],
    a: 0,
    why: '$\\sum F_x=0,\\ \\sum F_y=0,\\ \\sum M=0$.',
  },
  {
    topic: 'friction',
    q: 'On a rough incline the block just holds when…',
    o: ['$\\tan\\theta=\\mu$', '$\\sin\\theta=\\mu$', '$\\theta=45^\\circ$', '$\\mu=1$'],
    a: 0,
    why: 'The angle of repose is $\\tan^{-1}\\mu$.',
  },
  {
    topic: 'friction',
    q: 'The static friction force is…',
    o: ['whatever is needed, up to $\\mu N$', 'always $\\mu N$', 'always zero', 'equal to the weight'],
    a: 0,
    why: 'It is a reaction with an upper limit.',
  },
  {
    topic: 'friction',
    q: 'Does the angle of repose depend on the block’s mass?',
    o: ['No', 'Yes, heavier blocks slip sooner', 'Yes, heavier blocks slip later', 'Only on Earth'],
    a: 0,
    why: 'Mass cancels from $W\\sin\\theta\\le\\mu W\\cos\\theta$.',
  },
  {
    topic: 'kin',
    q: 'Ignoring drag, the horizontal velocity of a projectile…',
    o: ['stays constant', 'decreases linearly', 'increases', 'is zero at the top'],
    a: 0,
    why: 'There is no horizontal force.',
  },
  {
    topic: 'kin',
    q: 'From level ground the range is largest at…',
    o: ['45°', '30°', '60°', '90°'],
    a: 0,
    why: '$R=v_0^2\\sin2\\theta/g$ is maximal at $2\\theta=90^\\circ$.',
  },
  {
    topic: 'kin',
    q: 'Launch angles $\\theta$ and $90^\\circ-\\theta$ give…',
    o: ['the same range', 'the same height', 'the same time of flight', 'the same speed at the top'],
    a: 0,
    why: '$\\sin2\\theta=\\sin(180^\\circ-2\\theta)$.',
  },
  {
    topic: 'beam',
    q: 'For a simply supported beam with a central point load $P$, each reaction is…',
    o: ['$P/2$', '$P$', '$P/4$', '$2P$'],
    a: 0,
    why: 'Symmetry plus $\\sum F_y=0$.',
  },
  {
    topic: 'beam',
    q: 'Bending moment is maximum where the shear force…',
    o: ['passes through zero', 'is maximum', 'is negative', 'jumps'],
    a: 0,
    why: '$dM/dx=V$, so $M$ is stationary where $V=0$.',
  },
  {
    topic: 'beam',
    q: 'A uniformly distributed load makes the shear diagram…',
    o: ['a sloping straight line', 'a parabola', 'a constant', 'a step'],
    a: 0,
    why: '$dV/dx=-w$ is constant, so $V$ is linear and $M$ is parabolic.',
  },
]
const TOPICS = [
  ['resultant', 'Force systems', '07'],
  ['statics', 'Equilibrium', '01'],
  ['beam', 'Beams', '04'],
  ['friction', 'Friction', '02'],
  ['centroid', 'Centroids & inertia', '08'],
  ['kin', 'Kinematics', '03'],
].map(([id, name, lesson]) => ({ id, name, lesson }))
export default function L05Quiz() {
  return (
    <>
      <Quiz course="engineering-mechanics" bank={BANK} n={8} />
      <h3>Your mastery</h3>
      <ProgressPanel course="engineering-mechanics" topics={TOPICS} />
    </>
  )
}
