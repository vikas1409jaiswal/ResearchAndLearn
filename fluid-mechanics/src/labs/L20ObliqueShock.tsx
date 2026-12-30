import { Note, Sl } from '@shared/components/Controls'
import { Lab2D } from '@shared/components/Lab'
import { C, arrow, line, plotBox, text } from '@shared/draw'
import { fmt, lin, useVals } from '@shared/vals'
import { deflection, obliqueShock, prandtlMeyer } from '../lib/flow.ts'

export default function L20ObliqueShock() {
  const [v, set] = useVals({ M: 2.5, d: 15 })
  const r = obliqueShock(v.M, v.d)
  const deg = 180 / Math.PI
  const betas = lin(r.mu, 90, 120)
  const th = betas.map((b) => deflection(v.M, b / deg) * deg)
  // Shock polar: the downstream velocity, in units of the upstream speed of sound
  const polar = betas.map((b) => {
    const t = deflection(v.M, b / deg)
    const n = v.M * Math.sin(b / deg)
    const M2n = Math.sqrt((0.4 * n * n + 2) / (2.8 * n * n - 0.4))
    const T = ((2.8 * n * n - 0.4) * (0.4 * n * n + 2)) / (5.76 * n * n)
    const V = (M2n / Math.sin(b / deg - t)) * Math.sqrt(T)
    return [V * Math.cos(t), V * Math.sin(t)]
  })

  const draw = (g: CanvasRenderingContext2D, W: number, H: number) => {
    g.fillStyle = C.bg
    g.fillRect(0, 0, W, H)
    // The wedge and its shock. On a narrow screen it goes above the two charts.
    const narrow = W < 520
    const top2 = narrow ? H * 0.38 : 0
    const x0 = 6,
      tip = narrow ? W * 0.3 : W * 0.08,
      base = narrow ? H * 0.34 : H * 0.62,
      len = narrow ? W * 0.4 : W * 0.18
    const t = v.d / deg
    g.fillStyle = '#8fa3c7'
    g.beginPath()
    g.moveTo(tip, base)
    g.lineTo(tip + len, base - len * Math.tan(t))
    g.lineTo(tip + len, base)
    g.closePath()
    g.fill()
    const ray = Math.min(len * 1.1, narrow ? H * 0.28 : H * 0.5)
    if (r.after) {
      const b = r.weak / deg
      line(
        g,
        [
          [tip, base],
          [tip + ray * Math.cos(b), base - ray * Math.sin(b)],
        ],
        C.orange,
        3,
      )
      text(
        g,
        `shock β = ${fmt(r.weak, 1)}°`,
        tip + ray * Math.cos(b) - 30,
        base - ray * Math.sin(b) - 8,
        C.orange,
        12,
      )
      arrow(
        g,
        tip + len * 0.4,
        base - len * 0.4 * Math.tan(t) - 14,
        tip + len * 0.9,
        base - len * 0.9 * Math.tan(t) - 14,
        C.cyan,
        2,
        8,
      )
      text(g, `M₂ = ${fmt(r.after.M2)}`, tip + len * 0.5, base - len * Math.tan(t) - 28, C.cyan, 12)
    } else {
      const bow: [number, number][] = lin(-1, 1, 30).map((s) => [
        tip - 24 + 46 * s * s,
        base - s * H * (narrow ? 0.22 : 0.3),
      ])
      line(g, bow, C.red, 3)
      text(g, 'detached bow shock', tip, base - H * (narrow ? 0.25 : 0.34), C.red, 12)
    }
    arrow(g, x0, base - 40, tip - 14, base - 40, C.green, 3, 9)
    text(g, `M₁ = ${v.M.toFixed(1)}`, x0, base - 50, C.green, 12)
    // θ–β–M
    plotBox(
      g,
      { x: narrow ? 52 : W * 0.43, y: top2 + 20, w: narrow ? W * 0.5 - 66 : W * 0.23, h: H - top2 - 70 },
      [
        { x: th, y: betas, color: C.blue },
        ...(r.after
          ? [
              { x: [v.d, v.d], y: [r.weak, r.strong], color: C.orange },
              { x: [0, v.d], y: [r.weak, r.weak], color: C.green, dash: [3, 3] },
            ]
          : [{ x: [v.d, v.d], y: [r.mu, 90], color: C.red }]),
      ],
      { xlabel: 'deflection θ [°]', ylabel: 'shock angle β [°]', xr: [0, 46], yr: [0, 90] },
    )
    // Shock polar
    const top = Math.max(...polar.map((p) => p[1]))
    const box = plotBox(
      g,
      {
        x: narrow ? W * 0.5 + 44 : W * 0.72,
        y: top2 + 20,
        w: narrow ? W * 0.5 - 56 : W * 0.25,
        h: H - top2 - 70,
      },
      [
        { x: polar.map((p) => p[0]), y: polar.map((p) => p[1]), color: C.purple, label: 'shock polar' },
        { x: [0, v.M], y: [0, v.M * Math.tan(t)], color: C.orange, dash: [3, 3] },
      ],
      { xlabel: 'u₂ / a₁', ylabel: 'v₂ / a₁', xr: [0, v.M], yr: [0, top * 1.4] },
    )
    for (const [p, c] of polar.length && r.after
      ? ([
          [r.weak, C.green],
          [r.strong, C.red],
        ] as const)
      : []) {
      const s = r.state(p / deg)
      const V = s.M2 * Math.sqrt(s.T)
      g.fillStyle = c
      g.beginPath()
      g.arc(box.X(V * Math.cos(t)), box.Y(V * Math.sin(t)), 5, 0, 7)
      g.fill()
    }
  }

  return (
    <Lab2D
      title="Wedge and shock polar"
      sub="the wedge, the θ–β–M curve, and where the velocity behind the shock can lie"
      draw={draw}
      readout={
        r.after
          ? `\\theta_{max}=${fmt(r.thetaMax, 1)}^\\circ\\quad \\beta=${fmt(r.weak, 1)}^\\circ\\quad M_2=${fmt(r.after.M2)}\\quad \\dfrac{p_2}{p_1}=${fmt(r.after.p)}\\quad \\dfrac{p_{02}}{p_{01}}=${fmt(r.after.p0, 3)}\\qquad \\nu(M_1)=${fmt(prandtlMeyer(v.M), 1)}^\\circ`
          : `\\theta_{max}=${fmt(r.thetaMax, 1)}^\\circ\\lt\\theta:\\ \\text{the shock is detached}`
      }
      controls={
        <>
          <Sl
            v={v}
            set={set}
            k="M"
            label="M_1"
            name="upstream Mach number"
            def="Mach number of the supersonic stream."
            min={1.2}
            max={6}
            step={0.1}
          />
          <Sl
            v={v}
            set={set}
            k="d"
            label="\theta"
            name="wedge angle"
            def="Angle through which the wall turns the stream."
            min={1}
            max={45}
            step={0.5}
            unit="°"
          />
          <Note>
            The dashed line of the polar is the direction of the wall. It cuts the curve twice: the weak shock
            (green, usual) and the strong one (red). When it misses the curve, the shock stands off the wedge.
          </Note>
        </>
      }
    />
  )
}
