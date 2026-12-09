import { ProgressPanel, Quiz, type Q } from '@shared/quiz'
const BANK: Q[] = [
  { topic: 'cond', q: 'Fourier’s law of conduction is…', o: ['$q=-k\\,dT/dx$', '$q=hA\\Delta T$', '$q=\\sigma T^4$', '$q=\\rho c\\,dT/dt$'], a: 0, why: 'Heat flows down the temperature gradient, proportional to $k$.' },
  { topic: 'cond', q: 'For layers in series the thermal resistances…', o: ['add', 'multiply', 'add reciprocally', 'are equal'], a: 0, why: '$R_{tot}=\\sum L_i/k_i$ plus the film resistances $1/h$.' },
  { topic: 'cond', q: 'In steady 1-D conduction through a composite wall, what is the same in every layer?', o: ['heat flux', 'temperature drop', 'conductivity', 'thickness'], a: 0, why: 'Energy is conserved; nothing accumulates.' },
  { topic: 'cond', q: 'The largest temperature drop occurs across the layer with the…', o: ['largest $L/k$', 'smallest $L/k$', 'largest $k$', 'smallest $L$'], a: 0, why: '$\\Delta T=q\\,R$ with the same $q$.' },
  { topic: 'fin', q: 'A fin increases heat transfer mainly by…', o: ['adding surface area', 'raising $h$', 'lowering $T_\\infty$', 'raising $k$ of the air'], a: 0, why: 'More area to convect from.' },
  { topic: 'fin', q: 'Fin efficiency is…', o: ['actual heat ÷ heat if the whole fin were at the base temperature', 'base temperature ÷ tip temperature', '$kA/h$', 'always 100 %'], a: 0, why: '$\\eta_f=\\tanh(mL)/mL$ for an insulated tip.' },
  { topic: 'fin', q: 'Making a fin from a better conductor generally…', o: ['raises efficiency', 'lowers efficiency', 'has no effect', 'cools the base'], a: 0, why: 'Larger $k$ means smaller $m$ and a hotter tip.' },
  { topic: 'trans', q: 'The lumped-capacitance model is valid when…', o: ['$Bi<0.1$', '$Bi>10$', '$Fo>1$', '$Re<2000$'], a: 0, why: 'Internal resistance is then negligible next to the surface convection.' },
  { topic: 'trans', q: 'The Biot number compares…', o: ['internal conduction to surface convection resistance', 'inertia to viscous forces', 'convection to conduction in the fluid', 'radiation to convection'], a: 0, why: '$Bi=hL_c/k$ of the solid.' },
  { topic: 'trans', q: 'The time constant of a lumped body is…', o: ['$\\rho c V/(hA)$', '$hA/(\\rho cV)$', '$kL/h$', '$V/A$'], a: 0, why: 'After one $\\tau$ the temperature difference drops to 37 %.' },
  { topic: 'hx', q: 'Which arrangement gives the higher effectiveness for the same NTU and $C_r$?', o: ['counter-flow', 'parallel-flow', 'they are equal', 'depends on fluid'], a: 0, why: 'A more uniform temperature difference along the length.' },
  { topic: 'hx', q: 'In a parallel-flow exchanger the maximum effectiveness is…', o: ['$1/(1+C_r)$', '1', '$C_r$', '0.5 always'], a: 0, why: 'Both streams approach a common temperature, so the outlets cannot cross.' },
]
const TOPICS = [['cond', 'Conduction', '01'], ['fin', 'Fins', '02'], ['trans', 'Transient', '03'], ['hx', 'Heat exchangers', '04']].map(([id, name, lesson]) => ({ id, name, lesson }))
export default function L05Quiz() { return <><Quiz course="heat-transfer" bank={BANK} n={8} /><h3>Your mastery</h3><ProgressPanel course="heat-transfer" topics={TOPICS} /></> }
