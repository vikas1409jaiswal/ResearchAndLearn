import { lazy, type Group } from '@shared/CourseApp'
export const groups: Group[] = [
  { name: 'Start', pages: [{ id: 'home', title: 'Overview & roadmap' }] },
  {
    name: 'A · Statics',
    pages: [
      { id: '07', title: 'Resultant of forces', sub: 'Varignon, wrench', standard: 1 },
      { id: '01', title: 'Equilibrium of a particle', sub: 'Lami, cables in space', standard: 1 },
      { id: '16', title: 'Rigid bodies in space', sub: 'six equations, supports', standard: 1 },
      { id: '06', title: 'Truss analysis', sub: 'joints and sections', standard: 1 },
      { id: '04', title: 'Beams', sub: 'reactions, shear, moment', standard: 1 },
      { id: '02', title: 'Friction', sub: 'cone, tipping, wedges', standard: 1 },
      { id: '09', title: 'Belt friction', sub: 'T₁/T₂ = e^(μβ)', standard: 1 },
      { id: '08', title: 'Centroid & inertia', sub: 'principal axes', standard: 1 },
      { id: '10', title: 'Virtual work', sub: 'energy and stability', standard: 1 },
    ],
  },
  {
    name: 'B · Particle dynamics',
    pages: [
      { id: '03', title: 'Projectile motion', sub: 'envelope, drag, wind', standard: 1 },
      { id: '11', title: 'Curvilinear motion', sub: 'n–t, polar, spherical', standard: 1 },
      { id: '17', title: 'Work, energy and potential', sub: 'conservative forces', standard: 1 },
      { id: '12', title: 'Impact & restitution', sub: 'momentum, energy loss', standard: 1 },
      { id: '18', title: 'Central-force motion', sub: "Kepler's laws", standard: 1 },
    ],
  },
  {
    name: 'C · Rigid-body dynamics',
    pages: [
      { id: '13', title: 'Slider–crank', sub: 'rigid-body kinematics' },
      { id: '14', title: 'Rolling vs sliding', sub: 'plane kinetics' },
      { id: '15', title: 'Vibration', sub: 'free, forced, resonance' },
    ],
  },
  { name: 'Test yourself', pages: [{ id: '05', title: 'Concept quiz', sub: '26 questions · progress' }] },
]
export const cfg = {
  slug: 'engineering-mechanics',
  groups,
  labs: {
    '01': lazy(() => import('./labs/L01Lami')),
    '02': lazy(() => import('./labs/L02Friction')),
    '03': lazy(() => import('./labs/L03Projectile')),
    '04': lazy(() => import('./labs/L04Beam')),
    '05': lazy(() => import('./labs/L05Quiz')),
    '07': lazy(() => import('./labs/L07Resultant')),
    '08': lazy(() => import('./labs/L08Centroid')),
    '09': lazy(() => import('./labs/L09Belt')),
    '10': lazy(() => import('./labs/L10VirtualWork')),
    '11': lazy(() => import('./labs/L11Curvilinear')),
    '12': lazy(() => import('./labs/L12Impact')),
    '13': lazy(() => import('./labs/L13SliderCrank')),
    '14': lazy(() => import('./labs/L14Rolling')),
    '15': lazy(() => import('./labs/L15Vibration')),
    '16': lazy(() => import('./labs/L16Plate')),
    '17': lazy(() => import('./labs/L17Energy')),
    '18': lazy(() => import('./labs/L18Orbit')),
    '06': lazy(() => import('./labs/L06Truss')),
  } as Record<string, React.ComponentType>,
  content: import.meta.glob('./content/*.html', { query: '?raw', import: 'default' }) as Record<
    string,
    () => Promise<string>
  >,
}
