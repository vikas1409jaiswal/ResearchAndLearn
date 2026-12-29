import { lazy, type Group } from '@shared/CourseApp'
export const groups: Group[] = [
  { name: 'Start', pages: [{ id: 'home', title: 'Overview & roadmap' }] },
  {
    name: 'A · Strength & failure',
    pages: [
      { id: '01', title: '01 · Fatigue & Goodman', sub: 'mean + alternating stress' },
      { id: '03', title: '03 · Shaft design', sub: 'bending + torsion' },
    ],
  },
  {
    name: 'B · Elements',
    pages: [
      { id: '02', title: '02 · Helical springs', sub: 'Wahl factor, stiffness' },
      { id: '05', title: '05 · Bolted joints', sub: 'preload, joint constant' },
    ],
  },
  {
    name: 'C · Textbook extras (Budynas & Nisbett)',
    pages: [
      { id: '06', title: '06 · Failure theories', sub: 'von Mises, Tresca' },
      { id: '07', title: '07 · Stress concentration', sub: 'Kt, q, Kf' },
      { id: '08', title: '08 · Rolling bearings', sub: 'L10 life' },
      { id: '09', title: '09 · Gear bending stress', sub: 'Lewis equation' },
      { id: '10', title: '10 · Welded joints', sub: 'eccentric loading' },
      { id: '11', title: '11 · Clutches', sub: 'wear vs pressure' },
      { id: '12', title: '12 · Belt drives', sub: 'optimum speed' },
      { id: '13', title: '13 · Journal bearings', sub: 'Petroff friction' },
      { id: '14', title: '14 · Column buckling', sub: 'Euler, Johnson' },
    ],
  },
  { name: 'D · Test yourself', pages: [{ id: '04', title: 'Concept quiz', sub: '26 questions · progress' }] },
]
export const cfg = {
  title: 'Machine Design',
  subtitle: 'NPTEL · Design of Machine Elements (IIT Kharagpur)',
  branch: 'Mechanical',
  groups,
  labs: {
    '01': lazy(() => import('./labs/L01Fatigue')),
    '02': lazy(() => import('./labs/L02Spring')),
    '03': lazy(() => import('./labs/L03Shaft')),
    '04': lazy(() => import('./labs/L04Quiz')),
    '05': lazy(() => import('./labs/L05Bolt')),
    '06': lazy(() => import('./labs/L06Failure')),
    '07': lazy(() => import('./labs/L07StressConc')),
    '08': lazy(() => import('./labs/L08Bearing')),
    '09': lazy(() => import('./labs/L09Lewis')),
    '10': lazy(() => import('./labs/L10Weld')),
    '11': lazy(() => import('./labs/L11Clutch')),
    '12': lazy(() => import('./labs/L12Belt')),
    '13': lazy(() => import('./labs/L13Petroff')),
    '14': lazy(() => import('./labs/L14Column')),
  } as Record<string, React.ComponentType>,
  content: import.meta.glob('./content/*.html', { query: '?raw', import: 'default', eager: true }) as Record<
    string,
    string
  >,
}
