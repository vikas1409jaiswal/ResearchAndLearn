import { lazy, type Group } from '@shared/CourseApp'
export const groups: Group[] = [
  { name: 'Start', pages: [{ id: 'home', title: 'Overview & roadmap' }] },
  {
    name: 'A · Diode circuits',
    pages: [
      { id: '01', title: 'Rectifier + filter', sub: 'diode, ripple' },
      { id: '07', title: 'Zener regulator', sub: 'line / load regulation' },
    ],
  },
  {
    name: 'B · Transistor amplifiers',
    pages: [
      { id: '02', title: 'BJT amplifier', sub: 'bias, load line, gain' },
      { id: '05', title: 'MOSFET amplifier', sub: 'I–V curves, g_m' },
      { id: '13', title: 'Loading & cascades', sub: 'R_in, R_o, two-port' },
      { id: '03', title: 'Frequency response', sub: 'bandwidth, GBW' },
    ],
  },
  {
    name: 'C · Integrated building blocks',
    pages: [{ id: '09', title: 'Differential pair', sub: 'A_d, CMRR, tanh curve' }],
  },
  {
    name: 'D · Feedback and stability',
    pages: [
      { id: '10', title: 'Negative feedback', sub: 'gain–bandwidth trade' },
      { id: '06', title: 'Op-amp amplifiers', sub: 'virtual ground, finite A, rails' },
      { id: '08', title: 'Active filter', sub: 'Sallen–Key, Q' },
      { id: '12', title: 'Wien-bridge oscillator', sub: 'Barkhausen, start-up' },
    ],
  },
  {
    name: 'E · Output and nonlinear circuits',
    pages: [{ id: '11', title: 'Output stages', sub: 'class A / B / AB, THD' }],
  },
  { name: 'Test yourself', pages: [{ id: '04', title: 'Concept quiz', sub: '23 questions · progress' }] },
]
export const cfg = {
  slug: 'analog-electronics',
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
  content: import.meta.glob('./content/*.html', { query: '?raw', import: 'default' }) as Record<
    string,
    () => Promise<string>
  >,
}
