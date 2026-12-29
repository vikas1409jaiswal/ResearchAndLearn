import { ProgressPanel, Quiz, type Q } from '@shared/quiz'
const BANK: Q[] = [
  {
    topic: 'tx',
    q: 'Maximum efficiency of a transformer occurs when…',
    o: ['copper loss = iron loss', 'load is zero', 'power factor is zero', 'copper loss is zero'],
    a: 0,
    why: 'At $x=\\sqrt{P_{fe}/P_{cu}}$.',
  },
  {
    topic: 'tx',
    q: 'Core (iron) loss depends mainly on…',
    o: ['supply voltage and frequency', 'load current', 'power factor', 'winding resistance'],
    a: 0,
    why: 'It is a function of core flux, hence of $V/f$.',
  },
  {
    topic: 'tx',
    q: 'Voltage regulation of a transformer with a leading load can be…',
    o: ['negative', 'always positive', 'always zero', 'infinite'],
    a: 0,
    why: 'The secondary voltage rises above its no-load value.',
  },
  {
    topic: 'tx',
    q: 'Turns ratio $N_1/N_2=10$: secondary current is…',
    o: ['10 times the primary current', '1/10 of the primary current', 'the same', '100 times'],
    a: 0,
    why: 'Ampere-turns balance: $I_1N_1=I_2N_2$.',
  },
  {
    topic: 'dc',
    q: 'Back EMF of a DC motor is proportional to…',
    o: ['speed × flux', 'armature current', 'torque', 'resistance'],
    a: 0,
    why: '$E_b=K\\phi\\omega$.',
  },
  {
    topic: 'dc',
    q: 'A DC series motor should never be started at no load because…',
    o: ['its speed runs away', 'it draws no current', 'it has no torque', 'the field collapses'],
    a: 0,
    why: 'Flux ∝ $I_a$ is tiny at light load, so speed becomes very high.',
  },
  {
    topic: 'dc',
    q: 'Speed control of a DC motor above base speed is done by…',
    o: ['field weakening', 'raising armature voltage', 'adding armature resistance only', 'adding poles'],
    a: 0,
    why: 'Constant-power region.',
  },
  {
    topic: 'ind',
    q: 'Synchronous speed of a 4-pole machine at 50 Hz is…',
    o: ['1500 rpm', '3000 rpm', '1000 rpm', '750 rpm'],
    a: 0,
    why: '$120\\times50/4$.',
  },
  { topic: 'ind', q: 'Slip at standstill is…', o: ['1', '0', '0.5', '∞'], a: 0, why: '$s=(n_s-n)/n_s$.' },
  {
    topic: 'ind',
    q: 'Maximum torque of an induction motor is proportional to…',
    o: ['$V^2$', '$V$', '$1/V$', 'independent of V'],
    a: 0,
    why: '$T_{max}\\propto V^2/(2\\omega_s(\\ldots))$.',
  },
  {
    topic: 'ind',
    q: 'Increasing rotor resistance (wound rotor) shifts the maximum-torque slip…',
    o: ['toward 1 (standstill)', 'toward 0', 'it is unchanged', 'to ∞'],
    a: 0,
    why: '$s_m\\propto R_2$.',
  },
  {
    topic: 'mag',
    q: 'The magnetic analogue of resistance is…',
    o: ['reluctance', 'permeance', 'flux', 'mmf'],
    a: 0,
    why: '$\\mathcal R=l/\\mu A$; $\\mathcal F=\\Phi\\mathcal R$.',
  },
  {
    topic: 'mag',
    q: 'An air gap in a magnetic core…',
    o: [
      'takes a large share of the mmf and linearises the circuit',
      'reduces reluctance',
      'raises the flux for the same current',
      'has no effect',
    ],
    a: 0,
    why: '$\\mu_0\\ll\\mu$, so even a short gap has large reluctance.',
  },
  {
    topic: 'mag',
    q: 'The rating advantage of an autotransformer is…',
    o: ['$a/(a-1)$', '$a-1$', '$1/a$', '$a^2$'],
    a: 0,
    why: 'Only the fraction $(a-1)/a$ of the power is transformed.',
  },
  {
    topic: 'ac',
    q: 'Synchronous speed of a 4-pole machine at 50 Hz is…',
    o: ['1500 rpm', '3000 rpm', '1000 rpm', '750 rpm'],
    a: 0,
    why: '$120f/P=120\\cdot50/4$.',
  },
  {
    topic: 'ac',
    q: 'Interchanging two supply leads of a three-phase motor…',
    o: ['reverses the direction of rotation', 'stops the motor', 'doubles the speed', 'has no effect'],
    a: 0,
    why: 'The field rotation sequence reverses.',
  },
  {
    topic: 'ac',
    q: 'The resultant of three-phase mmfs has a constant magnitude of…',
    o: ['$1.5\\,B_{max}$', '$B_{max}$', '$3B_{max}$', '$0.5\\,B_{max}$'],
    a: 0,
    why: 'Three-phase sum gives $3/2$ times the peak of one phase.',
  },
  {
    topic: 'gen',
    q: 'A synchronous generator supplying a leading load has regulation that is…',
    o: ['possibly negative', 'always positive', 'always zero', 'infinite'],
    a: 0,
    why: '$E_A$ can be lower than $V_\\phi$.',
  },
  {
    topic: 'gen',
    q: 'In an induction motor, the rotor copper loss equals…',
    o: ['$sP_{AG}$', '$(1-s)P_{AG}$', '$P_{AG}/s$', '$s P_{out}$'],
    a: 0,
    why: '$P_{RCL}:P_{AG}=s$.',
  },
  {
    topic: 'gen',
    q: 'A shunt DC generator fails to build up if…',
    o: [
      '$R_f$ exceeds the critical field resistance',
      'speed is too high',
      'it has residual flux',
      'the load is light',
    ],
    a: 0,
    why: 'The field-resistance line then stays above the magnetisation curve.',
  },
  {
    topic: 'gen',
    q: 'A single-phase induction motor has starting torque…',
    o: ['zero (needs an auxiliary winding)', 'maximum', 'equal to full-load torque', 'negative'],
    a: 0,
    why: 'Forward and backward torques cancel at standstill.',
  },
  {
    topic: 'gen',
    q: 'The step angle of a stepper with $m$ phases and $N_r$ rotor teeth is…',
    o: ['$360^\\circ/(mN_r)$', '$360^\\circ/N_r$', '$m/N_r$', '$360^\\circ\\,mN_r$'],
    a: 0,
    why: 'Each pulse moves $1/m$ of a tooth pitch.',
  },
  {
    topic: 'gen',
    q: 'Core loss in a machine depends mainly on…',
    o: ['flux density and frequency', 'load current', 'armature resistance', 'speed only'],
    a: 0,
    why: 'Hysteresis and eddy-current losses.',
  },
  {
    topic: 'gen',
    q: 'Speed of a stepper motor is proportional to…',
    o: ['pulse rate', 'load torque', 'supply voltage only', 'step angle squared'],
    a: 0,
    why: '$n=60f\\theta_{step}/360$.',
  },
]
const TOPICS = [
  ['mag', 'Magnetic circuits & autotransformers', '06'],
  ['tx', 'Transformers', '01'],
  ['dc', 'DC machines', '02'],
  ['ac', 'AC machine fundamentals', '08'],
  ['ind', 'Induction motors', '03'],
  ['gen', 'Generators & special motors', '09'],
].map(([id, name, lesson]) => ({ id, name, lesson }))
export default function L04Quiz() {
  return (
    <>
      <Quiz course="electrical-machines" bank={BANK} n={8} />
      <h3>Your mastery</h3>
      <ProgressPanel course="electrical-machines" topics={TOPICS} />
    </>
  )
}
