import { lazy, type Group } from '@shared/CourseApp'
export const groups: Group[] = [
  { name: 'Start', pages: [{ id: 'home', title: 'Overview & roadmap' }] },
  { name: 'A · First law', pages: [{ id: '01', title: '01 · Ideal-gas processes', sub: 'P–V diagram, Q = ΔU + W' }] },
  { name: 'B · Cycles', pages: [{ id: '02', title: '02 · Heat-engine cycles', sub: 'Otto, Diesel, Brayton, Carnot' }, { id: '03', title: '03 · Rankine steam cycle', sub: 'T–s diagram, superheat' }] },
  { name: 'C · Test yourself', pages: [{ id: '04', title: 'Concept quiz', sub: '12 questions · progress' }] },
]
export const cfg = {
  title: 'Thermodynamics',
  subtitle: 'NPTEL · Basic Thermodynamics (e.g. IIT Kharagpur / IISc)',
  branch: 'Mechanical',
  groups,
  labs: {
    '01': lazy(() => import('./labs/L01IdealGas')),
    '02': lazy(() => import('./labs/L02Cycles')),
    '03': lazy(() => import('./labs/L03Rankine')),
    '04': lazy(() => import('./labs/L04Quiz')),
  } as Record<string, React.ComponentType>,
  content: import.meta.glob('./content/*.html', { query: '?raw', import: 'default', eager: true }) as Record<string, string>,
}
