import { useState } from 'react'
import { Choice, Note, Slider } from '@shared/components/Controls'
import { Lab2D } from '@shared/components/Lab'
import { C, text } from '@shared/draw'

type Mode = 'ring' | 'sun' | 'carrier'
export default function L03Epicyclic() {
  const [Zs, setZs] = useState(24),
    [Zp, setZp] = useState(18),
    [mode, setMode] = useState<Mode>('ring'),
    [rpm, setRpm] = useState(60)
  const Zr = Zs + 2 * Zp
  // angular speeds (rpm). Tabular: (ws - wc) / (wr - wc) = -Zr/Zs
  let ws = 0,
    wr = 0,
    wc = 0,
    inName = '',
    outName = ''
  if (mode === 'ring') {
    wr = 0
    ws = rpm
    wc = ws / (1 + Zr / Zs)
    inName = 'sun'
    outName = 'carrier'
  } else if (mode === 'sun') {
    ws = 0
    wr = rpm
    wc = wr / (1 + Zs / Zr)
    inName = 'ring'
    outName = 'carrier'
  } else {
    wc = 0
    ws = rpm
    wr = (-Zs / Zr) * ws
    inName = 'sun'
    outName = 'ring'
  }
  const wp = wc - (Zs / Zp) * (ws - wc)
  const out = mode === 'carrier' ? wr : wc,
    ratio = out / rpm
  const draw = (g: CanvasRenderingContext2D, w: number, h: number, tm: number) => {
    const m = Math.min(w * 0.5, h) / (2 * (Zs / 2 + Zp + 3)),
      cx = w * 0.36,
      cy = h / 2
    const rs = (Zs / 2) * m,
      rp = (Zp / 2) * m,
      rr = (Zr / 2) * m
    const ang = (rpmv: number) => ((rpmv * 2 * Math.PI) / 60) * tm * 0.25 // slowed for display
    const teethRing = (
      x: number,
      y: number,
      rad: number,
      z: number,
      a: number,
      col: string,
      inner = false,
    ) => {
      g.strokeStyle = col
      g.lineWidth = 2
      g.beginPath()
      g.arc(x, y, rad, 0, 7)
      g.stroke()
      g.lineWidth = 3
      for (let i = 0; i < z; i++) {
        const t = a + (i * 2 * Math.PI) / z,
          r0 = rad,
          r1 = inner ? rad - m * 0.9 : rad + m * 0.9
        g.beginPath()
        g.moveTo(x + r0 * Math.cos(t), y + r0 * Math.sin(t))
        g.lineTo(x + r1 * Math.cos(t), y + r1 * Math.sin(t))
        g.stroke()
      }
      g.strokeStyle = '#fff'
      g.lineWidth = 2
      g.beginPath()
      g.moveTo(x, y)
      g.lineTo(x + rad * 0.9 * Math.cos(a), y + rad * 0.9 * Math.sin(a))
      g.stroke()
    }
    teethRing(cx, cy, rr, Zr, ang(wr), C.purple, true)
    teethRing(cx, cy, rs, Zs, ang(ws), C.orange)
    const ac = ang(wc)
    for (let k = 0; k < 3; k++) {
      const a0 = ac + (k * 2 * Math.PI) / 3,
        px = cx + (rs + rp) * Math.cos(a0),
        py = cy + (rs + rp) * Math.sin(a0)
      teethRing(px, py, rp, Zp, ang(wp) + 0 * a0, C.green)
      g.strokeStyle = '#ffffff55'
      g.lineWidth = 2
      g.beginPath()
      g.moveTo(cx, cy)
      g.lineTo(px, py)
      g.stroke()
    }
    const tx = w * 0.64,
      rows = [
        ['sun', ws, C.orange, Zs],
        ['planet (on carrier)', wp, C.green, Zp],
        ['ring', wr, C.purple, Zr],
        ['carrier arm', wc, '#fff', 0],
      ] as const
    text(g, `Zs=${Zs}, Zp=${Zp}, Zr = Zs+2Zp = ${Zr}`, tx, 40, C.text, 14)
    text(g, 'speeds (rpm, + = same sense as input)', tx, 64, C.axis, 12)
    rows.forEach(([n, v, col], i) => {
      text(g, `${n}`, tx, 100 + i * 30, col, 13)
      text(g, v.toFixed(1), tx + 190, 100 + i * 30, C.text, 13, 'right')
    })
    text(g, `${mode === 'carrier' ? 'fixed: carrier' : 'fixed: ' + mode}`, tx, 240, C.red, 13)
    text(g, `${inName} → ${outName}`, tx, 266, C.axis, 13)
  }
  const Rtxt =
    mode === 'ring' ? `1+\\frac{Z_r}{Z_s}` : mode === 'sun' ? `\\frac{1}{1+Z_s/Z_r}` : `-\\frac{Z_s}{Z_r}`
  return (
    <Lab2D
      title="Epicyclic (planetary) gear train"
      sub="sun, three planets on a carrier, internal ring gear — pick which member is held"
      animate
      draw={draw}
      readout={`\\frac{N_s-N_c}{N_r-N_c}=-\\frac{Z_r}{Z_s}\\quad \\frac{N_{out}}{N_{in}}=${Rtxt}\\ \\Rightarrow\\ ${ratio.toFixed(3)}`}
      controls={
        <>
          <Choice
            label="Fixed member"
            value={mode}
            options={[
              ['ring', 'Ring fixed (sun → carrier)'],
              ['sun', 'Sun fixed (ring → carrier)'],
              ['carrier', 'Carrier fixed (sun → ring)'],
            ]}
            onChange={setMode}
          />
          <Slider
            label="Z_s"
            value={Zs}
            min={12}
            max={40}
            step={2}
            unit=" teeth"
            name="sun teeth"
            def="Number of teeth on the central sun gear."
            onChange={setZs}
          />
          <Slider
            label="Z_p"
            value={Zp}
            min={10}
            max={30}
            step={2}
            unit=" teeth"
            name="planet teeth"
            def="Number of teeth on each planet. The ring then has Zs + 2Zp teeth."
            onChange={setZp}
          />
          <Slider
            label="N_in"
            value={rpm}
            min={10}
            max={200}
            step={10}
            unit=" rpm"
            name="input speed"
            def="Speed of the driving member."
            onChange={setRpm}
          />
          <Note>
            Ring fixed, sun in, carrier out gives a big reduction in a tiny package: ratio 1 + Zr/Zs (e.g. 4:1
            and up). Holding the carrier turns it into an ordinary reverse gear pair. The tabular method just
            applies the relative-speed equation (Ns−Nc)/(Nr−Nc) = −Zr/Zs.
          </Note>
        </>
      }
    />
  )
}
