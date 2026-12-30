import { lazy, type Group } from '@shared/CourseApp'
export const groups: Group[] = [
  { name: 'Start', pages: [{ id: 'home', title: 'Overview & roadmap' }] },
  {
    name: 'A · Components',
    pages: [
      { id: '06', title: 'Per-unit system', sub: 'change of base' },
      { id: '12', title: 'Transformer', sub: 'efficiency, regulation' },
      { id: '01', title: 'Transmission line', sub: 'ABCD, regulation, Ferranti' },
      { id: '13', title: 'SIL & compensation', sub: 'power transfer limit' },
      { id: '03', title: 'Power-factor correction', sub: 'power triangle, capacitors' },
    ],
  },
  {
    name: 'B · Steady-state operation',
    pages: [
      { id: '09', title: 'PV curve', sub: 'voltage collapse' },
      { id: '10', title: 'Economic dispatch', sub: 'equal incremental cost' },
      { id: '11', title: 'Load–frequency control', sub: 'droop, inertia' },
    ],
  },
  {
    name: 'C · Faults and stability',
    pages: [
      { id: '05', title: 'Short-circuit faults', sub: 'fault level, per-unit' },
      { id: '07', title: 'Symmetrical components', sub: 'Fortescue' },
      { id: '08', title: 'Unsymmetrical faults', sub: 'sequence networks' },
      { id: '02', title: 'Transient stability', sub: 'swing equation, equal area' },
    ],
  },
  { name: 'Test yourself', pages: [{ id: '04', title: 'Concept quiz', sub: '26 questions · progress' }] },
]
export const cfg = {
  slug: 'power-systems',
  groups,
  labs: {
    '01': lazy(() => import('./labs/L01Line')),
    '02': lazy(() => import('./labs/L02Stability')),
    '03': lazy(() => import('./labs/L03PowerFactor')),
    '04': lazy(() => import('./labs/L04Quiz')),
    '05': lazy(() => import('./labs/L05Fault')),
    '06': lazy(() => import('./labs/L06PerUnit')),
    '07': lazy(() => import('./labs/L07SymComp')),
    '08': lazy(() => import('./labs/L08Faults')),
    '09': lazy(() => import('./labs/L09PVCurve')),
    '10': lazy(() => import('./labs/L10Dispatch')),
    '11': lazy(() => import('./labs/L11LFC')),
    '12': lazy(() => import('./labs/L12Transformer')),
    '13': lazy(() => import('./labs/L13SeriesComp')),
  } as Record<string, React.ComponentType>,
  content: import.meta.glob('./content/*.html', { query: '?raw', import: 'default' }) as Record<
    string,
    () => Promise<string>
  >,
}
