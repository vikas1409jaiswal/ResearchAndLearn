import { useMemo } from 'react'
import { Choice, Note, Slider } from '@shared/components/Controls'
import { Lab2D } from '@shared/components/Lab'
import { pmul } from '@shared/numeric'
import { C, plotBox, text } from '@shared/draw'
import { useState } from 'react'
import { stepInfo, tfSim } from '../lib/tf'

const f2 = (x: number, d = 2) => (Number.isFinite(x) ? x.toFixed(d) : '—')
export default function L08PoleZero() {
  const [zeta, setZeta] = useState(0.4),
    [wn, setWn] = useState(3),
    [p, setP] = useState(12),
    [z, setZ] = useState(4),
    [zmode, setZm] = useState<'off' | 'lhp' | 'rhp'>('off'),
    [pmode, setPm] = useState<'on' | 'off'>('on')
  const zeroAt = zmode === 'lhp' ? -z : zmode === 'rhp' ? z : null // zero location s = zeroAt
  const { num, den } = useMemo(() => {
    let d = [1, 2 * zeta * wn, wn * wn],
      n = [wn * wn]
    if (pmode === 'on') {
      d = pmul(d, [1, p])
      n = n.map((x) => x * p)
    }
    if (zeroAt !== null) {
      n = pmul(n, [1, -zeroAt]).map((x) => x / -zeroAt)
    } // zero at s = zeroAt, keep DC gain 1
    return { num: n, den: d }
  }, [zeta, wn, p, pmode, zeroAt])
  const sim = useMemo(() => tfSim(num, den, () => 1, 8, 0.002, 8), [num, den])
  const info = stepInfo(sim.t, sim.y)
  const under = Math.min(0, ...sim.y.filter(Number.isFinite))
  const re = -zeta * wn,
    im = wn * Math.sqrt(Math.max(0, 1 - zeta * zeta))
  const draw = (g: CanvasRenderingContext2D, W: number, H: number) => {
    g.fillStyle = C.bg
    g.fillRect(0, 0, W, H)
    const sw = Math.min(W * 0.42, H - 40),
      ox = 24,
      oy = 30,
      S = 7 // s-plane spans ±14
    const cx = ox + sw / 2,
      cy = oy + sw / 2,
      k = sw / 28
    g.fillStyle = 'rgba(255,85,96,.07)'
    g.fillRect(cx, oy, sw / 2, sw)
    g.strokeStyle = C.grid
    for (let i = -14; i <= 14; i += 2) {
      g.beginPath()
      g.moveTo(cx + i * k, oy)
      g.lineTo(cx + i * k, oy + sw)
      g.moveTo(ox, cy + i * k)
      g.lineTo(ox + sw, cy + i * k)
      g.stroke()
    }
    g.strokeStyle = C.axis
    g.lineWidth = 1.5
    g.beginPath()
    g.moveTo(cx, oy)
    g.lineTo(cx, oy + sw)
    g.moveTo(ox, cy)
    g.lineTo(ox + sw, cy)
    g.stroke()
    g.strokeRect(ox, oy, sw, sw)
    void S
    text(g, 's-plane  (× pole, ○ zero)', ox, oy - 10, C.text, 12)
    const cross = (a: number, b: number, col: string) => {
      g.strokeStyle = col
      g.lineWidth = 2.5
      g.beginPath()
      g.moveTo(cx + a * k - 6, cy - b * k - 6)
      g.lineTo(cx + a * k + 6, cy - b * k + 6)
      g.moveTo(cx + a * k - 6, cy - b * k + 6)
      g.lineTo(cx + a * k + 6, cy - b * k - 6)
      g.stroke()
    }
    cross(re, im, C.orange)
    if (im > 1e-6) cross(re, -im, C.orange)
    if (pmode === 'on') cross(-p, 0, C.cyan)
    if (zeroAt !== null) {
      g.strokeStyle = C.green
      g.lineWidth = 2.5
      g.beginPath()
      g.arc(cx + zeroAt * k, cy, 6, 0, 7)
      g.stroke()
    }
    const bx = ox + sw + 56,
      bw = W - bx - 16
    plotBox(
      g,
      { x: bx, y: oy + 6, w: bw, h: sw - 30 },
      [
        { x: [0, 8], y: [1, 1], color: C.grid, dash: [4, 4] },
        {
          x: sim.t,
          y: sim.y.map((v) => (Number.isFinite(v) ? Math.max(-2, Math.min(3, v)) : 0)),
          color: C.blue,
          label: 'step response y(t)',
        },
      ],
      { xlabel: 't [s]', xr: [0, 8] },
    )
  }
  return (
    <Lab2D
      title="Pole–zero explorer: how locations shape the step response"
      sub="G(s) with DC gain 1"
      draw={draw}
      readout={`\\zeta=${f2(zeta)},\\ \\omega_n=${f2(wn, 1)}\\Rightarrow s=${f2(re)}\\pm j${f2(im)}\\qquad M_p=${f2(info.os, 1)}\\%,\\ t_r=${f2(info.tr)}\\text{ s},\\ t_s=${f2(info.ts, 1)}\\text{ s}${under < -0.01 ? `\\qquad \\text{undershoot }${f2(under)}` : ''}`}
      controls={
        <>
          <Slider
            label="\zeta"
            name="damping ratio"
            def="Sets the angle of the dominant pair: cos⁻¹ζ from the negative real axis. Lower ζ = more overshoot."
            value={zeta}
            min={0.05}
            max={1.5}
            step={0.05}
            unit=""
            onChange={setZeta}
          />
          <Slider
            label="\omega_n"
            name="natural frequency"
            def="Distance of the dominant pair from the origin. Larger ωₙ = faster response."
            value={wn}
            min={0.5}
            max={8}
            step={0.1}
            unit=" rad/s"
            onChange={setWn}
          />
          <Choice
            label="Extra pole"
            value={pmode}
            options={[
              ['on', 'extra real pole'],
              ['off', 'pure 2nd order'],
            ]}
            onChange={setPm}
          />
          {pmode === 'on' && (
            <Slider
              label="p"
              name="extra pole at −p"
              def="A real pole at s=−p. If p ≫ ζωₙ it is 'far' and barely matters (dominant-pole approximation); if it is close, it slows the response."
              value={p}
              min={0.5}
              max={30}
              step={0.5}
              unit=""
              onChange={setP}
            />
          )}
          <Choice
            label="Zero"
            value={zmode}
            options={[
              ['off', 'no zero'],
              ['lhp', 'LHP zero'],
              ['rhp', 'RHP zero'],
            ]}
            onChange={setZm}
          />
          {zmode !== 'off' && (
            <Slider
              label="|z|"
              name="zero location"
              def="Zero at s = −|z| (LHP) or +|z| (RHP). Zeros add derivative-like terms: a LHP zero near the poles raises the overshoot; an RHP zero makes the response start in the wrong direction (undershoot)."
              value={z}
              min={0.5}
              max={12}
              step={0.5}
              unit=""
              onChange={setZ}
            />
          )}
          <Note>
            Drag ζ and ωₙ and watch the orange poles move. Add a close real pole: the response slows (a pole
            you can’t ignore). Add a LHP zero: overshoot grows. An RHP zero ("non-minimum phase") makes y go
            negative first — as in steering a long truck in reverse.
          </Note>
        </>
      }
    />
  )
}
