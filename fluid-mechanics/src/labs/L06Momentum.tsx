import { useState } from 'react'
import { Note, Slider } from '@shared/components/Controls'
import { Lab2D } from '@shared/components/Lab'
import { arrow, C, plotBox, text } from '@shared/draw'

const rho = 1000
export default function L06Momentum() {
  const [V, setV] = useState(30)
  const [d, setD] = useState(50)
  const [th, setTh] = useState(165) // deflection angle of the jet by the bucket
  const [u, setU] = useState(15)
  const A = Math.PI * (d / 2000) ** 2,
    Q = A * V
  const k = 1 - Math.cos((th * Math.PI) / 180)
  const F = rho * Q * (V - u) * k // series of buckets: whole jet flow is used
  const P = F * u,
    Pjet = 0.5 * rho * Q * V * V,
    eta = P / Pjet
  const draw = (g: CanvasRenderingContext2D, W: number, H: number, t: number) => {
    const cy = H * 0.3,
      bx = W * 0.45 + ((u * t * 8) % 60) * 0
    g.fillStyle = C.cyan
    g.fillRect(40, cy - d / 20, bx - 40, d / 10)
    arrow(g, 60, cy - 40, 60 + V * 2, cy - 40, C.orange, 3)
    text(g, `V = ${V} m/s`, 60, cy - 50, C.orange)
    // bucket (a curved vane turning the jet through th degrees)
    g.strokeStyle = '#e8c36a'
    g.lineWidth = 8
    g.beginPath()
    g.arc(bx + 20, cy, 36, Math.PI * 0.5, Math.PI * 1.5, false)
    g.stroke()
    const r = (th * Math.PI) / 180
    arrow(g, bx + 10, cy, bx + 10 + 70 * Math.cos(r), cy - 70 * Math.sin(r), C.cyan, 3)
    arrow(g, bx + 60, cy + 10, bx + 60 + (F / (rho * A * V * V)) * 60 + 20, cy + 10, C.red, 4)
    text(g, `F = ${(F / 1000).toFixed(2)} kN`, bx + 60, cy + 38, C.red)
    arrow(g, bx - 10, cy + 70, bx - 10 + u * 2, cy + 70, C.green, 3)
    text(g, `bucket speed u = ${u} m/s`, bx - 10, cy + 90, C.green)
    const us: number[] = [],
      ps: number[] = []
    for (let x = 0; x <= V; x += V / 60) {
      us.push(x)
      ps.push((rho * Q * (V - x) * k * x) / 1000)
    }
    const { X, Y } = plotBox(
      g,
      { x: 70, y: H * 0.55, w: W - 120, h: H * 0.35 },
      [{ x: us, y: ps, color: C.orange }],
      { xlabel: 'bucket speed u (m/s)', ylabel: 'power (kW)' },
    )
    g.fillStyle = '#fff'
    g.beginPath()
    g.arc(X(u), Y(P / 1000), 5, 0, 7)
    g.fill()
    g.strokeStyle = C.axis
    g.setLineDash([4, 4])
    g.beginPath()
    g.moveTo(X(V / 2), Y(0))
    g.lineTo(X(V / 2), H * 0.55)
    g.stroke()
    g.setLineDash([])
    text(g, 'u = V/2', X(V / 2) + 4, H * 0.55 + 12, C.axis)
  }
  return (
    <Lab2D
      title="Jet on a vane — momentum equation & Pelton wheel"
      sub="control volume around the bucket"
      animate
      draw={draw}
      readout={`F=\\rho Q\\,(V-u)\\,(1-\\cos\\theta)=${(F / 1000).toFixed(2)}\\ \\text{kN}\\quad P=Fu=${(P / 1000).toFixed(1)}\\ \\text{kW}\\quad \\eta=\\dfrac{P}{\\tfrac12\\rho QV^2}=${(eta * 100).toFixed(0)}\\%`}
      controls={
        <>
          <Slider
            label="V"
            value={V}
            min={10}
            max={60}
            unit=" m/s"
            name="jet speed"
            def="Speed of the water jet leaving the nozzle."
            onChange={setV}
          />
          <Slider
            label="d"
            value={d}
            min={10}
            max={100}
            unit=" mm"
            name="jet diameter"
            def="Diameter of the jet; flow rate is Q = (π d²/4) V."
            onChange={setD}
          />
          <Slider
            label="\theta"
            value={th}
            min={0}
            max={180}
            unit="°"
            name="deflection angle"
            def="Angle through which the vane turns the jet. 90° is a flat plate; ≈165° is a Pelton bucket."
            onChange={setTh}
          />
          <Slider
            label="u"
            value={u}
            min={0}
            max={V}
            step={0.5}
            unit=" m/s"
            name="vane speed"
            def="Speed at which the bucket moves in the jet direction."
            onChange={setU}
          />
          <Note>
            Power is zero when the bucket is stationary (u = 0, no motion) and when u = V (no relative speed);
            the maximum is at u = V/2, giving η → (1 − cos θ)/2 — nearly 100 % for θ ≈ 180°.
          </Note>
        </>
      }
    />
  )
}
