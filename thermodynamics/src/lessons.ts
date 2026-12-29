import { lazy, type Group } from '@shared/CourseApp'
export const groups: Group[] = [
  { name: 'Start', pages: [{ id: 'home', title: 'Overview & roadmap' }] },
  {
    name: 'A · First law',
    pages: [{ id: '01', title: '01 · Ideal-gas processes', sub: 'P–V diagram, Q = ΔU + W' }],
  },
  {
    name: 'B · Cycles',
    pages: [
      { id: '02', title: '02 · Heat-engine cycles', sub: 'Otto, Diesel, Brayton, Carnot' },
      { id: '03', title: '03 · Rankine steam cycle', sub: 'T–s diagram, superheat' },
    ],
  },
  {
    name: 'C · Textbook extras (Çengel · Nag · Turns)',
    pages: [
      { id: '05', title: '05 · Second law & lost work', sub: 'entropy generation, T₀·Sgen' },
      { id: '06', title: '06 · Refrigeration cycle', sub: 'P–h diagram, COP' },
      { id: '07', title: '07 · Real gas: van der Waals', sub: 'Maxwell construction, Z' },
      { id: '08', title: '08 · Combustion & flame temperature', sub: 'AFR, adiabatic Tad' },
      { id: '09', title: '09 · Reheat & regeneration', sub: 'open feed-water heater' },
    ],
  },
  {
    name: 'D · Textbook extras (Moran & Shapiro)',
    pages: [
      { id: '10', title: '10 · Phase change & quality', sub: 'T–h plateau, x, v' },
      { id: '15', title: '11 · Filling a rigid tank', sub: 'transient control volume' },
      { id: '11', title: '12 · Nozzle & choking', sub: 'A/A*, shocks, back pressure' },
      { id: '12', title: '13 · Isentropic efficiency', sub: 'turbine / compressor T–s' },
      { id: '17', title: '14 · Chemical equilibrium', sub: 'Kp, Le Chatelier, van’t Hoff' },
      { id: '16', title: '15 · Ideal-gas mixtures', sub: 'Dalton, mixing entropy' },
      { id: '14', title: '16 · Psychrometrics', sub: 'dew point, wet bulb, coil' },
      { id: '13', title: '17 · Joule–Thomson throttling', sub: 'inversion curve' },
      { id: '18', title: '18 · Turbojet engine', sub: 'thrust, TSFC, η_p' },
    ],
  },
  { name: 'E · Test yourself', pages: [{ id: '04', title: 'Concept quiz', sub: '25 questions · progress' }] },
]
export const cfg = {
  title: 'Thermodynamics',
  subtitle: 'NPTEL · Basic Thermodynamics (e.g. IIT Kharagpur / IISc)',
  branch: 'Mechanical',
  groups,
  labs: {
    '01': lazy(() => import('./labs/L01IdealGas')),
    '02': lazy(() => import('./labs/L02Cycles')),
    '03': lazy(() => import('./labs/L03Rankine')),
    '05': lazy(() => import('./labs/L05SecondLaw')),
    '06': lazy(() => import('./labs/L06Refrigeration')),
    '07': lazy(() => import('./labs/L07VanDerWaals')),
    '08': lazy(() => import('./labs/L08Combustion')),
    '09': lazy(() => import('./labs/L09ReheatRegen')),
    '10': lazy(() => import('./labs/L10Phase')),
    '11': lazy(() => import('./labs/L11Nozzle')),
    '12': lazy(() => import('./labs/L12Isentropic')),
    '13': lazy(() => import('./labs/L13JouleThomson')),
    '14': lazy(() => import('./labs/L14Psychro')),
    '15': lazy(() => import('./labs/L15TankFill')),
    '16': lazy(() => import('./labs/L16Mixtures')),
    '17': lazy(() => import('./labs/L17Equilibrium')),
    '18': lazy(() => import('./labs/L18Turbojet')),
    '04': lazy(() => import('./labs/L04Quiz')),
  } as Record<string, React.ComponentType>,
  content: import.meta.glob('./content/*.html', { query: '?raw', import: 'default', eager: true }) as Record<
    string,
    string
  >,
}
