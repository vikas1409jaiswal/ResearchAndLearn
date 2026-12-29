import { useState } from 'react'
import { Note, Slider } from '@shared/components/Controls'
import { Lab2D } from '@shared/components/Lab'
import { C, plotBox, text } from '@shared/draw'

/** 10 kVA, 2000/200 V single-phase transformer; parameters referred to the LV side. */
export default function L01Transformer() {
  const [load, setLoad] = useState(0.8),
    [pf, setPf] = useState(0.8),
    [lag, setLag] = useState(true)
  const [Pcu, setPcu] = useState(150),
    [Pfe, setPfe] = useState(100)
  const S = 10000,
    V2 = 200,
    I2r = S / V2,
    Rf = 0.015 * 1 // placeholder not used
  void Rf
  const Rl = Pcu / (I2r * I2r),
    Zpu = 0.05,
    Xl = Math.sqrt(Math.max(0, ((Zpu * V2) / I2r) ** 2 - Rl * Rl))
  const I = load * I2r,
    phi = Math.acos(pf) * (lag ? 1 : -1)
  const Vd = V2 // load voltage reference
  // E1' = V2 + I*(R + jX)
  const Ire = I * Math.cos(phi),
    Iim = -I * Math.sin(phi)
  const Ex = Vd + Ire * Rl - Iim * Xl,
    Ey = Iim * Rl + Ire * Xl
  const E = Math.hypot(Ex, Ey),
    reg = ((E - V2) / V2) * 100
  const out = load * S * pf,
    loss = load * load * Pcu + Pfe,
    eff = out / (out + loss)
  const effs: number[] = [],
    xs: number[] = []
  for (let k = 0.02; k <= 1.3; k += 0.02) {
    xs.push(k)
    effs.push(((k * S * pf) / (k * S * pf + k * k * Pcu + Pfe)) * 100)
  }
  const kmax = Math.sqrt(Pfe / Pcu)
  const draw = (g: CanvasRenderingContext2D, W: number, H: number) => {
    // phasor diagram
    const cx = 40,
      cy = H / 2 + 60,
      sc = (W * 0.3) / V2,
      M = 6
    const arrow = (x1: number, y1: number, x2: number, y2: number, col: string, lab: string) => {
      g.strokeStyle = col
      g.fillStyle = col
      g.lineWidth = 2.5
      g.beginPath()
      g.moveTo(x1, y1)
      g.lineTo(x2, y2)
      g.stroke()
      const a = Math.atan2(y2 - y1, x2 - x1)
      g.beginPath()
      g.moveTo(x2, y2)
      g.lineTo(x2 - 9 * Math.cos(a - 0.4), y2 - 9 * Math.sin(a - 0.4))
      g.lineTo(x2 - 9 * Math.cos(a + 0.4), y2 - 9 * Math.sin(a + 0.4))
      g.fill()
      text(g, lab, x2 + 4, y2 - 6, col, 12)
    }
    const ex1 = V2 + M * Ire * Rl,
      ey1 = -M * Iim * Rl * -1,
      ex2 = V2 + M * (Ire * Rl - Iim * Xl),
      ey2 = M * (Iim * Rl + Ire * Xl)
    arrow(cx, cy, cx + V2 * sc, cy, C.blue, 'V₂')
    arrow(cx, cy, cx + (Ire / I2r) * 130, cy - (Iim / I2r) * 130, C.green, 'I₂')
    arrow(cx + V2 * sc, cy, cx + ex1 * sc, cy - M * Iim * Rl * sc, C.orange, 'IR')
    arrow(cx + ex1 * sc, cy - M * Iim * Rl * sc, cx + ex2 * sc, cy - ey2 * sc, C.purple, 'IX')
    arrow(cx, cy, cx + ex2 * sc, cy - ey2 * sc, C.red, 'E₁′')
    void ey1
    text(g, 'phasor diagram (LV side, drops ×6)', cx, 30, C.text, 12)
    text(g, `regulation ${reg.toFixed(2)} %`, cx, 52, reg < 0 ? C.green : C.yellow, 13)
    const pw = W * 0.45
    const { X, Y } = plotBox(
      g,
      { x: W - pw - 20, y: 24, w: pw, h: H - 80 },
      [{ x: xs, y: effs, color: C.blue }],
      { xr: [0, 1.3], yr: [80, 100], xlabel: 'load (fraction of rated kVA)', ylabel: 'efficiency %' },
    )
    g.fillStyle = C.red
    g.beginPath()
    g.arc(X(load), Y(eff * 100), 6, 0, 7)
    g.fill()
    g.strokeStyle = C.green
    g.setLineDash([4, 3])
    g.beginPath()
    g.moveTo(X(kmax), Y(80))
    g.lineTo(X(kmax), Y(100))
    g.stroke()
    g.setLineDash([])
    text(g, `max η at ${kmax.toFixed(2)}`, X(kmax) + 6, Y(82), C.green, 11)
  }
  return (
    <Lab2D
      title="Single-phase transformer — regulation and efficiency"
      sub="10 kVA, 2000/200 V, 5 % impedance (LV-referred equivalent circuit)"
      draw={draw}
      readout={`\\%\\text{reg}=\\dfrac{E_2-V_2}{V_2}=${reg.toFixed(2)}\\%\\quad \\eta=\\dfrac{xS\\cos\\phi}{xS\\cos\\phi+x^2P_{cu}+P_{fe}}=${(eff * 100).toFixed(1)}\\%\\quad x_{\\eta max}=\\sqrt{P_{fe}/P_{cu}}=${kmax.toFixed(2)}`}
      controls={
        <>
          <Slider
            label="x"
            value={load}
            min={0.05}
            max={1.3}
            step={0.05}
            unit=""
            name="load fraction"
            def="Load current as a fraction of rated current. Copper loss grows with x², iron loss stays fixed."
            onChange={setLoad}
          />
          <Slider
            label="\cos\phi"
            value={pf}
            min={0.3}
            max={1}
            step={0.02}
            unit=""
            name="load power factor"
            def="Power factor of the load. Lagging loads drop the secondary voltage; leading ones can raise it."
            onChange={setPf}
          />
          <Slider
            label="P_{cu}"
            value={Pcu}
            min={50}
            max={400}
            step={10}
            unit=" W"
            name="full-load copper loss"
            def="I²R loss in both windings at rated current."
            onChange={setPcu}
          />
          <Slider
            label="P_{fe}"
            value={Pfe}
            min={30}
            max={300}
            step={10}
            unit=" W"
            name="iron (core) loss"
            def="Hysteresis + eddy-current loss, constant while the flux is constant."
            onChange={setPfe}
          />
          <label style={{ fontSize: 13 }}>
            <input type="checkbox" checked={lag} onChange={(e) => setLag(e.target.checked)} /> lagging power
            factor
          </label>
          <Note>
            Untick "lagging" with a low power factor: the regulation becomes negative (Ferranti-like rise).
            Efficiency peaks where copper loss equals iron loss.
          </Note>
        </>
      }
    />
  )
}
