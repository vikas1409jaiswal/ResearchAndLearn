import { ProgressPanel, Quiz, type Q } from '@shared/quiz'
const BANK: Q[] = [
  {
    topic: 'cutting',
    q: 'Merchant’s shear angle relation is…',
    o: [
      '$\\phi=45^\\circ+\\alpha/2-\\beta/2$',
      '$\\phi=45^\\circ-\\alpha+\\beta$',
      '$\\phi=\\alpha+\\beta$',
      '$\\phi=90^\\circ-\\alpha$',
    ],
    a: 0,
    why: 'From minimising cutting energy with respect to $\\phi$.',
  },
  {
    topic: 'cutting',
    q: 'A larger shear angle means…',
    o: [
      'a thinner chip and lower cutting force',
      'a thicker chip',
      'higher friction',
      'a larger shear plane',
    ],
    a: 0,
    why: 'Chip ratio $r=\\sin\\phi/\\cos(\\phi-\\alpha)$ is bigger.',
  },
  {
    topic: 'cutting',
    q: 'Cutting power is…',
    o: ['$F_cV$', '$F_tV$', '$F_sV_s$ only', '$RV$'],
    a: 0,
    why: 'Thrust force does no work in the cutting direction.',
  },
  {
    topic: 'cutting',
    q: 'Increasing the rake angle usually…',
    o: ['reduces cutting forces', 'raises them', 'has no effect', 'increases friction angle'],
    a: 0,
    why: 'It increases $\\phi$.',
  },
  {
    topic: 'life',
    q: 'Taylor’s tool-life equation is…',
    o: ['$VT^n=C$', '$V/T^n=C$', '$V+T=C$', '$VT=n$'],
    a: 0,
    why: 'Life falls sharply as cutting speed rises.',
  },
  {
    topic: 'life',
    q: 'A higher Taylor exponent $n$ means tool life is…',
    o: ['less sensitive to speed', 'more sensitive to speed', 'infinite', 'unaffected by material'],
    a: 0,
    why: '$T=(C/V)^{1/n}$ — a larger $n$ gives a smaller exponent.',
  },
  {
    topic: 'life',
    q: 'The speed for minimum cost is…',
    o: ['lower than the speed for maximum production', 'higher', 'equal', 'unrelated'],
    a: 0,
    why: 'The tool cost term makes slower cutting cheaper.',
  },
  {
    topic: 'life',
    q: 'Optimal tool life for maximum production is…',
    o: ['$(1/n-1)T_c$', '$T_c/n$', '$nT_c$', '$C/V$'],
    a: 0,
    why: 'Set $d(\\text{time})/dV=0$.',
  },
  {
    topic: 'casting',
    q: 'Chvorinov’s rule says solidification time is proportional to…',
    o: ['$(V/A)^2$', '$V/A$', '$A/V$', '$V\\cdot A$'],
    a: 0,
    why: '$t=B(V/A)^2$.',
  },
  {
    topic: 'casting',
    q: 'For equal volumes, which shape freezes last?',
    o: ['sphere', 'cube', 'thin plate', 'long rod'],
    a: 0,
    why: 'Smallest surface area ⇒ largest modulus.',
  },
  {
    topic: 'casting',
    q: 'A riser must…',
    o: ['solidify after the casting', 'solidify first', 'be smaller than the casting', 'be solid at pouring'],
    a: 0,
    why: 'It supplies liquid metal to compensate shrinkage.',
  },
  {
    topic: 'casting',
    q: 'A thin section solidifies faster because…',
    o: [
      'its modulus $V/A$ is small',
      'it is hotter',
      'its volume is larger',
      'sand is a better conductor there',
    ],
    a: 0,
    why: 'High surface area per volume.',
  },
  {
    topic: 'form',
    q: 'The limiting drawing ratio for a cylindrical cup is about…',
    o: ['2.0', '1.0', '4.0', '0.5'],
    a: 0,
    why: 'Beyond it the cup wall tears at the punch corner.',
  },
  {
    topic: 'form',
    q: 'The maximum draft in flat rolling is…',
    o: ['$\\mu^2R$', '$\\mu R$', '$R/\\mu$', '$\\mu/R$'],
    a: 0,
    why: 'The rolls must be able to bite the strip.',
  },
  {
    topic: 'form',
    q: 'Rolling force is approximately…',
    o: [
      'average flow stress × width × contact length',
      'flow stress × thickness',
      'UTS × width',
      'friction × draft',
    ],
    a: 0,
    why: '$F=\\bar Y_fwL$.',
  },
  {
    topic: 'form',
    q: 'The ideal maximum reduction in wire drawing (non-hardening metal) is about…',
    o: ['63 %', '30 %', '90 %', '10 %'],
    a: 0,
    why: '$\\ln(A_0/A_f)=1$.',
  },
  {
    topic: 'form',
    q: 'In upset forging, as the billet flattens the force rises because…',
    o: ['area and friction both increase', 'the metal softens', 'the die heats', 'volume increases'],
    a: 0,
    why: '$K_f=1+0.4\\mu D/h$ and $A\\propto1/h$.',
  },
  {
    topic: 'join',
    q: 'Heat input per unit length in arc welding is…',
    o: ['$\\eta VI/v$', '$VI\\,v$', '$\\eta v/VI$', '$V/I$'],
    a: 0,
    why: 'Slower travel puts more heat in.',
  },
  {
    topic: 'join',
    q: 'Doubling the travel speed (everything else fixed) makes the weld HAZ…',
    o: ['narrower', 'wider', 'unchanged', 'longer'],
    a: 0,
    why: 'Heat input per length halves.',
  },
  {
    topic: 'join',
    q: 'Cooling time in injection moulding varies with wall thickness as…',
    o: ['$h^2$', '$h$', '$1/h$', '$h^{1/2}$'],
    a: 0,
    why: 'Conduction: $t\\propto h^2/\\alpha$.',
  },
  {
    topic: 'join',
    q: 'The clamping force of an injection moulding machine must exceed…',
    o: ['cavity pressure × projected area', 'melt temperature × area', 'shot weight', 'ejector force'],
    a: 0,
    why: 'Otherwise the mould opens and flash forms.',
  },
  {
    topic: 'mach',
    q: 'The milling feed rate is…',
    o: ['$Nn_tf_t$', '$\\pi DN$', '$N/f_t$', '$wdN$'],
    a: 0,
    why: 'Teeth × feed per tooth × rev/min.',
  },
  {
    topic: 'mach',
    q: 'The cutting power in milling is…',
    o: ['specific energy × removal rate', 'force × feed', 'torque × feed', 'MRR / specific energy'],
    a: 0,
    why: '$P=P_s\\cdot MRR$.',
  },
  {
    topic: 'mach',
    q: 'An off-centre process has…',
    o: ['$C_{pk}\\lt C_p$', '$C_{pk}>C_p$', '$C_{pk}=C_p$', 'no $C_p$'],
    a: 0,
    why: '$C_{pk}$ includes the distance to the nearer limit.',
  },
  {
    topic: 'mach',
    q: 'A $C_{pk}$ of 1.33 means the nearer limit is about…',
    o: [
      '4 standard deviations away',
      '3 standard deviations away',
      '1 standard deviation away',
      '6 standard deviations away',
    ],
    a: 0,
    why: '$C_{pk}=z/3$.',
  },
]
const TOPICS = [
  ['casting', 'Casting', '03'],
  ['form', 'Forming', '05'],
  ['cutting', 'Metal cutting', '01'],
  ['life', 'Tool life', '02'],
  ['mach', 'Milling & quality', '11'],
  ['join', 'Welding & moulding', '09'],
].map(([id, name, lesson]) => ({ id, name, lesson }))
export default function L04Quiz() {
  return (
    <>
      <Quiz course="manufacturing-processes" bank={BANK} n={8} />
      <h3>Your mastery</h3>
      <ProgressPanel course="manufacturing-processes" topics={TOPICS} />
    </>
  )
}
