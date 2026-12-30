import { lazy, type Group } from '@shared/CourseApp'
export const groups: Group[] = [
  { name: 'Start', pages: [{ id: 'home', title: 'Overview & roadmap' }] },
  {
    name: 'A · Strength and failure',
    pages: [
      { id: '06', title: 'Failure theories', sub: 'von Mises, Tresca' },
      { id: '07', title: 'Stress concentration', sub: 'Kt, q, Kf' },
      { id: '01', title: 'Fatigue & Goodman', sub: 'mean + alternating stress' },
      { id: '03', title: 'Shaft design', sub: 'bending + torsion' },
      { id: '14', title: 'Column buckling', sub: 'Euler, Johnson' },
    ],
  },
  {
    name: 'B · Joints',
    pages: [
      { id: '05', title: 'Bolted joints', sub: 'preload, joint constant' },
      { id: '10', title: 'Welded joints', sub: 'eccentric loading' },
    ],
  },
  {
    name: 'C · Machine elements',
    pages: [
      { id: '02', title: 'Helical springs', sub: 'Wahl factor, stiffness' },
      { id: '08', title: 'Rolling bearings', sub: 'L10 life' },
      { id: '13', title: 'Journal bearings', sub: 'Petroff friction' },
      { id: '09', title: 'Gear bending stress', sub: 'Lewis equation' },
      { id: '11', title: 'Clutches', sub: 'wear vs pressure' },
      { id: '12', title: 'Belt drives', sub: 'optimum speed' },
    ],
  },
  { name: 'Test yourself', pages: [{ id: '04', title: 'Concept quiz', sub: '26 questions · progress' }] },
]
export const cfg = {
  slug: 'machine-design',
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
  content: import.meta.glob('./content/*.html', { query: '?raw', import: 'default' }) as Record<
    string,
    () => Promise<string>
  >,
}
