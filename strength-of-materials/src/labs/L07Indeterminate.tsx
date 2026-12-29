import { Note, Slider } from '@shared/components/Controls'
import { Lab2D } from '@shared/components/Lab'
import { C, text } from '@shared/draw'
import { fmt, useVals } from '@shared/vals'

/** Steel core inside a copper tube, both fixed to rigid end plates; load P and temperature rise ΔT. */
const Es = 200e3,
  Ec = 110e3,
  as = 12e-6,
  ac = 17e-6 // MPa, 1/°C
export default function L07Indeterminate() {
  const [v, set] = useVals({ P: 150, As: 600, Ac: 900, dT: 0 })
  const L = 400 // mm
  // compatibility: Ps/(AsEs) + as dT = Pc/(AcEc) + ac dT ; Ps + Pc = P   (N)
  const P = v.P * 1000,
    ks = 1 / (v.As * Es),
    kc = 1 / (v.Ac * Ec)
  const Ps = (P * kc + (ac - as) * v.dT) / (ks + kc),
    Pc = P - Ps
  const ss = Ps / v.As,
    sc = Pc / v.Ac,
    d = (Ps * ks + as * v.dT) * L
  const draw = (g: CanvasRenderingContext2D, W: number, H: number) => {
    g.fillStyle = C.bg
    g.fillRect(0, 0, W, H)
    const x0 = 80,
      bw = W - 200,
      base = H - 60,
      sc0 = (H - 140) / 400
    const bar = (i: number, s: number, col: string, lab: string) => {
      const x = W * 0.5 + (i ? 70 : -170),
        h = Math.abs(s) * sc0
      g.fillStyle = col
      g.fillRect(x, s >= 0 ? base - h : base, 100, h)
      text(g, lab, x, base + (s >= 0 ? 18 : h + 18), C.text, 12)
      text(g, `${s.toFixed(0)} MPa`, x + 14, (s >= 0 ? base - h : base + h) + (s >= 0 ? -6 : 14), C.text, 13)
    }
    g.strokeStyle = C.axis
    g.beginPath()
    g.moveTo(W * 0.5 - 200, base)
    g.lineTo(W * 0.5 + 200, base)
    g.stroke()
    bar(0, ss, C.blue, 'steel core')
    bar(1, sc, C.orange, 'copper tube')
    // side view
    const gx = x0 - 20,
      gy = 36,
      ext = Math.min(40, Math.abs(d) * 150)
    g.fillStyle = '#555'
    g.fillRect(gx - 8, gy - 6, 8, 58)
    g.fillRect(gx + 120 + ext * Math.sign(d), gy - 6, 8, 58)
    g.fillStyle = C.orange
    g.fillRect(gx, gy, 120 + ext * Math.sign(d), 14)
    g.fillRect(gx, gy + 28, 120 + ext * Math.sign(d), 14)
    g.fillStyle = C.blue
    g.fillRect(gx, gy + 14, 120 + ext * Math.sign(d), 14)
    text(g, `δ = ${d.toFixed(3)} mm  (common to both)`, gx + 150, gy + 25, C.text, 12)
    void bw
  }
  return (
    <Lab2D
      title="Statically indeterminate axial members"
      sub="load sharing and thermal stresses in a composite bar"
      draw={draw}
      readout={`P_s=${fmt(Ps / 1000, 1)},\\ P_c=${fmt(Pc / 1000, 1)}\\ \\text{kN}\\quad \\sigma_s=${fmt(ss, 0)},\\ \\sigma_c=${fmt(sc, 0)}\\ \\text{MPa}\\quad \\delta=${fmt(d, 3)}\\ \\text{mm}`}
      controls={
        <>
          <Slider
            label="P"
            name="axial load"
            def="Total compressive/tensile load shared by the two parts (positive = tension)."
            value={v.P}
            min={-300}
            max={300}
            step={10}
            unit=" kN"
            onChange={(x) => set('P', x)}
          />
          <Slider
            label="A_s"
            name="steel area"
            def="Cross-section area of the steel core."
            value={v.As}
            min={200}
            max={1500}
            step={50}
            unit=" mm²"
            onChange={(x) => set('As', x)}
          />
          <Slider
            label="A_c"
            name="copper area"
            def="Cross-section area of the copper tube."
            value={v.Ac}
            min={200}
            max={1500}
            step={50}
            unit=" mm²"
            onChange={(x) => set('Ac', x)}
          />
          <Slider
            label="\Delta T"
            name="temperature rise"
            def="Uniform temperature change (copper expands more than steel)."
            value={v.dT}
            min={-60}
            max={100}
            step={5}
            unit=" °C"
            onChange={(x) => set('dT', x)}
          />
          <Note>
            Equilibrium alone (P_s + P_c = P) cannot find the split: add compatibility — both parts have the
            same elongation. The stiffer part (larger AE) carries more load. With ΔT ≠ 0 and P = 0, the metals
            fight each other: copper wants to expand more, so it ends in compression and steel in tension —
            thermal stresses with no external load.
          </Note>
        </>
      }
    />
  )
}
