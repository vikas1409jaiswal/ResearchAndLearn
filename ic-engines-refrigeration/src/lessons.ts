import { lazy, type Group } from '@shared/CourseApp'
export const groups: Group[] = [
  { name: 'Start', pages: [{ id: 'home', title: 'Overview & roadmap' }] },
  {
    name: 'A · IC engines',
    pages: [{ id: '01', title: '01 · Engine performance', sub: 'IP, BP, FP, Willans line' }],
  },
  {
    name: 'B · Refrigeration & AC',
    pages: [
      { id: '02', title: '02 · Air refrigeration', sub: 'reversed Brayton, COP' },
      { id: '03', title: '03 · Psychrometrics', sub: 'dew point, cooling coil' },
    ],
  },
  {
    name: 'C · Textbook extras (Heywood)',
    pages: [
      { id: '05', title: '05 · Fuel–air mixtures', sub: 'stoichiometry, products' },
      { id: '06', title: '06 · Engine cycles', sub: 'Otto, Diesel, dual' },
      { id: '07', title: '07 · Gas exchange', sub: 'volumetric efficiency' },
      { id: '08', title: '08 · SI combustion', sub: 'pressure trace, MBT' },
      { id: '09', title: '09 · Knock', sub: 'Livengood–Wu' },
      { id: '10', title: '10 · Emissions', sub: 'Zeldovich NO, catalyst' },
      { id: '11', title: '11 · Heat transfer', sub: 'Woschni' },
      { id: '12', title: '12 · Friction', sub: 'fmep, ηm' },
      { id: '13', title: '13 · Turbocharging', sub: 'boost, intercooler' },
    ],
  },
  { name: 'D · Test yourself', pages: [{ id: '04', title: 'Concept quiz', sub: '26 questions · progress' }] },
]
export const cfg = {
  title: 'IC Engines & Refrigeration',
  subtitle: 'NPTEL · IC Engines, Refrigeration and Air Conditioning',
  branch: 'Mechanical',
  groups,
  labs: {
    '01': lazy(() => import('./labs/L01Engine')),
    '02': lazy(() => import('./labs/L02AirRefrig')),
    '03': lazy(() => import('./labs/L03Psychro')),
    '04': lazy(() => import('./labs/L04Quiz')),
    '05': lazy(() => import('./labs/L05Mixture')),
    '06': lazy(() => import('./labs/L06Cycles')),
    '07': lazy(() => import('./labs/L07GasExchange')),
    '08': lazy(() => import('./labs/L08SICombustion')),
    '09': lazy(() => import('./labs/L09Knock')),
    '10': lazy(() => import('./labs/L10NOx')),
    '11': lazy(() => import('./labs/L11Woschni')),
    '12': lazy(() => import('./labs/L12Friction')),
    '13': lazy(() => import('./labs/L13Boost')),
  } as Record<string, React.ComponentType>,
  content: import.meta.glob('./content/*.html', { query: '?raw', import: 'default', eager: true }) as Record<
    string,
    string
  >,
}
