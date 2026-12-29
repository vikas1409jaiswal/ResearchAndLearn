import { ProgressPanel, Quiz, type Q } from '@shared/quiz'
const BANK: Q[] = [
  {
    topic: 'cond',
    q: 'Fourier’s law of conduction is…',
    o: ['$q=-k\\,dT/dx$', '$q=hA\\Delta T$', '$q=\\sigma T^4$', '$q=\\rho c\\,dT/dt$'],
    a: 0,
    why: 'Heat flows down the temperature gradient, proportional to $k$.',
  },
  {
    topic: 'cond',
    q: 'For layers in series the thermal resistances…',
    o: ['add', 'multiply', 'add reciprocally', 'are equal'],
    a: 0,
    why: '$R_{tot}=\\sum L_i/k_i$ plus the film resistances $1/h$.',
  },
  {
    topic: 'cond',
    q: 'In steady 1-D conduction through a composite wall, what is the same in every layer?',
    o: ['heat flux', 'temperature drop', 'conductivity', 'thickness'],
    a: 0,
    why: 'Energy is conserved; nothing accumulates.',
  },
  {
    topic: 'cond',
    q: 'The largest temperature drop occurs across the layer with the…',
    o: ['largest $L/k$', 'smallest $L/k$', 'largest $k$', 'smallest $L$'],
    a: 0,
    why: '$\\Delta T=q\\,R$ with the same $q$.',
  },
  {
    topic: 'fin',
    q: 'A fin increases heat transfer mainly by…',
    o: ['adding surface area', 'raising $h$', 'lowering $T_\\infty$', 'raising $k$ of the air'],
    a: 0,
    why: 'More area to convect from.',
  },
  {
    topic: 'fin',
    q: 'Fin efficiency is…',
    o: [
      'actual heat ÷ heat if the whole fin were at the base temperature',
      'base temperature ÷ tip temperature',
      '$kA/h$',
      'always 100 %',
    ],
    a: 0,
    why: '$\\eta_f=\\tanh(mL)/mL$ for an insulated tip.',
  },
  {
    topic: 'fin',
    q: 'Making a fin from a better conductor generally…',
    o: ['raises efficiency', 'lowers efficiency', 'has no effect', 'cools the base'],
    a: 0,
    why: 'Larger $k$ means smaller $m$ and a hotter tip.',
  },
  {
    topic: 'trans',
    q: 'The lumped-capacitance model is valid when…',
    o: ['$Bi<0.1$', '$Bi>10$', '$Fo>1$', '$Re<2000$'],
    a: 0,
    why: 'Internal resistance is then negligible next to the surface convection.',
  },
  {
    topic: 'trans',
    q: 'The Biot number compares…',
    o: [
      'internal conduction to surface convection resistance',
      'inertia to viscous forces',
      'convection to conduction in the fluid',
      'radiation to convection',
    ],
    a: 0,
    why: '$Bi=hL_c/k$ of the solid.',
  },
  {
    topic: 'trans',
    q: 'The time constant of a lumped body is…',
    o: ['$\\rho c V/(hA)$', '$hA/(\\rho cV)$', '$kL/h$', '$V/A$'],
    a: 0,
    why: 'After one $\\tau$ the temperature difference drops to 37 %.',
  },
  {
    topic: 'hx',
    q: 'Which arrangement gives the higher effectiveness for the same NTU and $C_r$?',
    o: ['counter-flow', 'parallel-flow', 'they are equal', 'depends on fluid'],
    a: 0,
    why: 'A more uniform temperature difference along the length.',
  },
  {
    topic: 'hx',
    q: 'In a parallel-flow exchanger the maximum effectiveness is…',
    o: ['$1/(1+C_r)$', '1', '$C_r$', '0.5 always'],
    a: 0,
    why: 'Both streams approach a common temperature, so the outlets cannot cross.',
  },
  {
    topic: 'cond',
    q: 'The critical radius of insulation for a cylinder is…',
    o: ['$k/h$', '$2k/h$', '$h/k$', '$kh$'],
    a: 0,
    why: 'Heat loss is maximal there; below it, adding insulation increases loss.',
  },
  {
    topic: 'cond',
    q: 'With internal generation in a plane wall cooled on both sides the maximum temperature is at…',
    o: ['the centreline', 'the surface', 'a quarter thickness', 'the cooler side only'],
    a: 0,
    why: 'Symmetry makes $dT/dx=0$ there.',
  },
  {
    topic: 'cond',
    q: 'In a wall with generation, doubling $\\dot q$ doubles…',
    o: [
      'the temperature rise above the fluid',
      'the thermal conductivity',
      'the surface area',
      'the Biot number',
    ],
    a: 0,
    why: 'Both the surface rise and the centre rise are linear in $\\dot q$.',
  },
  {
    topic: 'conv',
    q: 'For laminar flow on a flat plate the local $h_x$ varies as…',
    o: ['$x^{-1/2}$', '$x^{1/2}$', '$x^{0}$', '$x^{-1}$'],
    a: 0,
    why: '$Nu_x\\propto Re_x^{1/2}$ so $h\\propto x^{-1/2}$.',
  },
  {
    topic: 'conv',
    q: 'The average laminar $\\bar h_L$ over a flat plate is…',
    o: [
      'twice the local value at $L$',
      'equal to the local value at $L$',
      'half of it',
      'the value at $L/2$',
    ],
    a: 0,
    why: '$\\bar h=2h_L$.',
  },
  {
    topic: 'conv',
    q: 'Fully developed laminar pipe flow at constant wall temperature has $Nu_D=$…',
    o: ['3.66', '4.36', '0.023', '1'],
    a: 0,
    why: '4.36 is for uniform heat flux.',
  },
  {
    topic: 'conv',
    q: 'The Dittus–Boelter equation applies to…',
    o: ['turbulent flow in smooth tubes', 'laminar flow', 'free convection', 'boiling'],
    a: 0,
    why: '$Nu=0.023Re^{4/5}Pr^n$.',
  },
  {
    topic: 'conv',
    q: 'Natural convection is characterised by the…',
    o: ['Rayleigh number', 'Reynolds number', 'Biot number', 'Mach number'],
    a: 0,
    why: '$Ra=g\\beta\\Delta TL^3/\\nu\\alpha$.',
  },
  {
    topic: 'conv',
    q: 'The mean fluid temperature in a pipe at constant wall temperature approaches $T_s$…',
    o: ['exponentially', 'linearly', 'as a parabola', 'with overshoot'],
    a: 0,
    why: '$T_s-T_m\\propto e^{-Phx/\\dot mc_p}$.',
  },
  {
    topic: 'rad',
    q: 'Reciprocity of view factors states…',
    o: ['$A_1F_{12}=A_2F_{21}$', '$F_{12}=F_{21}$', '$F_{12}+F_{21}=1$', '$A_1=A_2$'],
    a: 0,
    why: 'Geometry only.',
  },
  {
    topic: 'rad',
    q: 'For a flat surface the self-view factor $F_{11}$ is…',
    o: ['0', '1', '0.5', 'depends on area'],
    a: 0,
    why: 'A flat surface cannot see itself.',
  },
  {
    topic: 'rad',
    q: 'The penetration depth of a semi-infinite solid after time $t$ is roughly…',
    o: ['$4\\sqrt{\\alpha t}$', '$\\alpha t$', '$t/\\alpha$', '$\\sqrt{t}/\\alpha$'],
    a: 0,
    why: 'Where erf is nearly 1.',
  },
  {
    topic: 'rad',
    q: 'At the critical heat flux with a power-controlled heater the surface…',
    o: ['jumps to film boiling (burnout)', 'cools down', 'stays the same', 'starts condensing'],
    a: 0,
    why: 'No nucleate state exists above the critical flux.',
  },
  {
    topic: 'rad',
    q: 'In the nucleate boiling regime the heat flux varies roughly as…',
    o: ['$\\Delta T_e^3$', '$\\Delta T_e$', '$\\Delta T_e^{1/3}$', 'constant'],
    a: 0,
    why: 'Rohsenow correlation.',
  },
]
const TOPICS = [
  ['cond', 'Conduction', '01'],
  ['fin', 'Fins', '02'],
  ['trans', 'Transient', '03'],
  ['conv', 'Convection', '09'],
  ['rad', 'Radiation & boiling', '12'],
  ['hx', 'Heat exchangers', '04'],
].map(([id, name, lesson]) => ({ id, name, lesson }))
export default function L05Quiz() {
  return (
    <>
      <Quiz course="heat-transfer" bank={BANK} n={8} />
      <h3>Your mastery</h3>
      <ProgressPanel course="heat-transfer" topics={TOPICS} />
    </>
  )
}
