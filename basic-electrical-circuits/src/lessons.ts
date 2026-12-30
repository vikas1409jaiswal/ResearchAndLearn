import { lazy, type Group } from '@shared/CourseApp'

export const groups: Group[] = [
  { name: 'Start', pages: [{ id: 'home', title: 'Overview & roadmap' }] },
  {
    name: 'A · Resistive circuits',
    pages: [
      { id: '01', title: 'Ohm & Kirchhoff', sub: 'series, parallel, dividers' },
      { id: '12', title: 'Wheatstone bridge & Δ–Y', sub: 'A&S Ch.2' },
      { id: '02', title: 'Nodal analysis', sub: 'KCL with a solver' },
      { id: '10', title: 'Mesh analysis', sub: 'A&S Ch.3' },
      { id: '11', title: 'Superposition & source transformation', sub: 'A&S Ch.4' },
      { id: '03', title: 'Thevenin & max power', sub: 'equivalent circuits' },
      { id: '07', title: 'Op-amp circuits', sub: 'gain & saturation' },
    ],
  },
  {
    name: 'B · Transients',
    pages: [
      { id: '13', title: 'Capacitors & inductors', sub: 'A&S Ch.6 · energy' },
      { id: '04', title: 'RC & RL transients', sub: 'time constant playground' },
      { id: '05', title: 'Second-order RLC', sub: 'damping & poles' },
    ],
  },
  {
    name: 'C · Sinusoidal steady state',
    pages: [
      { id: '06', title: 'AC, phasors & resonance', sub: 'impedance explorer' },
      { id: '14', title: 'AC power', sub: 'A&S Ch.11 · P, Q, S, pf' },
      { id: '09', title: 'Three-phase systems', sub: 'star, delta, power' },
      { id: '15', title: 'Coupled circuits & transformer', sub: 'A&S Ch.13' },
    ],
  },
  {
    name: 'D · Transform methods',
    pages: [
      { id: '16', title: 'Frequency response & filters', sub: 'A&S Ch.14 · Bode' },
      { id: '17', title: 'Laplace analysis', sub: 'A&S Ch.15–16 · s-domain' },
      { id: '18', title: 'Fourier series', sub: 'A&S Ch.17 · harmonics, THD' },
      { id: '19', title: 'Fourier transform', sub: 'A&S Ch.18 · sinc spectrum' },
      { id: '20', title: 'Two-port networks', sub: 'A&S Ch.19 · z, y, h, ABCD' },
    ],
  },
  { name: 'Test yourself', pages: [{ id: '08', title: 'Concept quiz', sub: '31 questions · progress' }] },
]
export const cfg = {
  slug: 'basic-electrical-circuits',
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
  content: import.meta.glob('./content/*.html', { query: '?raw', import: 'default' }) as Record<
    string,
    () => Promise<string>
  >,
}
