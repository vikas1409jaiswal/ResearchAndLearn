import { ProgressPanel, Quiz, type Q } from '@shared/quiz'
const BANK: Q[] = [
  { topic: 'tx', q: 'Maximum efficiency of a transformer occurs when…', o: ['copper loss = iron loss', 'load is zero', 'power factor is zero', 'copper loss is zero'], a: 0, why: 'At $x=\\sqrt{P_{fe}/P_{cu}}$.' },
  { topic: 'tx', q: 'Core (iron) loss depends mainly on…', o: ['supply voltage and frequency', 'load current', 'power factor', 'winding resistance'], a: 0, why: 'It is a function of core flux, hence of $V/f$.' },
  { topic: 'tx', q: 'Voltage regulation of a transformer with a leading load can be…', o: ['negative', 'always positive', 'always zero', 'infinite'], a: 0, why: 'The secondary voltage rises above its no-load value.' },
  { topic: 'tx', q: 'Turns ratio $N_1/N_2=10$: secondary current is…', o: ['10 times the primary current', '1/10 of the primary current', 'the same', '100 times'], a: 0, why: 'Ampere-turns balance: $I_1N_1=I_2N_2$.' },
  { topic: 'dc', q: 'Back EMF of a DC motor is proportional to…', o: ['speed × flux', 'armature current', 'torque', 'resistance'], a: 0, why: '$E_b=K\\phi\\omega$.' },
  { topic: 'dc', q: 'A DC series motor should never be started at no load because…', o: ['its speed runs away', 'it draws no current', 'it has no torque', 'the field collapses'], a: 0, why: 'Flux ∝ $I_a$ is tiny at light load, so speed becomes very high.' },
  { topic: 'dc', q: 'Speed control of a DC motor above base speed is done by…', o: ['field weakening', 'raising armature voltage', 'adding armature resistance only', 'adding poles'], a: 0, why: 'Constant-power region.' },
  { topic: 'ind', q: 'Synchronous speed of a 4-pole machine at 50 Hz is…', o: ['1500 rpm', '3000 rpm', '1000 rpm', '750 rpm'], a: 0, why: '$120\\times50/4$.' },
  { topic: 'ind', q: 'Slip at standstill is…', o: ['1', '0', '0.5', '∞'], a: 0, why: '$s=(n_s-n)/n_s$.' },
  { topic: 'ind', q: 'Maximum torque of an induction motor is proportional to…', o: ['$V^2$', '$V$', '$1/V$', 'independent of V'], a: 0, why: '$T_{max}\\propto V^2/(2\\omega_s(\\ldots))$.' },
  { topic: 'ind', q: 'Increasing rotor resistance (wound rotor) shifts the maximum-torque slip…', o: ['toward 1 (standstill)', 'toward 0', 'it is unchanged', 'to ∞'], a: 0, why: '$s_m\\propto R_2$.' },
]
const TOPICS = [['tx', 'Transformers', '01'], ['dc', 'DC machines', '02'], ['ind', 'Induction motors', '03']].map(([id, name, lesson]) => ({ id, name, lesson }))
export default function L04Quiz() { return <><Quiz course="electrical-machines" bank={BANK} n={8} /><h3>Your mastery</h3><ProgressPanel course="electrical-machines" topics={TOPICS} /></> }
