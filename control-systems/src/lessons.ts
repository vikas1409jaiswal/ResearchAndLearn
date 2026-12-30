import { lazy, type Group } from '@shared/CourseApp'

export const groups: Group[] = [
  { name: 'Start', pages: [{ id: 'home', title: 'Overview & roadmap' }] },
  {
    name: 'A · Modelling',
    pages: [
      { id: '14', title: 'Modelling mechanical & motor systems', sub: 'Ogata Ch.3 · analogies, DC motor' },
      { id: '13', title: 'Block diagrams & Mason', sub: 'Ogata Ch.2 · loop reduction' },
      { id: '15', title: 'Linearisation', sub: 'Ogata Ch.3 · pendulum' },
    ],
  },
  {
    name: 'B · Time response',
    pages: [
      { id: '01', title: 'Second-order response', sub: 'ζ, ωₙ and the specs' },
      { id: '08', title: 'Pole–zero explorer', sub: 'dominant poles, RHP zeros' },
      { id: '10', title: 'Steady-state error', sub: 'system type, Kp Kv Ka' },
      { id: '03', title: 'Routh stability', sub: 'Routh array calculator' },
    ],
  },
  {
    name: 'C · Frequency and root-locus design',
    pages: [
      { id: '04', title: 'Root locus', sub: 'poles vs gain' },
      { id: '05', title: 'Bode & Nyquist', sub: 'margins, delay' },
      { id: '11', title: 'Sensitivity S & T', sub: 'waterbed, Ms' },
      { id: '09', title: 'Lead & lag compensators', sub: 'Bode design, PM' },
      { id: '02', title: 'PID control', sub: 'tune a loop on four plants' },
      { id: '16', title: 'Ziegler–Nichols tuning', sub: 'Ogata Ch.8 · S-curve rules' },
    ],
  },
  {
    name: 'D · State space',
    pages: [
      { id: '06', title: 'State space', sub: 'pole placement, phase portrait' },
      { id: '17', title: 'Controllability & observability', sub: 'Ogata Ch.9 · hidden modes' },
      { id: '18', title: 'Observers & separation', sub: 'Ogata Ch.10 · output feedback' },
      { id: '19', title: 'LQR', sub: 'Ogata Ch.10 · Riccati' },
      { id: '20', title: 'Lyapunov stability', sub: 'Ogata Ch.9 · V = xᵀPx' },
    ],
  },
  {
    name: 'E · Digital and robust control',
    pages: [{ id: '12', title: 'Digital control', sub: 'sampling, ZOH, quantisation' }],
  },
  { name: 'Test yourself', pages: [{ id: '07', title: 'Concept quiz', sub: '34 questions · progress' }] },
]
export const cfg = {
  slug: 'control-systems',
  groups,
  labs: {
    '01': lazy(() => import('./labs/L01SecondOrder')),
    '02': lazy(() => import('./labs/L02Pid')),
    '03': lazy(() => import('./labs/L05Routh')),
    '04': lazy(() => import('./labs/L03RootLocus')),
    '05': lazy(() => import('./labs/L04Bode')),
    '06': lazy(() => import('./labs/L06StateSpace')),
    '08': lazy(() => import('./labs/L08PoleZero')),
    '09': lazy(() => import('./labs/L09LeadLag')),
    '10': lazy(() => import('./labs/L10SteadyState')),
    '11': lazy(() => import('./labs/L11Sensitivity')),
    '12': lazy(() => import('./labs/L12DigitalControl')),
    '13': lazy(() => import('./labs/L13BlockDiagram')),
    '14': lazy(() => import('./labs/L14Modeling')),
    '15': lazy(() => import('./labs/L15Linearization')),
    '16': lazy(() => import('./labs/L16ZieglerNichols')),
    '17': lazy(() => import('./labs/L17CtrlObs')),
    '18': lazy(() => import('./labs/L18Observer')),
    '19': lazy(() => import('./labs/L19Lqr')),
    '20': lazy(() => import('./labs/L20Lyapunov')),
    '07': lazy(() => import('./labs/L07Quiz')),
  } as Record<string, React.ComponentType>,
  content: import.meta.glob('./content/*.html', { query: '?raw', import: 'default' }) as Record<
    string,
    () => Promise<string>
  >,
}
