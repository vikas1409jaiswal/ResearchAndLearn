import { ProgressPanel, Quiz, type Q } from '@shared/quiz'
const BANK: Q[] = [
  {
    topic: 'fatigue',
    q: 'The endurance limit is…',
    o: [
      'the fully reversed stress for infinite life',
      'the yield strength',
      'the ultimate strength',
      'the mean stress',
    ],
    a: 0,
    why: 'Below it, steels (in theory) never fail by fatigue.',
  },
  {
    topic: 'fatigue',
    q: 'A tensile mean stress…',
    o: [
      'reduces the allowed alternating stress',
      'increases it',
      'has no effect',
      'doubles the endurance limit',
    ],
    a: 0,
    why: 'See the Goodman/Gerber lines sloping down toward $S_{ut}$.',
  },
  {
    topic: 'fatigue',
    q: 'Which failure criterion is the most conservative of these?',
    o: ['Soderberg', 'Gerber', 'Goodman', 'Ultimate'],
    a: 0,
    why: 'Soderberg joins $S_e$ to the yield strength.',
  },
  {
    topic: 'fatigue',
    q: 'A stress concentration factor $K_t$ is…',
    o: ['peak stress ÷ nominal stress', 'yield ÷ ultimate', 'endurance ÷ ultimate', 'mean ÷ alternating'],
    a: 0,
    why: 'It is purely geometric for a given notch.',
  },
  {
    topic: 'spring',
    q: 'Spring rate of a helical spring is…',
    o: ['$Gd^4/(8D^3N)$', '$Ed^4/(8D^3N)$', '$Gd^3/(8DN)$', '$8D^3N/(Gd^4)$'],
    a: 0,
    why: 'Derived from torsion of the wire.',
  },
  {
    topic: 'spring',
    q: 'Doubling the wire diameter (same D, N) multiplies the stiffness by…',
    o: ['16', '8', '4', '2'],
    a: 0,
    why: '$k\\propto d^4$.',
  },
  {
    topic: 'spring',
    q: 'The Wahl factor accounts for…',
    o: ['direct shear and coil curvature', 'fatigue', 'buckling', 'temperature'],
    a: 0,
    why: '$K_w=\\frac{4C-1}{4C-4}+\\frac{0.615}{C}$.',
  },
  {
    topic: 'spring',
    q: 'Springs in parallel have stiffness…',
    o: ['$k_1+k_2$', '$1/(1/k_1+1/k_2)$', '$k_1k_2$', '$k_1-k_2$'],
    a: 0,
    why: 'Same deflection, forces add.',
  },
  {
    topic: 'shaft',
    q: 'Maximum shear stress in a solid round shaft in torsion is…',
    o: ['$16T/(\\pi d^3)$', '$32T/(\\pi d^3)$', '$T/(\\pi d^3)$', '$8T/(\\pi d^3)$'],
    a: 0,
    why: '$\\tau=Tr/J$ with $J=\\pi d^4/32$.',
  },
  {
    topic: 'shaft',
    q: 'The von Mises stress for combined $\\sigma,\\tau$ is…',
    o: [
      '$\\sqrt{\\sigma^2+3\\tau^2}$',
      '$\\sqrt{\\sigma^2+4\\tau^2}$',
      '$\\sigma+\\tau$',
      '$\\sqrt{\\sigma^2+\\tau^2}$',
    ],
    a: 0,
    why: 'Tresca gives $\\sqrt{\\sigma^2+4\\tau^2}$.',
  },
  {
    topic: 'shaft',
    q: 'If you double the shaft diameter, bending stress falls by a factor of…',
    o: ['8', '2', '4', '16'],
    a: 0,
    why: '$\\sigma\\propto 1/d^3$.',
  },
  {
    topic: 'shaft',
    q: 'Compared with von Mises, the Tresca criterion for shafts is…',
    o: ['more conservative', 'less conservative', 'identical', 'unrelated'],
    a: 0,
    why: 'It predicts yielding slightly sooner.',
  },
  {
    topic: 'fail',
    q: 'The distortion-energy equivalent stress for plane stress is…',
    o: [
      '$\\sqrt{\\sigma_1^2-\\sigma_1\\sigma_2+\\sigma_2^2}$',
      '$\\sigma_1-\\sigma_2$',
      '$\\sigma_1+\\sigma_2$',
      '$\\max(\\sigma_1,\\sigma_2)$',
    ],
    a: 0,
    why: 'Yield when it equals $S_y$.',
  },
  {
    topic: 'fail',
    q: 'Compared with von Mises, the Tresca criterion is…',
    o: ['more conservative', 'less conservative', 'identical', 'only for brittle materials'],
    a: 0,
    why: 'The hexagon lies inside the ellipse.',
  },
  {
    topic: 'fail',
    q: 'In pure shear, von Mises gives a yield strength of…',
    o: ['$0.577S_y$', '$0.5S_y$', '$S_y$', '$2S_y$'],
    a: 0,
    why: '$S_{sy}=S_y/\\sqrt3$.',
  },
  {
    topic: 'fail',
    q: 'Notch sensitivity $q$ lies between…',
    o: ['0 and 1', '1 and $K_t$', '0 and 0.5', '1 and 2'],
    a: 0,
    why: '$K_f=1+q(K_t-1)$.',
  },
  {
    topic: 'fail',
    q: 'A hole in a wide plate under tension has $K_t$ approximately…',
    o: ['3', '1', '0.5', '10'],
    a: 0,
    why: 'Inglis: $1+2a/b=3$ for a circle.',
  },
  {
    topic: 'elem',
    q: 'The rating life $L_{10}$ of a ball bearing varies with load as…',
    o: ['$P^{-3}$', '$P^{-1}$', '$P^{-2}$', '$P^{3}$'],
    a: 0,
    why: '$L=(C/P)^3\\times10^6$.',
  },
  {
    topic: 'elem',
    q: 'Halving the load on a ball bearing multiplies its life by…',
    o: ['8', '2', '4', '16'],
    a: 0,
    why: '$2^3=8$.',
  },
  {
    topic: 'elem',
    q: 'In the Lewis equation, the bending stress is inversely proportional to…',
    o: ['face width and module', 'pressure angle only', 'speed squared', 'tooth count squared'],
    a: 0,
    why: '$\\sigma=K_vW_t/(FmY)$.',
  },
  {
    topic: 'elem',
    q: 'The secondary shear in an eccentric weld group is directed…',
    o: [
      'perpendicular to the radius from the centroid',
      'along the radius',
      'vertically always',
      'parallel to the load',
    ],
    a: 0,
    why: "$\\tau''=Mr/J$ acts at right angles to $r$.",
  },
  {
    topic: 'trans',
    q: 'For uniform wear in a disc clutch the torque is…',
    o: ['$\\mu F(r_o+r_i)/2$', '$\\mu Fr_o$', '$\\mu F r_i$', '$\\mu F(r_o-r_i)$'],
    a: 0,
    why: 'Mean radius times $\\mu F$.',
  },
  {
    topic: 'trans',
    q: 'The optimum belt speed is where the centrifugal tension is…',
    o: ['$F_1/3$', '$F_1/2$', '$F_1$', 'zero'],
    a: 0,
    why: "$v=\\sqrt{F_1/3m'}$.",
  },
  {
    topic: 'trans',
    q: 'Petroff’s friction coefficient is proportional to…',
    o: ['$\\mu N/P$', '$P/\\mu N$', '$\\mu N^2$', 'independent of speed'],
    a: 0,
    why: '$f=2\\pi^2(\\mu N/P)(r/c)$.',
  },
  {
    topic: 'trans',
    q: 'Euler buckling stress depends on…',
    o: ['modulus and slenderness', 'yield strength', 'ultimate strength', 'hardness'],
    a: 0,
    why: '$\\sigma=C\\pi^2E/(l/k)^2$.',
  },
  {
    topic: 'trans',
    q: 'A fixed-fixed column compared with pin-pin has an Euler load…',
    o: ['4 times larger', '2 times larger', 'the same', 'smaller'],
    a: 0,
    why: '$C=4$ against $C=1$.',
  },
]
const TOPICS = [
  ['fatigue', 'Fatigue', '01'],
  ['spring', 'Springs', '02'],
  ['shaft', 'Shafts', '03'],
  ['fail', 'Failure & concentration', '06'],
  ['elem', 'Bearings, gears, welds', '08'],
  ['trans', 'Clutches, belts, columns', '11'],
].map(([id, name, lesson]) => ({ id, name, lesson }))
export default function L04Quiz() {
  return (
    <>
      <Quiz course="machine-design" bank={BANK} n={8} />
      <h3>Your mastery</h3>
      <ProgressPanel course="machine-design" topics={TOPICS} />
    </>
  )
}
