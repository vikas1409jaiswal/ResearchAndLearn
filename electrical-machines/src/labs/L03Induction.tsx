import { useState } from 'react'
import { Note, Slider } from '@shared/components/Controls'
import { Lab2D } from '@shared/components/Lab'
import { C, plotBox } from '@shared/draw'

export default function L03Induction() {
  const [f, setF] = useState(50),
    [p, setP] = useState(4),
    [R2, setR2] = useState(0.4),
    [V, setV] = useState(400),
    [TL, setTL] = useState(50)
  const X2 = 1.6,
    X1 = 0.8,
    R1 = 0.5,
    V1 = V / Math.sqrt(3)
  const ns = (120 * f) / p,
    ws = (2 * Math.PI * ns) / 60
  const torque = (s: number): number => {
    const Z2 = Math.hypot(R1 + R2 / s, X1 + X2)
    const I2 = V1 / Z2
    return (3 * I2 * I2 * (R2 / s)) / ws
  }
  const ss: number[] = [],
    Ts: number[] = []
  for (let s = 0.005; s <= 1; s += 0.005) {
    ss.push(s)
    Ts.push(torque(s))
  }
  const sm = R2 / Math.hypot(R1, X1 + X2),
    Tmax = torque(sm),
    Tst = torque(1)
  // operating point on stable branch
  let sOp = sm
  if (TL < Tmax) {
    let lo = 0.0005,
      hi = sm
    for (let i = 0; i < 50; i++) {
      const mid = (lo + hi) / 2
      if (torque(mid) < TL) lo = mid
      else hi = mid
    }
    sOp = (lo + hi) / 2
  }
  const stalled = TL >= Tmax
  const nr = ns * (1 - (stalled ? 1 : sOp))
  const draw = (g: CanvasRenderingContext2D, W: number, H: number, t: number) => {
    const { X, Y } = plotBox(
      g,
      { x: 60, y: 24, w: W - 300, h: H - 80 },
      [
        { x: ss, y: Ts, color: C.blue },
        { x: [0, 1], y: [TL, TL], color: C.orange, dash: [5, 4] },
      ],
      {
        xr: [0, 1],
        yr: [0, Math.max(Tmax * 1.15, TL * 1.1)],
        xlabel: 'slip s  (s = 1 standstill, s = 0 synchronous)',
        ylabel: 'torque (N·m)',
      },
    )
    g.fillStyle = stalled ? C.red : C.green
    if (!stalled) {
      g.beginPath()
      g.arc(X(sOp), Y(TL), 6, 0, 7)
      g.fill()
    }
    g.fillStyle = C.yellow
    g.beginPath()
    g.arc(X(sm), Y(Tmax), 5, 0, 7)
    g.fill()
    g.fillStyle = C.axis
    g.font = '11px sans-serif'
    g.fillText(`Tmax ${Tmax.toFixed(0)} @ s=${sm.toFixed(2)}`, X(sm) + 8, Y(Tmax) + 4)
    g.fillText(`Tstart ${Tst.toFixed(0)}`, X(1) - 80, Y(Tst) - 8)
    // rotating field vs rotor
    const cx = W - 125,
      cy = H / 2 - 10,
      r = 60
    g.strokeStyle = C.text
    g.lineWidth = 3
    g.beginPath()
    g.arc(cx, cy, r, 0, 7)
    g.stroke()
    const a1 = t * (ns / 60) * 0.8,
      a2 = t * (nr / 60) * 0.8
    g.strokeStyle = C.red
    g.lineWidth = 4
    g.beginPath()
    g.moveTo(cx - r * 0.9 * Math.cos(a1), cy - r * 0.9 * Math.sin(a1))
    g.lineTo(cx + r * 0.9 * Math.cos(a1), cy + r * 0.9 * Math.sin(a1))
    g.stroke()
    g.strokeStyle = C.green
    g.lineWidth = 5
    g.beginPath()
    g.moveTo(cx, cy)
    g.lineTo(cx + r * 0.55 * Math.cos(a2), cy + r * 0.55 * Math.sin(a2))
    g.stroke()
    g.fillStyle = C.axis
    g.textAlign = 'center'
    g.fillText(`field ${ns.toFixed(0)} rpm (red)`, cx, cy + r + 20)
    g.fillText(`rotor ${nr.toFixed(0)} rpm (green)`, cx, cy + r + 36)
    g.textAlign = 'left'
  }
  return (
    <Lab2D
      title="Three-phase induction motor — torque–slip"
      sub="per-phase equivalent circuit, torque = 3 I₂² (R₂/s) / ωs"
      animate
      draw={draw}
      readout={`n_s=\\dfrac{120f}{P}=${ns.toFixed(0)}\\ \\text{rpm}\\quad s_m=\\dfrac{R_2}{\\sqrt{R_1^2+(X_1+X_2)^2}}=${sm.toFixed(2)}\\quad T_{max}=${Tmax.toFixed(0)},\\ T_{st}=${Tst.toFixed(0)}\\ \\text{N·m}\\quad ${stalled ? '\\text{STALLED}' : `s=${sOp.toFixed(3)},\\ n=${nr.toFixed(0)}\\ \\text{rpm}`}`}
      controls={
        <>
          <Slider
            label="R_2"
            value={R2}
            min={0.1}
            max={2}
            step={0.05}
            unit=" Ω"
            name="rotor resistance"
            def="Larger R₂ moves the peak torque toward standstill and raises starting torque — max torque itself is unchanged."
            onChange={setR2}
          />
          <Slider
            label="V"
            value={V}
            min={200}
            max={460}
            step={10}
            unit=" V"
            name="line voltage"
            def="Torque falls with V²: a 10 % voltage dip cuts torque by about 19 %."
            onChange={setV}
          />
          <Slider
            label="f"
            value={f}
            min={20}
            max={60}
            step={1}
            unit=" Hz"
            name="supply frequency"
            def="Synchronous speed is proportional to frequency (V/f drives)."
            onChange={setF}
          />
          <Slider
            label="P"
            value={p}
            min={2}
            max={8}
            step={2}
            unit=""
            name="number of poles"
            def="More poles = slower synchronous speed: ns = 120f/P."
            onChange={setP}
          />
          <Slider
            label="T_L"
            value={TL}
            min={5}
            max={200}
            step={5}
            unit=" N·m"
            name="load torque"
            def="Where the dashed load line meets the torque curve (stable side) is the operating slip."
            onChange={setTL}
          />
          <Note>
            Raise the load past T_max and the motor stalls. A wound-rotor machine adds R₂ externally to start
            with high torque, then shorts it out for efficient running at small slip.
          </Note>
        </>
      }
    />
  )
}
