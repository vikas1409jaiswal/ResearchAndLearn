import { lazy, type Group } from '@shared/CourseApp'
export const groups: Group[] = [
  { name: 'Start', pages: [{ id: 'home', title: 'Overview & roadmap' }] },
  { name: 'A · Analog', pages: [{ id: '01', title: '01 · Amplitude modulation', sub: 'envelope, sidebands' }, { id: '02', title: '02 · Frequency modulation', sub: 'Bessel spectrum, Carson' }] },
  { name: 'B · Digital', pages: [{ id: '03', title: '03 · Digital modulation', sub: 'constellations, BER' }] },
  { name: 'C · Test yourself', pages: [{ id: '04', title: 'Concept quiz', sub: '12 questions · progress' }] },
]
export const cfg = {
  title: 'Communication Systems',
  subtitle: 'NPTEL · Analog and Digital Communication (IIT Kanpur / IIT Kharagpur)',
  branch: 'Electronics',
  groups,
  labs: {
    '01': lazy(() => import('./labs/L01AM')),
    '02': lazy(() => import('./labs/L02FM')),
    '03': lazy(() => import('./labs/L03Digital')),
    '04': lazy(() => import('./labs/L04Quiz')),
  } as Record<string, React.ComponentType>,
  content: import.meta.glob('./content/*.html', { query: '?raw', import: 'default', eager: true }) as Record<string, string>,
}
