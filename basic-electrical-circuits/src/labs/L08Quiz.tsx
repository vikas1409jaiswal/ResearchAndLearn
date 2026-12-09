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
  { topic: "analysis", q: "Superposition cannot be applied directly to…", o: ["power","voltage","current","a resistor network with two sources"], a: 0, why: "Power is quadratic in current/voltage." },
  { topic: "analysis", q: "A Wheatstone bridge is balanced when…", o: ["$R_1R_x=R_2R_3$","$R_1=R_x$","$R_g=0$","$V_s=0$"], a: 0, why: "The two midpoint voltages are equal so no detector current flows." },
  { topic: "analysis", q: "Equal delta resistors $R_\\Delta$ convert to a wye of…", o: ["$R_\\Delta/3$","$3R_\\Delta$","$R_\\Delta/2$","$R_\\Delta$"], a: 0, why: "$R_Y=R_\\Delta^2/(3R_\\Delta)$." },
  { topic: "transient", q: "The energy stored in a capacitor is…", o: ["$\\tfrac12Cv^2$","$Cv^2$","$\\tfrac12Li^2$","$vi$"], a: 0, why: "$w=\\int vi\\,dt=\\tfrac12Cv^2$." },
  { topic: "ac", q: "A load has $P=800$ W and $Q=600$ var. Its apparent power and power factor are…", o: ["1000 VA, 0.8","1400 VA, 0.57","1000 VA, 0.6","800 VA, 1"], a: 0, why: "$S=\\sqrt{P^2+Q^2}=1000$, $pf=P/S=0.8$." },
  { topic: "ac", q: "A shunt capacitor bank used for power-factor correction reduces…", o: ["reactive power drawn from the source","real power consumed","the load voltage to zero","frequency"], a: 0, why: "It supplies Q locally; P is unchanged." },
  { topic: "ac", q: "The coupling coefficient of two coils with $M=0.5$ H, $L_1=1$ H, $L_2=1$ H is…", o: ["0.5","1","0.25","2"], a: 0, why: "$k=M/\\sqrt{L_1L_2}$." },
  { topic: "ac", q: "For a series RLC circuit $Q$ equals…", o: ["$f_0/\\text{bandwidth}$","$R/\\omega_0L$","$\\text{bandwidth}\\times f_0$","$1/f_0$"], a: 0, why: "Narrow band means high Q." },
  { topic: "rlc", q: "A pole in the left half of the s-plane gives a response that…", o: ["decays","grows","is constant","is undefined"], a: 0, why: "$e^{st}$ with $\\mathrm{Re}(s)<0$ decays." },
  { topic: "ac", q: "A square wave of peak $A$ contains…", o: ["only odd harmonics","only even harmonics","a DC term","no harmonics"], a: 0, why: "Half-wave symmetry removes even harmonics; the mean is zero." },
  { topic: "ac", q: "A narrow pulse in time has a spectrum that is…", o: ["wide","narrow","zero","a single line"], a: 0, why: "Bandwidth is inversely proportional to duration." },
  { topic: "analysis", q: "For a reciprocal two-port, $AD-BC$ equals…", o: ["1","0","−1","$z_{11}$"], a: 0, why: "Reciprocity condition on the transmission matrix." },
]
const TOPICS = [['basics', 'Ohm, KVL, KCL', '01'], ['analysis', 'Nodal & Thevenin', '03'], ['transient', 'RC / RL transients', '04'], ['rlc', 'RLC response', '05'], ['ac', 'AC & phasors', '06'], ['opamp', 'Op-amps', '07']].map(([id, name, lesson]) => ({ id, name, lesson }))
export default function L08Quiz() {
  return <><Quiz course="basic-electrical-circuits" bank={BANK} n={8} /><h3>Your mastery</h3><ProgressPanel course="basic-electrical-circuits" topics={TOPICS} /></>
}
