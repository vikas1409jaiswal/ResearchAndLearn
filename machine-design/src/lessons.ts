import { lazy, type Group } from '@shared/CourseApp'
export const groups: Group[] = [
  { name: 'Start', pages: [{ id: 'home', title: 'Overview & roadmap' }] },
  { name: 'A · Strength & failure', pages: [{ id: '01', title: '01 · Fatigue & Goodman', sub: 'mean + alternating stress' }, { id: '03', title: '03 · Shaft design', sub: 'bending + torsion' }] },
  { name: 'B · Elements', pages: [{ id: '02', title: '02 · Helical springs', sub: 'Wahl factor, stiffness' }, { id: '05', title: '05 · Bolted joints', sub: 'preload, joint constant' } ] },
  { name: 'C · Test yourself', pages: [{ id: '04', title: 'Concept quiz', sub: '12 questions · progress' }] },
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
  } as Record<string, React.ComponentType>,
  content: import.meta.glob('./content/*.html', { query: '?raw', import: 'default', eager: true }) as Record<string, string>,
}
