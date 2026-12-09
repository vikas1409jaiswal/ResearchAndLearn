import { lazy, type Group } from '@shared/CourseApp'
export const groups: Group[] = [
  { name: 'Start', pages: [{ id: 'home', title: 'Overview & roadmap' }] },
  { name: 'A · Transmission', pages: [{ id: '01', title: '01 · Transmission line', sub: 'ABCD, regulation, Ferranti' }, { id: '03', title: '03 · Power-factor correction', sub: 'power triangle, capacitors' }] },
  { name: 'B · Stability', pages: [{ id: '02', title: '02 · Transient stability', sub: 'swing equation, equal area' }, { id: '05', title: '05 · Short-circuit faults', sub: 'fault level, per-unit' } ] },
  { name: 'C · Test yourself', pages: [{ id: '04', title: 'Concept quiz', sub: '12 questions · progress' }] },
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
  } as Record<string, React.ComponentType>,
  content: import.meta.glob('./content/*.html', { query: '?raw', import: 'default', eager: true }) as Record<string, string>,
}
