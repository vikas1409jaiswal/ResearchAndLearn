import { lazy, type Group } from '@shared/CourseApp'
export const groups: Group[] = [
  { name: 'Start', pages: [{ id: 'home', title: 'Overview & roadmap' }] },
  {
    name: 'A · Casting and moulding',
    pages: [
      { id: '03', title: 'Solidification', sub: "Chvorinov's rule, risers" },
      { id: '10', title: 'Injection moulding', sub: 'cooling time' },
    ],
  },
  {
    name: 'B · Metal forming',
    pages: [
      { id: '08', title: 'Forging', sub: 'friction hill' },
      { id: '06', title: 'Flat rolling', sub: 'draft, force' },
      { id: '07', title: 'Wire drawing', sub: 'draw stress' },
      { id: '05', title: 'Deep drawing', sub: 'DR, punch force' },
    ],
  },
  {
    name: 'C · Machining',
    pages: [
      { id: '01', title: 'Metal cutting', sub: "Merchant's force circle" },
      { id: '02', title: 'Tool life & economics', sub: 'Taylor, optimum speed' },
      { id: '11', title: 'Milling', sub: 'feed, MRR, power' },
    ],
  },
  {
    name: 'D · Joining, additive and quality',
    pages: [
      { id: '09', title: 'Weld heat input', sub: 'HAZ' },
      { id: '12', title: 'Process capability', sub: 'Cp, Cpk' },
    ],
  },
  { name: 'Test yourself', pages: [{ id: '04', title: 'Concept quiz', sub: '25 questions · progress' }] },
]
export const cfg = {
  slug: 'manufacturing-processes',
  groups,
  labs: {
    '01': lazy(() => import('./labs/L01Cutting')),
    '02': lazy(() => import('./labs/L02ToolLife')),
    '03': lazy(() => import('./labs/L03Casting')),
    '04': lazy(() => import('./labs/L04Quiz')),
    '05': lazy(() => import('./labs/L05Drawing')),
    '06': lazy(() => import('./labs/L06Rolling')),
    '07': lazy(() => import('./labs/L07WireDraw')),
    '08': lazy(() => import('./labs/L08Forging')),
    '09': lazy(() => import('./labs/L09WeldHeat')),
    '10': lazy(() => import('./labs/L10Injection')),
    '11': lazy(() => import('./labs/L11Milling')),
    '12': lazy(() => import('./labs/L12Capability')),
  } as Record<string, React.ComponentType>,
  content: import.meta.glob('./content/*.html', { query: '?raw', import: 'default' }) as Record<
    string,
    () => Promise<string>
  >,
}
