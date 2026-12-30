import { lazy, type Group } from '@shared/CourseApp'
export const groups: Group[] = [
  { name: 'Start', pages: [{ id: 'home', title: 'Overview & roadmap' }] },
  {
    name: 'A · Engine fundamentals',
    pages: [
      { id: '06', title: 'Engine cycles', sub: 'Otto, Diesel, dual' },
      { id: '05', title: 'Fuel–air mixtures', sub: 'stoichiometry, products' },
      { id: '01', title: 'Engine performance', sub: 'IP, BP, FP, Willans line' },
      { id: '07', title: 'Gas exchange', sub: 'volumetric efficiency' },
      { id: '13', title: 'Turbocharging', sub: 'boost, intercooler' },
    ],
  },
  {
    name: 'B · Combustion and losses',
    pages: [
      { id: '08', title: 'SI combustion', sub: 'pressure trace, MBT' },
      { id: '09', title: 'Knock', sub: 'Livengood–Wu' },
      { id: '10', title: 'Emissions', sub: 'Zeldovich NO, catalyst' },
      { id: '11', title: 'Heat transfer', sub: 'Woschni' },
      { id: '12', title: 'Friction', sub: 'fmep, ηm' },
    ],
  },
  {
    name: 'C · Refrigeration and air conditioning',
    pages: [
      { id: '02', title: 'Air refrigeration', sub: 'reversed Brayton, COP' },
      { id: '03', title: 'Psychrometrics', sub: 'dew point, cooling coil' },
    ],
  },
  { name: 'Test yourself', pages: [{ id: '04', title: 'Concept quiz', sub: '26 questions · progress' }] },
]
export const cfg = {
  slug: 'ic-engines-refrigeration',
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
  content: import.meta.glob('./content/*.html', { query: '?raw', import: 'default' }) as Record<
    string,
    () => Promise<string>
  >,
}
