import { lazy, type Group } from '@shared/CourseApp'

export const groups: Group[] = [
  { name: 'Start', pages: [{ id: 'home', title: 'Overview & roadmap' }] },
  {
    name: 'A · Time domain',
    pages: [
      { id: '01', title: '01 · Second-order response', sub: 'ζ, ωₙ and the specs' },
      { id: '02', title: '02 · PID control', sub: 'tune a loop on four plants' },
      { id: '03', title: '03 · Routh stability', sub: 'Routh array calculator' },
    ],
  },
  {
    name: 'B · Design tools',
    pages: [
      { id: '04', title: '04 · Root locus', sub: 'poles vs gain' },
      { id: '05', title: '05 · Bode & Nyquist', sub: 'margins, delay' },
      { id: '06', title: '06 · State space', sub: 'pole placement, phase portrait' },
    ],
  },
  {
    name: 'C · Textbook extras (Ogata · Nise · Åström)',
    pages: [
      { id: '08', title: '08 · Pole–zero explorer', sub: 'dominant poles, RHP zeros' },
      { id: '09', title: '09 · Lead & lag compensators', sub: 'Bode design, PM' },
      { id: '10', title: '10 · Steady-state error', sub: 'system type, Kp Kv Ka' },
      { id: '11', title: '11 · Sensitivity S & T', sub: 'waterbed, Ms' },
      { id: '12', title: '12 · Digital control', sub: 'sampling, ZOH, quantisation' },
    ],
  },
  {
    name: 'D · Textbook extras (Ogata)',
    pages: [
      { id: '13', title: '13 · Block diagrams & Mason', sub: 'Ogata Ch.2 · loop reduction' },
      {
        id: '14',
        title: '14 · Modelling mechanical & motor systems',
        sub: 'Ogata Ch.3 · analogies, DC motor',
      },
      { id: '15', title: '15 · Linearisation', sub: 'Ogata Ch.3 · pendulum' },
      { id: '16', title: '16 · Ziegler–Nichols tuning', sub: 'Ogata Ch.8 · S-curve rules' },
      { id: '17', title: '17 · Controllability & observability', sub: 'Ogata Ch.9 · hidden modes' },
      { id: '20', title: '18 · Lyapunov stability', sub: 'Ogata Ch.9 · V = xᵀPx' },
      { id: '18', title: '19 · Observers & separation', sub: 'Ogata Ch.10 · output feedback' },
      { id: '19', title: '20 · LQR', sub: 'Ogata Ch.10 · Riccati' },
    ],
  },
  { name: 'E · Test yourself', pages: [{ id: '07', title: 'Concept quiz', sub: '34 questions · progress' }] },
]
export const cfg = {
  title: 'Control Systems',
  subtitle: 'NPTEL · Control Engineering (e.g. IIT Madras, Prof. R. Pasumarthy)',
  branch: 'Electrical',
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
  content: import.meta.glob('./content/*.html', { query: '?raw', import: 'default', eager: true }) as Record<
    string,
    string
  >,
}
