import { ProgressPanel, Quiz, type Q } from '@shared/quiz'
const BANK: Q[] = [
  { topic: 'stress', q: 'The maximum shear stress in plane stress equals…', o: ['the Mohr-circle radius', '$\\sigma_1+\\sigma_2$', '$\\sigma_1\\sigma_2$', '$\\sigma_{avg}$'], a: 0, why: '$\\tau_{max}=(\\sigma_1-\\sigma_2)/2$.' },
  { topic: 'stress', q: 'On principal planes the shear stress is…', o: ['zero', 'maximum', 'equal to normal stress', 'negative'], a: 0, why: 'By definition they are the planes of zero shear.' },
  { topic: 'stress', q: "Hooke's law links stress and strain via…", o: ["Young's modulus $E$", "Poisson's ratio only", 'yield stress', 'toughness'], a: 0, why: '$\\sigma=E\\epsilon$ in the elastic range.' },
  { topic: 'beam', q: 'The slope of the shear-force diagram equals…', o: ['$-w$ (the load intensity)', 'the bending moment', 'the deflection', 'zero'], a: 0, why: '$dV/dx=-w$.' },
  { topic: 'beam', q: 'Maximum bending moment occurs where…', o: ['shear force is zero or changes sign', 'deflection is zero', 'the load is maximum', 'slope is zero'], a: 0, why: '$dM/dx=V$.' },
  { topic: 'beam', q: 'Bending stress at a distance $y$ from the neutral axis is…', o: ['$My/I$', '$VQ/Ib$', '$Mc^2/I$', '$EI/y$'], a: 0, why: 'Flexure formula.' },
  { topic: 'beam', q: 'Max deflection of a simply-supported beam under UDL is…', o: ['$5wL^4/(384EI)$', '$wL^4/(8EI)$', '$PL^3/(48EI)$', '$wL^3/(24EI)$'], a: 0, why: 'The cantilever UDL value is $wL^4/8EI$.' },
  { topic: 'torsion', q: 'Torsion formula for a circular shaft:', o: ['$\\tau=T r/J$', '$\\tau=T/(2\\pi r)$', '$\\tau=M r/I$', '$\\tau=P/A$'], a: 0, why: '$T/J=\\tau/r=G\\theta/L$.' },
  { topic: 'column', q: 'Euler critical load is proportional to…', o: ['$1/(KL)^2$', '$1/(KL)$', '$KL$', '$\\sigma_y$'], a: 0, why: '$P_{cr}=\\pi^2EI/(KL)^2$.' },
  { topic: 'column', q: 'A fixed–free column compared with pinned–pinned carries…', o: ['one quarter of the load', 'twice the load', 'the same load', 'four times the load'], a: 0, why: '$K=2$ so $P_{cr}\\propto1/4$.' },
  { topic: 'column', q: "Euler's formula is valid for…", o: ['slender columns', 'short stubs', 'any column', 'only brittle columns'], a: 0, why: 'Short columns fail by yielding first.' },
]
const TOPICS = [['stress', 'Stress & Mohr circle', '01'], ['beam', 'Beams', '02'], ['column', 'Columns', '03'], ['torsion', 'Torsion', '02']].map(([id, name, lesson]) => ({ id, name, lesson }))
export default function L04Quiz() { return <><Quiz course="strength-of-materials" bank={BANK} n={8} /><h3>Your mastery</h3><ProgressPanel course="strength-of-materials" topics={TOPICS} /></> }
