import { ProgressPanel, Quiz, type Q } from '@shared/quiz'
const BANK: Q[] = [
  { topic: 'rect', q: 'Average output of a continuous-conduction single-phase full-controlled bridge is…', o: ['$(2V_m/\\pi)\\cos\\alpha$', '$(V_m/\\pi)\\cos\\alpha$', '$V_m\\cos\\alpha$', '$(2V_m/\\pi)\\sin\\alpha$'], a: 0, why: 'Average of $V_m\\sin\\theta$ from $\\alpha$ to $\\pi+\\alpha$.' },
  { topic: 'rect', q: 'A thyristor turns off when…', o: ['its current falls below the holding current', 'the gate is removed', 'the gate is reversed', 'the supply frequency changes'], a: 0, why: 'The gate only turns it on.' },
  { topic: 'rect', q: 'Firing angle above 90° in a fully controlled bridge (continuous current) gives…', o: ['negative average output (inversion)', 'higher output', 'zero current', 'a short circuit'], a: 0, why: '$\\cos\\alpha<0$.' },
  { topic: 'rect', q: 'A large load inductance…', o: ['keeps the current continuous and smooth', 'raises the output voltage', 'lowers efficiency to zero', 'is not allowed'], a: 0, why: 'It stores energy and opposes current change.' },
  { topic: 'dcdc', q: 'Ideal buck-converter output voltage is…', o: ['$DV_{in}$', '$V_{in}/(1-D)$', '$V_{in}/D$', '$(1-D)V_{in}$'], a: 0, why: 'Volt-second balance on the inductor.' },
  { topic: 'dcdc', q: 'Ideal boost-converter output voltage is…', o: ['$V_{in}/(1-D)$', '$DV_{in}$', '$V_{in}D/(1-D)$', '$V_{in}(1-D)$'], a: 0, why: 'Always ≥ $V_{in}$.' },
  { topic: 'dcdc', q: 'Discontinuous conduction means the inductor current…', o: ['reaches zero for part of each period', 'is always positive', 'is constant', 'is negative'], a: 0, why: 'Typical at light load or small $L$.' },
  { topic: 'dcdc', q: 'Doubling the switching frequency (same ripple target) lets you…', o: ['halve the inductor', 'double the inductor', 'remove the capacitor', 'double the duty ratio'], a: 0, why: '$\\Delta i\\propto D T/L$.' },
  { topic: 'inv', q: 'In sinusoidal PWM the fundamental amplitude is…', o: ['$m_aV_{dc}$ (bipolar bridge, $m_a\\le1$)', '$V_{dc}/m_a$', '$m_fV_{dc}$', '$V_{dc}$ always'], a: 0, why: 'Linear in $m_a$ below 1.' },
  { topic: 'inv', q: 'Raising $m_f$ moves the dominant harmonics…', o: ['higher in frequency, easier to filter', 'lower in frequency', 'to the fundamental', 'to DC'], a: 0, why: 'Harmonics appear around multiples of $m_f$.' },
  { topic: 'inv', q: 'Over-modulation ($m_a>1$) causes…', o: ['lower-order harmonics and a non-linear gain', 'zero output', 'a lower fundamental', 'DC offset'], a: 0, why: 'The reference exceeds the carrier peak, so pulses are dropped.' },
  { topic: 'inv', q: 'The cost of a higher switching frequency is…', o: ['higher switching loss', 'higher harmonics', 'lower voltage', 'no cost'], a: 0, why: 'Loss grows with the number of switching events.' },
]
const TOPICS = [['rect', 'Controlled rectifiers', '01'], ['dcdc', 'DC–DC converters', '02'], ['inv', 'Inverters', '03']].map(([id, name, lesson]) => ({ id, name, lesson }))
export default function L04Quiz() { return <><Quiz course="power-electronics" bank={BANK} n={8} /><h3>Your mastery</h3><ProgressPanel course="power-electronics" topics={TOPICS} /></> }
