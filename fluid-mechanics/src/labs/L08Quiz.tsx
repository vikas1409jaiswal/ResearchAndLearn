import { ProgressPanel, Quiz, type Q } from '@shared/quiz'

const BANK: Q[] = [
  {
    topic: 'properties',
    q: "Newton's law of viscosity states that shear stress is proportional to…",
    o: ['the velocity gradient $du/dy$', 'the pressure', 'the velocity $u$', 'the density'],
    a: 0,
    why: '$\\tau=\\mu\\,du/dy$; $\\mu$ is the dynamic viscosity.',
  },
  {
    topic: 'properties',
    q: 'When temperature rises, the viscosity of a <b>liquid</b>…',
    o: ['decreases', 'increases', 'stays the same', 'becomes zero'],
    a: 0,
    why: 'In liquids cohesion falls with temperature; in gases molecular momentum exchange grows, so gas viscosity rises.',
  },
  {
    topic: 'properties',
    q: 'Kinematic viscosity is…',
    o: ['$\\nu=\\mu/\\rho$', '$\\nu=\\mu\\rho$', '$\\nu=\\rho/\\mu$', '$\\nu=\\tau/\\rho$'],
    a: 0,
    why: 'Units m²/s.',
  },
  {
    topic: 'statics',
    q: 'The gauge pressure at depth $h$ in a static liquid of density $\\rho$ is…',
    o: ['$\\rho g h$', '$\\rho h/g$', '$\\tfrac12\\rho g h^2$', '$\\rho g/h$'],
    a: 0,
    why: 'Hydrostatic law $dp/dz=-\\rho g$.',
  },
  {
    topic: 'statics',
    q: 'The centre of pressure of a submerged plane surface lies…',
    o: ['below the centroid', 'at the centroid', 'above the centroid', 'at the free surface'],
    a: 0,
    why: '$y_{cp}=\\bar y+I/(A\\bar y)>\\bar y$ because pressure increases with depth.',
  },
  {
    topic: 'statics',
    q: 'Hydrostatic force on a vertical rectangular wall of depth $H$ and width $b$:',
    o: ['$\\tfrac12\\rho g H^2 b$', '$\\rho g H^2 b$', '$\\rho g H b$', '$\\tfrac13\\rho g H^2 b$'],
    a: 0,
    why: '$F=\\rho g h_c A$ with $h_c=H/2$, $A=Hb$.',
  },
  {
    topic: 'statics',
    q: 'A floating body is stable when…',
    o: [
      'the metacentre is above the centre of gravity ($GM>0$)',
      'G is above B',
      'its density exceeds water',
      'B coincides with G',
    ],
    a: 0,
    why: '$GM>0$ gives a restoring moment for small heel.',
  },
  {
    topic: 'statics',
    q: "Archimedes' principle: the buoyant force equals…",
    o: [
      'the weight of the displaced fluid',
      'the weight of the body',
      'the pressure at the bottom',
      'the volume of the body',
    ],
    a: 0,
    why: '$F_B=\\rho_f gV_{disp}$.',
  },
  {
    topic: 'kinematics',
    q: 'A streamline is a curve to which the velocity vector is always…',
    o: ['tangent', 'normal', 'parallel to gravity', 'zero'],
    a: 0,
    why: 'In steady flow streamlines, pathlines and streaklines coincide.',
  },
  {
    topic: 'kinematics',
    q: 'Lift on a cylinder in potential flow with circulation $\\Gamma$ is…',
    o: [
      '$\\rho U\\Gamma$ per unit span',
      '$\\rho U^2\\Gamma$',
      '0 regardless of $\\Gamma$',
      '$\\rho\\Gamma/U$',
    ],
    a: 0,
    why: "Kutta–Joukowski theorem. Without circulation, lift and drag are both zero (d'Alembert's paradox).",
  },
  {
    topic: 'kinematics',
    q: 'Incompressible continuity in 2-D:',
    o: [
      '$\\partial u/\\partial x+\\partial v/\\partial y=0$',
      '$\\partial u/\\partial y=\\partial v/\\partial x$',
      '$u\\,v=$ const',
      '$\\nabla\\times\\vec V=0$',
    ],
    a: 0,
    why: 'Zero divergence ⇔ mass conservation for constant density. Zero curl means irrotational.',
  },
  {
    topic: 'bernoulli',
    q: "Bernoulli's equation assumes…",
    o: [
      'steady, incompressible, inviscid flow along a streamline',
      'any flow',
      'only turbulent flow',
      'compressible flow',
    ],
    a: 0,
    why: '$p/\\rho+v^2/2+gz=$ const.',
  },
  {
    topic: 'bernoulli',
    q: 'Speed of efflux from a small orifice at depth $h$ below the surface of a large tank:',
    o: ['$\\sqrt{2gh}$', '$2gh$', '$\\sqrt{gh}$', '$gh/2$'],
    a: 0,
    why: "Torricelli's law, from Bernoulli with $v_{surface}\\approx0$.",
  },
  {
    topic: 'bernoulli',
    q: 'In a venturi the pressure at the throat is…',
    o: ['lower than at the inlet', 'higher than at the inlet', 'the same', 'always atmospheric'],
    a: 0,
    why: 'Continuity raises the speed at the throat, so Bernoulli requires lower pressure.',
  },
  {
    topic: 'momentum',
    q: 'Force of a jet (area $A$, speed $V$) normal to a fixed flat plate:',
    o: ['$\\rho A V^2$', '$\\tfrac12\\rho A V^2$', '$2\\rho A V^2$', '$\\rho A V$'],
    a: 0,
    why: 'Rate of momentum destroyed: $\\dot m V=\\rho A V\\cdot V$.',
  },
  {
    topic: 'momentum',
    q: 'For a Pelton wheel the bucket speed for maximum power is…',
    o: ['$V/2$', '$V$', '$V/4$', '$2V$'],
    a: 0,
    why: '$P\\propto(V-u)u$ is maximal at $u=V/2$.',
  },
  {
    topic: 'pipe',
    q: 'Flow in a circular pipe is laminar for Reynolds number below about…',
    o: ['2300', '100', '10 000', '1 000 000'],
    a: 0,
    why: '$Re=\\rho vD/\\mu$; critical value ≈ 2300.',
  },
  {
    topic: 'pipe',
    q: 'Friction factor in laminar pipe flow:',
    o: ['$f=64/Re$', '$f=0.316\\,Re^{-1/4}$', '$f$ = constant', '$f=Re/64$'],
    a: 0,
    why: 'From the Hagen–Poiseuille solution.',
  },
  {
    topic: 'pipe',
    q: 'Doubling the speed in fully rough turbulent flow multiplies the head loss by about…',
    o: ['4', '2', '8', '16'],
    a: 0,
    why: '$h_f=f\\frac LD\\frac{v^2}{2g}$ with $f$ nearly constant.',
  },
  {
    topic: 'similarity',
    q: 'Ship models are tested with the same <b>Froude number</b> as the prototype because…',
    o: [
      'wave resistance is gravity-controlled',
      'Reynolds number is irrelevant to ships',
      'water is the only usable fluid',
      'Mach number must match',
    ],
    a: 0,
    why: 'Free-surface wave making depends on Fr; skin friction is corrected separately.',
  },
  {
    topic: 'similarity',
    q: 'If a drag force depends on $\\rho,V,L,\\mu$ (5 variables, 3 dimensions), the number of Pi groups is…',
    o: ['2', '3', '5', '8'],
    a: 0,
    why: '$n-j=5-3=2$.',
  },
  {
    topic: 'turbo',
    q: 'In the Euler pump equation the ideal head is…',
    o: ['$u_2V_{\\theta2}/g$ (no inlet swirl)', '$V_2^2/2g$', '$p_2/\\rho g$', '$\\omega r_2/g$'],
    a: 0,
    why: 'Angular-momentum balance: $H=(u_2V_{\\theta2}-u_1V_{\\theta1})/g$.',
  },
  {
    topic: 'turbo',
    q: 'Doubling a pump speed (affinity laws) multiplies the head by…',
    o: ['4', '2', '8', '1'],
    a: 0,
    why: '$H\\propto N^2$, $Q\\propto N$, $P\\propto N^3$.',
  },
  {
    topic: 'pipe',
    q: 'Two pipes in parallel have the same…',
    o: ['head loss', 'flow rate', 'velocity', 'diameter'],
    a: 0,
    why: 'Both span the same two junctions; flows add.',
  },
  {
    topic: 'kinematics',
    q: 'The stream function $\\psi$ satisfies automatically…',
    o: ['continuity (incompressible)', 'momentum', 'energy', 'irrotationality'],
    a: 0,
    why: '$u=\\psi_y$, $v=-\\psi_x$ give $\\nabla\\cdot\\vec V=0$.',
  },
  {
    topic: 'properties',
    q: 'Capillary rise in a tube is proportional to…',
    o: ['$1/d$', '$d$', '$d^2$', 'independent of d'],
    a: 0,
    why: '$h=4\\sigma\\cos\\theta/(\\rho g d)$.',
  },
  {
    topic: 'statics',
    q: 'The resultant hydrostatic force on a circular arc passes through…',
    o: ['the centre of the circle', 'the centroid of the arc', 'the free surface', 'the lowest point'],
    a: 0,
    why: 'Pressure forces are normal to the arc, i.e. radial.',
  },
]
const TOPICS = [
  ['properties', 'Fluid properties', '01'],
  ['statics', 'Statics & buoyancy', '02'],
  ['kinematics', 'Flow kinematics', '04'],
  ['bernoulli', 'Bernoulli & energy', '05'],
  ['momentum', 'Momentum', '06'],
  ['pipe', 'Pipe flow', '07'],
  ['similarity', 'Similarity', '14'],
  ['turbo', 'Turbomachinery', '17'],
].map(([id, name, lesson]) => ({ id, name, lesson }))
export default function L08Quiz() {
  return (
    <>
      <Quiz course="fluid-mechanics" bank={BANK} n={8} />
      <h3>Your mastery</h3>
      <ProgressPanel course="fluid-mechanics" topics={TOPICS} />
    </>
  )
}
