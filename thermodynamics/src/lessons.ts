import { lazy, type Group } from '@shared/CourseApp'
export const groups: Group[] = [
  { name: 'Start', pages: [{ id: 'home', title: 'Overview & roadmap' }] },
  {
    name: 'A · Properties and the first law',
    pages: [
      { id: '10', title: 'Phase change & quality', sub: 'T–h plateau, x, v', standard: 1 },
      { id: '01', title: 'Ideal-gas processes', sub: 'P–V diagram, Q = ΔU + W', standard: 1 },
      { id: '07', title: 'Real gas: van der Waals', sub: 'Maxwell construction, Z', standard: 1 },
      {
        id: '19',
        title: 'First law for control volumes',
        sub: 'nozzle, turbine, throttle, mixer',
        standard: 1,
      },
      { id: '15', title: 'Filling a rigid tank', sub: 'transient control volume', standard: 1 },
    ],
  },
  {
    name: 'B · The second law',
    pages: [
      {
        id: '20',
        title: 'Carnot’s theorem and absolute temperature',
        sub: 'reversible engines',
        standard: 1,
      },
      { id: '05', title: 'Second law & lost work', sub: 'entropy generation, T₀·Sgen', standard: 1 },
      { id: '21', title: 'Exergy', sub: 'work potential, plant balance', standard: 1 },
      { id: '11', title: 'Nozzle & choking', sub: 'A/A*, shocks, back pressure', standard: 1 },
      { id: '12', title: 'Isentropic efficiency', sub: 'turbine / compressor T–s', standard: 1 },
    ],
  },
  {
    name: 'C · Cycles',
    pages: [
      { id: '02', title: 'Heat-engine cycles', sub: 'Otto, Diesel, Brayton', standard: 1 },
      { id: '03', title: 'Rankine steam cycle', sub: 'T–s diagram, superheat', standard: 1 },
      { id: '09', title: 'Reheat & regeneration', sub: 'open feed-water heater', standard: 1 },
      { id: '18', title: 'Turbojet engine', sub: 'thrust, TSFC, η_p', standard: 1 },
      { id: '06', title: 'Refrigeration cycle', sub: 'P–h diagram, COP', standard: 1 },
    ],
  },
  {
    name: 'D · Relations, mixtures and reactions',
    pages: [
      { id: '22', title: 'Maxwell relations', sub: 'exact differentials, Clapeyron', standard: 1 },
      { id: '13', title: 'Joule–Thomson throttling', sub: 'inversion curve', standard: 1 },
      { id: '16', title: 'Ideal-gas mixtures', sub: 'Dalton, mixing entropy', standard: 1 },
      { id: '14', title: 'Psychrometrics', sub: 'dew point, wet bulb, coil', standard: 1 },
      { id: '08', title: 'Combustion & flame temperature', sub: 'AFR, adiabatic Tad', standard: 1 },
      { id: '17', title: 'Chemical equilibrium', sub: 'Gibbs minimum, Kp, van’t Hoff', standard: 1 },
    ],
  },
  { name: 'Test yourself', pages: [{ id: '04', title: 'Concept quiz', sub: '63 questions · progress' }] },
]
export const cfg = {
  slug: 'thermodynamics',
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
    '19': lazy(() => import('./labs/L19Devices')),
    '20': lazy(() => import('./labs/L20Carnot')),
    '21': lazy(() => import('./labs/L21Exergy')),
    '22': lazy(() => import('./labs/L22Maxwell')),
    '04': lazy(() => import('./labs/L04Quiz')),
  } as Record<string, React.ComponentType>,
  content: import.meta.glob('./content/*.html', { query: '?raw', import: 'default' }) as Record<
    string,
    () => Promise<string>
  >,
}
