import { ProgressPanel, Quiz, type Q } from '@shared/quiz'
const BANK: Q[] = [
  {
    topic: 'engine',
    q: 'Mechanical efficiency of an engine is…',
    o: ['BP ÷ IP', 'IP ÷ BP', 'BP ÷ fuel energy', 'FP ÷ BP'],
    a: 0,
    why: '$\\eta_m=\\mathrm{BP}/\\mathrm{IP}=1-\\mathrm{FP}/\\mathrm{IP}$.',
  },
  {
    topic: 'engine',
    q: 'For a 4-stroke engine, power strokes per cylinder per minute are…',
    o: ['$N/2$', '$N$', '$2N$', '$N/4$'],
    a: 0,
    why: 'One power stroke every two revolutions.',
  },
  {
    topic: 'engine',
    q: 'The Willans line plots fuel consumption against…',
    o: ['brake power (linear)', 'speed squared', 'compression ratio', 'time'],
    a: 0,
    why: 'Its intercept on the power axis gives friction power.',
  },
  {
    topic: 'engine',
    q: 'Mean effective pressure is useful because it…',
    o: [
      'compares engines independently of size and speed',
      'is the peak cylinder pressure',
      'equals atmospheric pressure',
      'ignores friction',
    ],
    a: 0,
    why: '$P=\\text{mep}\\cdot V_s\\cdot n/2$.',
  },
  {
    topic: 'engine',
    q: 'At light load, bsfc is…',
    o: ['high, because friction is a bigger fraction', 'lowest', 'zero', 'unaffected'],
    a: 0,
    why: 'Mechanical efficiency drops towards zero.',
  },
  {
    topic: 'air',
    q: 'The ideal reversed Brayton COP is…',
    o: ['$1/(r_p^{(\\gamma-1)/\\gamma}-1)$', '$r_p^{(\\gamma-1)/\\gamma}$', '$T_1/(T_3-T_1)$', '$1/\\gamma$'],
    a: 0,
    why: 'Ratios of the temperature differences collapse to this.',
  },
  {
    topic: 'air',
    q: 'Raising the pressure ratio in an air-refrigeration cycle makes the COP…',
    o: ['fall', 'rise', 'stay constant', 'exceed Carnot'],
    a: 0,
    why: 'More compressor work for a diminishing extra cooling.',
  },
  {
    topic: 'air',
    q: 'The Carnot COP of a refrigerator is…',
    o: ['$T_L/(T_H-T_L)$', '$T_H/(T_H-T_L)$', '$(T_H-T_L)/T_L$', '$T_L/T_H$'],
    a: 0,
    why: 'The upper bound for any refrigerator between the temperatures.',
  },
  {
    topic: 'psy',
    q: 'Dew-point temperature is…',
    o: [
      'the temperature at which the air becomes saturated at constant $\\omega$',
      'the wet-bulb temperature',
      'the dry-bulb temperature',
      'the coil temperature',
    ],
    a: 0,
    why: 'Cool the air at constant humidity ratio until condensation starts.',
  },
  {
    topic: 'psy',
    q: 'Humidity ratio $\\omega$ is…',
    o: [
      'kg water vapour per kg dry air',
      'kg vapour per kg moist air',
      'vapour pressure ÷ saturation pressure',
      'volume fraction of water',
    ],
    a: 0,
    why: '$\\omega=0.622\\,p_v/(p-p_v)$.',
  },
  {
    topic: 'psy',
    q: 'Cooling air below its dew point leads to…',
    o: ['condensation and dehumidification', 'higher humidity ratio', 'a higher dew point', 'no change in ω'],
    a: 0,
    why: 'Water leaves the air as condensate.',
  },
  {
    topic: 'psy',
    q: 'Relative humidity at the dew point is…',
    o: ['100 %', '50 %', '0 %', 'depends on pressure'],
    a: 0,
    why: 'By definition the air is just saturated.',
  },
  {
    topic: 'cycle',
    q: 'The stoichiometric air–fuel ratio of gasoline (about CH1.87) is…',
    o: ['14.6', '9', '17.2', '6.5'],
    a: 0,
    why: 'Per kg fuel the air needed is about 14.6 kg.',
  },
  {
    topic: 'cycle',
    q: 'Equivalence ratio $\\phi$ is…',
    o: [
      'actual fuel/air ÷ stoichiometric fuel/air',
      'actual air/fuel',
      'excess air fraction',
      'fuel mass fraction',
    ],
    a: 0,
    why: '$\\phi>1$ rich, $\\phi<1$ lean.',
  },
  {
    topic: 'cycle',
    q: 'At the same compression ratio the most efficient air-standard cycle is…',
    o: ['Otto', 'Diesel', 'Dual', 'all equal'],
    a: 0,
    why: 'Constant-volume heat addition.',
  },
  {
    topic: 'cycle',
    q: 'Real fuel–air cycle efficiency is lower than air-standard mainly because…',
    o: ['$\\gamma$ falls and dissociation absorbs energy', 'friction', 'valve lift', 'ignition delay'],
    a: 0,
    why: 'Hot product gases have lower $\\gamma$.',
  },
  {
    topic: 'flow',
    q: 'Volumetric efficiency collapses at high speed because of…',
    o: ['valve flow choking', 'gas leakage', 'spark timing', 'engine friction'],
    a: 0,
    why: 'The Mach index approaches 0.6.',
  },
  {
    topic: 'flow',
    q: 'Power of an engine is proportional to…',
    o: ['mass of air per cycle × speed', 'bore only', 'compression ratio only', 'spark advance'],
    a: 0,
    why: 'Fuel energy follows air at fixed $F/A$.',
  },
  {
    topic: 'comb',
    q: 'MBT spark timing is the one giving…',
    o: ['maximum brake torque with minimum advance', 'maximum pressure', 'minimum NOx', 'maximum knock'],
    a: 0,
    why: 'Peak pressure about 15° after TDC.',
  },
  {
    topic: 'comb',
    q: 'The Wiebe function describes…',
    o: ['mass fraction burned vs crank angle', 'valve lift', 'heat loss', 'friction'],
    a: 0,
    why: '$x_b=1-\\exp[-a((\\theta-\\theta_s)/\\Delta\\theta)^{m+1}]$.',
  },
  {
    topic: 'comb',
    q: 'Knock occurs when the Livengood–Wu integral reaches…',
    o: ['1', '0', '10', '0.5'],
    a: 0,
    why: '$\\int dt/\\tau=1$.',
  },
  {
    topic: 'comb',
    q: 'Higher octane number…',
    o: ['lengthens the ignition delay', 'shortens it', 'raises $\\gamma$', 'lowers $r$'],
    a: 0,
    why: 'So that the end gas resists autoignition.',
  },
  {
    topic: 'emis',
    q: 'Thermal NO formation depends mainly on…',
    o: ['burned-gas temperature', 'fuel sulphur', 'oil consumption', 'valve timing only'],
    a: 0,
    why: 'Very high activation energy.',
  },
  {
    topic: 'emis',
    q: 'A three-way catalyst works only near…',
    o: ['$\\lambda=1$', '$\\lambda=2$', '$\\lambda=0.5$', 'any mixture'],
    a: 0,
    why: 'Narrow window; needs closed-loop control.',
  },
  {
    topic: 'perf',
    q: 'Mechanical efficiency is…',
    o: ['bmep / imep', 'imep / bmep', 'fmep / bmep', 'bmep × imep'],
    a: 0,
    why: 'Falls with speed and at part load.',
  },
  {
    topic: 'perf',
    q: 'An intercooler raises the power of a turbocharged engine by…',
    o: [
      'increasing charge density',
      'raising the exhaust temperature',
      'increasing friction',
      'reducing the compressor ratio',
    ],
    a: 0,
    why: 'Lower charge temperature at the same pressure.',
  },
]
const TOPICS = [
  ['engine', 'IC engines', '01'],
  ['air', 'Air refrigeration', '02'],
  ['psy', 'Psychrometrics', '03'],
  ['cycle', 'Cycles & mixtures', '06'],
  ['flow', 'Gas exchange', '07'],
  ['comb', 'Combustion & knock', '08'],
  ['emis', 'Emissions & heat', '10'],
  ['perf', 'Friction & boost', '12'],
].map(([id, name, lesson]) => ({ id, name, lesson }))
export default function L04Quiz() {
  return (
    <>
      <Quiz course="ic-engines-refrigeration" bank={BANK} n={8} />
      <h3>Your mastery</h3>
      <ProgressPanel course="ic-engines-refrigeration" topics={TOPICS} />
    </>
  )
}
