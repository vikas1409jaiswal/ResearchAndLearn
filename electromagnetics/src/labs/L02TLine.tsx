import { useState } from 'react'
import { Note, Slider } from '@shared/components/Controls'
import { Lab2D } from '@shared/components/Lab'
import { cabs, carg, cdiv, csub, cadd, type Cx } from '@shared/numeric'
import { C, plotBox, text } from '@shared/draw'

export default function L02TLine() {
  const [RL, setRL] = useState(100),
    [XL, setXL] = useState(0),
    [Z0, setZ0] = useState(50)
  const ZL: Cx = [RL, XL],
    Zo: Cx = [Z0, 0]
  const G = cdiv(csub(ZL, Zo), cadd(ZL, Zo)),
    gm = cabs(G),
    th = carg(G)
  const vswr = gm > 0.9999 ? Infinity : (1 + gm) / (1 - gm)
  const zs: number[] = [],
    vs: number[] = []
  for (let i = 0; i <= 200; i++) {
    const z = i / 200
    zs.push(z)
    vs.push(Math.sqrt(Math.max(0, 1 + gm * gm + 2 * gm * Math.cos(th - 4 * Math.PI * z))))
  }
  const draw = (g: CanvasRenderingContext2D, w: number, h: number, t: number) => {
    const pw = w * 0.58
    const { X, Y } = plotBox(
      g,
      { x: 60, y: 30, w: pw, h: h - 100 },
      [
        { x: zs, y: vs, color: C.orange, label: '|V(z)| / |V⁺|   (cyan: instantaneous wave)' },
        { x: [0, 1], y: [1 + gm, 1 + gm], color: C.red, dash: [4, 4] },
        { x: [0, 1], y: [1 - gm, 1 - gm], color: C.green, dash: [4, 4] },
      ],
      {
        xr: [0, 1],
        yr: [0, 2.1],
        xlabel: 'distance from load z (wavelengths)  — load at z = 0',
        ylabel: '|V|',
      },
    )
    // travelling-wave snapshot
    const snap: number[] = zs.map(
      (z) => Math.cos(2 * Math.PI * z - t * 3) + gm * Math.cos(-2 * Math.PI * z - t * 3 + th),
    )
    g.strokeStyle = C.cyan + '99'
    g.lineWidth = 1.5
    g.beginPath()
    snap.forEach((v, i) => (i ? g.lineTo(X(zs[i]), Y(1 + v / 2.2)) : g.moveTo(X(zs[i]), Y(1 + v / 2.2))))
    g.stroke()
    // Smith-chart-style Γ plane
    const sx = 60 + pw + (w - 60 - pw) / 2 + 10,
      sy = h * 0.42,
      sr = Math.max(0, Math.min((w - pw - 120) / 2, h * 0.33))
    g.strokeStyle = C.axis
    g.lineWidth = 1.5
    g.beginPath()
    g.arc(sx, sy, sr, 0, 7)
    g.stroke()
    g.strokeStyle = C.grid
    g.beginPath()
    g.moveTo(sx - sr, sy)
    g.lineTo(sx + sr, sy)
    g.moveTo(sx, sy - sr)
    g.lineTo(sx, sy + sr)
    g.stroke()
    g.strokeStyle = C.orange
    g.setLineDash([4, 4])
    g.beginPath()
    g.arc(sx, sy, sr * gm, 0, 7)
    g.stroke()
    g.setLineDash([])
    const a = th - 4 * Math.PI * ((t * 0.05) % 1)
    g.fillStyle = '#fff'
    g.beginPath()
    g.arc(sx + sr * gm * Math.cos(th), sy - sr * gm * Math.sin(th), 6, 0, 7)
    g.fill()
    g.fillStyle = C.green
    g.beginPath()
    g.arc(sx + sr * gm * Math.cos(a), sy - sr * gm * Math.sin(a), 5, 0, 7)
    g.fill()
    text(g, 'Γ plane (unit circle)', sx, sy - sr - 10, C.axis, 12, 'center')
    text(g, 'white: Γ at load', sx, sy + sr + 18, C.axis, 11, 'center')
    text(g, 'green: toward source', sx, sy + sr + 34, C.axis, 11, 'center')
  }
  return (
    <Lab2D
      title="Transmission line — standing waves and reflection"
      sub="lossless line of impedance Z₀ terminated in a load Z_L"
      animate
      draw={draw}
      readout={`\\Gamma=\\frac{Z_L-Z_0}{Z_L+Z_0}=${gm.toFixed(3)}\\angle${((th * 180) / Math.PI).toFixed(0)}^\\circ\\quad \\text{VSWR}=\\frac{1+|\\Gamma|}{1-|\\Gamma|}=${isFinite(vswr) ? vswr.toFixed(2) : '∞'}\\quad \\text{return loss}=${gm > 0 ? (-20 * Math.log10(gm)).toFixed(1) : '∞'}\\text{ dB}`}
      controls={
        <>
          <Slider
            label="R_L"
            value={RL}
            min={0}
            max={300}
            step={5}
            unit=" Ω"
            name="load resistance"
            def="Resistive part of the termination."
            onChange={setRL}
          />
          <Slider
            label="X_L"
            value={XL}
            min={-150}
            max={150}
            step={5}
            unit=" Ω"
            name="load reactance"
            def="Reactive part of the termination: positive inductive, negative capacitive."
            onChange={setXL}
          />
          <Slider
            label="Z_0"
            value={Z0}
            min={25}
            max={100}
            step={5}
            unit=" Ω"
            name="characteristic impedance"
            def="Impedance of the line itself; 50 Ω for coax, 75 Ω for video."
            onChange={setZ0}
          />
          <Note>
            A matched load (Z_L = Z₀) gives Γ = 0, a flat |V| and VSWR 1 — all power is absorbed. A short or
            open circuit gives |Γ| = 1: total reflection, standing-wave nulls and infinite VSWR. Maxima are
            spaced λ/2 apart.
          </Note>
        </>
      }
    />
  )
}
