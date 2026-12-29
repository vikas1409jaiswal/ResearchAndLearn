import { Note, Slider } from '@shared/components/Controls'
import { Lab2D } from '@shared/components/Lab'
import { C, plotBox, text } from '@shared/draw'
import { fmt, lin, useVals } from '@shared/vals'

/** van der Waals in reduced form, energy unit pc·vc: pr = 8Tr/(3vr−1) − 3/vr², h = (cv/R)(8/3)Tr − 3/vr + pr·vr with cv/R = 2.5. */
const pr = (T: number, vr: number) => (8 * T) / (3 * vr - 1) - 3 / (vr * vr)
function vGas(T: number, p: number) {
  let prev = 60,
    fp = pr(T, prev) - p
  for (let vr = 59; vr > 0.4; vr -= 0.05) {
    const f = pr(T, vr) - p
    if (f * fp <= 0) {
      let a = vr,
        b = prev
      for (let i = 0; i < 50; i++) {
        const m = (a + b) / 2
        if ((pr(T, m) - p) * fp <= 0) a = m
        else b = m
      }
      return (a + b) / 2
    }
    prev = vr
    fp = f
  }
  return NaN
}
const hOf = (T: number, p: number) => {
  const vr = vGas(T, p)
  return (20 / 3) * T - 3 / vr + p * vr
}
function T2For(h1: number, p2: number) {
  let a = 0.5,
    b = 8
  for (let i = 0; i < 60; i++) {
    const m = (a + b) / 2
    if (hOf(m, p2) < h1) a = m
    else b = m
  }
  return (a + b) / 2
}
export default function L13JouleThomson() {
  const [v, set] = useVals({ T1: 2, p1: 4, p2: 0.2 })
  const h1 = hOf(v.T1, v.p1),
    T2 = T2For(h1, v.p2)
  const inv = lin(0.42, 30, 400)
    .map((vr) => ({ vr, T: 6.75 * Math.pow(1 - 1 / (3 * vr), 2) }))
    .map((o) => ({ T: o.T, p: pr(o.T, o.vr) }))
    .filter((o) => o.p >= 0 && o.p < 12)
  const inside = v.T1 < 6.75 * Math.pow(1 - 1 / (3 * vGas(v.T1, v.p1)), 2)
  const path = lin(v.p2, v.p1, 40).map((p) => ({ p, T: T2For(h1, p) }))
  const draw = (g: CanvasRenderingContext2D, W: number, H: number) => {
    g.fillStyle = C.bg
    g.fillRect(0, 0, W, H)
    const { X, Y } = plotBox(
      g,
      { x: 60, y: 24, w: W - 100, h: H - 80 },
      [
        { x: inv.map((o) => o.p), y: inv.map((o) => o.T), color: C.orange, label: 'inversion μ=0' },
        { x: path.map((o) => o.p), y: path.map((o) => o.T), color: C.green, label: 'path h=const' },
      ],
      { xlabel: 'reduced pressure p/pc', ylabel: 'reduced temperature T/Tc', xr: [0, 12], yr: [0.5, 7] },
    )
    g.fillStyle = C.blue
    g.beginPath()
    g.arc(X(v.p1), Y(v.T1), 6, 0, 7)
    g.fill()
    text(g, 'inlet', X(v.p1) + 8, Y(v.T1) - 6, C.blue, 12)
    g.fillStyle = C.red
    g.beginPath()
    g.arc(X(v.p2), Y(T2), 6, 0, 7)
    g.fill()
    text(g, 'outlet', X(v.p2) + 8, Y(T2) - 6, C.red, 12)
    text(g, 'inside the curve: cooling', X(5.2), Y(1.2), C.axis, 12)
  }
  return (
    <Lab2D
      title="Throttling and the Joule–Thomson effect"
      sub="isenthalpic expansion of a van der Waals gas"
      draw={draw}
      readout={`h=\\text{const}\\quad T_2/T_c=${fmt(T2, 3)}\\ (\\Delta T/T_c=${fmt(T2 - v.T1, 3)})\\quad \\mu_{JT}\\ \\text{${inside ? 'positive: cools' : 'negative: heats'}}\\quad T_{inv,max}=6.75\\,T_c`}
      controls={
        <>
          <Slider
            label="T_1"
            name="inlet temperature (reduced)"
            def="Inlet temperature divided by the critical temperature."
            value={v.T1}
            min={1.05}
            max={6.5}
            step={0.05}
            unit=""
            onChange={(x) => set('T1', x)}
          />
          <Slider
            label="p_1"
            name="inlet pressure (reduced)"
            def="Inlet pressure divided by the critical pressure."
            value={v.p1}
            min={0.5}
            max={10}
            step={0.1}
            unit=""
            onChange={(x) => set('p1', Math.max(x, v.p2 + 0.1))}
          />
          <Slider
            label="p_2"
            name="outlet pressure (reduced)"
            def="Pressure after the valve."
            value={v.p2}
            min={0.05}
            max={5}
            step={0.05}
            unit=""
            onChange={(x) => set('p2', Math.min(x, v.p1 - 0.1))}
          />
          <Note>
            A throttle valve conserves enthalpy: h₁ = h₂. An ideal gas has h = h(T), so its temperature does
            not change. A real gas does: μ_JT = (∂T/∂p)_h is positive (cooling) inside the inversion curve and
            negative (heating) outside. Hydrogen and helium have inversion temperatures below room
            temperature, so they warm on throttling unless pre-cooled; air cools — the basis of the Linde
            liquefier.
          </Note>
        </>
      }
    />
  )
}
