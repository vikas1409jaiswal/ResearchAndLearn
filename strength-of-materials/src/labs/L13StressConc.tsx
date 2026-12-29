import { Note, Slider } from '@shared/components/Controls'
import { Lab2D } from '@shared/components/Lab'
import { C, plotBox, text } from '@shared/draw'
import { fmt, lin, useVals } from '@shared/vals'

/** Plate of width w with a central hole of diameter d: Kt = σmax/σnet (Peterson fit). */
const Kt = (r: number) => 3.0 - 3.14 * r + 3.667 * r * r - 1.527 * r ** 3
export default function L13StressConc() {
  const [v, set] = useVals({ r: 0.2, s: 120, sy: 250 })
  const w = 100,
    d = v.r * w,
    a = d / 2,
    net = (v.s * w) / (w - d),
    smax = Kt(v.r) * net
  const ys = lin(a, w / 2, 60),
    ratio = ys.map((y) => (y >= a ? ((1 + (a / y) ** 2 / 2 + (3 * (a / y) ** 4) / 2) * v.s) / net : 0))
  const rs = lin(0.02, 0.6, 60)
  const draw = (g: CanvasRenderingContext2D, W: number, H: number) => {
    g.fillStyle = C.bg
    g.fillRect(0, 0, W, H)
    const px = 40,
      py = 40,
      pw = 130,
      ph = 220,
      cx = px + pw / 2,
      cy = py + ph / 2,
      sc = pw / w
    g.fillStyle = '#2b3a5c'
    g.fillRect(px, py, pw, ph)
    g.fillStyle = C.bg
    g.beginPath()
    g.arc(cx, cy, a * sc, 0, 7)
    g.fill()
    g.strokeStyle = C.orange
    g.lineWidth = 2
    for (let i = 0; i < 4; i++) {
      const x = px + 14 + i * ((pw - 28) / 3)
      g.beginPath()
      g.moveTo(x, py - 6)
      g.lineTo(x, py - 26)
      g.moveTo(x, py + ph + 6)
      g.lineTo(x, py + ph + 26)
      g.stroke()
    }
    text(g, `σ = ${v.s} MPa`, px + 30, py - 32, C.text, 12)
    plotBox(
      g,
      { x: 270, y: 24, w: W * 0.28, h: H - 80 },
      [{ x: ys, y: ratio, color: C.red, label: 'σx / σnet at the hole section' }],
      { xlabel: 'distance y from centre [mm]', xr: [0, w / 2], yr: [0, 3.2] },
    )
    const { X, Y } = plotBox(
      g,
      { x: 270 + W * 0.28 + 70, y: 24, w: W - (270 + W * 0.28 + 70) - 30, h: H - 80 },
      [{ x: rs, y: rs.map(Kt), color: C.blue, label: 'K_t (net section)' }],
      { xlabel: 'hole ratio d/w', xr: [0, 0.6], yr: [2, 3.1] },
    )
    g.fillStyle = C.orange
    g.beginPath()
    g.arc(X(v.r), Y(Kt(v.r)), 6, 0, 7)
    g.fill()
  }
  return (
    <Lab2D
      title="Stress concentration at a hole"
      sub="K_t = σ_max / σ_nom and the local stress field"
      draw={draw}
      readout={`K_t=${fmt(Kt(v.r), 2)}\\quad \\sigma_{nom}=\\dfrac{P}{(w-d)t}=${fmt(net, 0)}\\ \\text{MPa}\\quad \\sigma_{max}=K_t\\sigma_{nom}=${fmt(smax, 0)}\\ \\text{MPa}\\quad \\text{${smax > v.sy ? 'local yielding at the hole edge' : 'elastic everywhere'}}\\ (\\sigma_y=${v.sy})`}
      controls={
        <>
          <Slider
            label="d/w"
            name="hole-to-width ratio"
            def="Diameter of the central hole divided by plate width."
            value={v.r}
            min={0.02}
            max={0.6}
            step={0.01}
            unit=""
            onChange={(x) => set('r', x)}
          />
          <Slider
            label="\sigma"
            name="gross stress"
            def="Average stress P/(wt) far from the hole."
            value={v.s}
            min={20}
            max={250}
            step={5}
            unit=" MPa"
            onChange={(x) => set('s', x)}
          />
          <Slider
            label="\sigma_y"
            name="yield strength"
            def="Yield strength of the plate."
            value={v.sy}
            min={150}
            max={450}
            step={10}
            unit=" MPa"
            onChange={(x) => set('sy', x)}
          />
          <Note>
            Abrupt changes of section raise the local stress well above the average. For a small hole in a
            wide plate the peak is three times the remote stress (Kirsch: σ = σ₀[1 + a²/2y² + 3a⁴/2y⁴] along
            the ligament). With the net-section stress as reference, K_t falls from 3 toward 2.2 as the hole
            grows. Ductile materials under static loads can yield locally and redistribute; brittle ones and
            fatigue loading cannot — K_t then matters in full. Remedies: generous fillets and relief holes.
          </Note>
        </>
      }
    />
  )
}
