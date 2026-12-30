import { Note, Slider } from '@shared/components/Controls'
import { Lab2D } from '@shared/components/Lab'
import { arrow, C, plotBox, text } from '@shared/draw'
import { fmt, lin, useVals } from '@shared/vals'
import { scissor } from '../lib/statics'

/** Scissor lift: links of length 2L pinned at their centres, the feet joined by a spring, one foot sliding. */
export default function L10VirtualWork() {
  const [v, set] = useVals({ W: 1000, th: 40, L: 0.6, k: 5000 })
  const th = (v.th * Math.PI) / 180
  const now = scissor(v.W, v.k, v.L, th)
  const ths = lin(10, 80, 141)
  const energy = ths.map((t) => scissor(v.W, v.k, v.L, (t * Math.PI) / 180).V / 1000)
  const low = Math.min(...energy),
    high = Math.max(...energy)
  const draw = (g: CanvasRenderingContext2D, W: number, H: number) => {
    g.fillStyle = C.bg
    g.fillRect(0, 0, W, H)
    const sc = Math.min((H - 140) / (4 * 0.9), 120),
      cx = 170,
      by = H - 70
    const half = v.L * Math.cos(th) * sc,
      hgt = 2 * v.L * Math.sin(th) * sc
    g.strokeStyle = C.blue
    g.lineWidth = 6
    g.beginPath()
    g.moveTo(cx - half, by)
    g.lineTo(cx + half, by - hgt)
    g.moveTo(cx + half, by)
    g.lineTo(cx - half, by - hgt)
    g.stroke()
    g.fillStyle = C.axis
    g.fillRect(cx - half - 40, by + 4, 2 * half + 80, 4)
    g.fillStyle = '#2b3a5c'
    g.fillRect(cx - half - 30, by - hgt - 10, 2 * half + 60, 10)
    // The spring between the feet, red while it pulls
    g.strokeStyle = now.T > 0 ? C.red : C.axis
    g.lineWidth = 2
    g.beginPath()
    g.moveTo(cx - half, by + 24)
    for (let i = 1; i < 16; i++) g.lineTo(cx - half + (i * half) / 8, by + 24 + (i % 2 ? -7 : 7))
    g.lineTo(cx + half, by + 24)
    g.stroke()
    g.fillStyle = C.orange
    g.beginPath()
    g.arc(cx, by - hgt / 2, 5, 0, 7)
    g.fill()
    arrow(g, cx, by - hgt - 70, cx, by - hgt - 12, C.red, 4, 11)
    text(g, `W = ${v.W} N`, cx + 10, by - hgt - 50, C.red, 12)
    const { X, Y } = plotBox(
      g,
      { x: 420, y: 24, w: W - 460, h: H - 80 },
      [{ x: ths, y: energy, color: C.orange, label: 'potential energy V(θ)' }],
      {
        xlabel: 'θ [deg]',
        ylabel: 'V [kJ]',
        xr: [10, 80],
        yr: [low - (high - low) * 0.1, high + (high - low) * 0.1],
      },
    )
    g.fillStyle = '#fff'
    g.beginPath()
    g.arc(X(v.th), Y(now.V / 1000), 5, 0, 7)
    g.fill()
  }
  return (
    <Lab2D
      title="Virtual work: a scissor lift"
      sub="equilibrium where the energy curve is level, stable at a minimum"
      draw={draw}
      readout={`T=${fmt(now.T, 0)}\\ \\text{N}\\quad P=W\\cot\\theta-T=${fmt(now.P, 0)}\\ \\text{N}\\quad V=${fmt(now.V, 0)}\\ \\text{J}`}
      controls={
        <>
          <Slider
            label="W"
            name="platform load"
            def="Weight carried by the platform."
            value={v.W}
            min={200}
            max={3000}
            step={100}
            unit=" N"
            onChange={(q) => set('W', q)}
          />
          <Slider
            label="\theta"
            name="link angle"
            def="Angle of the scissor links with the horizontal."
            value={v.th}
            min={10}
            max={80}
            step={1}
            unit="°"
            onChange={(q) => set('th', q)}
          />
          <Slider
            label="L"
            name="half link length"
            def="Length from the base pivot to the central pin."
            value={v.L}
            min={0.3}
            max={1}
            step={0.05}
            unit=" m"
            onChange={(q) => set('L', q)}
          />
          <Slider
            label="k"
            name="spring stiffness"
            def="Pull of the spring for each metre stretched. Its free length is L."
            value={v.k}
            min={0}
            max={10000}
            step={250}
            unit=" N/m"
            onChange={(q) => set('k', q)}
          />
          <Note>
            P is the push on the sliding foot needed to hold the lift at this angle. Where P is zero it rests
            by itself: stably at a minimum of V, unstably at a maximum.
          </Note>
        </>
      }
    />
  )
}
