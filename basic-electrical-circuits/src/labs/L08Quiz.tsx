import { ProgressPanel, Quiz, type Q } from '@shared/quiz'

const BANK: Q[] = [
  { topic: 'basics', q: 'Kirchhoff\'s Current Law says…', o: ['the sum of currents entering a node is zero', 'the sum of voltages around a node is zero', 'current is the same in every element', 'voltage is the same in every element'], a: 0, why: 'KCL is conservation of charge at a node; KVL is conservation of energy around a loop.' },
  { topic: 'basics', q: 'Three resistors $R$ in parallel give…', o: ['$R/3$', '$3R$', '$R$', '$R/9$'], a: 0, why: '$1/R_{eq}=3/R$.' },
  { topic: 'basics', q: 'In a voltage divider with $R_1$ above $R_2$, the output across $R_2$ is…', o: ['$V\\,\\dfrac{R_2}{R_1+R_2}$', '$V\\,\\dfrac{R_1}{R_1+R_2}$', '$V\\,R_2$', '$V/R_2$'], a: 0, why: 'Same current through both; voltage share is proportional to resistance.' },
  { topic: 'basics', q: 'Power dissipated in a resistor can be written…', o: ['$I^2R$ or $V^2/R$', '$IR^2$', '$V/R^2$', '$V R$'], a: 0, why: '$P=VI$ with Ohm\'s law.' },
  { topic: 'analysis', q: 'For a circuit with $n$ essential nodes, nodal analysis needs…', o: ['$n-1$ equations', '$n$ equations', '$2n$ equations', '1 equation'], a: 0, why: 'One node is the reference (ground).' },
  { topic: 'analysis', q: 'To find a Thevenin resistance, ideal independent voltage sources are…', o: ['replaced by short circuits', 'replaced by open circuits', 'doubled', 'left in place'], a: 0, why: 'Current sources become open circuits; voltage sources become shorts.' },
  { topic: 'analysis', q: 'Maximum power is transferred to the load when…', o: ['$R_L=R_{th}$', '$R_L=0$', '$R_L\\to\\infty$', '$R_L=2R_{th}$'], a: 0, why: '$P_L=V_{th}^2R_L/(R_{th}+R_L)^2$ is maximal at $R_L=R_{th}$, where $\\eta=50\\%$.' },
  { topic: 'analysis', q: 'Superposition can be used for…', o: ['linear circuits', 'any circuit', 'only DC circuits with diodes', 'power calculation'], a: 0, why: 'It works for voltages and currents, but not for power (quadratic).' },
  { topic: 'transient', q: 'The time constant of a series RC circuit is…', o: ['$RC$', '$R/C$', '$C/R$', '$1/RC$'], a: 0, why: 'After $\\tau$ the capacitor voltage has covered 63 % of the step.' },
  { topic: 'transient', q: 'A capacitor voltage can not change instantly because…', o: ['that would need infinite current', 'it has no resistance', 'its charge is constant', 'energy is infinite'], a: 0, why: '$i=C\\,dv/dt$ would be infinite for a jump.' },
  { topic: 'transient', q: 'The time constant of a series RL circuit is…', o: ['$L/R$', '$LR$', '$R/L$', '$\\sqrt{LC}$'], a: 0, why: 'Larger $L$ → slower current rise.' },
  { topic: 'transient', q: 'After $5\\tau$ the response is within about…', o: ['1 % of its final value', '37 %', '10 %', '0.01 %'], a: 0, why: '$e^{-5}\\approx0.0067$.' },
  { topic: 'rlc', q: 'A series RLC circuit is underdamped when…', o: ['$\\zeta<1$', '$\\zeta=1$', '$\\zeta>1$', '$R=0$ only'], a: 0, why: 'Complex poles → oscillatory decay.' },
  { topic: 'rlc', q: 'The natural frequency of an LC circuit:', o: ['$\\omega_0=1/\\sqrt{LC}$', '$\\omega_0=\\sqrt{LC}$', '$\\omega_0=LC$', '$\\omega_0=1/LC$'], a: 0, why: 'Energy sloshes between $L$ and $C$ at this rate.' },
  { topic: 'ac', q: 'In a purely inductive circuit the current…', o: ['lags the voltage by 90°', 'leads the voltage by 90°', 'is in phase', 'is zero'], a: 0, why: '$v=L\\,di/dt$. (Memory: ELI the ICE man.)' },
  { topic: 'ac', q: 'At series resonance the impedance is…', o: ['minimum, equal to $R$', 'maximum', 'purely capacitive', 'infinite'], a: 0, why: '$X_L=X_C$ cancel.' },
  { topic: 'ac', q: 'The power factor of a series RL load is…', o: ['$R/|Z|$', '$X/|Z|$', '$|Z|/R$', '$R\\cdot X$'], a: 0, why: '$\\cos\\varphi=R/|Z|$.' },
  { topic: 'opamp', q: 'The gain of an ideal inverting amplifier is…', o: ['$-R_f/R_{in}$', '$1+R_f/R_{in}$', '$R_f/R_{in}$', '$-R_{in}/R_f$'], a: 0, why: 'Virtual short + no input current.' },
  { topic: 'opamp', q: 'The "virtual short" of an ideal op-amp with negative feedback means…', o: ['$V_+\\approx V_-$', '$V_{out}=0$', 'the input is shorted to ground', '$I_{out}=0$'], a: 0, why: 'The huge open-loop gain forces the difference to nearly zero.' },
]
const TOPICS = [['basics', 'Ohm, KVL, KCL', '01'], ['analysis', 'Nodal & Thevenin', '03'], ['transient', 'RC / RL transients', '04'], ['rlc', 'RLC response', '05'], ['ac', 'AC & phasors', '06'], ['opamp', 'Op-amps', '07']].map(([id, name, lesson]) => ({ id, name, lesson }))
export default function L08Quiz() {
  return <><Quiz course="basic-electrical-circuits" bank={BANK} n={8} /><h3>Your mastery</h3><ProgressPanel course="basic-electrical-circuits" topics={TOPICS} /></>
}
