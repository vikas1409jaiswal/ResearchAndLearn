import { lazy, type Group } from '@shared/CourseApp'
export const groups: Group[] = [
  { name: 'Start', pages: [{ id: 'home', title: 'Overview & roadmap' }] },
  {
    name: 'A · Transmission',
    pages: [
      { id: '01', title: '01 · Transmission line', sub: 'ABCD, regulation, Ferranti' },
      { id: '03', title: '03 · Power-factor correction', sub: 'power triangle, capacitors' },
    ],
  },
  {
    name: 'B · Stability',
    pages: [
      { id: '02', title: '02 · Transient stability', sub: 'swing equation, equal area' },
      { id: '05', title: '05 · Short-circuit faults', sub: 'fault level, per-unit' },
    ],
  },
  {
    name: 'C · Textbook extras (Glover et al.)',
    pages: [
      { id: '06', title: '06 · Per-unit system', sub: 'change of base' },
      { id: '07', title: '07 · Symmetrical components', sub: 'Fortescue' },
      { id: '08', title: '08 · Unsymmetrical faults', sub: 'sequence networks' },
      { id: '09', title: '09 · PV curve', sub: 'voltage collapse' },
      { id: '10', title: '10 · Economic dispatch', sub: 'equal incremental cost' },
      { id: '11', title: '11 · Load–frequency control', sub: 'droop, inertia' },
      { id: '12', title: '12 · Transformer', sub: 'efficiency, regulation' },
      { id: '13', title: '13 · SIL & compensation', sub: 'power transfer limit' },
    ],
  },
  { name: 'D · Test yourself', pages: [{ id: '04', title: 'Concept quiz', sub: '26 questions · progress' }] },
]
export const cfg = {
  title: 'Power Systems',
  subtitle: 'NPTEL · Power System Analysis (IIT Kharagpur / IIT Kanpur)',
  branch: 'Electrical',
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
  content: import.meta.glob('./content/*.html', { query: '?raw', import: 'default', eager: true }) as Record<
    string,
    string
  >,
}
