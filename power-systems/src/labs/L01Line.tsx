import { useState } from 'react'
import { Choice, Note, Slider } from '@shared/components/Controls'
import { Lab2D } from '@shared/components/Lab'
import { cabs, cadd, cmul, type Cx } from '@shared/numeric'
import { arrow, C, plotBox, text } from '@shared/draw'

type Pf = 'lag' | 'lead'
const r_ = 0.08,
  x_ = 0.4,
  b_ = 3.2e-6 // per km: ohm, ohm, siemens
function solve(len: number, VrLL: number, P: number, pf: number, kind: Pf) {
  const Vr: Cx = [VrLL / Math.sqrt(3), 0] // kV per phase
  const I = P / (3 * Vr[0] * pf),
    ang = Math.acos(pf) * (kind === 'lag' ? -1 : 1)
  const Ir: Cx = [I * Math.cos(ang), I * Math.sin(ang)] // kA
  const Z: Cx = [r_ * len, x_ * len],
    Y: Cx = [0, b_ * len]
  const ZY = cmul(Z, Y),
    A = cadd([1, 0], [ZY[0] / 2, ZY[1] / 2]),
    Cc = cmul(Y, cadd([1, 0], [ZY[0] / 4, ZY[1] / 4]))
  const Vs = cadd(cmul(A, Vr), cmul(Z, Ir)),
    Is = cadd(cmul(Cc, Vr), cmul(A, Ir))
  const Ps = 3 * (Vs[0] * Is[0] + Vs[1] * Is[1]) // Re(Vs conj Is)
  const reg = ((cabs(Vs) / cabs(A) - cabs(Vr)) / cabs(Vr)) * 100
  return { Vr, Ir, Vs, Is, Ps, reg, eff: (P / Ps) * 100 }
}
export default function L01Line() {
  const [len, setLen] = useState(200),
    [V, setV] = useState(220),
    [P, setP] = useState(150),
    [pf, setPf] = useState(0.9),
    [kind, setKind] = useState<Pf>('lag')
  const s = solve(len, V, P, pf, kind)
  const draw = (g: CanvasRenderingContext2D, w: number, h: number) => {
    // phasor diagram (per-phase)
    const k = Math.min((w * 0.36) / Math.max(cabs(s.Vs), 1), (h * 0.8) / Math.max(cabs(s.Vs), 1)),
      ox = 50,
      oy = h * 0.55
    const cur = (0.4 * (cabs(s.Vr) * k)) / Math.max(cabs(s.Ir), 1e-6)
    arrow(g, ox, oy, ox + s.Vr[0] * k, oy - s.Vr[1] * k, C.green, 3)
    text(g, 'Vr', ox + s.Vr[0] * k - 20, oy + 16, C.green, 12)
    arrow(g, ox, oy, ox + s.Ir[0] * cur, oy - s.Ir[1] * cur, C.orange, 3)
    text(g, 'Ir', ox + s.Ir[0] * cur + 6, oy - s.Ir[1] * cur, C.orange, 12)
    arrow(g, ox, oy, ox + s.Vs[0] * k, oy - s.Vs[1] * k, C.red, 3)
    text(g, 'Vs', ox + s.Vs[0] * k + 4, oy - s.Vs[1] * k - 6, C.red, 12)
    text(g, `δ = ${((Math.atan2(s.Vs[1], s.Vs[0]) * 180) / Math.PI).toFixed(1)}°`, ox, 26, C.text, 13)
    text(g, `|Vs| = ${(cabs(s.Vs) * Math.sqrt(3)).toFixed(0)} kV (LL)`, ox, 46, C.axis, 12)
    // regulation vs load for three power factors
    const Ps: number[] = [],
      mk = (pfv: number, kd: Pf) => Ps.map((p) => solve(len, V, p, pfv, kd).reg)
    for (let p = 20; p <= 300; p += 10) Ps.push(p)
    const bx = ox + w * 0.42
    const { X, Y } = plotBox(
      g,
      { x: bx, y: 30, w: w - bx - 30, h: h - 100 },
      [
        { x: Ps, y: mk(0.8, 'lag'), color: C.red, label: '0.8 lag' },
        { x: Ps, y: mk(1, 'lag'), color: C.green, label: 'unity' },
        { x: Ps, y: mk(0.8, 'lead'), color: C.blue, label: '0.8 lead' },
      ],
      { xr: [20, 300], yr: [-10, 25], xlabel: 'delivered power P (MW)', ylabel: 'regulation (%)' },
    )
    g.fillStyle = '#fff'
    g.beginPath()
    g.arc(X(P), Y(Math.max(-10, Math.min(25, s.reg))), 6, 0, 7)
    g.fill()
  }
  return (
    <Lab2D
      title="Transmission line — nominal-π, voltage regulation and efficiency"
      sub="three-phase line, r = 0.08 Ω/km, x = 0.4 Ω/km, b = 3.2 µS/km"
      draw={draw}
      readout={`V_s=AV_r+BI_r\\quad \\text{regulation}=\\frac{|V_s|/|A|-|V_r|}{|V_r|}=${s.reg.toFixed(1)}\\%\\quad \\eta=\\frac{P_r}{P_s}=${s.eff.toFixed(1)}\\%\\quad \\text{loss}=${(s.Ps - P).toFixed(1)}\\text{ MW}`}
      controls={
        <>
          <Choice
            label="Load power factor"
            value={kind}
            options={[
              ['lag', 'Lagging load (inductive)'],
              ['lead', 'Leading load (capacitive)'],
            ]}
            onChange={setKind}
          />
          <Slider
            label="ℓ"
            value={len}
            min={20}
            max={400}
            step={10}
            unit=" km"
            name="line length"
            def="Line length; series impedance and charging both grow with it."
            onChange={setLen}
          />
          <Slider
            label="V_r"
            value={V}
            min={66}
            max={400}
            step={11}
            unit=" kV"
            name="receiving-end line voltage"
            def="Line-to-line voltage at the load end."
            onChange={setV}
          />
          <Slider
            label="P"
            value={P}
            min={20}
            max={300}
            step={10}
            unit=" MW"
            name="delivered power"
            def="Three-phase real power at the receiving end."
            onChange={setP}
          />
          <Slider
            label="cosφ"
            value={pf}
            min={0.6}
            max={1}
            step={0.01}
            unit=""
            name="load power factor"
            def="Power factor of the load."
            onChange={setPf}
          />
          <Note>
            A lagging load makes the sending end voltage higher than the receiving end (positive regulation).
            A leading load — or a lightly loaded long line — gives the <b>Ferranti effect</b>: the receiving
            end voltage rises above the sending end (negative regulation) because line charging current flows
            through the inductance.
          </Note>
        </>
      }
    />
  )
}
