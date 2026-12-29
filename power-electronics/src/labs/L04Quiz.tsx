import { ProgressPanel, Quiz, type Q } from '@shared/quiz'
const BANK: Q[] = [
  {
    topic: 'rect',
    q: 'Average output of a continuous-conduction single-phase full-controlled bridge is…',
    o: [
      '$(2V_m/\\pi)\\cos\\alpha$',
      '$(V_m/\\pi)\\cos\\alpha$',
      '$V_m\\cos\\alpha$',
      '$(2V_m/\\pi)\\sin\\alpha$',
    ],
    a: 0,
    why: 'Average of $V_m\\sin\\theta$ from $\\alpha$ to $\\pi+\\alpha$.',
  },
  {
    topic: 'rect',
    q: 'A thyristor turns off when…',
    o: [
      'its current falls below the holding current',
      'the gate is removed',
      'the gate is reversed',
      'the supply frequency changes',
    ],
    a: 0,
    why: 'The gate only turns it on.',
  },
  {
    topic: 'rect',
    q: 'Firing angle above 90° in a fully controlled bridge (continuous current) gives…',
    o: ['negative average output (inversion)', 'higher output', 'zero current', 'a short circuit'],
    a: 0,
    why: '$\\cos\\alpha<0$.',
  },
  {
    topic: 'rect',
    q: 'A large load inductance…',
    o: [
      'keeps the current continuous and smooth',
      'raises the output voltage',
      'lowers efficiency to zero',
      'is not allowed',
    ],
    a: 0,
    why: 'It stores energy and opposes current change.',
  },
  {
    topic: 'dcdc',
    q: 'Ideal buck-converter output voltage is…',
    o: ['$DV_{in}$', '$V_{in}/(1-D)$', '$V_{in}/D$', '$(1-D)V_{in}$'],
    a: 0,
    why: 'Volt-second balance on the inductor.',
  },
  {
    topic: 'dcdc',
    q: 'Ideal boost-converter output voltage is…',
    o: ['$V_{in}/(1-D)$', '$DV_{in}$', '$V_{in}D/(1-D)$', '$V_{in}(1-D)$'],
    a: 0,
    why: 'Always ≥ $V_{in}$.',
  },
  {
    topic: 'dcdc',
    q: 'Discontinuous conduction means the inductor current…',
    o: ['reaches zero for part of each period', 'is always positive', 'is constant', 'is negative'],
    a: 0,
    why: 'Typical at light load or small $L$.',
  },
  {
    topic: 'dcdc',
    q: 'Doubling the switching frequency (same ripple target) lets you…',
    o: ['halve the inductor', 'double the inductor', 'remove the capacitor', 'double the duty ratio'],
    a: 0,
    why: '$\\Delta i\\propto D T/L$.',
  },
  {
    topic: 'inv',
    q: 'In sinusoidal PWM the fundamental amplitude is…',
    o: ['$m_aV_{dc}$ (bipolar bridge, $m_a\\le1$)', '$V_{dc}/m_a$', '$m_fV_{dc}$', '$V_{dc}$ always'],
    a: 0,
    why: 'Linear in $m_a$ below 1.',
  },
  {
    topic: 'inv',
    q: 'Raising $m_f$ moves the dominant harmonics…',
    o: ['higher in frequency, easier to filter', 'lower in frequency', 'to the fundamental', 'to DC'],
    a: 0,
    why: 'Harmonics appear around multiples of $m_f$.',
  },
  {
    topic: 'inv',
    q: 'Over-modulation ($m_a>1$) causes…',
    o: ['lower-order harmonics and a non-linear gain', 'zero output', 'a lower fundamental', 'DC offset'],
    a: 0,
    why: 'The reference exceeds the carrier peak, so pulses are dropped.',
  },
  {
    topic: 'inv',
    q: 'The cost of a higher switching frequency is…',
    o: ['higher switching loss', 'higher harmonics', 'lower voltage', 'no cost'],
    a: 0,
    why: 'Loss grows with the number of switching events.',
  },
  {
    topic: 'rect2',
    q: 'A capacitor-filtered diode bridge draws current…',
    o: [
      'in short pulses near the voltage peaks',
      'continuously as a sine wave',
      'only at zero crossings',
      'at constant dc',
    ],
    a: 0,
    why: 'Hence poor power factor and high THD.',
  },
  {
    topic: 'rect2',
    q: 'The ripple of a full-wave capacitor filter is about…',
    o: ['$I_o/(2fC)$', '$I_o/(fC)$', '$I_oRC$', '$V_m/RC$'],
    a: 0,
    why: 'Discharge for a half cycle.',
  },
  {
    topic: 'rect2',
    q: 'The average output of a six-pulse controlled rectifier is…',
    o: ['$1.35V_{LL}\\cos\\alpha$', '$0.45V_{LL}\\cos\\alpha$', '$V_{LL}\\cos\\alpha$', '$0.9V_{LL}$'],
    a: 0,
    why: 'Zero at $\\alpha=90^\\circ$.',
  },
  {
    topic: 'rect2',
    q: 'Source inductance in a controlled rectifier causes…',
    o: [
      'a lossless voltage drop and commutation overlap',
      'extra output ripple only',
      'higher output voltage',
      'no change',
    ],
    a: 0,
    why: '$R_c=3\\omega L_s/\\pi$.',
  },
  {
    topic: 'smps',
    q: 'In the DCM of a buck converter the gain compared with $D$ is…',
    o: ['higher and load dependent', 'lower', 'exactly $D$', 'independent of $D$'],
    a: 0,
    why: 'The inductor current is zero for part of the cycle.',
  },
  {
    topic: 'smps',
    q: 'A flyback converter has voltage gain…',
    o: ['$\\dfrac{N_2}{N_1}\\dfrac{D}{1-D}$', '$\\dfrac{N_2}{N_1}D$', '$\\dfrac{1}{1-D}$', '$D$'],
    a: 0,
    why: 'A buck–boost with isolation.',
  },
  {
    topic: 'smps',
    q: 'The forward converter duty ratio is limited to about…',
    o: ['0.5', '0.9', '0.1', '1'],
    a: 0,
    why: 'For core reset with an equal demagnetising winding.',
  },
  {
    topic: 'smps',
    q: 'The switching loss of a hard-switched MOSFET grows…',
    o: ['linearly with switching frequency', 'with the square of $f_s$', 'with $1/f_s$', 'not at all'],
    a: 0,
    why: '$P_{sw}=\\tfrac12V_dI(t_r+t_f)f_s$.',
  },
  {
    topic: 'smps',
    q: 'Above the resonant frequency the current in a series-resonant converter…',
    o: ['lags the voltage (ZVS turn-on)', 'leads the voltage', 'is in phase', 'is zero'],
    a: 0,
    why: 'The load is inductive.',
  },
  {
    topic: 'conv',
    q: 'Linear sine–PWM gives a line-to-line rms fundamental of…',
    o: ['$0.612\\,m_aV_d$', '$0.78V_d$', '$0.5\\,m_aV_d$', '$m_aV_d$'],
    a: 0,
    why: 'Up to $m_a=1$.',
  },
  {
    topic: 'conv',
    q: 'Third-harmonic injection extends the linear range to…',
    o: ['$m_a=1.155$', '$m_a=2$', '$m_a=0.866$', '$m_a=1.5$'],
    a: 0,
    why: 'A gain of 15 % in output.',
  },
  {
    topic: 'conv',
    q: 'In a boost PFC the duty ratio over the line cycle is…',
    o: ['$1-|v_{in}|/V_o$', 'constant', '$|v_{in}|/V_o$', '$0.5$'],
    a: 0,
    why: 'It must follow the instantaneous input voltage.',
  },
  {
    topic: 'conv',
    q: 'The armature voltage of a chopper-fed dc motor is…',
    o: ['$DV_d$', '$V_d/D$', '$V_d(1-D)$', '$V_d$'],
    a: 0,
    why: 'Average of a chopped waveform.',
  },
  {
    topic: 'conv',
    q: 'Increasing load torque in a dc motor drive at fixed $D$…',
    o: ['lowers the speed slightly', 'raises the speed', 'has no effect', 'stops the motor immediately'],
    a: 0,
    why: '$\\omega=(V_a-R_aT/K_t)/K_e$.',
  },
]
const TOPICS = [
  ['rect2', 'Rectifiers', '05'],
  ['rect', 'Controlled rectifiers', '01'],
  ['dcdc', 'DC–DC converters', '02'],
  ['smps', 'SMPS & losses', '07'],
  ['inv', 'Inverters', '03'],
  ['conv', 'Inverters & PFC', '11'],
].map(([id, name, lesson]) => ({ id, name, lesson }))
export default function L04Quiz() {
  return (
    <>
      <Quiz course="power-electronics" bank={BANK} n={8} />
      <h3>Your mastery</h3>
      <ProgressPanel course="power-electronics" topics={TOPICS} />
    </>
  )
}
