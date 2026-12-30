import { lazy, type Group } from '@shared/CourseApp'
export const groups: Group[] = [
  { name: 'Start', pages: [{ id: 'home', title: 'Overview & roadmap' }] },
  {
    name: 'A · Electrostatics',
    pages: [
      { id: '01', title: 'Point charges', sub: 'field, potential, dipole' },
      { id: '05', title: 'Gauss’s law', sub: 'charged sphere' },
      { id: '06', title: 'Layered dielectrics', sub: 'capacitance, boundary' },
      { id: '07', title: 'Laplace’s equation', sub: 'relaxation on a grid' },
    ],
  },
  {
    name: 'B · Magnetostatics and induction',
    pages: [
      { id: '08', title: 'Biot–Savart', sub: 'loop, Helmholtz pair' },
      { id: '09', title: 'Magnetic circuit', sub: 'air gap' },
      { id: '10', title: 'Faraday’s law', sub: 'rotating coil' },
    ],
  },
  {
    name: 'C · Waves',
    pages: [
      { id: '11', title: 'Plane waves', sub: 'lossy media' },
      { id: '03', title: 'Skin effect', sub: 'wave in a conductor' },
      { id: '12', title: 'Reflection', sub: 'Fresnel, Brewster' },
    ],
  },
  {
    name: 'D · Guided waves and radiation',
    pages: [
      { id: '02', title: 'Transmission line', sub: 'reflection, VSWR' },
      { id: '13', title: 'Waveguide', sub: 'cutoff, velocities' },
      { id: '14', title: 'Antennas', sub: 'dipole, Friis' },
    ],
  },
  { name: 'Test yourself', pages: [{ id: '04', title: 'Concept quiz', sub: '27 questions · progress' }] },
]
export const cfg = {
  slug: 'electromagnetics',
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
  content: import.meta.glob('./content/*.html', { query: '?raw', import: 'default' }) as Record<
    string,
    () => Promise<string>
  >,
}
