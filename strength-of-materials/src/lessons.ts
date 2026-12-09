import { lazy, type Group } from '@shared/CourseApp'
export const groups: Group[] = [
  { name: 'Start', pages: [{ id: 'home', title: 'Overview & roadmap' }] },
  { name: 'A · Stress', pages: [{ id: '01', title: "01 · Mohr's circle", sub: 'plane stress transformation' }] },
  { name: 'B · Members', pages: [{ id: '02', title: '02 · Beam bending', sub: 'SFD, BMD, deflection' }, { id: '03', title: '03 · Column buckling', sub: 'Euler, end conditions' }, { id: '05', title: '05 · Pressure vessels', sub: 'thin-wall, Lamé' } ] },
  { name: 'C · Test yourself', pages: [{ id: '04', title: 'Concept quiz', sub: '11 questions · progress' }] },
]
export const cfg = {
  title: 'Strength of Materials',
  subtitle: 'NPTEL · Strength of Materials (e.g. IIT Kharagpur / IIT Madras)',
  branch: 'Mechanical',
  groups,
  labs: {
    '01': lazy(() => import('./labs/L01Mohr')),
    '02': lazy(() => import('./labs/L02Beam')),
    '03': lazy(() => import('./labs/L03Column')),
    '04': lazy(() => import('./labs/L04Quiz')),
    '05': lazy(() => import('./labs/L05Pressure')),
  } as Record<string, React.ComponentType>,
  content: import.meta.glob('./content/*.html', { query: '?raw', import: 'default', eager: true }) as Record<string, string>,
}
