import { ProgressPanel, Quiz, type Q } from '@shared/quiz'
const BANK: Q[] = [
  {
    topic: 'slider',
    q: 'The stroke of a slider-crank equals…',
    o: ['$2r$', '$r$', '$l$', '$r+l$'],
    a: 0,
    why: 'The slider moves from $l-r$ to $l+r$ from the crank axis.',
  },
  {
    topic: 'slider',
    q: 'Piston acceleration at TDC (approx.) is…',
    o: ['$r\\omega^2(1+1/n)$', '$r\\omega^2(1-1/n)$', '$r\\omega$', '0'],
    a: 0,
    why: 'From $-r\\omega^2(\\cos\\theta+\\cos2\\theta/n)$ at $\\theta=0$.',
  },
  {
    topic: 'slider',
    q: 'As the connecting rod gets very long ($n\\to\\infty$) the piston motion tends to…',
    o: ['simple harmonic', 'uniform', 'a square wave', 'zero'],
    a: 0,
    why: 'The $\\cos2\\theta/n$ term vanishes.',
  },
  {
    topic: 'slider',
    q: 'Doubling engine speed multiplies peak inertia force by…',
    o: ['4', '2', '8', '1'],
    a: 0,
    why: '$F\\propto m r\\omega^2$.',
  },
  {
    topic: 'fourbar',
    q: 'Grashof’s condition is…',
    o: ['$s+l\\le p+q$', '$s+l\\ge p+q$', '$s=l$', '$p=q$'],
    a: 0,
    why: 'Shortest plus longest ≤ sum of the other two ⇒ at least one link can fully rotate.',
  },
  {
    topic: 'fourbar',
    q: 'A Grashof four-bar with the shortest link as the crank is a…',
    o: ['crank–rocker', 'double rocker', 'drag link', 'triple rocker'],
    a: 0,
    why: 'The crank rotates fully, the follower oscillates.',
  },
  {
    topic: 'fourbar',
    q: 'How many degrees of freedom has a planar four-bar linkage (Gruebler)?',
    o: ['1', '2', '3', '0'],
    a: 0,
    why: '$F=3(4-1)-2(4)=1$.',
  },
  {
    topic: 'gear',
    q: 'In an epicyclic train the ring gear has…',
    o: ['$Z_s+2Z_p$ teeth', '$Z_s+Z_p$ teeth', '$Z_s-2Z_p$ teeth', '$2Z_s$ teeth'],
    a: 0,
    why: 'The planet sits between sun and ring: $d_r=d_s+2d_p$.',
  },
  {
    topic: 'gear',
    q: 'Ring fixed, sun input, carrier output. The speed ratio is…',
    o: ['$1+Z_r/Z_s$ (reduction)', '$Z_r/Z_s$', '$Z_s/Z_r$', '1'],
    a: 0,
    why: 'From $(N_s-N_c)/(N_r-N_c)=-Z_r/Z_s$ with $N_r=0$.',
  },
  {
    topic: 'gear',
    q: 'With the carrier fixed the sun and ring turn…',
    o: ['in opposite directions', 'in the same direction', 'together', 'not at all'],
    a: 0,
    why: 'It acts as an ordinary gear train with an idler: ratio $-Z_s/Z_r$.',
  },
  {
    topic: 'vib',
    q: 'The natural frequency of a spring–mass system is…',
    o: ['$\\sqrt{k/m}$', '$\\sqrt{m/k}$', '$k/m$', '$2\\pi\\sqrt{k/m}$ rad/s'],
    a: 0,
    why: '$\\omega_n=\\sqrt{k/m}$ rad/s (the $2\\pi$ version is the period).',
  },
  {
    topic: 'vib',
    q: 'A critically damped system…',
    o: [
      'returns to rest fastest without oscillating',
      'oscillates forever',
      'has $\\zeta=0$',
      'has $\\zeta=2$',
    ],
    a: 0,
    why: '$\\zeta=1$, $c=c_c=2\\sqrt{km}$.',
  },
  {
    topic: 'involute',
    q: 'The contact ratio of a gear pair should be at least about…',
    o: ['1.2', '0.5', '3', '0.9'],
    a: 0,
    why: 'Below 1 there are moments with no tooth in contact; practice keeps 1.2 or more.',
  },
  {
    topic: 'involute',
    q: 'The minimum number of teeth on a $20^\\circ$ full-depth pinion to avoid undercut is about…',
    o: ['17', '10', '32', '25'],
    a: 0,
    why: '$N_{min}=2/\\sin^2\\phi$.',
  },
  {
    topic: 'involute',
    q: 'The velocity ratio of an involute gear pair does not change with small errors in centre distance because it is set by…',
    o: ['the base circles', 'the pitch circles', 'the addendum', 'the module'],
    a: 0,
    why: '$\\omega_1/\\omega_2=r_{b2}/r_{b1}$.',
  },
  {
    topic: 'fourbar',
    q: 'The transmission angle of a four-bar linkage is measured between…',
    o: ['coupler and rocker', 'crank and coupler', 'crank and ground', 'rocker and ground'],
    a: 0,
    why: 'Good designs keep it between about 40° and 140°.',
  },
  {
    topic: 'fourbar',
    q: 'The angular velocity ratio $\\omega_4/\\omega_2$ equals…',
    o: ['$O_2I_{24}/O_4I_{24}$', '$O_2O_4/AB$', '$b/d$ always', '1'],
    a: 0,
    why: 'From the instant centre of the coupler.',
  },
  {
    topic: 'cam',
    q: 'Which rise program has no jump in acceleration at its ends?',
    o: ['cycloidal', 'simple harmonic', 'parabolic', 'uniform velocity'],
    a: 0,
    why: "$s''\\propto\\sin2\\pi x$ starts and ends at zero.",
  },
  {
    topic: 'cam',
    q: 'If the cam speed doubles, the follower peak acceleration…',
    o: ['quadruples', 'doubles', 'halves', 'is unchanged'],
    a: 0,
    why: '$a\\propto\\omega^2$.',
  },
  {
    topic: 'dyn',
    q: 'The flywheel inertia for a given energy swing varies with speed as…',
    o: ['$1/\\omega^2$', '$1/\\omega$', '$\\omega$', '$\\omega^2$'],
    a: 0,
    why: '$I=\\Delta E/(C_s\\omega^2)$.',
  },
  {
    topic: 'dyn',
    q: 'Statically balancing masses in one plane requires that the vector sum of the $m_ir_i$ be…',
    o: ['zero', 'maximum', 'equal to the largest', 'perpendicular'],
    a: 0,
    why: 'The polygon must close.',
  },
  {
    topic: 'dyn',
    q: 'A Watt governor’s equilibrium height varies with speed as…',
    o: ['$1/\\omega^2$', '$1/\\omega$', '$\\omega^2$', 'constant'],
    a: 0,
    why: '$h=g/\\omega^2$.',
  },
  {
    topic: 'iso',
    q: 'The gyroscopic couple of a spinning rotor is…',
    o: ['$I\\omega\\omega_p$', '$I\\omega^2$', '$I\\omega_p^2$', '$mr\\omega^2$'],
    a: 0,
    why: 'Rate of change of angular momentum.',
  },
  {
    topic: 'iso',
    q: 'Vibration isolation (transmissibility below 1) needs a frequency ratio…',
    o: ['above $\\sqrt2$', 'below 1', 'equal to 1', 'below $\\sqrt2$'],
    a: 0,
    why: 'All curves cross $TR=1$ at $r=\\sqrt2$.',
  },
  {
    topic: 'iso',
    q: 'Increasing damping in an isolator operating at high $r$…',
    o: ['slightly increases transmissibility', 'greatly decreases it', 'has no effect', 'makes it unstable'],
    a: 0,
    why: 'The numerator term $2\\zeta r$ grows.',
  },
]
const TOPICS = [
  ['slider', 'Slider-crank', '01'],
  ['fourbar', 'Four-bar linkage', '02'],
  ['gear', 'Gear trains', '03'],
  ['vib', 'Vibration', '04'],
  ['involute', 'Involute gears', '07'],
  ['cam', 'Cams', '09'],
  ['dyn', 'Flywheel, balancing, governors', '10'],
  ['iso', 'Gyro & isolation', '14'],
].map(([id, name, lesson]) => ({ id, name, lesson }))
export default function L05Quiz() {
  return (
    <>
      <Quiz course="theory-of-machines" bank={BANK} n={8} />
      <h3>Your mastery</h3>
      <ProgressPanel course="theory-of-machines" topics={TOPICS} />
    </>
  )
}
