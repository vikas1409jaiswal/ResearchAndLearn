import { ProgressPanel, Quiz, type Q } from '@shared/quiz'
const BANK: Q[] = [
  { topic: 'slider', q: 'The stroke of a slider-crank equals…', o: ['$2r$', '$r$', '$l$', '$r+l$'], a: 0, why: 'The slider moves from $l-r$ to $l+r$ from the crank axis.' },
  { topic: 'slider', q: 'Piston acceleration at TDC (approx.) is…', o: ['$r\\omega^2(1+1/n)$', '$r\\omega^2(1-1/n)$', '$r\\omega$', '0'], a: 0, why: 'From $-r\\omega^2(\\cos\\theta+\\cos2\\theta/n)$ at $\\theta=0$.' },
  { topic: 'slider', q: 'As the connecting rod gets very long ($n\\to\\infty$) the piston motion tends to…', o: ['simple harmonic', 'uniform', 'a square wave', 'zero'], a: 0, why: 'The $\\cos2\\theta/n$ term vanishes.' },
  { topic: 'slider', q: 'Doubling engine speed multiplies peak inertia force by…', o: ['4', '2', '8', '1'], a: 0, why: '$F\\propto m r\\omega^2$.' },
  { topic: 'fourbar', q: 'Grashof’s condition is…', o: ['$s+l\\le p+q$', '$s+l\\ge p+q$', '$s=l$', '$p=q$'], a: 0, why: 'Shortest plus longest ≤ sum of the other two ⇒ at least one link can fully rotate.' },
  { topic: 'fourbar', q: 'A Grashof four-bar with the shortest link as the crank is a…', o: ['crank–rocker', 'double rocker', 'drag link', 'triple rocker'], a: 0, why: 'The crank rotates fully, the follower oscillates.' },
  { topic: 'fourbar', q: 'How many degrees of freedom has a planar four-bar linkage (Gruebler)?', o: ['1', '2', '3', '0'], a: 0, why: '$F=3(4-1)-2(4)=1$.' },
  { topic: 'gear', q: 'In an epicyclic train the ring gear has…', o: ['$Z_s+2Z_p$ teeth', '$Z_s+Z_p$ teeth', '$Z_s-2Z_p$ teeth', '$2Z_s$ teeth'], a: 0, why: 'The planet sits between sun and ring: $d_r=d_s+2d_p$.' },
  { topic: 'gear', q: 'Ring fixed, sun input, carrier output. The speed ratio is…', o: ['$1+Z_r/Z_s$ (reduction)', '$Z_r/Z_s$', '$Z_s/Z_r$', '1'], a: 0, why: 'From $(N_s-N_c)/(N_r-N_c)=-Z_r/Z_s$ with $N_r=0$.' },
  { topic: 'gear', q: 'With the carrier fixed the sun and ring turn…', o: ['in opposite directions', 'in the same direction', 'together', 'not at all'], a: 0, why: 'It acts as an ordinary gear train with an idler: ratio $-Z_s/Z_r$.' },
  { topic: 'vib', q: 'The natural frequency of a spring–mass system is…', o: ['$\\sqrt{k/m}$', '$\\sqrt{m/k}$', '$k/m$', '$2\\pi\\sqrt{k/m}$ rad/s'], a: 0, why: '$\\omega_n=\\sqrt{k/m}$ rad/s (the $2\\pi$ version is the period).' },
  { topic: 'vib', q: 'A critically damped system…', o: ['returns to rest fastest without oscillating', 'oscillates forever', 'has $\\zeta=0$', 'has $\\zeta=2$'], a: 0, why: '$\\zeta=1$, $c=c_c=2\\sqrt{km}$.' },
]
const TOPICS = [['slider', 'Slider-crank', '01'], ['fourbar', 'Four-bar linkage', '02'], ['gear', 'Gear trains', '03'], ['vib', 'Vibration', '04']].map(([id, name, lesson]) => ({ id, name, lesson }))
export default function L05Quiz() { return <><Quiz course="theory-of-machines" bank={BANK} n={8} /><h3>Your mastery</h3><ProgressPanel course="theory-of-machines" topics={TOPICS} /></> }
