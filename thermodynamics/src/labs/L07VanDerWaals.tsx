import { useMemo, useState } from 'react'
import { Note, Slider } from '@shared/components/Controls'
import { Lab2D } from '@shared/components/Lab'
import { C, plotBox, text } from '@shared/draw'

const Pvdw = (v: number, T: number) => (8 * T) / (3 * v - 1) - 3 / (v * v) // reduced van der Waals
const Int = (v: number, T: number) => ((8 * T) / 3) * Math.log(3 * v - 1) + 3 / v // ∫P dv
const roots = (P: number, T: number) => {
  const r: number[] = []
  let prev = Pvdw(0.3342, T) - P,
    vp = 0.3342
  for (let v = 0.3345; v < 40; v *= 1.002) {
    const f = Pvdw(v, T) - P
    if (f * prev < 0) r.push((v + vp) / 2)
    prev = f
    vp = v
  }
  return r
}
/** Maxwell equal-area saturation pressure for reduced T<1; returns [P*, v_l, v_g]. */
function maxwell(T: number): [number, number, number] | null {
  if (T >= 0.9999) return null
  // pressure window between local min and max of the isotherm
  let pmax = -1e9,
    pmin = 1e9
  for (let v = 0.4; v < 6; v *= 1.003) {
    const p = Pvdw(v, T)
    void p
  }
  const vs: number[] = []
  for (let v = 0.35; v < 8; v *= 1.002) vs.push(v)
  for (let i = 1; i < vs.length - 1; i++) {
    const a = Pvdw(vs[i - 1], T),
      b = Pvdw(vs[i], T),
      c = Pvdw(vs[i + 1], T)
    if (b > a && b > c) pmax = b
    if (b < a && b < c) pmin = b
  }
  let lo = Math.max(pmin, 1e-4),
    hi = pmax
  if (!(hi > lo)) return null
  for (let i = 0; i < 50; i++) {
    const P = (lo + hi) / 2,
      r = roots(P, T)
    if (r.length < 3) {
      P > (pmin + pmax) / 2 ? (hi = P) : (lo = P)
      continue
    }
    const A = Int(r[2], T) - Int(r[0], T) - P * (r[2] - r[0])
    A > 0 ? (lo = P) : (hi = P)
  }
  const P = (lo + hi) / 2,
    r = roots(P, T)
  return r.length >= 3 ? [P, r[0], r[2]] : null
}
export default function L07VanDerWaals() {
  const [T, setT] = useState(0.9),
    [vr, setVr] = useState(1.5)
  const dome = useMemo(() => {
    const L: [number, number][] = [],
      G: [number, number][] = []
    for (let t = 0.6; t < 0.9995; t += 0.01) {
      const m = maxwell(t)
      if (m) {
        L.push([m[1], m[0]])
        G.push([m[2], m[0]])
      }
    }
    L.push([1, 1])
    G.push([1, 1])
    return { L, G }
  }, [])
  const sat = maxwell(T)
  const vs = Array.from({ length: 260 }, (_, i) => 0.4 + (i * 4.6) / 259)
  const P = Pvdw(vr, T),
    inside = sat !== null && vr > sat[1] && vr < sat[2]
  const Z = ((3 / 8) * (inside ? sat![0] : P) * vr) / T
  const draw = (g: CanvasRenderingContext2D, W: number, H: number) => {
    g.fillStyle = C.bg
    g.fillRect(0, 0, W, H)
    const { X, Y } = plotBox(
      g,
      { x: 56, y: 26, w: W - 80, h: H - 90 },
      [
        { x: vs, y: vs.map((v) => Math.max(-0.5, Pvdw(v, T))), color: C.blue, label: `T_r=${T.toFixed(2)}` },
        { x: [0.4, 5], y: [0, 0], color: C.grid },
      ],
      { xr: [0.4, 5], yr: [0, 1.8], xlabel: 'reduced volume v_r', ylabel: 'reduced pressure P_r' },
    )
    ;[0.7, 0.8, 0.95, 1.0, 1.1, 1.3].forEach((t) => {
      g.strokeStyle = t === 1 ? 'rgba(255,215,77,.5)' : 'rgba(150,170,210,.25)'
      g.lineWidth = 1
      g.beginPath()
      vs.forEach((v, i) => {
        const p = Math.max(-0.5, Pvdw(v, t))
        i ? g.lineTo(X(v), Y(p)) : g.moveTo(X(v), Y(p))
      })
      g.stroke()
    })
    g.strokeStyle = C.cyan
    g.lineWidth = 2
    g.beginPath()
    ;[...dome.L, ...[...dome.G].reverse()].forEach(([v, p], i) =>
      i ? g.lineTo(X(v), Y(p)) : g.moveTo(X(v), Y(p)),
    )
    g.stroke()
    if (sat) {
      g.strokeStyle = C.green
      g.lineWidth = 3
      g.beginPath()
      g.moveTo(X(sat[1]), Y(sat[0]))
      g.lineTo(X(sat[2]), Y(sat[0]))
      g.stroke()
      text(g, 'Maxwell line (equal areas)', X(sat[2]) + 6, Y(sat[0]) - 6, C.green, 11)
    }
    const pp = inside ? sat![0] : P
    g.fillStyle = '#fff'
    g.beginPath()
    g.arc(X(vr), Y(Math.max(-0.5, pp)), 6, 0, 7)
    g.fill()
    text(g, 'cyan = saturation dome · yellow = critical isotherm', 66, H - 10, C.axis, 11)
    text(
      g,
      inside
        ? `two-phase: quality x = ${((vr - sat![1]) / (sat![2] - sat![1])).toFixed(2)}`
        : vr < 1
          ? 'compressed liquid / dense fluid'
          : 'gas / vapour',
      66,
      20,
      inside ? C.orange : C.text,
      13,
    )
  }
  return (
    <Lab2D
      title="Real gas: van der Waals isotherms and the liquid–vapour transition"
      sub="reduced variables: P_r = 8T_r/(3v_r−1) − 3/v_r²"
      draw={draw}
      readout={`Z=\\dfrac{Pv}{RT}=\\tfrac38\\dfrac{P_rv_r}{T_r}=${Z.toFixed(3)}\\ ${Z < 0.99 ? '\\text{(<1: attraction dominates)}' : Z > 1.01 ? '\\text{(>1: molecular volume dominates)}' : '\\text{(}\\approx1\\text{: ideal)}'}\\qquad ${sat ? `P_{sat}/P_c=${sat[0].toFixed(3)},\\ v_l=${sat[1].toFixed(2)},\\ v_g=${sat[2].toFixed(2)}` : T >= 1 ? '\\text{supercritical: no phase change}' : ''}`}
      controls={
        <>
          <Slider
            label="T_r"
            name="reduced temperature"
            def="T/Tc. Below 1 the isotherm has a wiggle (unphysical loop) replaced by a flat two-phase line; at 1 there is an inflection; above 1 the fluid is supercritical."
            value={T}
            min={0.65}
            max={1.4}
            step={0.01}
            unit=""
            onChange={setT}
          />
          <Slider
            label="v_r"
            name="reduced volume"
            def="v/vc: the state's specific volume. Inside the dome the state is a liquid–vapour mixture."
            value={vr}
            min={0.45}
            max={5}
            step={0.01}
            unit=""
            onChange={setVr}
          />
          <Note>
            Below T<sub>c</sub> the vdW curve is not monotonic; the real isotherm follows the green horizontal
            line chosen by the Maxwell construction (areas above and below are equal, so the Gibbs energy of
            liquid and vapour match). At large v<sub>r</sub> or high T<sub>r</sub>: Z → 1, the ideal gas. At T
            <sub>r</sub> ≈ 1.0, v<sub>r</sub> ≈ 1: Z = 3/8 — the vdW critical compressibility.
          </Note>
        </>
      }
    />
  )
}
