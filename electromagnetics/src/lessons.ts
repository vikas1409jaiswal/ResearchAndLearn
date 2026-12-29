import { lazy, type Group } from '@shared/CourseApp'
export const groups: Group[] = [
  { name: 'Start', pages: [{ id: 'home', title: 'Overview & roadmap' }] },
  {
    name: 'A · Static fields',
    pages: [{ id: '01', title: '01 · Point charges', sub: 'field, potential, dipole' }],
  },
  {
    name: 'B · Waves',
    pages: [
      { id: '02', title: '02 · Transmission line', sub: 'reflection, VSWR' },
      { id: '03', title: '03 · Skin effect', sub: 'wave in a conductor' },
    ],
  },
  {
    name: 'C · Textbook extras (Hayt & Buck)',
    pages: [
      { id: '05', title: '05 · Gauss’s law', sub: 'charged sphere' },
      { id: '06', title: '06 · Layered dielectrics', sub: 'capacitance, boundary' },
      { id: '07', title: '07 · Laplace’s equation', sub: 'relaxation on a grid' },
      { id: '08', title: '08 · Biot–Savart', sub: 'loop, Helmholtz pair' },
      { id: '09', title: '09 · Magnetic circuit', sub: 'air gap' },
      { id: '10', title: '10 · Faraday’s law', sub: 'rotating coil' },
      { id: '11', title: '11 · Plane waves', sub: 'lossy media' },
      { id: '12', title: '12 · Reflection', sub: 'Fresnel, Brewster' },
      { id: '13', title: '13 · Waveguide', sub: 'cutoff, velocities' },
      { id: '14', title: '14 · Antennas', sub: 'dipole, Friis' },
    ],
  },
  { name: 'D · Test yourself', pages: [{ id: '04', title: 'Concept quiz', sub: '27 questions · progress' }] },
]
export const cfg = {
  title: 'Electromagnetic Fields',
  subtitle: 'NPTEL · Electromagnetic Field Theory (IIT Kharagpur / IIT Bombay)',
  branch: 'Electrical',
  groups,
  labs: {
    '01': lazy(() => import('./labs/L01Charges')),
    '02': lazy(() => import('./labs/L02TLine')),
    '03': lazy(() => import('./labs/L03Skin')),
    '04': lazy(() => import('./labs/L04Quiz')),
    '05': lazy(() => import('./labs/L05Gauss')),
    '06': lazy(() => import('./labs/L06Dielectric')),
    '07': lazy(() => import('./labs/L07Laplace')),
    '08': lazy(() => import('./labs/L08Helmholtz')),
    '09': lazy(() => import('./labs/L09MagCircuit')),
    '10': lazy(() => import('./labs/L10Faraday')),
    '11': lazy(() => import('./labs/L11Wave')),
    '12': lazy(() => import('./labs/L12Fresnel')),
    '13': lazy(() => import('./labs/L13Waveguide')),
    '14': lazy(() => import('./labs/L14Dipole')),
  } as Record<string, React.ComponentType>,
  content: import.meta.glob('./content/*.html', { query: '?raw', import: 'default', eager: true }) as Record<
    string,
    string
  >,
}
