import { Note, Slider } from '@shared/components/Controls'
import { Lab2D } from '@shared/components/Lab'
import { LessonLink } from '@shared/components/LessonLink'
import { C, plotBox, text } from '@shared/draw'
import { fmt, useVals } from '@shared/vals'

const g0 = 9.81
export default function L21Manning() {
  const [v, set] = useVals({ b: 3, m: 1.5, S: 0.001, n: 0.025, Q: 10 })
  const A = (y: number) => (v.b + v.m * y) * y,
    Pw = (y: number) => v.b + 2 * y * Math.sqrt(1 + v.m * v.m),
    T = (y: number) => v.b + 2 * v.m * y
  const Qm = (y: number) => (1 / v.n) * A(y) * (A(y) / Pw(y)) ** (2 / 3) * Math.sqrt(v.S)
  let lo = 1e-4,
    hi = 20
  for (let i = 0; i < 60; i++) {
    const m = (lo + hi) / 2
    if (Qm(m) < v.Q) lo = m
    else hi = m
  }
  const yn = (lo + hi) / 2
  lo = 1e-4
  hi = 20
  for (let i = 0; i < 60; i++) {
    const m = (lo + hi) / 2
    if ((v.Q * v.Q * T(m)) / (g0 * A(m) ** 3) > 1) lo = m
    else hi = m
  }
  const yc = (lo + hi) / 2,
    V = v.Q / A(yn),
    Fr = V / Math.sqrt((g0 * A(yn)) / T(yn))
  const ys = Array.from({ length: 80 }, (_, i) => 0.02 + (i / 79) * 5)
  const draw = (g: CanvasRenderingContext2D, W: number, H: number) => {
    g.fillStyle = C.bg
    g.fillRect(0, 0, W, H)
    const s = Math.min((W * 0.4) / (v.b + 2 * v.m * Math.max(yn * 1.4, 3)), (H - 90) / Math.max(yn * 1.4, 3)),
      cx = W * 0.22,
      base = H - 40,
      top = Math.max(yn * 1.4, 3)
    const poly = (y: number) =>
      [
        [cx - (v.b / 2 + v.m * y) * s, base - y * s],
        [cx - (v.b / 2) * s, base],
        [cx + (v.b / 2) * s, base],
        [cx + (v.b / 2 + v.m * y) * s, base - y * s],
      ] as [number, number][]
    const wall = poly(top)
    g.strokeStyle = C.axis
    g.lineWidth = 3
    g.beginPath()
    wall.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)))
    g.stroke()
    const wat = poly(yn)
    g.fillStyle = 'rgba(40,110,200,.6)'
    g.beginPath()
    wat.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)))
    g.closePath()
    g.fill()
    g.setLineDash([5, 4])
    g.strokeStyle = C.yellow
    g.beginPath()
    g.moveTo(cx - (v.b / 2 + v.m * yc) * s - 20, base - yc * s)
    g.lineTo(cx + (v.b / 2 + v.m * yc) * s + 20, base - yc * s)
    g.stroke()
    g.setLineDash([])
    text(g, `y_n = ${yn.toFixed(2)} m`, cx - 40, base - yn * s - 8, C.cyan, 12)
    text(g, `y_c = ${yc.toFixed(2)} m`, cx + (v.b / 2 + v.m * yc) * s + 24, base - yc * s + 4, C.yellow, 12)
    text(
      g,
      Fr < 1
        ? `Fr = ${Fr.toFixed(2)}: subcritical (mild slope)`
        : `Fr = ${Fr.toFixed(2)}: supercritical (steep slope)`,
      16,
      22,
      Fr < 1 ? C.green : C.red,
      13,
    )
    plotBox(
      g,
      { x: W * 0.5 + 40, y: 30, w: W * 0.5 - 60, h: H - 90 },
      [
        { x: ys.map(Qm), y: ys, color: C.blue, label: 'Manning Q(y)' },
        { x: [v.Q, v.Q], y: [0, 5], color: C.orange, dash: [4, 4], label: 'given Q' },
      ],
      { xlabel: 'Q [m³/s]', ylabel: 'depth y [m]' },
    )
  }
  return (
    <Lab2D
      title="Uniform flow in a trapezoidal channel (Manning)"
      sub="Q = (1/n) A R^{2/3} S₀^{1/2}"
      draw={draw}
      readout={`y_n=${fmt(yn, 3)}\\ \\text{m}\\quad y_c=${fmt(yc, 3)}\\ \\text{m}\\quad V=${fmt(V, 2)}\\ \\text{m/s}\\quad A=${fmt(A(yn), 2)}\\ \\text{m}^2\\quad R=${fmt(A(yn) / Pw(yn), 2)}\\ \\text{m}\\quad Fr=${fmt(Fr, 2)}`}
      controls={
        <>
          <Slider
            label="Q"
            name="discharge"
            def="Flow rate in the channel."
            value={v.Q}
            min={1}
            max={40}
            step={0.5}
            unit=" m³/s"
            onChange={(x) => set('Q', x)}
          />
          <Slider
            label="b"
            name="bottom width"
            def="Width of the channel bed."
            value={v.b}
            min={0.5}
            max={10}
            step={0.25}
            unit=" m"
            onChange={(x) => set('b', x)}
          />
          <Slider
            label="m"
            name="side slope"
            def="Horizontal run per unit vertical rise of each bank (m = 0 gives a rectangle)."
            value={v.m}
            min={0}
            max={3}
            step={0.25}
            unit=""
            onChange={(x) => set('m', x)}
          />
          <Slider
            label="S_0"
            name="bed slope"
            def="Vertical drop per unit length of the channel bed."
            value={v.S}
            min={0.0001}
            max={0.02}
            step={0.0001}
            unit=""
            onChange={(x) => set('S', x)}
          />
          <Slider
            label="n"
            name="Manning roughness"
            def="Empirical roughness: 0.012 smooth concrete, 0.025 earth channel, 0.05 weedy."
            value={v.n}
            min={0.01}
            max={0.06}
            step={0.001}
            unit=""
            onChange={(x) => set('n', x)}
          />
          <Note>
            Normal depth y_n is where friction balances gravity. Compare it with critical depth y_c: y_n &gt;
            y_c is a mild slope (subcritical), y_n &lt; y_c is steep (supercritical) — and a change of slope
            between them is where a hydraulic jump forms (<LessonLink id="13" />
            ).
          </Note>
        </>
      }
    />
  )
}
