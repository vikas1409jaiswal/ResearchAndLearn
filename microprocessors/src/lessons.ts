import { lazy, type Group } from '@shared/CourseApp'
export const groups: Group[] = [
  { name: 'Start', pages: [{ id: 'home', title: 'Overview & roadmap' }] },
  { name: 'A · Processor', pages: [{ id: '01', title: '01 · A tiny CPU', sub: 'fetch, decode, execute' }] },
  { name: 'B · System', pages: [{ id: '02', title: '02 · Address decoding', sub: 'memory map, mirrors' }, { id: '03', title: '03 · Timers', sub: 'reload value, square wave' }] },
  { name: 'C · Test yourself', pages: [{ id: '04', title: 'Concept quiz', sub: '12 questions · progress' }] },
]
export const cfg = {
  title: 'Microprocessors',
  subtitle: 'NPTEL · Microprocessors and Microcontrollers (IIT Kharagpur)',
  branch: 'Electronics',
  groups,
  labs: {
    '01': lazy(() => import('./labs/L01Cpu')),
    '02': lazy(() => import('./labs/L02Decode')),
    '03': lazy(() => import('./labs/L03Timer')),
    '04': lazy(() => import('./labs/L04Quiz')),
  } as Record<string, React.ComponentType>,
  content: import.meta.glob('./content/*.html', { query: '?raw', import: 'default', eager: true }) as Record<string, string>,
}
