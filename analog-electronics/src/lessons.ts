import { lazy, type Group } from '@shared/CourseApp'
export const groups: Group[] = [
  { name: 'Start', pages: [{ id: 'home', title: 'Overview & roadmap' }] },
  {
    name: 'A · Devices',
    pages: [
      { id: '01', title: '01 · Rectifier + filter', sub: 'diode, ripple' },
      { id: '02', title: '02 · BJT amplifier', sub: 'bias, load line, gain' },
      { id: '05', title: '05 · MOSFET amplifier', sub: 'I–V curves, g_m' },
    ],
  },
  { name: 'B · Amplifiers', pages: [{ id: '03', title: '03 · Frequency response', sub: 'bandwidth, GBW' }] },
  {
    name: 'C · Textbook extras (Sedra & Smith)',
    pages: [
      { id: '06', title: '06 · Op-amp amplifiers', sub: 'virtual ground, finite A, rails' },
      { id: '07', title: '07 · Zener regulator', sub: 'line / load regulation' },
      { id: '08', title: '08 · Active filter', sub: 'Sallen–Key, Q' },
      { id: '09', title: '09 · Differential pair', sub: 'A_d, CMRR, tanh curve' },
      { id: '10', title: '10 · Negative feedback', sub: 'gain–bandwidth trade' },
      { id: '11', title: '11 · Output stages', sub: 'class A / B / AB, THD' },
      { id: '12', title: '12 · Wien-bridge oscillator', sub: 'Barkhausen, start-up' },
      { id: '13', title: '13 · Loading & cascades', sub: 'R_in, R_o, two-port' },
    ],
  },
  { name: 'D · Test yourself', pages: [{ id: '04', title: 'Concept quiz', sub: '23 questions · progress' }] },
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
    '06': lazy(() => import('./labs/L06OpAmp')),
    '07': lazy(() => import('./labs/L07Zener')),
    '08': lazy(() => import('./labs/L08SallenKey')),
    '09': lazy(() => import('./labs/L09DiffAmp')),
    '10': lazy(() => import('./labs/L10Feedback')),
    '11': lazy(() => import('./labs/L11OutputStage')),
    '12': lazy(() => import('./labs/L12Oscillator')),
    '13': lazy(() => import('./labs/L13Loading')),
    '05': lazy(() => import('./labs/L05Mosfet')),
  } as Record<string, React.ComponentType>,
  content: import.meta.glob('./content/*.html', { query: '?raw', import: 'default', eager: true }) as Record<
    string,
    string
  >,
}
