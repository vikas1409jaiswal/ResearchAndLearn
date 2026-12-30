import { lazy, type Group } from '@shared/CourseApp'
export const groups: Group[] = [
  { name: 'Start', pages: [{ id: 'home', title: 'Overview & roadmap' }] },
  {
    name: 'A · Stress and strain',
    pages: [
      { id: '06', title: 'Tensile test', sub: 'true stress, necking', standard: 1 },
      {
        id: '14',
        title: 'Stress at a point in space',
        sub: "Cauchy's relation, principal stresses",
        standard: 1,
      },
      { id: '01', title: "Mohr's circle", sub: 'plane stress transformation', standard: 1 },
      { id: '15', title: "Generalised Hooke's law", sub: 'G, K and the bounds on ν', standard: 1 },
      { id: '07', title: 'Indeterminate bars', sub: 'compatibility, thermal stress', standard: 1 },
    ],
  },
  {
    name: 'B · Torsion and bending',
    pages: [
      { id: '08', title: 'Torsion of shafts', sub: 'τ = Tr/J, thin tubes', standard: 1 },
      { id: '09', title: 'Bending stress & sections', sub: 'flexure, unsymmetric bending', standard: 1 },
      { id: '10', title: 'Shear in beams', sub: 'τ = VQ/It, shear centre', standard: 1 },
      { id: '02', title: 'Beam bending', sub: 'diagrams, deflection, Macaulay', standard: 1 },
      { id: '16', title: 'Curved beams', sub: 'Winkler–Bach, crane hook', standard: 1 },
    ],
  },
  {
    name: 'C · Failure and energy',
    pages: [
      { id: '11', title: 'Combined loading', sub: 'superposition, kern, yield criteria', standard: 1 },
      { id: '05', title: 'Pressure vessels', sub: 'thin-wall, Lamé', standard: 1 },
      { id: '13', title: 'Stress concentration', sub: 'Kirsch solution, K_t', standard: 1 },
      { id: '12', title: 'Energy methods & impact', sub: 'Castigliano, falling weight', standard: 1 },
      { id: '03', title: 'Column buckling', sub: 'Euler, secant formula', standard: 1 },
      { id: '17', title: 'Plastic bending', sub: 'shape factor, plastic hinge', standard: 1 },
    ],
  },
  { name: 'Test yourself', pages: [{ id: '04', title: 'Concept quiz', sub: '48 questions · progress' }] },
]
export const cfg = {
  slug: 'strength-of-materials',
  groups,
  labs: {
    '01': lazy(() => import('./labs/L01Mohr')),
    '02': lazy(() => import('./labs/L02Beam')),
    '03': lazy(() => import('./labs/L03Column')),
    '04': lazy(() => import('./labs/L04Quiz')),
    '06': lazy(() => import('./labs/L06Tensile')),
    '07': lazy(() => import('./labs/L07Indeterminate')),
    '08': lazy(() => import('./labs/L08Torsion')),
    '09': lazy(() => import('./labs/L09Bending')),
    '10': lazy(() => import('./labs/L10BeamShear')),
    '11': lazy(() => import('./labs/L11Combined')),
    '12': lazy(() => import('./labs/L12Energy')),
    '13': lazy(() => import('./labs/L13StressConc')),
    '14': lazy(() => import('./labs/L14StressPoint')),
    '15': lazy(() => import('./labs/L15Hooke')),
    '16': lazy(() => import('./labs/L16Curved')),
    '17': lazy(() => import('./labs/L17Plastic')),
    '05': lazy(() => import('./labs/L05Pressure')),
  } as Record<string, React.ComponentType>,
  content: import.meta.glob('./content/*.html', { query: '?raw', import: 'default' }) as Record<
    string,
    () => Promise<string>
  >,
}
