import { lazy, type Group } from '@shared/CourseApp'
export const groups: Group[] = [
  { name: 'Start', pages: [{ id: 'home', title: 'Overview & roadmap' }] },
  {
    name: 'A · Machining',
    pages: [
      { id: '01', title: '01 · Metal cutting', sub: "Merchant's force circle" },
      { id: '02', title: '02 · Tool life & economics', sub: 'Taylor, optimum speed' },
    ],
  },
  {
    name: 'B · Casting',
    pages: [{ id: '03', title: '03 · Solidification', sub: "Chvorinov's rule, risers" }],
  },
  {
    name: 'C · Textbook extras (Groover)',
    pages: [
      { id: '05', title: '05 · Deep drawing', sub: 'DR, punch force' },
      { id: '06', title: '06 · Flat rolling', sub: 'draft, force' },
      { id: '07', title: '07 · Wire drawing', sub: 'draw stress' },
      { id: '08', title: '08 · Forging', sub: 'friction hill' },
      { id: '09', title: '09 · Weld heat input', sub: 'HAZ' },
      { id: '10', title: '10 · Injection moulding', sub: 'cooling time' },
      { id: '11', title: '11 · Milling', sub: 'feed, MRR, power' },
      { id: '12', title: '12 · Process capability', sub: 'Cp, Cpk' },
    ],
  },
  { name: 'D · Test yourself', pages: [{ id: '04', title: 'Concept quiz', sub: '25 questions · progress' }] },
]
export const cfg = {
  title: 'Manufacturing Processes',
  subtitle: 'NPTEL · Manufacturing Processes (IIT Kharagpur / IIT Madras)',
  branch: 'Mechanical',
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
  content: import.meta.glob('./content/*.html', { query: '?raw', import: 'default', eager: true }) as Record<
    string,
    string
  >,
}
