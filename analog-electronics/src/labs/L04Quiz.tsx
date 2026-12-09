import { ProgressPanel, Quiz, type Q } from '@shared/quiz'
const BANK: Q[] = [
  { topic: 'diode', q: 'A silicon diode conducting forward has a drop of about…', o: ['0.7 V', '0.2 V', '5 V', '0 V'], a: 0, why: 'Germanium ≈ 0.3 V; Schottky ≈ 0.3 V.' },
  { topic: 'diode', q: 'Ripple voltage in a capacitor filter is proportional to…', o: ['$I_L/(fC)$', '$fC/I_L$', '$I_LfC$', '$V_m^2$'], a: 0, why: 'Discharge $\\Delta V=I\\,\\Delta t/C$ with $\\Delta t=1/f$ (or $1/2f$).' },
  { topic: 'diode', q: 'Compared with half-wave, a full-wave rectifier has ripple frequency…', o: ['twice as high', 'half', 'the same', 'zero'], a: 0, why: 'So the ripple is halved for the same $C$ and $R$.' },
  { topic: 'bjt', q: 'In the active region the BJT collector current is…', o: ['$\\beta I_B$', '$I_B/\\beta$', '$V_{CC}/R_C$', '0'], a: 0, why: 'Base–emitter forward biased, base–collector reverse biased.' },
  { topic: 'bjt', q: 'Transconductance of a BJT is…', o: ['$I_C/V_T$', '$V_T/I_C$', '$\\beta/I_C$', '$I_B V_T$'], a: 0, why: '$V_T\\approx25$ mV at room temperature.' },
  { topic: 'bjt', q: 'A common-emitter amplifier gives voltage gain of about…', o: ['$-g_mR_C$', '$+1$', '$+g_mR_C$', '$\\beta$'], a: 0, why: 'Inverting with large gain.' },
  { topic: 'bjt', q: 'The emitter resistor in a bias network mainly…', o: ['stabilises the Q-point against β variation', 'increases the signal gain', 'reduces noise', 'sets the output impedance'], a: 0, why: 'Negative DC feedback.' },
  { topic: 'freq', q: 'The coupling capacitor creates…', o: ['a low-frequency cut-off', 'a high-frequency cut-off', 'gain peaking', 'nothing'], a: 0, why: 'It forms a high-pass filter with the input resistance.' },
  { topic: 'freq', q: 'For a single-pole amplifier the gain-bandwidth product is…', o: ['constant', 'rising with gain', 'zero', 'equal to $f_L$'], a: 0, why: '$A\\cdot f_H$ = unity-gain frequency.' },
  { topic: 'freq', q: 'The −3 dB frequency is where the gain has fallen to…', o: ['$0.707$ of midband', '$0.5$', '$0.1$', '$0.9$'], a: 0, why: '$1/\\sqrt2$.' },
]
const TOPICS = [['diode', 'Diodes & rectifiers', '01'], ['bjt', 'BJT amplifiers', '02'], ['freq', 'Frequency response', '03']].map(([id, name, lesson]) => ({ id, name, lesson }))
export default function L04Quiz() { return <><Quiz course="analog-electronics" bank={BANK} n={8} /><h3>Your mastery</h3><ProgressPanel course="analog-electronics" topics={TOPICS} /></> }
