import { ProgressPanel, Quiz, type Q } from '@shared/quiz'
const BANK: Q[] = [
  {
    topic: 'line',
    q: 'Voltage regulation of a line is…',
    o: ['$(V_{NL}-V_{FL})/V_{FL}$', '$V_{FL}/V_{NL}$', '$P_r/P_s$', '$I_sc/I_r$'],
    a: 0,
    why: 'The rise in receiving-end voltage from full load to no load, as a fraction of full load.',
  },
  {
    topic: 'line',
    q: 'The Ferranti effect is a rise in receiving-end voltage on…',
    o: ['a lightly loaded long line', 'a short heavily loaded line', 'a faulted line', 'a DC line'],
    a: 0,
    why: 'Line charging current flows through the line inductance.',
  },
  {
    topic: 'line',
    q: 'In ABCD parameters, $V_s=$…',
    o: ['$AV_r+BI_r$', '$CV_r+DI_r$', '$AV_r+CI_r$', '$BV_r+DI_r$'],
    a: 0,
    why: 'Standard two-port definition.',
  },
  {
    topic: 'line',
    q: 'Raising transmission voltage (same power) mainly reduces…',
    o: ['current and $I^2R$ loss', 'frequency', 'line length', 'reactance'],
    a: 0,
    why: '$I=P/(\\sqrt3V\\cos\\phi)$.',
  },
  {
    topic: 'stab',
    q: 'The swing equation describes…',
    o: [
      'rotor angle acceleration from the power imbalance',
      'line charging',
      'transformer saturation',
      'voltage collapse',
    ],
    a: 0,
    why: '$M\\,d^2\\delta/dt^2=P_m-P_e$.',
  },
  {
    topic: 'stab',
    q: 'The equal-area criterion compares…',
    o: [
      'accelerating and decelerating areas on the P–δ curve',
      'voltage and current areas',
      'load and generation',
      'cost and power',
    ],
    a: 0,
    why: 'Kinetic energy gained during the fault must be returned after clearing.',
  },
  {
    topic: 'stab',
    q: 'Faster fault clearing makes the system…',
    o: ['more stable', 'less stable', 'unchanged', 'dependent only on load'],
    a: 0,
    why: 'The accelerating area is smaller.',
  },
  {
    topic: 'stab',
    q: 'Steady-state power transfer between two machines is $P=\\dfrac{E_1E_2}{X}\\ldots$',
    o: ['$\\sin\\delta$', '$\\cos\\delta$', '$\\tan\\delta$', '$\\delta$'],
    a: 0,
    why: 'Maximum at $\\delta=90^\\circ$.',
  },
  {
    topic: 'pf',
    q: 'Power-factor correction with capacitors reduces…',
    o: ['reactive power drawn from the supply', 'real power of the load', 'voltage rating', 'frequency'],
    a: 0,
    why: '$Q_c=P(\\tan\\phi_1-\\tan\\phi_2)$.',
  },
  {
    topic: 'pf',
    q: 'Improving the power factor from 0.7 to 0.95 at constant $P$ reduces the line current by about…',
    o: ['26 %', '5 %', '50 %', '0 %'],
    a: 0,
    why: '$I\\propto1/\\cos\\phi$: $0.7/0.95=0.74$.',
  },
  {
    topic: 'pf',
    q: 'Apparent power is…',
    o: ['$\\sqrt{P^2+Q^2}$', '$P+Q$', '$P-Q$', '$PQ$'],
    a: 0,
    why: 'The hypotenuse of the power triangle.',
  },
  {
    topic: 'pf',
    q: 'Low power factor causes…',
    o: ['higher current and losses for the same $P$', 'lower current', 'higher real power', 'no effect'],
    a: 0,
    why: '$I=P/(\\sqrt3V\\cos\\phi)$.',
  },
  {
    topic: 'pu',
    q: 'The base impedance is…',
    o: ['$V_b^2/S_b$', '$S_b/V_b^2$', '$V_b/S_b$', '$V_bS_b$'],
    a: 0,
    why: 'With $V_b$ the line voltage and $S_b$ the three-phase power.',
  },
  {
    topic: 'pu',
    q: 'Converting a per-unit impedance to a new base power $S_{new}$ (same voltage) multiplies it by…',
    o: ['$S_{new}/S_{old}$', '$S_{old}/S_{new}$', '$(S_{new}/S_{old})^2$', '1'],
    a: 0,
    why: '$Z_{pu}\\propto S_b$.',
  },
  {
    topic: 'pu',
    q: 'A balanced positive-sequence set has…',
    o: ['only $V_1$', 'only $V_0$', 'only $V_2$', 'all three sequences'],
    a: 0,
    why: 'Zero and negative sequence are zero.',
  },
  {
    topic: 'pu',
    q: 'The zero-sequence component of $V_a+V_b+V_c=0$ is…',
    o: ['zero', 'one', '$\\sqrt3$', 'undefined'],
    a: 0,
    why: '$V_0=(V_a+V_b+V_c)/3$.',
  },
  {
    topic: 'flt',
    q: 'For a single line–ground fault the sequence networks are connected…',
    o: ['in series', 'in parallel', 'only positive', 'only zero'],
    a: 0,
    why: 'And the current is $3I_{a0}$.',
  },
  {
    topic: 'flt',
    q: 'A three-phase fault uses…',
    o: ['only the positive-sequence network', 'all three networks', 'zero-sequence only', 'negative only'],
    a: 0,
    why: 'It is a balanced fault.',
  },
  {
    topic: 'flt',
    q: 'Line–line faults involve…',
    o: [
      'positive and negative networks in parallel',
      'zero network only',
      'all in series',
      'no sequence networks',
    ],
    a: 0,
    why: 'No zero-sequence current flows.',
  },
  {
    topic: 'opn',
    q: 'Two solutions of the PV equation merge at…',
    o: ['the nose (maximum loadability)', 'zero load', 'unity voltage', 'the slack bus'],
    a: 0,
    why: 'Beyond it there is no solution (collapse).',
  },
  {
    topic: 'opn',
    q: 'In economic dispatch (no limits, no losses) all units run at equal…',
    o: ['incremental cost', 'output', 'efficiency', 'fuel price'],
    a: 0,
    why: '$dC_i/dP_i=\\lambda$.',
  },
  {
    topic: 'opn',
    q: 'Primary governor control leaves…',
    o: [
      'a steady-state frequency offset',
      'zero frequency error',
      'no change in output',
      'an unstable system',
    ],
    a: 0,
    why: '$\\Delta f=-\\Delta P_L/(D+1/R)$.',
  },
  {
    topic: 'opn',
    q: 'A smaller inertia constant gives…',
    o: [
      'a faster frequency fall after a load step',
      'a slower fall',
      'no change',
      'a higher final frequency',
    ],
    a: 0,
    why: '$2H\\,d\\Delta f/dt=\\dots$',
  },
  {
    topic: 'tx',
    q: 'Transformer efficiency is maximum when…',
    o: ['iron loss equals copper loss', 'copper loss is zero', 'the load is 100 %', 'iron loss is maximum'],
    a: 0,
    why: '$x=\\sqrt{P_i/P_c}$.',
  },
  {
    topic: 'tx',
    q: 'The surge impedance loading depends on…',
    o: ['voltage and $\\sqrt{L/C}$', 'line length', 'load power factor', 'conductor material only'],
    a: 0,
    why: '$SIL=V^2/Z_c$.',
  },
  {
    topic: 'tx',
    q: 'Series compensation of fraction $k$ raises the maximum transfer by…',
    o: ['$1/(1-k)$', '$(1-k)$', '$k$', '$1+k$'],
    a: 0,
    why: 'The effective reactance is $X(1-k)$.',
  },
]
const TOPICS = [
  ['line', 'Transmission lines', '01'],
  ['stab', 'Stability', '02'],
  ['pf', 'Power factor', '03'],
  ['pu', 'Per-unit & sequence', '06'],
  ['flt', 'Faults', '08'],
  ['opn', 'Flow, dispatch & control', '09'],
  ['tx', 'Transformer & lines', '12'],
].map(([id, name, lesson]) => ({ id, name, lesson }))
export default function L04Quiz() {
  return (
    <>
      <Quiz course="power-systems" bank={BANK} n={8} />
      <h3>Your mastery</h3>
      <ProgressPanel course="power-systems" topics={TOPICS} />
    </>
  )
}
