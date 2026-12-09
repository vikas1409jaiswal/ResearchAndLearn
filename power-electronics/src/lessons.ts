import { lazy, type Group } from '@shared/CourseApp'
export const groups: Group[] = [
  { name: 'Start', pages: [{ id: 'home', title: 'Overview & roadmap' }] },
  { name: 'A · AC → DC', pages: [{ id: '01', title: '01 · Controlled rectifier', sub: 'firing angle, R–L load' }] },
  { name: 'B · DC → DC / DC → AC', pages: [{ id: '02', title: '02 · DC–DC converters', sub: 'buck, boost, buck-boost' }, { id: '03', title: '03 · PWM inverter', sub: 'modulation, harmonics' }] },
  { name: 'C · Test yourself', pages: [{ id: '04', title: 'Concept quiz', sub: '12 questions · progress' }] },
]
export const cfg = {
  title: 'Power Electronics',
  subtitle: 'NPTEL · Power Electronics (IIT Madras / IIT Kharagpur)',
  branch: 'Electrical',
  groups,
  labs: {
    '01': lazy(() => import('./labs/L01Rectifier')),
    '02': lazy(() => import('./labs/L02Converter')),
    '03': lazy(() => import('./labs/L03Inverter')),
    '04': lazy(() => import('./labs/L04Quiz')),
  } as Record<string, React.ComponentType>,
  content: import.meta.glob('./content/*.html', { query: '?raw', import: 'default', eager: true }) as Record<string, string>,
}
