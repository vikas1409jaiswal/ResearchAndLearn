// What a screen reader is told about a control of a lab.

const UNITS: Record<string, string> = {
  '°': 'degrees',
  '°C': 'degrees Celsius',
  '%': 'percent',
  K: 'kelvin',
  m: 'metres',
  mm: 'millimetres',
  cm: 'centimetres',
  µm: 'micrometres',
  s: 'seconds',
  ms: 'milliseconds',
  kg: 'kilograms',
  N: 'newtons',
  kN: 'kilonewtons',
  Pa: 'pascals',
  kPa: 'kilopascals',
  MPa: 'megapascals',
  W: 'watts',
  kW: 'kilowatts',
  V: 'volts',
  A: 'amperes',
  Hz: 'hertz',
  kHz: 'kilohertz',
  'm/s': 'metres per second',
  'rad/s': 'radians per second',
  'N·m': 'newton metres',
  Ω: 'ohms',
  kΩ: 'kilohms',
  MΩ: 'megohms',
  µF: 'microfarads',
  nF: 'nanofarads',
  mH: 'millihenries',
  mA: 'milliamperes',
  mV: 'millivolts',
}

/** "25 degrees Celsius" for 25 and " °C"; a unit that is not listed is read as it is written. */
export function spokenValue(value: string | number, unit: string): string {
  const name = unit.trim()
  return name ? `${value} ${Object.hasOwn(UNITS, name) ? UNITS[name] : name}` : String(value)
}

/** A TeX symbol as plain words, for a control that has no name: "\\theta_1" becomes "theta 1". */
export const spokenSymbol = (tex: string): string =>
  tex
    .replace(/\\(?:mathrm|text|vec|hat|bar|dot|ddot|mathbf|boldsymbol)\b/g, '')
    .replace(/[\\{}$^_]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
