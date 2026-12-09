import { ProgressPanel, Quiz, type Q } from '@shared/quiz'
const BANK: Q[] = [
  { topic: 'engine', q: 'Mechanical efficiency of an engine is…', o: ['BP ÷ IP', 'IP ÷ BP', 'BP ÷ fuel energy', 'FP ÷ BP'], a: 0, why: '$\\eta_m=\\mathrm{BP}/\\mathrm{IP}=1-\\mathrm{FP}/\\mathrm{IP}$.' },
  { topic: 'engine', q: 'For a 4-stroke engine, power strokes per cylinder per minute are…', o: ['$N/2$', '$N$', '$2N$', '$N/4$'], a: 0, why: 'One power stroke every two revolutions.' },
  { topic: 'engine', q: 'The Willans line plots fuel consumption against…', o: ['brake power (linear)', 'speed squared', 'compression ratio', 'time'], a: 0, why: 'Its intercept on the power axis gives friction power.' },
  { topic: 'engine', q: 'Mean effective pressure is useful because it…', o: ['compares engines independently of size and speed', 'is the peak cylinder pressure', 'equals atmospheric pressure', 'ignores friction'], a: 0, why: '$P=\\text{mep}\\cdot V_s\\cdot n/2$.' },
  { topic: 'engine', q: 'At light load, bsfc is…', o: ['high, because friction is a bigger fraction', 'lowest', 'zero', 'unaffected'], a: 0, why: 'Mechanical efficiency drops towards zero.' },
  { topic: 'air', q: 'The ideal reversed Brayton COP is…', o: ['$1/(r_p^{(\\gamma-1)/\\gamma}-1)$', '$r_p^{(\\gamma-1)/\\gamma}$', '$T_1/(T_3-T_1)$', '$1/\\gamma$'], a: 0, why: 'Ratios of the temperature differences collapse to this.' },
  { topic: 'air', q: 'Raising the pressure ratio in an air-refrigeration cycle makes the COP…', o: ['fall', 'rise', 'stay constant', 'exceed Carnot'], a: 0, why: 'More compressor work for a diminishing extra cooling.' },
  { topic: 'air', q: 'The Carnot COP of a refrigerator is…', o: ['$T_L/(T_H-T_L)$', '$T_H/(T_H-T_L)$', '$(T_H-T_L)/T_L$', '$T_L/T_H$'], a: 0, why: 'The upper bound for any refrigerator between the temperatures.' },
  { topic: 'psy', q: 'Dew-point temperature is…', o: ['the temperature at which the air becomes saturated at constant $\\omega$', 'the wet-bulb temperature', 'the dry-bulb temperature', 'the coil temperature'], a: 0, why: 'Cool the air at constant humidity ratio until condensation starts.' },
  { topic: 'psy', q: 'Humidity ratio $\\omega$ is…', o: ['kg water vapour per kg dry air', 'kg vapour per kg moist air', 'vapour pressure ÷ saturation pressure', 'volume fraction of water'], a: 0, why: '$\\omega=0.622\\,p_v/(p-p_v)$.' },
  { topic: 'psy', q: 'Cooling air below its dew point leads to…', o: ['condensation and dehumidification', 'higher humidity ratio', 'a higher dew point', 'no change in ω'], a: 0, why: 'Water leaves the air as condensate.' },
  { topic: 'psy', q: 'Relative humidity at the dew point is…', o: ['100 %', '50 %', '0 %', 'depends on pressure'], a: 0, why: 'By definition the air is just saturated.' },
]
const TOPICS = [['engine', 'IC engines', '01'], ['air', 'Air refrigeration', '02'], ['psy', 'Psychrometrics', '03']].map(([id, name, lesson]) => ({ id, name, lesson }))
export default function L04Quiz() { return <><Quiz course="ic-engines-refrigeration" bank={BANK} n={8} /><h3>Your mastery</h3><ProgressPanel course="ic-engines-refrigeration" topics={TOPICS} /></> }
