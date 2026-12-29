import { ProgressPanel, Quiz, type Q } from '@shared/quiz'
const BANK: Q[] = [
  {
    topic: 'law1',
    q: 'For a closed system the first law reads…',
    o: ['$Q=\\Delta U+W$', '$Q=\\Delta H+W$', '$Q=W-\\Delta U$', '$Q=\\Delta S\\,T$'],
    a: 0,
    why: 'Heat added = change in internal energy + work done by the system.',
  },
  {
    topic: 'law1',
    q: 'Work done in a reversible isothermal expansion of an ideal gas is…',
    o: ['$mRT\\ln(V_2/V_1)$', '$P(V_2-V_1)$', '$0$', '$mc_v\\Delta T$'],
    a: 0,
    why: '$\\int P\\,dV$ with $P=mRT/V$.',
  },
  {
    topic: 'law1',
    q: 'In an adiabatic reversible process $PV^\\gamma$ is…',
    o: ['constant', 'proportional to T', 'zero', 'equal to R'],
    a: 0,
    why: 'Because $Q=0$ and the ideal-gas law combine to give $PV^\\gamma=C$.',
  },
  {
    topic: 'law2',
    q: 'Carnot efficiency between $T_h$ and $T_c$ is…',
    o: ['$1-T_c/T_h$', '$1-T_h/T_c$', '$T_c/T_h$', '$T_h-T_c$'],
    a: 0,
    why: 'Temperatures in kelvin; this is the upper bound for any engine.',
  },
  {
    topic: 'law2',
    q: 'Entropy of an isolated system undergoing an irreversible process…',
    o: ['increases', 'decreases', 'stays constant', 'is undefined'],
    a: 0,
    why: '$\\Delta S_{iso}\\ge0$.',
  },
  {
    topic: 'law2',
    q: 'Coefficient of performance of a refrigerator is…',
    o: ['$Q_L/W$', '$W/Q_L$', '$Q_H/W$', '$1-Q_L/Q_H$'],
    a: 0,
    why: 'Cooling effect per unit work input.',
  },
  {
    topic: 'cycles',
    q: 'Otto-cycle efficiency increases with…',
    o: ['compression ratio', 'cut-off ratio', 'heat rejected', 'load only'],
    a: 0,
    why: '$\\eta=1-r^{1-\\gamma}$.',
  },
  {
    topic: 'cycles',
    q: 'For the same compression ratio, Otto vs Diesel efficiency:',
    o: ['Otto is higher', 'Diesel is higher', 'equal', 'depends on fuel'],
    a: 0,
    why: 'The cut-off ratio penalises Diesel; but Diesel can use a higher $r$.',
  },
  {
    topic: 'cycles',
    q: 'Brayton-cycle efficiency depends on…',
    o: ['pressure ratio', 'compression ratio only in volume', 'cut-off', 'fuel type'],
    a: 0,
    why: '$\\eta=1-r_p^{-(\\gamma-1)/\\gamma}$.',
  },
  {
    topic: 'steam',
    q: 'Superheating the steam in a Rankine cycle…',
    o: [
      'raises exit dryness and efficiency',
      'lowers boiler pressure',
      'reduces pump work to zero',
      'lowers efficiency',
    ],
    a: 0,
    why: 'Heat is added at higher mean temperature and the expansion ends drier.',
  },
  {
    topic: 'steam',
    q: 'Lowering condenser pressure…',
    o: [
      'increases net work and efficiency',
      'decreases efficiency',
      'does not matter',
      'raises exit temperature',
    ],
    a: 0,
    why: 'Lower heat-rejection temperature.',
  },
  {
    topic: 'steam',
    q: 'Pump work in a Rankine cycle is small because…',
    o: ['liquid specific volume is tiny', 'the pump is ideal', 'pressure is low', 'it is isothermal'],
    a: 0,
    why: '$w_p=v\\,\\Delta P$ with $v\\approx0.001$ m³/kg.',
  },
  {
    topic: 'props',
    q: 'Inside the vapour dome, the quality $x$ is…',
    o: ['mass of vapour / total mass', 'volume of vapour / total volume', '$T/T_{sat}$', '$h_f/h_g$'],
    a: 0,
    why: '$x=m_g/(m_f+m_g)$; it is defined only for saturated mixtures.',
  },
  {
    topic: 'props',
    q: 'At constant pressure, heating a saturated liquid–vapour mixture…',
    o: [
      'raises quality at constant T',
      'raises T at constant quality',
      'lowers pressure',
      'keeps $h$ constant',
    ],
    a: 0,
    why: 'Temperature stays at $T_{sat}$ until the last liquid evaporates.',
  },
  {
    topic: 'props',
    q: 'Moist air at 30 °C is cooled at constant $\\omega$. Condensation starts at…',
    o: ['the dew-point temperature', 'the wet-bulb temperature', '0 °C', 'the critical point'],
    a: 0,
    why: 'Dew point is $T_{sat}(p_v)$.',
  },
  {
    topic: 'props',
    q: 'The humidity ratio of moist air is…',
    o: ['$0.622\\,p_v/(p-p_v)$', '$p_v/p$', '$p_g/p_v$', '$0.622\\,p_v/p$'],
    a: 0,
    why: 'Mass of vapour per mass of dry air, via the ratio of gas constants.',
  },
  {
    topic: 'cv',
    q: 'A rigid evacuated tank is filled adiabatically from a line at $T_{in}$. The final gas temperature is…',
    o: ['$\\gamma T_{in}$', '$T_{in}$', '$T_{in}/\\gamma$', '$c_pT_{in}$'],
    a: 0,
    why: '$u_2=h_{in}\\Rightarrow c_vT_2=c_pT_{in}$.',
  },
  {
    topic: 'cv',
    q: 'Choked flow in a nozzle means…',
    o: [
      'mass flow no longer rises when back pressure falls',
      'the flow is subsonic',
      'the pressure is zero',
      'the throat is closed',
    ],
    a: 0,
    why: '$M=1$ at the throat fixes the maximum mass flow.',
  },
  {
    topic: 'cv',
    q: 'Critical pressure ratio $p^*/p_0$ for air ($\\gamma=1.4$) is about…',
    o: ['0.528', '0.9', '0.1', '1.4'],
    a: 0,
    why: '$(2/(\\gamma+1))^{\\gamma/(\\gamma-1)}$.',
  },
  {
    topic: 'cv',
    q: 'The isentropic efficiency of a compressor is…',
    o: ['ideal work / actual work', 'actual work / ideal work', '$\\Delta T/T$', '$p_2/p_1$'],
    a: 0,
    why: 'Ideal (isentropic) work is the smaller one.',
  },
  {
    topic: 'more',
    q: 'The Joule–Thomson coefficient of an ideal gas is…',
    o: ['zero', 'positive', 'negative', 'infinite'],
    a: 0,
    why: '$h$ depends only on $T$, so isenthalpic means isothermal.',
  },
  {
    topic: 'more',
    q: 'Throttling is an…',
    o: ['isenthalpic process', 'isentropic process', 'isothermal process', 'isobaric process'],
    a: 0,
    why: 'Steady, adiabatic, no work, negligible KE: $h_1=h_2$ (entropy rises).',
  },
  {
    topic: 'more',
    q: 'For an endothermic reaction increasing $T$…',
    o: ['raises $K_p$', 'lowers $K_p$', 'does not change $K_p$', 'makes $\\Delta G$ positive'],
    a: 0,
    why: "Van't Hoff: $d\\ln K/dT=\\Delta H/RT^2>0$.",
  },
  {
    topic: 'more',
    q: 'Mixing two different ideal gases at constant $T$, $p$…',
    o: ['increases entropy', 'conserves entropy', 'decreases entropy', 'changes $U$'],
    a: 0,
    why: '$\\Delta S=-R\\sum y_i\\ln y_i>0$.',
  },
  {
    topic: 'more',
    q: 'Propulsive efficiency of a jet is…',
    o: ['$2V_0/(V_e+V_0)$', '$V_e/V_0$', '$1-V_0/V_e$', '$V_0/V_e$'],
    a: 0,
    why: 'Useful thrust power over kinetic-energy gain rate.',
  },
]
const TOPICS = [
  ['props', 'Properties & moist air', '10'],
  ['law1', 'First law', '01'],
  ['cv', 'Control-volume devices', '11'],
  ['law2', 'Second law & entropy', '02'],
  ['cycles', 'Gas power cycles', '02'],
  ['steam', 'Steam cycles', '03'],
  ['more', 'Real gases, mixtures, jets', '13'],
].map(([id, name, lesson]) => ({ id, name, lesson }))
export default function L04Quiz() {
  return (
    <>
      <Quiz course="thermodynamics" bank={BANK} n={8} />
      <h3>Your mastery</h3>
      <ProgressPanel course="thermodynamics" topics={TOPICS} />
    </>
  )
}
