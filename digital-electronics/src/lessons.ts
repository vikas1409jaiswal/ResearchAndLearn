import { lazy, type Group } from '@shared/CourseApp'

export const groups: Group[] = [
  { name: 'Start', pages: [{ id: 'home', title: 'Overview & roadmap' }] },
  { name: 'A · Combinational logic', pages: [
    { id: '01', title: '01 · Number systems & codes', sub: 'binary · two\'s complement · Gray' },
    { id: '02', title: '02 · Logic gates', sub: 'truth tables, universal gates' },
    { id: '03', title: '03 · K-map minimisation', sub: 'click-to-simplify solver' },
    { id: '04', title: '04 · Adders', sub: 'ripple-carry add / subtract' } ] },
  { name: 'B · Sequential logic', pages: [
    { id: '05', title: '05 · Flip-flops & counters', sub: 'timing diagrams' },
    { id: '06', title: '06 · State machines', sub: '101 sequence detector' } ] },
  { name: 'C · Test yourself', pages: [{ id: '07', title: 'Concept quiz', sub: '18 questions · progress' }] },
]
export const cfg = {
  title: 'Digital Circuits & Systems',
  subtitle: 'NPTEL · Digital Circuits and Systems (IIT Madras)',
  branch: 'Electronics',
  groups,
  labs: {
    '01': lazy(() => import('./labs/L01Numbers')),
    '02': lazy(() => import('./labs/L02Gates')),
    '03': lazy(() => import('./labs/L03Kmap')),
    '04': lazy(() => import('./labs/L04Adder')),
    '05': lazy(() => import('./labs/L05Sequential')),
    '06': lazy(() => import('./labs/L06Fsm')),
    '07': lazy(() => import('./labs/L07Quiz')),
  } as Record<string, React.ComponentType>,
  content: import.meta.glob('./content/*.html', { query: '?raw', import: 'default', eager: true }) as Record<string, string>,
}
