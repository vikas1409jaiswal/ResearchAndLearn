// Reads an answer such as "1.5 kN" or "2 W/(m²·K)" and compares units by their dimensions.

/** Powers of metre, kilogram, second and kelvin. */
export type Dimensions = [number, number, number, number]

export interface Unit {
  /** Multiply a value in this unit by it to get SI */
  factor: number
  dimensions: Dimensions
  /** The unit is degrees Celsius alone, so a temperature read in it is shifted from kelvin */
  celsius: boolean
}

const NONE: Dimensions = [0, 0, 0, 0]
const LENGTH: Dimensions = [1, 0, 0, 0]
const MASS: Dimensions = [0, 1, 0, 0]
const TIME: Dimensions = [0, 0, 1, 0]
const TEMPERATURE: Dimensions = [0, 0, 0, 1]
const FORCE: Dimensions = [1, 1, -2, 0]
const ENERGY: Dimensions = [2, 1, -2, 0]
const POWER: Dimensions = [2, 1, -3, 0]
const PRESSURE: Dimensions = [-1, 1, -2, 0]
const VOLUME: Dimensions = [3, 0, 0, 0]

// Every accepted spelling is written out, so that "mK" reads as metre kelvin and never as millikelvin
const UNITS: Record<string, [number, Dimensions]> = {
  m: [1, LENGTH],
  mm: [1e-3, LENGTH],
  cm: [1e-2, LENGTH],
  µm: [1e-6, LENGTH],
  um: [1e-6, LENGTH],
  km: [1e3, LENGTH],
  kg: [1, MASS],
  g: [1e-3, MASS],
  s: [1, TIME],
  ms: [1e-3, TIME],
  min: [60, TIME],
  h: [3600, TIME],
  hr: [3600, TIME],
  K: [1, TEMPERATURE],
  '°C': [1, TEMPERATURE],
  degC: [1, TEMPERATURE],
  C: [1, TEMPERATURE],
  N: [1, FORCE],
  kN: [1e3, FORCE],
  J: [1, ENERGY],
  kJ: [1e3, ENERGY],
  MJ: [1e6, ENERGY],
  W: [1, POWER],
  mW: [1e-3, POWER],
  kW: [1e3, POWER],
  MW: [1e6, POWER],
  Pa: [1, PRESSURE],
  kPa: [1e3, PRESSURE],
  MPa: [1e6, PRESSURE],
  L: [1e-3, VOLUME],
  '%': [0.01, NONE],
}
const NAMES = Object.keys(UNITS).sort((a, b) => b.length - a.length)
const CELSIUS = ['°C', 'degC', 'C']
const SUPERSCRIPTS = '⁰¹²³⁴⁵⁶⁷⁸⁹'

/** "m²·K" or "s^-1" in plain form: m^2·K. */
const plain = (text: string) =>
  text
    .replace(/[⁻]?[⁰¹²³⁴⁵⁶⁷⁸⁹]+/g, (power) => {
      const digits = [...power.replace('⁻', '')].map((d) => SUPERSCRIPTS.indexOf(d)).join('')
      return `^${power.startsWith('⁻') ? '-' : ''}${digits}`
    })
    .replaceAll('−', '-')
    .replaceAll('μ', 'µ')

const MAX_PIECE = 12

/** The unit names written together in `word`, such as "mK", or nothing when it cannot be read. */
function split(word: string): string[] | null {
  // hasOwn: "constructor" is not a unit
  if (Object.hasOwn(UNITS, word)) return [word]
  for (const name of NAMES) {
    if (!word.startsWith(name)) continue
    const rest = split(word.slice(name.length))
    if (rest) return [name, ...rest]
  }
  return null
}

/** Everything after the first "/" is the denominator, as in W/m²·K. */
export function parseUnit(text: string): Unit | null {
  const source = plain(text).replace(/[()]/g, ' ').trim()
  let factor = 1
  const dimensions: Dimensions = [0, 0, 0, 0]
  const used: { name: string; power: number }[] = []
  const slash = source.indexOf('/')
  const sides = slash < 0 ? [source] : [source.slice(0, slash), source.slice(slash + 1).replaceAll('/', ' ')]
  for (const [side, part] of sides.entries()) {
    const words = part.split(/[\s·⋅*.×]+/).filter(Boolean)
    // "/s" has nothing above the line; "W/" has nothing below it
    if (!words.length && (side === 1 || slash < 0) && source) return null
    for (const word of words) {
      if (word === '1') continue
      // A digit may stand for a power without ^: m2
      const pieces = word.match(/[^\d^-]+(\^?-?\d+)?/g)
      if (!pieces || pieces.join('') !== word) return null
      for (const piece of pieces) {
        // No unit is written longer, and trying every split of a long word would freeze the page
        if (piece.length > MAX_PIECE) return null
        const [, letters, exponent] = piece.match(/^([^\d^-]+)(?:\^?(-?\d+))?$/) ?? []
        const names = letters ? split(letters) : null
        if (!names) return null
        names.forEach((name, i) => {
          const power = (side ? -1 : 1) * (i === names.length - 1 ? Number(exponent ?? 1) : 1)
          const [scale, base] = UNITS[name]
          factor *= scale ** power
          base.forEach((b, d) => (dimensions[d] += b * power))
          used.push({ name, power })
        })
      }
    }
  }
  const celsius = used.length === 1 && used[0].power === 1 && CELSIUS.includes(used[0].name)
  return { factor, dimensions, celsius }
}

export type Unreadable = 'number' | 'unit-missing' | 'unit-unknown' | 'dimension'

/**
 * The typed answer in SI units, or why it cannot be marked. `expected` is the unit of the right answer; a
 * `difference` of temperatures is not shifted by 273.15.
 */
export function readAnswer(
  text: string,
  expected: string,
  difference = false,
): { value: number } | { problem: Unreadable } {
  // "4.35 × 10⁸" is 4.35e8
  const match = plain(text.trim())
    .replace(/^([+-]?[\d.]+)\s*[×x*]\s*10\^?([+-]?\d+)/, '$1e$2')
    .match(/^([+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:[eE][+-]?\d+)?)(?![\d,])\s*(.*)$/)
  if (!match) return { problem: 'number' }
  const [, number, typed] = match
  const want = parseUnit(expected)
  if (!want) throw new Error(`unknown unit "${expected}"`)
  const unit = parseUnit(typed)
  if (!unit) return { problem: 'unit-unknown' }
  const dimensionless = want.dimensions.every((d) => d === 0)
  if (!typed && !dimensionless) return { problem: 'unit-missing' }
  if (unit.dimensions.some((d, i) => d !== want.dimensions[i])) return { problem: 'dimension' }
  const value = Number(number) * unit.factor
  return { value: unit.celsius && !difference ? value + 273.15 : value }
}

/** A value given in `unit`, in SI units. */
export function toSI(value: number, unit: string, difference = false): number {
  const u = parseUnit(unit)
  if (!u) throw new Error(`unknown unit "${unit}"`)
  return value * u.factor + (u.celsius && !difference ? 273.15 : 0)
}
