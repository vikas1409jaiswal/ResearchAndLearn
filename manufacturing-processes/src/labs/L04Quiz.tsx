import { ProgressPanel, Quiz, type Q } from '@shared/quiz'
const BANK: Q[] = [
  { topic: 'cutting', q: 'Merchant’s shear angle relation is…', o: ['$\\phi=45^\\circ+\\alpha/2-\\beta/2$', '$\\phi=45^\\circ-\\alpha+\\beta$', '$\\phi=\\alpha+\\beta$', '$\\phi=90^\\circ-\\alpha$'], a: 0, why: 'From minimising cutting energy with respect to $\\phi$.' },
  { topic: 'cutting', q: 'A larger shear angle means…', o: ['a thinner chip and lower cutting force', 'a thicker chip', 'higher friction', 'a larger shear plane'], a: 0, why: 'Chip ratio $r=\\sin\\phi/\\cos(\\phi-\\alpha)$ is bigger.' },
  { topic: 'cutting', q: 'Cutting power is…', o: ['$F_cV$', '$F_tV$', '$F_sV_s$ only', '$RV$'], a: 0, why: 'Thrust force does no work in the cutting direction.' },
  { topic: 'cutting', q: 'Increasing the rake angle usually…', o: ['reduces cutting forces', 'raises them', 'has no effect', 'increases friction angle'], a: 0, why: 'It increases $\\phi$.' },
  { topic: 'life', q: 'Taylor’s tool-life equation is…', o: ['$VT^n=C$', '$V/T^n=C$', '$V+T=C$', '$VT=n$'], a: 0, why: 'Life falls sharply as cutting speed rises.' },
  { topic: 'life', q: 'A higher Taylor exponent $n$ means tool life is…', o: ['less sensitive to speed', 'more sensitive to speed', 'infinite', 'unaffected by material'], a: 0, why: '$T=(C/V)^{1/n}$ — a larger $n$ gives a smaller exponent.' },
  { topic: 'life', q: 'The speed for minimum cost is…', o: ['lower than the speed for maximum production', 'higher', 'equal', 'unrelated'], a: 0, why: 'The tool cost term makes slower cutting cheaper.' },
  { topic: 'life', q: 'Optimal tool life for maximum production is…', o: ['$(1/n-1)T_c$', '$T_c/n$', '$nT_c$', '$C/V$'], a: 0, why: 'Set $d(\\text{time})/dV=0$.' },
  { topic: 'casting', q: 'Chvorinov’s rule says solidification time is proportional to…', o: ['$(V/A)^2$', '$V/A$', '$A/V$', '$V\\cdot A$'], a: 0, why: '$t=B(V/A)^2$.' },
  { topic: 'casting', q: 'For equal volumes, which shape freezes last?', o: ['sphere', 'cube', 'thin plate', 'long rod'], a: 0, why: 'Smallest surface area ⇒ largest modulus.' },
  { topic: 'casting', q: 'A riser must…', o: ['solidify after the casting', 'solidify first', 'be smaller than the casting', 'be solid at pouring'], a: 0, why: 'It supplies liquid metal to compensate shrinkage.' },
  { topic: 'casting', q: 'A thin section solidifies faster because…', o: ['its modulus $V/A$ is small', 'it is hotter', 'its volume is larger', 'sand is a better conductor there'], a: 0, why: 'High surface area per volume.' },
]
const TOPICS = [['cutting', 'Metal cutting', '01'], ['life', 'Tool life', '02'], ['casting', 'Casting', '03']].map(([id, name, lesson]) => ({ id, name, lesson }))
export default function L04Quiz() { return <><Quiz course="manufacturing-processes" bank={BANK} n={8} /><h3>Your mastery</h3><ProgressPanel course="manufacturing-processes" topics={TOPICS} /></> }
