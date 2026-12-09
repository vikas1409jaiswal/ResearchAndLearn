import { ProgressPanel, Quiz, type Q } from '@shared/quiz'
const BANK: Q[] = [
  { topic: 'fatigue', q: 'The endurance limit is…', o: ['the fully reversed stress for infinite life', 'the yield strength', 'the ultimate strength', 'the mean stress'], a: 0, why: 'Below it, steels (in theory) never fail by fatigue.' },
  { topic: 'fatigue', q: 'A tensile mean stress…', o: ['reduces the allowed alternating stress', 'increases it', 'has no effect', 'doubles the endurance limit'], a: 0, why: 'See the Goodman/Gerber lines sloping down toward $S_{ut}$.' },
  { topic: 'fatigue', q: 'Which failure criterion is the most conservative of these?', o: ['Soderberg', 'Gerber', 'Goodman', 'Ultimate'], a: 0, why: 'Soderberg joins $S_e$ to the yield strength.' },
  { topic: 'fatigue', q: 'A stress concentration factor $K_t$ is…', o: ['peak stress ÷ nominal stress', 'yield ÷ ultimate', 'endurance ÷ ultimate', 'mean ÷ alternating'], a: 0, why: 'It is purely geometric for a given notch.' },
  { topic: 'spring', q: 'Spring rate of a helical spring is…', o: ['$Gd^4/(8D^3N)$', '$Ed^4/(8D^3N)$', '$Gd^3/(8DN)$', '$8D^3N/(Gd^4)$'], a: 0, why: 'Derived from torsion of the wire.' },
  { topic: 'spring', q: 'Doubling the wire diameter (same D, N) multiplies the stiffness by…', o: ['16', '8', '4', '2'], a: 0, why: '$k\\propto d^4$.' },
  { topic: 'spring', q: 'The Wahl factor accounts for…', o: ['direct shear and coil curvature', 'fatigue', 'buckling', 'temperature'], a: 0, why: '$K_w=\\frac{4C-1}{4C-4}+\\frac{0.615}{C}$.' },
  { topic: 'spring', q: 'Springs in parallel have stiffness…', o: ['$k_1+k_2$', '$1/(1/k_1+1/k_2)$', '$k_1k_2$', '$k_1-k_2$'], a: 0, why: 'Same deflection, forces add.' },
  { topic: 'shaft', q: 'Maximum shear stress in a solid round shaft in torsion is…', o: ['$16T/(\\pi d^3)$', '$32T/(\\pi d^3)$', '$T/(\\pi d^3)$', '$8T/(\\pi d^3)$'], a: 0, why: '$\\tau=Tr/J$ with $J=\\pi d^4/32$.' },
  { topic: 'shaft', q: 'The von Mises stress for combined $\\sigma,\\tau$ is…', o: ['$\\sqrt{\\sigma^2+3\\tau^2}$', '$\\sqrt{\\sigma^2+4\\tau^2}$', '$\\sigma+\\tau$', '$\\sqrt{\\sigma^2+\\tau^2}$'], a: 0, why: 'Tresca gives $\\sqrt{\\sigma^2+4\\tau^2}$.' },
  { topic: 'shaft', q: 'If you double the shaft diameter, bending stress falls by a factor of…', o: ['8', '2', '4', '16'], a: 0, why: '$\\sigma\\propto 1/d^3$.' },
  { topic: 'shaft', q: 'Compared with von Mises, the Tresca criterion for shafts is…', o: ['more conservative', 'less conservative', 'identical', 'unrelated'], a: 0, why: 'It predicts yielding slightly sooner.' },
]
const TOPICS = [['fatigue', 'Fatigue', '01'], ['spring', 'Springs', '02'], ['shaft', 'Shafts', '03']].map(([id, name, lesson]) => ({ id, name, lesson }))
export default function L04Quiz() { return <><Quiz course="machine-design" bank={BANK} n={8} /><h3>Your mastery</h3><ProgressPanel course="machine-design" topics={TOPICS} /></> }
