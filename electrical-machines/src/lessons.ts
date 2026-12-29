import { lazy, type Group } from '@shared/CourseApp'
export const groups: Group[] = [
  { name: 'Start', pages: [{ id: 'home', title: 'Overview & roadmap' }] },
  {
    name: 'A · Static',
    pages: [{ id: '01', title: '01 · Transformer', sub: 'regulation, efficiency, phasors' }],
  },
  {
    name: 'B · Rotating',
    pages: [
      { id: '02', title: '02 · DC motor', sub: 'speed–torque, control' },
      { id: '03', title: '03 · Induction motor', sub: 'torque–slip, stalling' },
      { id: '05', title: '05 · Synchronous motor', sub: 'V-curve, power factor' },
    ],
  },
  {
    name: 'C · Textbook extras (Chapman)',
    pages: [
      { id: '06', title: '06 · Magnetic circuits', sub: 'mmf, reluctance, saturation' },
      { id: '07', title: '07 · Autotransformer', sub: 'a/(a−1) advantage' },
      { id: '08', title: '08 · Rotating magnetic field', sub: 'three-phase stator, n_s' },
      { id: '09', title: '09 · Synchronous generator', sub: 'phasors, regulation' },
      { id: '10', title: '10 · Induction power flow', sub: 'P_AG, losses, efficiency' },
      { id: '11', title: '11 · DC generator build-up', sub: 'critical field resistance' },
      { id: '12', title: '12 · Single-phase induction', sub: 'double revolving field' },
      { id: '13', title: '13 · Stepper motor', sub: 'step angle, ringing' },
    ],
  },
  { name: 'D · Test yourself', pages: [{ id: '04', title: 'Concept quiz', sub: '24 questions · progress' }] },
]
export const cfg = {
  title: 'Electrical Machines',
  subtitle: 'NPTEL · Electrical Machines (transformers, DC and induction machines)',
  branch: 'Electrical',
  groups,
  labs: {
    '01': lazy(() => import('./labs/L01Transformer')),
    '02': lazy(() => import('./labs/L02DcMotor')),
    '03': lazy(() => import('./labs/L03Induction')),
    '04': lazy(() => import('./labs/L04Quiz')),
    '06': lazy(() => import('./labs/L06MagCircuit')),
    '07': lazy(() => import('./labs/L07Autotransformer')),
    '08': lazy(() => import('./labs/L08RotatingField')),
    '09': lazy(() => import('./labs/L09SyncGen')),
    '10': lazy(() => import('./labs/L10InductionPower')),
    '11': lazy(() => import('./labs/L11DcGenBuildup')),
    '12': lazy(() => import('./labs/L12SinglePhase')),
    '13': lazy(() => import('./labs/L13Stepper')),
    '05': lazy(() => import('./labs/L05Synchronous')),
  } as Record<string, React.ComponentType>,
  content: import.meta.glob('./content/*.html', { query: '?raw', import: 'default', eager: true }) as Record<
    string,
    string
  >,
}
