import { ProgressPanel, Quiz, type Q } from '@shared/quiz'
const BANK: Q[] = [
  { topic: 'line', q: 'Voltage regulation of a line is…', o: ['$(V_{NL}-V_{FL})/V_{FL}$', '$V_{FL}/V_{NL}$', '$P_r/P_s$', '$I_sc/I_r$'], a: 0, why: 'The rise in receiving-end voltage from full load to no load, as a fraction of full load.' },
  { topic: 'line', q: 'The Ferranti effect is a rise in receiving-end voltage on…', o: ['a lightly loaded long line', 'a short heavily loaded line', 'a faulted line', 'a DC line'], a: 0, why: 'Line charging current flows through the line inductance.' },
  { topic: 'line', q: 'In ABCD parameters, $V_s=$…', o: ['$AV_r+BI_r$', '$CV_r+DI_r$', '$AV_r+CI_r$', '$BV_r+DI_r$'], a: 0, why: 'Standard two-port definition.' },
  { topic: 'line', q: 'Raising transmission voltage (same power) mainly reduces…', o: ['current and $I^2R$ loss', 'frequency', 'line length', 'reactance'], a: 0, why: '$I=P/(\\sqrt3V\\cos\\phi)$.' },
  { topic: 'stab', q: 'The swing equation describes…', o: ['rotor angle acceleration from the power imbalance', 'line charging', 'transformer saturation', 'voltage collapse'], a: 0, why: '$M\\,d^2\\delta/dt^2=P_m-P_e$.' },
  { topic: 'stab', q: 'The equal-area criterion compares…', o: ['accelerating and decelerating areas on the P–δ curve', 'voltage and current areas', 'load and generation', 'cost and power'], a: 0, why: 'Kinetic energy gained during the fault must be returned after clearing.' },
  { topic: 'stab', q: 'Faster fault clearing makes the system…', o: ['more stable', 'less stable', 'unchanged', 'dependent only on load'], a: 0, why: 'The accelerating area is smaller.' },
  { topic: 'stab', q: 'Steady-state power transfer between two machines is $P=\\dfrac{E_1E_2}{X}\\ldots$', o: ['$\\sin\\delta$', '$\\cos\\delta$', '$\\tan\\delta$', '$\\delta$'], a: 0, why: 'Maximum at $\\delta=90^\\circ$.' },
  { topic: 'pf', q: 'Power-factor correction with capacitors reduces…', o: ['reactive power drawn from the supply', 'real power of the load', 'voltage rating', 'frequency'], a: 0, why: '$Q_c=P(\\tan\\phi_1-\\tan\\phi_2)$.' },
  { topic: 'pf', q: 'Improving the power factor from 0.7 to 0.95 at constant $P$ reduces the line current by about…', o: ['26 %', '5 %', '50 %', '0 %'], a: 0, why: '$I\\propto1/\\cos\\phi$: $0.7/0.95=0.74$.' },
  { topic: 'pf', q: 'Apparent power is…', o: ['$\\sqrt{P^2+Q^2}$', '$P+Q$', '$P-Q$', '$PQ$'], a: 0, why: 'The hypotenuse of the power triangle.' },
  { topic: 'pf', q: 'Low power factor causes…', o: ['higher current and losses for the same $P$', 'lower current', 'higher real power', 'no effect'], a: 0, why: '$I=P/(\\sqrt3V\\cos\\phi)$.' },
]
const TOPICS = [['line', 'Transmission lines', '01'], ['stab', 'Stability', '02'], ['pf', 'Power factor', '03']].map(([id, name, lesson]) => ({ id, name, lesson }))
export default function L04Quiz() { return <><Quiz course="power-systems" bank={BANK} n={8} /><h3>Your mastery</h3><ProgressPanel course="power-systems" topics={TOPICS} /></> }
