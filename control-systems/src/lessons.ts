import { lazy, type Group } from '@shared/CourseApp'

export const groups: Group[] = [
  { name: 'Start', pages: [{ id: 'home', title: 'Overview & roadmap' }] },
  { name: 'A · Time domain', pages: [
    { id: '01', title: '01 · Second-order response', sub: 'ζ, ωₙ and the specs' },
    { id: '02', title: '02 · PID control', sub: 'tune a loop on four plants' },
    { id: '03', title: '03 · Routh stability', sub: 'Routh array calculator' } ] },
  { name: 'B · Design tools', pages: [
    { id: '04', title: '04 · Root locus', sub: 'poles vs gain' },
    { id: '05', title: '05 · Bode & Nyquist', sub: 'margins, delay' },
    { id: '06', title: '06 · State space', sub: 'pole placement, phase portrait' } ] },
  { name: 'C · Test yourself', pages: [{ id: '07', title: 'Concept quiz', sub: '17 questions · progress' }] },
]
export const cfg = {
  title: 'Control Systems',
  subtitle: 'NPTEL · Control Engineering (e.g. IIT Madras, Prof. R. Pasumarthy)',
  branch: 'Electrical',
  groups,
  labs: {
    '01': lazy(() => import('./labs/L01SecondOrder')),
    '02': lazy(() => import('./labs/L02Pid')),
    '03': lazy(() => import('./labs/L05Routh')),
    '04': lazy(() => import('./labs/L03RootLocus')),
    '05': lazy(() => import('./labs/L04Bode')),
    '06': lazy(() => import('./labs/L06StateSpace')),
    '07': lazy(() => import('./labs/L07Quiz')),
  } as Record<string, React.ComponentType>,
  content: import.meta.glob('./content/*.html', { query: '?raw', import: 'default', eager: true }) as Record<string, string>,
}
