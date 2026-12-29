import { ProgressPanel, Quiz, type Q } from '@shared/quiz'
const BANK: Q[] = [
  {
    topic: 'diode',
    q: 'A silicon diode conducting forward has a drop of about…',
    o: ['0.7 V', '0.2 V', '5 V', '0 V'],
    a: 0,
    why: 'Germanium ≈ 0.3 V; Schottky ≈ 0.3 V.',
  },
  {
    topic: 'diode',
    q: 'Ripple voltage in a capacitor filter is proportional to…',
    o: ['$I_L/(fC)$', '$fC/I_L$', '$I_LfC$', '$V_m^2$'],
    a: 0,
    why: 'Discharge $\\Delta V=I\\,\\Delta t/C$ with $\\Delta t=1/f$ (or $1/2f$).',
  },
  {
    topic: 'diode',
    q: 'Compared with half-wave, a full-wave rectifier has ripple frequency…',
    o: ['twice as high', 'half', 'the same', 'zero'],
    a: 0,
    why: 'So the ripple is halved for the same $C$ and $R$.',
  },
  {
    topic: 'bjt',
    q: 'In the active region the BJT collector current is…',
    o: ['$\\beta I_B$', '$I_B/\\beta$', '$V_{CC}/R_C$', '0'],
    a: 0,
    why: 'Base–emitter forward biased, base–collector reverse biased.',
  },
  {
    topic: 'bjt',
    q: 'Transconductance of a BJT is…',
    o: ['$I_C/V_T$', '$V_T/I_C$', '$\\beta/I_C$', '$I_B V_T$'],
    a: 0,
    why: '$V_T\\approx25$ mV at room temperature.',
  },
  {
    topic: 'bjt',
    q: 'A common-emitter amplifier gives voltage gain of about…',
    o: ['$-g_mR_C$', '$+1$', '$+g_mR_C$', '$\\beta$'],
    a: 0,
    why: 'Inverting with large gain.',
  },
  {
    topic: 'bjt',
    q: 'The emitter resistor in a bias network mainly…',
    o: [
      'stabilises the Q-point against β variation',
      'increases the signal gain',
      'reduces noise',
      'sets the output impedance',
    ],
    a: 0,
    why: 'Negative DC feedback.',
  },
  {
    topic: 'freq',
    q: 'The coupling capacitor creates…',
    o: ['a low-frequency cut-off', 'a high-frequency cut-off', 'gain peaking', 'nothing'],
    a: 0,
    why: 'It forms a high-pass filter with the input resistance.',
  },
  {
    topic: 'freq',
    q: 'For a single-pole amplifier the gain-bandwidth product is…',
    o: ['constant', 'rising with gain', 'zero', 'equal to $f_L$'],
    a: 0,
    why: '$A\\cdot f_H$ = unity-gain frequency.',
  },
  {
    topic: 'freq',
    q: 'The −3 dB frequency is where the gain has fallen to…',
    o: ['$0.707$ of midband', '$0.5$', '$0.1$', '$0.9$'],
    a: 0,
    why: '$1/\\sqrt2$.',
  },
  {
    topic: 'opamp',
    q: 'The gain of an ideal inverting op-amp amplifier is…',
    o: ['$-R_2/R_1$', '$1+R_2/R_1$', '$R_2/R_1$', '$-R_1/R_2$'],
    a: 0,
    why: 'Virtual ground: $i=v_i/R_1$ flows through $R_2$.',
  },
  {
    topic: 'opamp',
    q: 'The gain of a non-inverting op-amp amplifier is…',
    o: ['$1+R_2/R_1$', '$-R_2/R_1$', '$R_2/R_1$', '$1$'],
    a: 0,
    why: 'The feedback divider sets $v_-=v_i$.',
  },
  {
    topic: 'opamp',
    q: 'With feedback, the closed-loop gain $A/(1+A\\beta)$ approaches ___ for large $A\\beta$.',
    o: ['$1/\\beta$', '$A$', '$\\beta$', '0'],
    a: 0,
    why: 'Depends only on the feedback network.',
  },
  {
    topic: 'opamp',
    q: 'Negative feedback…',
    o: ['extends bandwidth by $1+A\\beta$', 'reduces bandwidth', 'increases distortion', 'raises gain'],
    a: 0,
    why: 'Gain falls by the same factor; GBW is constant.',
  },
  {
    topic: 'opamp',
    q: 'A Zener regulator stops regulating when…',
    o: [
      'the load draws all the series-resistor current',
      '$R_S$ is large',
      '$V_{in}$ is large',
      '$r_z$ is small',
    ],
    a: 0,
    why: 'The zener falls out of breakdown.',
  },
  {
    topic: 'opamp',
    q: 'In a Sallen–Key low-pass with equal $R$, $C$ the pole frequency is…',
    o: ['$1/2\\pi RC$', '$1/RC^2$', '$2\\pi RC$', '$1/(2\\pi R)$'],
    a: 0,
    why: '$\\omega_0=1/RC$.',
  },
  {
    topic: 'diff',
    q: 'Common-mode rejection ratio of a differential amplifier is…',
    o: ['$|A_d/A_{cm}|$', '$A_d\\,A_{cm}$', '$A_{cm}/A_d$', '$A_d-A_{cm}$'],
    a: 0,
    why: 'Ratio of differential to common-mode gain.',
  },
  {
    topic: 'diff',
    q: 'The linear range of a BJT differential pair is about…',
    o: ['$\\pm V_T$ (±25 mV)', '±1 V', '±5 V', '±100 V'],
    a: 0,
    why: 'The tanh curve is linear only for small $v_{id}$.',
  },
  {
    topic: 'diff',
    q: 'Maximum efficiency of an ideal class-B push-pull stage is…',
    o: ['78.5 %', '25 %', '50 %', '100 %'],
    a: 0,
    why: '$\\eta=\\pi V_p/4V_{CC}$.',
  },
  {
    topic: 'diff',
    q: 'Crossover distortion occurs in…',
    o: ['class B', 'class A', 'class AB with large bias', 'a perfect follower'],
    a: 0,
    why: 'Each transistor needs about 0.7 V to turn on.',
  },
  {
    topic: 'diff',
    q: 'A Wien-bridge oscillator oscillates when the amplifier gain is…',
    o: ['3', '1', '1/3', '10'],
    a: 0,
    why: 'The network attenuates by 1/3 at $f_0$.',
  },
  {
    topic: 'diff',
    q: 'Frequency of an RC Wien-bridge oscillator is…',
    o: ['$1/2\\pi RC$', '$1/RC$', '$2\\pi RC$', '$1/\\sqrt{RC}$'],
    a: 0,
    why: 'Phase of the network is zero at $\\omega_0=1/RC$.',
  },
  {
    topic: 'diff',
    q: 'A voltage amplifier should ideally have…',
    o: [
      'high $R_{in}$ and low $R_{out}$',
      'low $R_{in}$ and high $R_{out}$',
      'equal $R_{in}$ and $R_{out}$',
      'low $R_{in}$ and $R_{out}$',
    ],
    a: 0,
    why: 'To avoid divider losses at both ends.',
  },
]
const TOPICS = [
  ['diode', 'Diodes & rectifiers', '01'],
  ['bjt', 'BJT amplifiers', '02'],
  ['freq', 'Frequency response', '03'],
  ['diff', 'Differential, output stages, oscillators', '09'],
  ['opamp', 'Op-amps & feedback', '06'],
].map(([id, name, lesson]) => ({ id, name, lesson }))
export default function L04Quiz() {
  return (
    <>
      <Quiz course="analog-electronics" bank={BANK} n={8} />
      <h3>Your mastery</h3>
      <ProgressPanel course="analog-electronics" topics={TOPICS} />
    </>
  )
}
