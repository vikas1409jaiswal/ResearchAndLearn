import { lazy, type Group } from '@shared/CourseApp'

export const groups: Group[] = [
  { name: 'Start', pages: [{ id: 'home', title: 'Overview & roadmap' }] },
  {
    name: 'A · Fluid basics',
    pages: [
      { id: '01', title: '01 · Properties & viscosity', sub: 'Couette flow playground' },
      { id: '02', title: '02 · Fluid statics', sub: 'hydrostatic force on a gate' },
      { id: '03', title: '03 · Buoyancy & stability', sub: 'floating box · GZ curve' },
    ],
  },
  {
    name: 'B · Fluid in motion',
    pages: [
      { id: '04', title: '04 · Kinematics & potential flow', sub: 'cylinder with lift' },
      { id: '05', title: '05 · Bernoulli & energy', sub: 'Torricelli · Venturi' },
      { id: '06', title: '06 · Momentum equation', sub: 'jets, vanes, Pelton wheel' },
      { id: '07', title: '07 · Pipe flow & losses', sub: 'Reynolds · Moody' },
    ],
  },
  {
    name: 'C · Textbook extras (White · Çengel · Chow)',
    pages: [
      { id: '09', title: '09 · Boundary layer', sub: 'Blasius, transition, skin friction' },
      { id: '10', title: '10 · Drag on a sphere', sub: 'Cd–Re curve, terminal velocity' },
      { id: '11', title: '11 · Airfoil lift', sub: 'Joukowski, Kutta condition' },
      { id: '12', title: '12 · Compressible nozzle', sub: 'choking, normal shocks' },
      { id: '13', title: '13 · Open channel & hydraulic jump', sub: 'specific energy, Froude' },
      { id: '22', title: '22 · Surface tension & capillarity', sub: 'White Ch.1' },
      { id: '23', title: '23 · Curved-surface forces', sub: 'White Ch.2' },
      { id: '15', title: '15 · Exact Navier–Stokes solutions', sub: 'White Ch.4 · Couette–Poiseuille' },
      { id: '16', title: '16 · Stream function & superposition', sub: 'White Ch.4/8 · Rankine oval' },
      { id: '14', title: '14 · Dimensional analysis & similarity', sub: 'White Ch.5 · model testing' },
      { id: '19', title: '19 · Parallel pipes', sub: 'White Ch.6 · flow split' },
      { id: '20', title: '20 · Oblique shocks', sub: 'White Ch.9 · θ–β–M' },
      { id: '21', title: '21 · Uniform channel flow (Manning)', sub: 'White Ch.10' },
      { id: '17', title: '17 · Turbomachinery: Euler head', sub: 'White Ch.11 · velocity triangles' },
      { id: '18', title: '18 · Pump & system curves', sub: 'White Ch.11 · affinity laws' },
    ],
  },
  { name: 'D · Test yourself', pages: [{ id: '08', title: 'Concept quiz', sub: '27 questions · progress' }] },
]
export const cfg = {
  title: 'Fluid Mechanics',
  subtitle: 'NPTEL · Fluid Mechanics (IIT Kharagpur)',
  branch: 'Mechanical',
  groups,
  labs: {
    '01': lazy(() => import('./labs/L01Viscosity')),
    '02': lazy(() => import('./labs/L02Hydrostatics')),
    '03': lazy(() => import('./labs/L03Buoyancy')),
    '04': lazy(() => import('./labs/L04Flow')),
    '05': lazy(() => import('./labs/L05Bernoulli')),
    '06': lazy(() => import('./labs/L06Momentum')),
    '07': lazy(() => import('./labs/L07Pipe')),
    '09': lazy(() => import('./labs/L09BoundaryLayer')),
    '10': lazy(() => import('./labs/L10Drag')),
    '11': lazy(() => import('./labs/L11Airfoil')),
    '12': lazy(() => import('./labs/L12Nozzle')),
    '13': lazy(() => import('./labs/L13OpenChannel')),
    '14': lazy(() => import('./labs/L14Similarity')),
    '15': lazy(() => import('./labs/L15ExactNS')),
    '16': lazy(() => import('./labs/L16Streamlines')),
    '17': lazy(() => import('./labs/L17Turbomachine')),
    '18': lazy(() => import('./labs/L18PumpSystem')),
    '19': lazy(() => import('./labs/L19PipeNetwork')),
    '20': lazy(() => import('./labs/L20ObliqueShock')),
    '21': lazy(() => import('./labs/L21Manning')),
    '22': lazy(() => import('./labs/L22Capillary')),
    '23': lazy(() => import('./labs/L23CurvedSurface')),
    '08': lazy(() => import('./labs/L08Quiz')),
  } as Record<string, React.ComponentType>,
  content: import.meta.glob('./content/*.html', { query: '?raw', import: 'default', eager: true }) as Record<
    string,
    string
  >,
}
