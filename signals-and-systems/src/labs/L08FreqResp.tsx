import { useState } from 'react'
import { Choice, Note, Slider } from '@shared/components/Controls'
import { Lab2D } from '@shared/components/Lab'
import { C, plotBox } from '@shared/draw'
import { type Cx, cabs, cadd, carg, cdiv } from '@shared/numeric'
import { fmt, lin, useVals } from '@shared/vals'

type Kind = 'lp1' | 'lp2' | 'ap'
export default function L08FreqResp() {
  const [kind, setKind] = useState<Kind>('lp2')
  const [v, set] = useVals({ w0: 10, z: 0.3 })
  const H = (w: number): Cx => {
    const s: Cx = [0, w],
      w0 = v.w0
    if (kind === 'lp1') return cdiv([w0, 0], cadd(s, [w0, 0]))
    if (kind === 'lp2')
      return cdiv([w0 * w0, 0], cadd(cadd([-w * w, 0], [0, 2 * v.z * w0 * w]), [w0 * w0, 0]))
    return cdiv(cadd([w0, 0], [0, -w]), cadd([w0, 0], [0, w])) // all-pass (w0 − jω)/(w0 + jω)
  }
  const lw = lin(-1, 3, 300),
    ws = lw.map((q) => 10 ** q)
  const mag = ws.map((w) => 20 * Math.log10(cabs(H(w)))),
    ph = ws.map((w) => (carg(H(w)) * 180) / Math.PI)
  // unwrap phase and differentiate for group delay τ = −dφ/dω
  const un: number[] = []
  let off = 0
  ph.forEach((p, i) => {
    if (i && p + off - un[i - 1] > 180) off -= 360
    if (i && p + off - un[i - 1] < -180) off += 360
    un.push(p + off)
  })
  const gd = ws.map((w, i) => (i === 0 ? 0 : -(((un[i] - un[i - 1]) * Math.PI) / 180) / (w - ws[i - 1])))
  const draw = (g: CanvasRenderingContext2D, W: number, Hh: number) => {
    g.fillStyle = C.bg
    g.fillRect(0, 0, W, Hh)
    const h3 = (Hh - 150) / 3,
      bw = W - 110
    plotBox(g, { x: 70, y: 20, w: bw, h: h3 }, [{ x: ws, y: mag, color: C.blue, label: '|H| [dB]' }], {
      logx: true,
      xr: [0.1, 1000],
      yr: [-60, 20],
    })
    plotBox(
      g,
      { x: 70, y: 20 + h3 + 35, w: bw, h: h3 },
      [{ x: ws, y: un, color: C.orange, label: 'phase [°]' }],
      { logx: true, xr: [0.1, 1000] },
    )
    plotBox(
      g,
      { x: 70, y: 20 + 2 * (h3 + 35), w: bw, h: h3 },
      [{ x: ws.slice(1), y: gd.slice(1), color: C.green, label: 'group delay [s]' }],
      { logx: true, xlabel: 'ω [rad/s]', xr: [0.1, 1000] },
    )
  }
  const dc = cabs(H(0.01)),
    tau0 = kind === 'lp1' ? 1 / v.w0 : kind === 'ap' ? 2 / v.w0 : (2 * v.z) / v.w0
  return (
    <Lab2D
      title="Frequency response: magnitude, phase, group delay"
      sub="how an LTI system treats each sinusoid — and each frequency's delay"
      draw={draw}
      readout={`|H(0)|=${fmt(dc, 2)}\\quad \\tau_g(0)=-\\dfrac{d\\angle H}{d\\omega}\\Big|_0=${fmt(tau0, 3)}\\ \\text{s}\\quad \\omega_0=${v.w0}\\ \\text{rad/s}${kind === 'lp2' ? `\\quad \\zeta=${v.z.toFixed(2)}\\ (\\text{peak }${fmt(v.z < 0.707 ? 20 * Math.log10(1 / (2 * v.z * Math.sqrt(1 - v.z * v.z))) : 0, 1)}\\ \\text{dB})` : ''}`}
      controls={
        <>
          <Choice
            label="System"
            value={kind}
            onChange={setKind}
            options={[
              ['lp1', 'First-order low-pass'],
              ['lp2', 'Second-order low-pass'],
              ['ap', 'All-pass'],
            ]}
          />
          <Slider
            label="\omega_0"
            name="corner frequency"
            def="Natural/corner frequency of the system."
            value={v.w0}
            min={1}
            max={100}
            step={1}
            unit=" rad/s"
            onChange={(q) => set('w0', q)}
          />
          <Slider
            label="\zeta"
            name="damping ratio"
            def="Second-order only: damping. Below 0.707 the response peaks near ω₀."
            value={v.z}
            min={0.05}
            max={1.5}
            step={0.05}
            unit=""
            onChange={(q) => set('z', q)}
          />
          <Note>
            For input e^(jωt) the output is H(jω)e^(jωt): magnitude |H| scales, phase ∠H shifts. A pure delay
            shows up as linear phase; the group delay τ_g = −d∠H/dω is the delay of a narrow-band group of
            frequencies. The all-pass has |H| = 1 at all frequencies yet a frequency-dependent delay — it
            distorts waveforms without changing the spectrum’s magnitude. Low damping gives a resonant peak
            and a sharp phase swing with a large delay near ω₀.
          </Note>
        </>
      }
    />
  )
}
