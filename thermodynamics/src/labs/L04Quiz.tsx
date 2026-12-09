import { ProgressPanel, Quiz, type Q } from '@shared/quiz'
const BANK: Q[] = [
  { topic: 'law1', q: 'For a closed system the first law reads…', o: ['$Q=\\Delta U+W$', '$Q=\\Delta H+W$', '$Q=W-\\Delta U$', '$Q=\\Delta S\\,T$'], a: 0, why: 'Heat added = change in internal energy + work done by the system.' },
  { topic: 'law1', q: 'Work done in a reversible isothermal expansion of an ideal gas is…', o: ['$mRT\\ln(V_2/V_1)$', '$P(V_2-V_1)$', '$0$', '$mc_v\\Delta T$'], a: 0, why: '$\\int P\\,dV$ with $P=mRT/V$.' },
  { topic: 'law1', q: 'In an adiabatic reversible process $PV^\\gamma$ is…', o: ['constant', 'proportional to T', 'zero', 'equal to R'], a: 0, why: 'Because $Q=0$ and the ideal-gas law combine to give $PV^\\gamma=C$.' },
  { topic: 'law2', q: 'Carnot efficiency between $T_h$ and $T_c$ is…', o: ['$1-T_c/T_h$', '$1-T_h/T_c$', '$T_c/T_h$', '$T_h-T_c$'], a: 0, why: 'Temperatures in kelvin; this is the upper bound for any engine.' },
  { topic: 'law2', q: 'Entropy of an isolated system undergoing an irreversible process…', o: ['increases', 'decreases', 'stays constant', 'is undefined'], a: 0, why: '$\\Delta S_{iso}\\ge0$.' },
  { topic: 'law2', q: 'Coefficient of performance of a refrigerator is…', o: ['$Q_L/W$', '$W/Q_L$', '$Q_H/W$', '$1-Q_L/Q_H$'], a: 0, why: 'Cooling effect per unit work input.' },
  { topic: 'cycles', q: 'Otto-cycle efficiency increases with…', o: ['compression ratio', 'cut-off ratio', 'heat rejected', 'load only'], a: 0, why: '$\\eta=1-r^{1-\\gamma}$.' },
  { topic: 'cycles', q: 'For the same compression ratio, Otto vs Diesel efficiency:', o: ['Otto is higher', 'Diesel is higher', 'equal', 'depends on fuel'], a: 0, why: 'The cut-off ratio penalises Diesel; but Diesel can use a higher $r$.' },
  { topic: 'cycles', q: 'Brayton-cycle efficiency depends on…', o: ['pressure ratio', 'compression ratio only in volume', 'cut-off', 'fuel type'], a: 0, why: '$\\eta=1-r_p^{-(\\gamma-1)/\\gamma}$.' },
  { topic: 'steam', q: 'Superheating the steam in a Rankine cycle…', o: ['raises exit dryness and efficiency', 'lowers boiler pressure', 'reduces pump work to zero', 'lowers efficiency'], a: 0, why: 'Heat is added at higher mean temperature and the expansion ends drier.' },
  { topic: 'steam', q: 'Lowering condenser pressure…', o: ['increases net work and efficiency', 'decreases efficiency', 'does not matter', 'raises exit temperature'], a: 0, why: 'Lower heat-rejection temperature.' },
  { topic: 'steam', q: 'Pump work in a Rankine cycle is small because…', o: ['liquid specific volume is tiny', 'the pump is ideal', 'pressure is low', 'it is isothermal'], a: 0, why: '$w_p=v\\,\\Delta P$ with $v\\approx0.001$ m³/kg.' },
]
const TOPICS = [['law1', 'First law', '01'], ['law2', 'Second law & entropy', '02'], ['cycles', 'Gas power cycles', '02'], ['steam', 'Steam cycles', '03']].map(([id, name, lesson]) => ({ id, name, lesson }))
export default function L04Quiz() { return <><Quiz course="thermodynamics" bank={BANK} n={8} /><h3>Your mastery</h3><ProgressPanel course="thermodynamics" topics={TOPICS} /></> }
