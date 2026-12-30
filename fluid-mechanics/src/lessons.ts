import { lazy, type Group } from '@shared/CourseApp'

export const groups: Group[] = [
  { name: 'Start', pages: [{ id: 'home', title: 'Overview & roadmap' }] },
  {
    name: 'A · Fluids at rest',
    pages: [
      { id: '01', title: 'Properties & viscosity', sub: 'Couette flow playground', standard: 1 },
      { id: '22', title: 'Surface tension & capillarity', sub: 'White Ch.1', standard: 1 },
      { id: '02', title: 'Fluid statics', sub: 'hydrostatic force on a gate', standard: 1 },
      { id: '23', title: 'Curved-surface forces', sub: 'White Ch.2', standard: 1 },
      { id: '03', title: 'Buoyancy & stability', sub: 'floating box · GZ curve', standard: 1 },
      {
        id: '24',
        title: 'Rigid-body motion of fluids',
        sub: 'accelerating tank · spinning bucket',
        standard: 1,
      },
    ],
  },
  {
    name: 'B · Equations of motion',
    pages: [
      { id: '04', title: 'Kinematics & potential flow', sub: 'cylinder with lift', standard: 1 },
      { id: '25', title: 'Reynolds transport theorem', sub: 'system and control volume', standard: 1 },
      { id: '05', title: 'Bernoulli & energy', sub: 'Torricelli · Venturi', standard: 1 },
      { id: '06', title: 'Momentum equation', sub: 'jets, vanes, Pelton wheel', standard: 1 },
      { id: '26', title: 'Navier–Stokes equations', sub: 'stresses on an element', standard: 1 },
      {
        id: '15',
        title: 'Exact Navier–Stokes solutions',
        sub: 'White Ch.4 · Couette–Poiseuille',
        standard: 1,
      },
      { id: '16', title: 'Stream function & superposition', sub: 'White Ch.4/8 · Rankine oval', standard: 1 },
      {
        id: '14',
        title: 'Dimensional analysis & similarity',
        sub: 'White Ch.5 · model testing',
        standard: 1,
      },
    ],
  },
  {
    name: 'C · Viscous flow',
    pages: [
      { id: '07', title: 'Pipe flow & losses', sub: 'Reynolds · Moody', standard: 1 },
      { id: '19', title: 'Parallel pipes', sub: 'White Ch.6 · flow split', standard: 1 },
      { id: '09', title: 'Boundary layer', sub: 'Blasius, transition, skin friction', standard: 1 },
      { id: '27', title: 'Turbulence', sub: 'averaging · mixing length', standard: 1 },
      { id: '10', title: 'Drag on a sphere', sub: 'Cd–Re curve, terminal velocity', standard: 1 },
      { id: '11', title: 'Airfoil lift', sub: 'Joukowski, Kutta condition', standard: 1 },
    ],
  },
  {
    name: 'D · Compressible flow, channels and machines',
    pages: [
      { id: '12', title: 'Compressible nozzle', sub: 'choking, normal shocks', standard: 1 },
      { id: '20', title: 'Oblique shocks', sub: 'White Ch.9 · θ–β–M', standard: 1 },
      { id: '21', title: 'Uniform channel flow (Manning)', sub: 'White Ch.10', standard: 1 },
      { id: '13', title: 'Open channel & hydraulic jump', sub: 'specific energy, Froude', standard: 1 },
      { id: '17', title: 'Turbomachinery: Euler head', sub: 'White Ch.11 · velocity triangles', standard: 1 },
      { id: '18', title: 'Pump & system curves', sub: 'White Ch.11 · affinity laws', standard: 1 },
    ],
  },
  { name: 'Test yourself', pages: [{ id: '08', title: 'Concept quiz', sub: '79 questions · progress' }] },
]
export const cfg = {
  slug: 'fluid-mechanics',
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
    '24': lazy(() => import('./labs/L24RigidBody')),
    '25': lazy(() => import('./labs/L25Transport')),
    '26': lazy(() => import('./labs/L26NavierStokes')),
    '27': lazy(() => import('./labs/L27Turbulence')),
    '08': lazy(() => import('./labs/L08Quiz')),
  } as Record<string, React.ComponentType>,
  content: import.meta.glob('./content/*.html', { query: '?raw', import: 'default' }) as Record<
    string,
    () => Promise<string>
  >,
}
