import { Note, Slider } from '@shared/components/Controls'
import { Lab2D } from '@shared/components/Lab'
import { arrow, C, plotBox, text } from '@shared/draw'
import { fmt, lin, useVals } from '@shared/vals'

export default function L09Belt() {
  const [v, set] = useVals({ mu: 0.3, turns: 1, T2: 100 })
  const beta = v.turns * 2 * Math.PI,
    ratio = Math.exp(v.mu * beta),
    T1 = v.T2 * ratio
  const bs = lin(0, 4, 100)
  const draw = (g: CanvasRenderingContext2D, W: number, H: number) => {
    g.fillStyle = C.bg
    g.fillRect(0, 0, W, H)
    const cx = 130,
      cy = H / 2 - 10,
      R = 50
    g.fillStyle = '#2b3a5c'
    g.beginPath()
    g.arc(cx, cy, R, 0, 7)
    g.fill()
    g.strokeStyle = C.orange
    g.lineWidth = 3
    const n = Math.max(1, Math.ceil(v.turns))
    for (let k = 0; k < n; k++) {
      g.beginPath()
      g.arc(cx, cy, R + 3 + k * 3, 0.5 * Math.PI, Math.PI * (0.5 + 2 * Math.min(1, v.turns - k)), false)
      g.stroke()
    }
    arrow(g, cx - R, cy + 80, cx - R, cy + 8, C.red, 4, 11)
    text(
      g,
      `T₁ = ${T1 >= 1e5 ? T1.toExponential(1) : T1.toFixed(0)} N (load side)`,
      cx - R - 90,
      cy + 98,
      C.red,
      12,
    )
    arrow(g, cx, cy + R + 5 + n * 3 + 40, cx, cy + R + 5 + n * 3 + 2, C.green, 3, 9)
    text(g, `T₂ = ${v.T2} N (hold)`, cx + 14, cy + R + 28 + n * 3, C.green, 12)
    const { X, Y } = plotBox(
      g,
      { x: 330, y: 24, w: W - 370, h: H - 80 },
      [0.1, 0.2, 0.3, 0.5].map((m, i) => ({
        x: bs,
        y: bs.map((t) => Math.min(1e4, Math.exp(m * t * 2 * Math.PI))),
        color: [C.cyan, C.blue, C.green, C.purple][i],
        label: `μ=${m}`,
      })),
      { xlabel: 'turns of wrap', ylabel: 'T₁/T₂', logy: true, xr: [0, 4], yr: [1, 1e4] },
    )
    g.fillStyle = C.orange
    g.beginPath()
    g.arc(X(v.turns), Y(Math.min(1e4, ratio)), 6, 0, 7)
    g.fill()
  }
  return (
    <Lab2D
      title="Belt (capstan) friction"
      sub="T₁ = T₂ e^{μβ}: friction grows exponentially with the angle of wrap"
      draw={draw}
      readout={`\\dfrac{T_1}{T_2}=e^{\\mu\\beta}=e^{${fmt(v.mu, 2)}\\times${fmt(beta, 2)}}=${fmt(ratio, 1)}\\quad T_1=${fmt(T1, 0)}\\ \\text{N}\\quad \\beta=${fmt(v.turns * 360, 0)}^\\circ`}
      controls={
        <>
          <Slider
            label="\mu"
            name="friction coefficient"
            def="Coefficient of friction between rope and drum."
            value={v.mu}
            min={0.05}
            max={0.8}
            step={0.01}
            unit=""
            onChange={(q) => set('mu', q)}
          />
          <Slider
            label="n"
            name="turns of wrap"
            def="Number of turns of rope around the drum (angle β = 2πn)."
            value={v.turns}
            min={0.25}
            max={4}
            step={0.25}
            unit=""
            onChange={(q) => set('turns', q)}
          />
          <Slider
            label="T_2"
            name="holding force"
            def="Tension applied by the person holding the free end."
            value={v.T2}
            min={10}
            max={500}
            step={10}
            unit=" N"
            onChange={(q) => set('T2', q)}
          />
          <Note>
            A rope wrapped around a rough fixed drum can hold a huge load with a small pull: just before
            slipping, T₁/T₂ = e^(μβ). The ratio is independent of drum radius. One turn at μ = 0.3 already
            gives 6.6; three turns give 286. This is why a sailor can hold a boat with a couple of turns round
            a bollard. For a belt drive the same formula limits the power that can be transmitted before
            slipping.
          </Note>
        </>
      }
    />
  )
}
