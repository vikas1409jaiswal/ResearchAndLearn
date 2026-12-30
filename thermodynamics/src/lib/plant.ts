import { Tsat, hf, hg, sf, sg, steamT, superheat } from './steam.ts'

export interface Water {
  p: number
  T: number
  h: number
  s: number
  /** Quality; 0 for liquid and 1 for vapour */
  x: number
}

/** Water at pressure p (MPa) with entropy s or enthalpy h, from saturated liquid to superheated steam. */
export function atPressure(p: number, key: 'h' | 's', value: number): Water {
  const Ts = Tsat(p)
  const low = key === 'h' ? hf(Ts) : sf(Ts),
    high = key === 'h' ? hg(Ts) : sg(Ts)
  if (value <= high) {
    const x = (value - low) / (high - low)
    return { p, T: Ts, x, h: hf(Ts) + x * (hg(Ts) - hf(Ts)), s: sf(Ts) + x * (sg(Ts) - sf(Ts)) }
  }
  const T = steamT(p, key, value)
  return { p, T, x: 1, h: superheat(p, T).h, s: superheat(p, T).s }
}

/** Steam leaving a turbine of isentropic efficiency `eta` that expands `from` to the pressure p. */
export function expand(from: Water, p: number, eta: number): Water {
  const ideal = atPressure(p, 's', from.s)
  return atPressure(p, 'h', from.h - eta * (from.h - ideal.h))
}

/** Saturated liquid at p. */
export function liquidAt(p: number): Water {
  const T = Tsat(p)
  return { p, T, h: hf(T), s: sf(T), x: 0 }
}
/** After a reversible pump from `from` to p: w = v Δp, with v = 0.001 m³/kg. */
export function pumped(from: Water, p: number): Water {
  return { ...from, p, h: from.h + p - from.p }
}

/** Turbine inlet at p: superheated to Tt, or saturated vapour when Tt is not above saturation. */
export function boilerExit(p: number, Tt: number): Water {
  const T = Math.max(Tt, Tsat(p))
  return { p, T, x: 1, h: superheat(p, T).h, s: superheat(p, T).s }
}

/** The simple Rankine cycle: states 1 turbine inlet, 2 exhaust, 3 condensate, 4 boiler inlet. */
export function rankine(pb: number, pc: number, Tt: number, eta: number) {
  const one = boilerExit(pb, Tt),
    two = expand(one, pc, eta),
    three = liquidAt(pc),
    // 1 MPa × 0.001 m³/kg = 1 kJ/kg, so the pump adds Δp in MPa
    four = pumped(three, pb)
  const wt = one.h - two.h,
    wp = four.h - three.h,
    qin = one.h - four.h
  return { states: [one, two, three, four], wt, wp, qin, qout: two.h - three.h, eta: (wt - wp) / qin }
}

/** (s, T) along an isobar from saturated liquid at Tfrom to the state at Tto. */
/** The T–s path of exhaust cooling at p from T to saturated vapour; empty for a wet exhaust. */
export function desuperheating(p: number, T: number): [number, number][] {
  const Ts = Tsat(p)
  if (T <= Ts) return []
  const points: [number, number][] = []
  for (let i = 1; i < 20; i++) {
    const t = T - ((T - Ts) * i) / 20
    points.push([superheat(p, t).s, t])
  }
  points.push([sg(Ts), Ts])
  return points
}

export function heating(p: number, Tfrom: number, Tto: number): [number, number][] {
  const Ts = Tsat(p),
    points: [number, number][] = []
  for (let i = 0; i <= 20; i++) {
    const T = Tfrom + ((Ts - Tfrom) * i) / 20
    points.push([sf(T), T])
  }
  points.push([sg(Ts), Ts])
  for (let i = 1; i <= 20 && Tto > Ts; i++) {
    const T = Ts + ((Tto - Ts) * i) / 20
    points.push([superheat(p, T).s, T])
  }
  return points
}

/**
 * Reheat at pm to Tt and one open feed-water heater at pm. States: 1 turbine inlet, 2 high-pressure exhaust,
 * r after reheat, 4 low-pressure exhaust, 5 condensate, 6 after pump 1, 7 heater exit, 8 boiler inlet. y is the
 * fraction of the flow bled to the heater.
 */
export function reheatRegen(
  o: { pb: number; pm: number; pc: number; Tt: number; eta: number },
  reheat: boolean,
  regen: boolean,
) {
  const one = boilerExit(o.pb, o.Tt),
    two = expand(one, o.pm, o.eta),
    r = reheat ? boilerExit(o.pm, o.Tt) : two,
    four = expand(r, o.pc, o.eta),
    five = liquidAt(o.pc),
    six = pumped(five, regen ? o.pm : o.pb),
    seven = regen ? liquidAt(o.pm) : six,
    eight = regen ? pumped(seven, o.pb) : six
  const y = regen ? (seven.h - six.h) / (two.h - six.h) : 0
  const qin = one.h - eight.h + (1 - y) * (r.h - two.h)
  const qout = (1 - y) * (four.h - five.h)
  return { one, two, r, four, five, six, seven, eight, y, qin, qout, w: qin - qout, eta: 1 - qout / qin }
}
