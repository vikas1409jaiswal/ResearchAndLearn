import { Note, Sl } from '@shared/components/Controls'
import { Lab2D } from '@shared/components/Lab'
import { C, plots } from '@shared/draw'
import { fmt, lin, useVals } from '@shared/vals'

export default function L08FourBarVel() {
  const [v, set] = useVals({ a: 100, b: 40, c: 80, d: 70, t2: 60 })
  const solve = (t2d: number) => {
    const t = (t2d * Math.PI) / 180,
      Ax = v.b * Math.cos(t),
      Ay = v.b * Math.sin(t),
      dx = Ax - v.a,
      D = Math.hypot(dx, Ay)
    if (D > v.c + v.d || D < Math.abs(v.c - v.d) || D === 0) return null
    const l = (D * D + v.d * v.d - v.c * v.c) / (2 * D),
      h = Math.sqrt(Math.max(0, v.d * v.d - l * l)),
      ux = dx / D,
      uy = Ay / D
    const Bx = v.a + l * ux - h * uy,
      By = l * uy + h * ux
    return {
      t4: Math.atan2(By, Bx - v.a),
      mu: Math.acos(Math.max(-1, Math.min(1, (v.c * v.c + v.d * v.d - D * D) / (2 * v.c * v.d)))),
    }
  }
  const ratio = (t2d: number) => {
    const p = solve(t2d - 0.05),
      q = solve(t2d + 0.05)
    if (!p || !q) return null
    let d4 = q.t4 - p.t4
    if (d4 > Math.PI) d4 -= 2 * Math.PI
    if (d4 < -Math.PI) d4 += 2 * Math.PI
    return d4 / ((0.1 * Math.PI) / 180)
  }
  const ts = lin(0, 360, 360),
    good = ts.filter((x) => ratio(x) !== null),
    cur = ratio(v.t2),
    sc = solve(v.t2),
    s = [v.a, v.b, v.c, v.d].sort((x, y) => x - y),
    gr = s[0] + s[3] <= s[1] + s[2]
  const draw = (g: CanvasRenderingContext2D, W: number, H: number) => {
    plots(g, W, H, [
      {
        curves: [{ x: good, y: good.map((x) => ratio(x) as number), color: C.orange, label: 'ω4/ω2' }],
        opts: { xlabel: 'crank angle θ2 [deg]', ylabel: 'velocity ratio', xr: [0, 360] },
        mark: cur === null ? undefined : [v.t2, cur],
      },
      {
        curves: [
          {
            x: good,
            y: good.map((x) => ((solve(x) as { mu: number }).mu * 180) / Math.PI),
            color: C.green,
            label: 'transmission angle μ',
          },
        ],
        opts: { xlabel: 'crank angle θ2 [deg]', ylabel: 'μ [deg]', xr: [0, 360], yr: [0, 180] },
        mark: sc ? [v.t2, (sc.mu * 180) / Math.PI] : undefined,
      },
    ])
  }
  return (
    <Lab2D
      title="Four-bar linkage: angular velocity ratio and transmission angle"
      sub="position solved exactly; ω₄/ω₂ from the derivative of θ₄(θ₂)"
      draw={draw}
      readout={`\\dfrac{\\omega_4}{\\omega_2}=\\dfrac{O_2I_{24}}{O_4I_{24}}=${cur === null ? '\\\\text{n/a}' : fmt(cur, 3)}\\quad \\mu=${sc ? fmt((sc.mu * 180) / Math.PI, 1) : '\\\\text{n/a}'}^\\circ\\quad s+l\\le p+q:\\ ${gr ? '\\\\text{Grashof}' : '\\\\text{non-Grashof}'}`}
      controls={
        <>
          <Sl
            v={v}
            set={set}
            k="a"
            label={'a'}
            name="ground link"
            def="Distance between the two fixed pivots."
            min={60}
            max={150}
            step={5}
            unit=" mm"
          />
          <Sl
            v={v}
            set={set}
            k="b"
            label={'b'}
            name="crank"
            def="Length of the driving link, from its fixed pivot to the coupler."
            min={20}
            max={80}
            step={5}
            unit=" mm"
          />
          <Sl
            v={v}
            set={set}
            k="c"
            label={'c'}
            name="coupler"
            def="Length of the link that joins the crank to the rocker."
            min={40}
            max={150}
            step={5}
            unit=" mm"
          />
          <Sl
            v={v}
            set={set}
            k="d"
            label={'d'}
            name="rocker"
            def="Length of the driven link, from its fixed pivot to the coupler."
            min={40}
            max={150}
            step={5}
            unit=" mm"
          />
          <Sl
            v={v}
            set={set}
            k="t2"
            label={'\\theta_2'}
            name="crank angle"
            def="Angle of the crank measured from the line between the fixed pivots."
            min={0}
            max={360}
            step={5}
            unit="°"
          />
          <Note>
            {
              'The output/input speed ratio of a four-bar equals the ratio of distances from the instant centre I24 to the two fixed pivots; it goes through zero when the rocker reaches a dead point and large values give a quick-return effect. The transmission angle mu (between coupler and rocker) should stay between about 40° and 140° so that the force on the rocker is not wasted in friction. Only crank angles for which the linkage can close are plotted.'
            }
          </Note>
        </>
      }
    />
  )
}
