import { lazy, type Group } from '@shared/CourseApp'
export const groups: Group[] = [
  { name: 'Start', pages: [{ id: 'home', title: 'Overview & roadmap' }] },
  { name: 'A · First law', pages: [{ id: '01', title: '01 · Ideal-gas processes', sub: 'P–V diagram, Q = ΔU + W' }] },
  { name: 'B · Cycles', pages: [{ id: '02', title: '02 · Heat-engine cycles', sub: 'Otto, Diesel, Brayton, Carnot' }, { id: '03', title: '03 · Rankine steam cycle', sub: 'T–s diagram, superheat' }] },
  { name: 'C · Textbook extras (Çengel · Nag · Turns)', pages: [
    { id: '05', title: '05 · Second law & lost work', sub: 'entropy generation, T₀·Sgen' },
    { id: '06', title: '06 · Refrigeration cycle', sub: 'P–h diagram, COP' },
    { id: '07', title: '07 · Real gas: van der Waals', sub: 'Maxwell construction, Z' },
    { id: '08', title: '08 · Combustion & flame temperature', sub: 'AFR, adiabatic Tad' },
    { id: '09', title: '09 · Reheat & regeneration', sub: 'open feed-water heater' } ] },
  { name: 'D · Test yourself', pages: [{ id: '04', title: 'Concept quiz', sub: '12 questions · progress' }] },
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
    '04': lazy(() => import('./labs/L04Quiz')),
  } as Record<string, React.ComponentType>,
  content: import.meta.glob('./content/*.html', { query: '?raw', import: 'default', eager: true }) as Record<string, string>,
}
