import { lazy, type Group } from '@shared/CourseApp'
export const groups: Group[] = [
  { name: 'Start', pages: [{ id: 'home', title: 'Overview & roadmap' }] },
  { name: 'A · Devices', pages: [{ id: '01', title: '01 · Rectifier + filter', sub: 'diode, ripple' }, { id: '02', title: '02 · BJT amplifier', sub: 'bias, load line, gain' }, { id: '05', title: '05 · MOSFET amplifier', sub: 'I–V curves, g_m' } ] },
  { name: 'B · Amplifiers', pages: [{ id: '03', title: '03 · Frequency response', sub: 'bandwidth, GBW' }] },
  { name: 'C · Test yourself', pages: [{ id: '04', title: 'Concept quiz', sub: '10 questions · progress' }] },
]
export const cfg = {
  title: 'Analog Electronics',
  subtitle: 'NPTEL · Analog Electronic Circuits (e.g. IIT Kharagpur / IIT Madras)',
  branch: 'Electronics',
  groups,
  labs: {
    '01': lazy(() => import('./labs/L01Rectifier')),
    '02': lazy(() => import('./labs/L02Bjt')),
    '03': lazy(() => import('./labs/L03FreqResp')),
    '04': lazy(() => import('./labs/L04Quiz')),
    '05': lazy(() => import('./labs/L05Mosfet')),
  } as Record<string, React.ComponentType>,
  content: import.meta.glob('./content/*.html', { query: '?raw', import: 'default', eager: true }) as Record<string, string>,
}
