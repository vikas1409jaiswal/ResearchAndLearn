import { Note, Slider } from '@shared/components/Controls'
import { Lab2D } from '@shared/components/Lab'
import { arrow, C, plotBox, text } from '@shared/draw'
import { fmt, lin, useVals } from '@shared/vals'

/** Scissor lift (one X): links of length 2L pinned at their centres; foot slides horizontally. Platform load W; push P at the sliding foot. */
export default function L10VirtualWork() {
  const [v, set] = useVals({ W: 1000, th: 40, L: 0.6 })
  const th = (v.th * Math.PI) / 180
  const P = v.W / Math.tan(th) // W δh = P δx with h = 2L sinθ and foot separation x = 2L cosθ
  const ths = lin(15, 80, 100)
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
    g.fillStyle = C.orange
    g.beginPath()
    g.arc(cx, by - hgt / 2, 5, 0, 7)
    g.fill()
    arrow(g, cx, by - hgt - 70, cx, by - hgt - 12, C.red, 4, 11)
    text(g, `W = ${v.W} N`, cx + 10, by - hgt - 50, C.red, 12)
    arrow(g, cx + half + 90, by - 4, cx + half + 12, by - 4, C.green, 4, 11)
    text(g, `P = ${P.toFixed(0)} N`, cx + half + 20, by - 18, C.green, 12)
    plotBox(
      g,
      { x: 420, y: 24, w: W - 460, h: H - 80 },
      [
        {
          x: ths,
          y: ths.map((t) => v.W / Math.tan((t * Math.PI) / 180) / 1000),
          color: C.orange,
          label: 'P(θ) = W cotθ',
        },
      ],
      { xlabel: 'θ [deg]', ylabel: 'push P [kN]', xr: [15, 80], yr: [0, (v.W * 2) / 1000] },
    )
  }
  return (
    <Lab2D
      title="Virtual work: a scissor lift"
      sub="find the equilibrium force without drawing a single free-body diagram of the links"
      draw={draw}
      readout={`h=2L\\sin\\theta=${fmt(2 * v.L * Math.sin(th), 2)}\\ \\text{m}\\quad \\delta U=W\\delta h-P\\delta x=0\\Rightarrow P=W\\cot\\theta=${fmt(P, 0)}\\ \\text{N}\\quad \\text{mech. advantage }W/P=${fmt(v.W / P, 2)}`}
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
            min={15}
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
          <Note>
            For a system with one degree of freedom in equilibrium, the total virtual work of the active
            forces in any virtual displacement δθ is zero. Here the platform rises h = 2L sinθ (δh = 2L cosθ
            δθ) while the sliding foot (foot separation 2L cosθ) moves by δx = −2L sinθ δθ. W δh = P δx in
            magnitude gives P = W cotθ. The push needed grows without limit as the lift is lowered (θ → 0):
            the mechanism is a toggle. Reactions and internal pin forces never appear.
          </Note>
        </>
      }
    />
  )
}
