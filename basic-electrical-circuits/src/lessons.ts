import { lazy, type Group } from '@shared/CourseApp'

export const groups: Group[] = [
  { name: 'Start', pages: [{ id: 'home', title: 'Overview & roadmap' }] },
  {
    name: 'A · DC circuits',
    pages: [
      { id: '01', title: '01 · Ohm & Kirchhoff', sub: 'series, parallel, dividers' },
      { id: '02', title: '02 · Nodal analysis', sub: 'KCL with a solver' },
      { id: '03', title: '03 · Thevenin & max power', sub: 'equivalent circuits' },
    ],
  },
  {
    name: 'B · Dynamics & AC',
    pages: [
      { id: '04', title: '04 · RC & RL transients', sub: 'time constant playground' },
      { id: '05', title: '05 · Second-order RLC', sub: 'damping & poles' },
      { id: '06', title: '06 · AC, phasors & resonance', sub: 'impedance explorer' },
      { id: '07', title: '07 · Op-amp circuits', sub: 'gain & saturation' },
      { id: '09', title: '09 · Three-phase systems', sub: 'star, delta, power' },
    ],
  },
  {
    name: 'C · Textbook extras (Alexander & Sadiku)',
    pages: [
      { id: '12', title: '12 · Wheatstone bridge & Δ–Y', sub: 'A&S Ch.2' },
      { id: '10', title: '10 · Mesh analysis', sub: 'A&S Ch.3' },
      { id: '11', title: '11 · Superposition & source transformation', sub: 'A&S Ch.4' },
      { id: '13', title: '13 · Capacitors & inductors', sub: 'A&S Ch.6 · energy' },
      { id: '14', title: '14 · AC power', sub: 'A&S Ch.11 · P, Q, S, pf' },
      { id: '15', title: '15 · Coupled circuits & transformer', sub: 'A&S Ch.13' },
      { id: '16', title: '16 · Frequency response & filters', sub: 'A&S Ch.14 · Bode' },
      { id: '17', title: '17 · Laplace analysis', sub: 'A&S Ch.15–16 · s-domain' },
      { id: '18', title: '18 · Fourier series', sub: 'A&S Ch.17 · harmonics, THD' },
      { id: '19', title: '19 · Fourier transform', sub: 'A&S Ch.18 · sinc spectrum' },
      { id: '20', title: '20 · Two-port networks', sub: 'A&S Ch.19 · z, y, h, ABCD' },
    ],
  },
  { name: 'D · Test yourself', pages: [{ id: '08', title: 'Concept quiz', sub: '31 questions · progress' }] },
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
    '10': lazy(() => import('./labs/L10Mesh')),
    '11': lazy(() => import('./labs/L11Superposition')),
    '12': lazy(() => import('./labs/L12Bridge')),
    '13': lazy(() => import('./labs/L13Storage')),
    '14': lazy(() => import('./labs/L14AcPower')),
    '15': lazy(() => import('./labs/L15Coupled')),
    '16': lazy(() => import('./labs/L16Filters')),
    '17': lazy(() => import('./labs/L17Laplace')),
    '18': lazy(() => import('./labs/L18FourierSeries')),
    '19': lazy(() => import('./labs/L19FourierTransform')),
    '20': lazy(() => import('./labs/L20TwoPort')),
  } as Record<string, React.ComponentType>,
  content: import.meta.glob('./content/*.html', { query: '?raw', import: 'default', eager: true }) as Record<
    string,
    string
  >,
}
