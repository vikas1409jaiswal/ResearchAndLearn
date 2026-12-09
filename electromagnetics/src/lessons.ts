import { lazy, type Group } from '@shared/CourseApp'
export const groups: Group[] = [
  { name: 'Start', pages: [{ id: 'home', title: 'Overview & roadmap' }] },
  { name: 'A · Static fields', pages: [{ id: '01', title: '01 · Point charges', sub: 'field, potential, dipole' }] },
  { name: 'B · Waves', pages: [{ id: '02', title: '02 · Transmission line', sub: 'reflection, VSWR' }, { id: '03', title: '03 · Skin effect', sub: 'wave in a conductor' }] },
  { name: 'C · Test yourself', pages: [{ id: '04', title: 'Concept quiz', sub: '12 questions · progress' }] },
]
export const cfg = {
  title: 'Electromagnetic Fields',
  subtitle: 'NPTEL · Electromagnetic Field Theory (IIT Kharagpur / IIT Bombay)',
  branch: 'Electrical',
  groups,
  labs: {
    '01': lazy(() => import('./labs/L01Charges')),
    '02': lazy(() => import('./labs/L02TLine')),
    '03': lazy(() => import('./labs/L03Skin')),
    '04': lazy(() => import('./labs/L04Quiz')),
  } as Record<string, React.ComponentType>,
  content: import.meta.glob('./content/*.html', { query: '?raw', import: 'default', eager: true }) as Record<string, string>,
}
