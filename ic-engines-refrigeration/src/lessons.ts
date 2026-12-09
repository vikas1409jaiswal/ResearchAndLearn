import { lazy, type Group } from '@shared/CourseApp'
export const groups: Group[] = [
  { name: 'Start', pages: [{ id: 'home', title: 'Overview & roadmap' }] },
  { name: 'A · IC engines', pages: [{ id: '01', title: '01 · Engine performance', sub: 'IP, BP, FP, Willans line' }] },
  { name: 'B · Refrigeration & AC', pages: [{ id: '02', title: '02 · Air refrigeration', sub: 'reversed Brayton, COP' }, { id: '03', title: '03 · Psychrometrics', sub: 'dew point, cooling coil' }] },
  { name: 'C · Test yourself', pages: [{ id: '04', title: 'Concept quiz', sub: '12 questions · progress' }] },
]
export const cfg = {
  title: 'IC Engines & Refrigeration',
  subtitle: 'NPTEL · IC Engines, Refrigeration and Air Conditioning',
  branch: 'Mechanical',
  groups,
  labs: {
    '01': lazy(() => import('./labs/L01Engine')),
    '02': lazy(() => import('./labs/L02AirRefrig')),
    '03': lazy(() => import('./labs/L03Psychro')),
    '04': lazy(() => import('./labs/L04Quiz')),
  } as Record<string, React.ComponentType>,
  content: import.meta.glob('./content/*.html', { query: '?raw', import: 'default', eager: true }) as Record<string, string>,
}
