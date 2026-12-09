import { ProgressPanel, Quiz, type Q } from '@shared/quiz'

const BANK: Q[] = [
  { topic: 'time', q: 'For a second-order system the percentage overshoot depends only on…', o: ['$\\zeta$', '$\\omega_n$', '$K$', 'the input amplitude'], a: 0, why: '$M_p=e^{-\\pi\\zeta/\\sqrt{1-\\zeta^2}}$.' },
  { topic: 'time', q: 'Settling time (2 %) of an underdamped second-order system is about…', o: ['$4/(\\zeta\\omega_n)$', '$\\pi/\\omega_d$', '$1/\\omega_n$', '$2\\zeta/\\omega_n$'], a: 0, why: 'The envelope $e^{-\\zeta\\omega_nt}$ falls to 2 % at $t\\approx4/(\\zeta\\omega_n)$.' },
  { topic: 'time', q: 'Poles far to the left of the $s$-plane give…', o: ['a fast response', 'a slow response', 'instability', 'a large overshoot'], a: 0, why: 'More negative real part → faster decay.' },
  { topic: 'time', q: 'The steady-state error of a type-1 system to a unit step input is…', o: ['0', '$1/(1+K_p)$', '$1/K_v$', '$\\infty$'], a: 0, why: 'One integrator in the loop → zero step error, constant ramp error $1/K_v$.' },
  { topic: 'pid', q: 'Integral action in a PID controller mainly…', o: ['eliminates steady-state error', 'increases speed of response', 'reduces noise', 'adds phase lead'], a: 0, why: 'It keeps integrating until the error is zero.' },
  { topic: 'pid', q: 'Derivative action…', o: ['adds damping but amplifies noise', 'removes offset', 'is always safe', 'reduces the order of the system'], a: 0, why: 'It acts on the slope of the error — good for anticipation, bad for noise.' },
  { topic: 'pid', q: 'Integral windup occurs when…', o: ['the actuator saturates while the integrator keeps accumulating', 'Kp is too small', 'the plant is unstable', 'the setpoint is zero'], a: 0, why: 'Anti-windup stops integration while the output is saturated.' },
  { topic: 'stability', q: 'A system is BIBO stable if all poles…', o: ['are in the left half of the $s$-plane', 'are real', 'are at the origin', 'are in the right half-plane'], a: 0, why: 'Then all impulse-response modes decay.' },
  { topic: 'stability', q: 'In the Routh array the number of sign changes in the first column equals…', o: ['the number of right-half-plane roots', 'the order of the system', 'the number of zeros', 'the number of real roots'], a: 0, why: 'Routh–Hurwitz criterion.' },
  { topic: 'stability', q: 'A necessary condition for stability of a polynomial is…', o: ['all coefficients have the same sign and none is missing', 'the polynomial is even', 'a₀ = 0', 'the leading coefficient is 1'], a: 0, why: 'Not sufficient, but a quick first test.' },
  { topic: 'rootlocus', q: 'Root-locus branches start at…', o: ['open-loop poles (K = 0)', 'open-loop zeros', 'the origin', 'infinity'], a: 0, why: 'They end at open-loop zeros or at infinity as $K\\to\\infty$.' },
  { topic: 'rootlocus', q: 'Adding an open-loop zero in the left half plane generally…', o: ['pulls the locus left and improves stability', 'pushes the locus right', 'does nothing', 'adds an integrator'], a: 0, why: 'This is the idea behind PD and lead compensators.' },
  { topic: 'freq', q: 'A first-order lag $1/(\\tau s+1)$ has a corner frequency of…', o: ['$1/\\tau$', '$\\tau$', '$2\\pi\\tau$', '$\\tau^2$'], a: 0, why: 'There the magnitude is −3 dB and the phase −45°.' },
  { topic: 'freq', q: 'Phase margin is the additional phase lag needed at the gain crossover to reach…', o: ['−180°', '−90°', '0°', '−360°'], a: 0, why: '$PM=180^\\circ+\\angle L(j\\omega_{gc})$.' },
  { topic: 'freq', q: 'A pure time delay in the loop…', o: ['adds phase lag but no magnitude change', 'adds gain', 'changes the poles only', 'improves stability'], a: 0, why: '$e^{-sT}$ has magnitude 1 and phase $-\\omega T$.' },
  { topic: 'state', q: 'With full state feedback $u=-Kx$ the closed-loop poles are the eigenvalues of…', o: ['$A-BK$', '$A+BK$', '$A$', '$BK$'], a: 0, why: 'Arbitrary placement is possible iff $(A,B)$ is controllable.' },
  { topic: 'state', q: 'The controllability matrix is…', o: ['$[B\\ AB\\ A^2B\\ \\ldots]$', '$[C\\ CA\\ CA^2\\ \\ldots]$', '$[A\\ B]$', '$A^{-1}B$'], a: 0, why: 'The observability matrix stacks $C,CA,\\ldots$.' },
  { topic: 'extras', q: 'A right-half-plane zero makes the step response…', o: ['start in the opposite direction (undershoot)', 'overshoot more', 'settle faster', 'become unstable by itself'], a: 0, why: 'Non-minimum-phase systems initially move the wrong way.' },
  { topic: 'extras', q: 'A lead compensator with pole/zero ratio α=10 adds a maximum phase of about…', o: ['55°', '10°', '90°', '84°'], a: 0, why: '$\\sin^{-1}((\\alpha-1)/(\\alpha+1))=\\sin^{-1}(9/11)\\approx55^\\circ$.' },
  { topic: 'extras', q: 'A type-1 unity-feedback system tracks a unit ramp with steady-state error…', o: ['1/Kv', '0', '1/(1+Kp)', 'infinity'], a: 0, why: 'One integrator: zero step error, finite ramp error.' },
  { topic: 'extras', q: 'S + T equals…', o: ['1', '0', 'L', '1/L'], a: 0, why: '/(1+L)+L/(1+L)=1$: you cannot make both small at the same frequency.' },
  { topic: 'extras', q: 'A zero-order hold adds roughly what delay?', o: ['Ts/2', 'Ts', '2Ts', 'none'], a: 0, why: 'Its phase is about −ωTs/2.' },
]
const TOPICS = [['time', 'Time response', '01'], ['pid', 'PID control', '02'], ['stability', 'Routh stability', '03'], ['rootlocus', 'Root locus', '04'], ['freq', 'Frequency response', '05'], ['state', 'State space', '06'], ['extras', 'Design extras', '09']].map(([id, name, lesson]) => ({ id, name, lesson }))
export default function L07Quiz() {
  return <><Quiz course="control-systems" bank={BANK} n={8} /><h3>Your mastery</h3><ProgressPanel course="control-systems" topics={TOPICS} /></>
}
