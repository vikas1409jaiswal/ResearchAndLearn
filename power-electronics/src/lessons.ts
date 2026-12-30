import { lazy, type Group } from '@shared/CourseApp'
export const groups: Group[] = [
  { name: 'Start', pages: [{ id: 'home', title: 'Overview & roadmap' }] },
  { name: 'A · Devices', pages: [{ id: '09', title: 'Switch losses', sub: 'thermal design' }] },
  {
    name: 'B · AC to DC',
    pages: [
      { id: '05', title: 'Diode bridge filter', sub: 'ripple, current pulses' },
      { id: '01', title: 'Controlled rectifier', sub: 'firing angle, R–L load' },
      { id: '06', title: '3-phase rectifier', sub: 'overlap, inversion' },
      { id: '12', title: 'Boost PFC', sub: 'unity power factor' },
    ],
  },
  {
    name: 'C · DC to DC',
    pages: [
      { id: '02', title: 'DC–DC converters', sub: 'buck, boost, buck-boost' },
      { id: '07', title: 'DCM buck', sub: 'CCM vs DCM' },
      { id: '08', title: 'Flyback & forward', sub: 'isolated converters' },
      { id: '10', title: 'Resonant converter', sub: 'frequency control' },
    ],
  },
  {
    name: 'D · DC to AC and drives',
    pages: [
      { id: '03', title: 'PWM inverter', sub: 'modulation, harmonics' },
      { id: '11', title: '3-phase inverter', sub: 'ma, 3rd harmonic' },
      { id: '13', title: 'DC motor drive', sub: 'chopper' },
    ],
  },
  { name: 'Test yourself', pages: [{ id: '04', title: 'Concept quiz', sub: '26 questions · progress' }] },
]
export const cfg = {
  slug: 'power-electronics',
  groups,
  labs: {
    '01': lazy(() => import('./labs/L01Rectifier')),
    '02': lazy(() => import('./labs/L02Converter')),
    '03': lazy(() => import('./labs/L03Inverter')),
    '04': lazy(() => import('./labs/L04Quiz')),
    '05': lazy(() => import('./labs/L05DiodeFilter')),
    '06': lazy(() => import('./labs/L06ThreePhase')),
    '07': lazy(() => import('./labs/L07Dcm')),
    '08': lazy(() => import('./labs/L08Isolated')),
    '09': lazy(() => import('./labs/L09Thermal')),
    '10': lazy(() => import('./labs/L10Resonant')),
    '11': lazy(() => import('./labs/L11Inverter3')),
    '12': lazy(() => import('./labs/L12PFC')),
    '13': lazy(() => import('./labs/L13DcDrive')),
  } as Record<string, React.ComponentType>,
  content: import.meta.glob('./content/*.html', { query: '?raw', import: 'default' }) as Record<
    string,
    () => Promise<string>
  >,
}
