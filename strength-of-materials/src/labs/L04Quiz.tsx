import { ProgressPanel, Quiz, type Q } from '@shared/quiz'
const BANK: Q[] = [
  {
    topic: 'stress',
    q: 'The maximum shear stress in plane stress equals…',
    o: ['the Mohr-circle radius', '$\\sigma_1+\\sigma_2$', '$\\sigma_1\\sigma_2$', '$\\sigma_{avg}$'],
    a: 0,
    why: '$\\tau_{max}=(\\sigma_1-\\sigma_2)/2$.',
  },
  {
    topic: 'stress',
    q: 'On principal planes the shear stress is…',
    o: ['zero', 'maximum', 'equal to normal stress', 'negative'],
    a: 0,
    why: 'By definition they are the planes of zero shear.',
  },
  {
    topic: 'stress',
    q: "Hooke's law links stress and strain via…",
    o: ["Young's modulus $E$", "Poisson's ratio only", 'yield stress', 'toughness'],
    a: 0,
    why: '$\\sigma=E\\epsilon$ in the elastic range.',
  },
  {
    topic: 'beam',
    q: 'The slope of the shear-force diagram equals…',
    o: ['$-w$ (the load intensity)', 'the bending moment', 'the deflection', 'zero'],
    a: 0,
    why: '$dV/dx=-w$.',
  },
  {
    topic: 'beam',
    q: 'Maximum bending moment occurs where…',
    o: ['shear force is zero or changes sign', 'deflection is zero', 'the load is maximum', 'slope is zero'],
    a: 0,
    why: '$dM/dx=V$.',
  },
  {
    topic: 'beam',
    q: 'Bending stress at a distance $y$ from the neutral axis is…',
    o: ['$My/I$', '$VQ/Ib$', '$Mc^2/I$', '$EI/y$'],
    a: 0,
    why: 'Flexure formula.',
  },
  {
    topic: 'beam',
    q: 'Max deflection of a simply-supported beam under UDL is…',
    o: ['$5wL^4/(384EI)$', '$wL^4/(8EI)$', '$PL^3/(48EI)$', '$wL^3/(24EI)$'],
    a: 0,
    why: 'The cantilever UDL value is $wL^4/8EI$.',
  },
  {
    topic: 'torsion',
    q: 'Torsion formula for a circular shaft:',
    o: ['$\\tau=T r/J$', '$\\tau=T/(2\\pi r)$', '$\\tau=M r/I$', '$\\tau=P/A$'],
    a: 0,
    why: '$T/J=\\tau/r=G\\theta/L$.',
  },
  {
    topic: 'column',
    q: 'Euler critical load is proportional to…',
    o: ['$1/(KL)^2$', '$1/(KL)$', '$KL$', '$\\sigma_y$'],
    a: 0,
    why: '$P_{cr}=\\pi^2EI/(KL)^2$.',
  },
  {
    topic: 'column',
    q: 'A fixed–free column compared with pinned–pinned carries…',
    o: ['one quarter of the load', 'twice the load', 'the same load', 'four times the load'],
    a: 0,
    why: '$K=2$ so $P_{cr}\\propto1/4$.',
  },
  {
    topic: 'column',
    q: "Euler's formula is valid for…",
    o: ['slender columns', 'short stubs', 'any column', 'only brittle columns'],
    a: 0,
    why: 'Short columns fail by yielding first.',
  },
  {
    topic: 'axial',
    q: 'Elongation of an axially loaded prismatic bar is…',
    o: ['$PL/AE$', '$P/AE$', '$PA/LE$', '$P L^2/E$'],
    a: 0,
    why: '$\\delta=\\varepsilon L=\\sigma L/E$.',
  },
  {
    topic: 'axial',
    q: "Poisson's ratio is the ratio of…",
    o: ['lateral to axial strain (magnitude)', 'axial to lateral strain', 'shear to normal stress', '$E/G$'],
    a: 0,
    why: '$\\nu=-\\varepsilon_{lat}/\\varepsilon_{axial}$.',
  },
  {
    topic: 'axial',
    q: 'In a composite bar with a common elongation, the part with larger $AE$ carries…',
    o: ['more of the load', 'less of the load', 'half the load', 'none'],
    a: 0,
    why: 'Force is proportional to stiffness $AE/L$.',
  },
  {
    topic: 'axial',
    q: 'A fully restrained bar heated by $\\Delta T$ develops stress…',
    o: ['$-E\\alpha\\Delta T$', '$E\\alpha/\\Delta T$', '$0$', '$\\alpha\\Delta T$'],
    a: 0,
    why: 'Prevented thermal strain converts to elastic stress.',
  },
  {
    topic: 'tors',
    q: 'The maximum shear stress in a solid circular shaft is…',
    o: ['$16T/\\pi D^3$', '$32T/\\pi D^3$', '$T/D^3$', '$8T/\\pi D^4$'],
    a: 0,
    why: '$Tc/J$ with $c=D/2$, $J=\\pi D^4/32$.',
  },
  {
    topic: 'tors',
    q: "Doubling a solid shaft's diameter at the same torque changes the angle of twist by…",
    o: ['÷16', '÷8', '÷4', '÷2'],
    a: 0,
    why: '$\\varphi\\propto1/J\\propto1/D^4$.',
  },
  {
    topic: 'bend',
    q: 'The section modulus of a rectangle $b\\times h$ is…',
    o: ['$bh^2/6$', '$bh^3/12$', '$bh^2/12$', '$bh/6$'],
    a: 0,
    why: '$S=I/c=(bh^3/12)/(h/2)$.',
  },
  {
    topic: 'bend',
    q: 'The shape factor $M_p/M_y$ of a rectangular section is…',
    o: ['1.5', '1.0', '2.0', '1.15'],
    a: 0,
    why: '$Z/S=(bh^2/4)/(bh^2/6)$.',
  },
  {
    topic: 'bend',
    q: 'Shear stress in a rectangular beam is maximum at…',
    o: ['the neutral axis', 'the top surface', 'the bottom surface', 'quarter depth'],
    a: 0,
    why: '$Q$ is largest there; $\\tau_{max}=1.5V/A$.',
  },
  {
    topic: 'comb',
    q: 'von Mises equivalent stress for $\\sigma_x$ and $\\tau_{xy}$ (with $\\sigma_y=0$) is…',
    o: [
      '$\\sqrt{\\sigma_x^2+3\\tau_{xy}^2}$',
      '$\\sqrt{\\sigma_x^2+\\tau_{xy}^2}$',
      '$\\sigma_x+\\tau_{xy}$',
      '$\\sqrt{\\sigma_x^2+4\\tau_{xy}^2}$',
    ],
    a: 0,
    why: 'Tresca would give $\\sqrt{\\sigma_x^2+4\\tau_{xy}^2}$.',
  },
  {
    topic: 'comb',
    q: 'A suddenly applied load (no drop height) produces a deflection of…',
    o: ['twice the static value', 'the static value', 'half the static value', 'infinite'],
    a: 0,
    why: 'Impact factor $1+\\sqrt{1+0}=2$.',
  },
  {
    topic: 'comb',
    q: 'The stress-concentration factor $K_t$ depends on…',
    o: ['geometry only', 'material strength', 'load magnitude', 'temperature'],
    a: 0,
    why: 'It is a ratio determined by shape (elastic range).',
  },
  {
    topic: 'comb',
    q: "Castigliano's theorem gives the deflection under a load as…",
    o: ['$\\partial U/\\partial P$', '$U/P$', '$\\int U\\,dP$', '$P\\,\\partial U$'],
    a: 0,
    why: 'Partial derivative of strain energy with respect to that load.',
  },
]
const TOPICS = [
  ['axial', 'Axial & thermal', '06'],
  ['stress', 'Stress & Mohr circle', '01'],
  ['torsion', 'Torsion', '08'],
  ['tors', 'Torsion of shafts', '08'],
  ['bend', 'Bending & shear', '09'],
  ['beam', 'Beams', '02'],
  ['comb', 'Combined, energy, concentration', '11'],
  ['column', 'Columns', '03'],
].map(([id, name, lesson]) => ({ id, name, lesson }))
export default function L04Quiz() {
  return (
    <>
      <Quiz course="strength-of-materials" bank={BANK} n={8} />
      <h3>Your mastery</h3>
      <ProgressPanel course="strength-of-materials" topics={TOPICS} />
    </>
  )
}
