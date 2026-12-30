import { useMemo, useState } from 'react'
import { Choice, Note, Slider } from '@shared/components/Controls'
import { Lab2D } from '@shared/components/Lab'
import { pmul } from '@shared/numeric'
import { C, plotBox, text } from '@shared/draw'
import { fresp, logspace, stepInfo, tfSim, unwrap } from '../lib/tf'

const f = (x: number, d = 1) => (Number.isFinite(x) ? x.toFixed(d) : '—')
const P_N = [10],
  P_D = [1, 1, 0] // plant 10 / (s (s+1))
export default function L09LeadLag() {
  const [kind, setKind] = useState<'none' | 'lead' | 'lag'>('lead')
  const [Kc, setKc] = useState(1),
    [wm, setWm] = useState(6),
    [alpha, setAlpha] = useState(8)
  const { N, D, zc, pc } = useMemo(() => {
    if (kind === 'none') return { N: P_N.map((x) => x * Kc), D: P_D, zc: 0, pc: 0 }
    const r = Math.sqrt(alpha),
      zc = kind === 'lead' ? wm / r : wm * r,
      pc = kind === 'lead' ? wm * r : wm / r
    // C(s) = Kc (1 + s/zc)/(1 + s/pc)
    return {
      N: pmul(
        P_N.map((x) => x * Kc),
        [1 / zc, 1],
      ),
      D: pmul(P_D, [1 / pc, 1]),
      zc,
      pc,
    }
  }, [kind, Kc, wm, alpha])
  const ws = useMemo(() => logspace(-1, 2.7, 240), [])
  const fr = useMemo(() => ws.map((w) => fresp(N, D, w)), [ws, N, D])
  const mag = fr.map((r) => 20 * Math.log10(r.mag)),
    ph = unwrap(fr.map((r) => r.ph)).map((x) => (x * 180) / Math.PI)
  let gc = NaN,
    pm = NaN
  for (let i = 1; i < ws.length; i++)
    if (mag[i - 1] >= 0 && mag[i] < 0) {
      const a = mag[i - 1] / (mag[i - 1] - mag[i])
      gc = ws[i - 1] * (ws[i] / ws[i - 1]) ** a
      pm = 180 + ph[i - 1] + a * (ph[i] - ph[i - 1])
      break
    }
  const cl = useMemo(() => {
    const den = D.map((x, i) => x + (i >= D.length - N.length ? N[i - (D.length - N.length)] : 0))
    return tfSim(N, den, () => 1, 6, 0.001, 10)
  }, [N, D])
  const info = stepInfo(cl.t, cl.y)
  const draw = (g: CanvasRenderingContext2D, W: number, H: number) => {
    g.fillStyle = C.bg
    g.fillRect(0, 0, W, H)
    const lw = W * 0.5,
      h2 = (H - 110) / 2
    const b1 = plotBox(
      g,
      { x: 56, y: 22, w: lw - 70, h: h2 },
      [
        { x: ws, y: mag, color: C.blue, label: '|L| [dB]' },
        { x: [0.1, 500], y: [0, 0], color: C.grid },
      ],
      { logx: true, yr: [-60, 60] },
    )
    const b2 = plotBox(
      g,
      { x: 56, y: 22 + h2 + 46, w: lw - 70, h: h2 },
      [
        { x: ws, y: ph, color: C.orange, label: '∠L [deg]' },
        { x: [0.1, 500], y: [-180, -180], color: C.red, dash: [4, 4] },
      ],
      { logx: true, xlabel: 'ω [rad/s]', yr: [-270, -90] },
    )
    if (Number.isFinite(gc)) {
      g.strokeStyle = C.green
      g.setLineDash([4, 3])
      g.beginPath()
      g.moveTo(b1.X(gc), 22)
      g.lineTo(b1.X(gc), 22 + 2 * h2 + 46)
      g.stroke()
      g.setLineDash([])
      text(g, `ωgc=${f(gc)}  PM=${f(pm, 0)}°`, 66, 22 + 2 * h2 + 62, C.green, 13)
    }
    void b2
    plotBox(
      g,
      { x: lw + 40, y: 22, w: W - lw - 56, h: H - 100 },
      [
        { x: [0, 6], y: [1, 1], color: C.grid, dash: [4, 4] },
        {
          x: cl.t,
          y: cl.y.map((v) => (Number.isFinite(v) ? Math.min(3, v) : 0)),
          color: C.green,
          label: 'closed-loop step',
        },
      ],
      { xlabel: 't [s]', xr: [0, 6] },
    )
  }
  return (
    <Lab2D
      title="Lead / lag compensator design on a type-1 plant"
      sub="P(s)=10/(s(s+1)) · C(s)=K(1+s/z)/(1+s/p)"
      draw={draw}
      readout={`C(s)=${kind === 'none' ? 'K' : `K\\dfrac{1+s/${f(zc)}}{1+s/${f(pc)}}`}\\qquad \\omega_{gc}=${f(gc)}\\text{ rad/s},\\ PM=${f(pm, 0)}^\\circ${kind === 'lead' ? `\\ (\\phi_{max}=${f((Math.asin((alpha - 1) / (alpha + 1)) * 180) / Math.PI, 0)}^\\circ\\text{ at }\\omega_m=${wm})` : ''}\\qquad M_p=${f(info.os, 0)}\\%,\\ t_s=${f(info.ts, 1)}\\text{ s}`}
      controls={
        <>
          <Choice
            label="Compensator"
            value={kind}
            options={[
              ['none', 'gain only'],
              ['lead', 'lead'],
              ['lag', 'lag'],
            ]}
            onChange={setKind}
          />
          <Slider
            label="K"
            name="loop gain"
            def="Overall gain. Raising it pushes the gain crossover to a higher frequency, where the phase is worse."
            value={Kc}
            min={0.1}
            max={10}
            step={0.1}
            unit=""
            onChange={setKc}
          />
          {kind !== 'none' && (
            <>
              <Slider
                label="\omega_m"
                name="centre frequency"
                def="Geometric centre of the compensator's pole and zero: where the lead adds its maximum phase (lead) or the lag's phase dip is deepest (lag). Place it at the desired gain crossover."
                value={wm}
                min={0.5}
                max={30}
                step={0.5}
                unit=" rad/s"
                onChange={setWm}
              />
              <Slider
                label="\alpha"
                name="pole/zero ratio"
                def="Ratio p/z (lead) or z/p (lag). A lead with ratio α adds up to sin⁻¹((α−1)/(α+1)) of phase but also raises high-frequency gain by α (more noise)."
                value={alpha}
                min={1.5}
                max={30}
                step={0.5}
                unit=""
                onChange={setAlpha}
              />
            </>
          )}
          <Note>
            Gain only, K=1: low phase margin → ringing. Add a <b>lead</b> with ω_m near the crossover: PM
            jumps and the overshoot falls. A <b>lag</b> does the opposite job: it lowers gain at high
            frequency to <i>create</i> margin (and boosts low-frequency gain for accuracy) at the cost of
            speed.
          </Note>
        </>
      }
    />
  )
}
