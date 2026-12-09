import { lazy, type Group } from '@shared/CourseApp'

export const groups: Group[] = [
  { name: 'Start', pages: [{ id: 'home', title: 'Overview & roadmap' }] },
  { name: 'A · DC circuits', pages: [
    { id: '01', title: '01 · Ohm & Kirchhoff', sub: 'series, parallel, dividers' },
    { id: '02', title: '02 · Nodal analysis', sub: 'KCL with a solver' },
    { id: '03', title: '03 · Thevenin & max power', sub: 'equivalent circuits' } ] },
  { name: 'B · Dynamics & AC', pages: [
    { id: '04', title: '04 · RC & RL transients', sub: 'time constant playground' },
    { id: '05', title: '05 · Second-order RLC', sub: 'damping & poles' },
    { id: '06', title: '06 · AC, phasors & resonance', sub: 'impedance explorer' },
    { id: '07', title: '07 · Op-amp circuits', sub: 'gain & saturation' }, { id: '09', title: '09 · Three-phase systems', sub: 'star, delta, power' } ] },
  { name: 'C · Test yourself', pages: [{ id: '08', title: 'Concept quiz', sub: '19 questions · progress' }] },
]
export const cfg = {
  title: 'Basic Electrical Circuits',
  subtitle: 'NPTEL · Basic Electrical Circuits (IIT Madras)',
  branch: 'Electrical',
  groups,
  labs: {
    '01': lazy(() => import('./labs/L01Ohm')),
    '02': lazy(() => import('./labs/L02Nodal')),
    '03': lazy(() => import('./labs/L03Thevenin')),
    '04': lazy(() => import('./labs/L04Transient')),
    '05': lazy(() => import('./labs/L05Rlc')),
    '06': lazy(() => import('./labs/L06Ac')),
    '07': lazy(() => import('./labs/L07OpAmp')),
    '08': lazy(() => import('./labs/L08Quiz')),
    '09': lazy(() => import('./labs/L09ThreePhase')),
  } as Record<string, React.ComponentType>,
  content: import.meta.glob('./content/*.html', { query: '?raw', import: 'default', eager: true }) as Record<string, string>,
}
