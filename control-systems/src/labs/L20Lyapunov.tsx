import { useMemo } from 'react'
import { Note, Slider } from '@shared/components/Controls'
import { Lab2D } from '@shared/components/Lab'
import { rk4 } from '@shared/numeric'
import { C, plotBox, text } from '@shared/draw'
import { fmt, useVals } from '@shared/vals'

export default function L20Lyapunov() {
  const [v, set] = useVals({ k: 2, c: 0.6, ang: 30 })
  // x' = A x, A = [[0,1],[-k,-c]]; solve AᵀP + PA = −I for P = [[p1,p2],[p2,p3]]
  const a = 0,
    b = 1,
    c2 = -v.k,
    d = -v.c
  const M = [
      [2 * a, 2 * c2, 0],
      [b, a + d, c2],
      [0, 2 * b, 2 * d],
    ],
    rhs = [-1, 0, -1]
  const det3 = (m: number[][]) =>
    m[0][0] * (m[1][1] * m[2][2] - m[1][2] * m[2][1]) -
    m[0][1] * (m[1][0] * m[2][2] - m[1][2] * m[2][0]) +
    m[0][2] * (m[1][0] * m[2][1] - m[1][1] * m[2][0])
  const D = det3(M),
    sol =
      D === 0
        ? [NaN, NaN, NaN]
        : [0, 1, 2].map((j) => det3(M.map((row, i) => row.map((x, k) => (k === j ? rhs[i] : x)))) / D)
  const [p1, p2, p3] = sol,
    pd = p1 > 0 && p1 * p3 - p2 * p2 > 0
  const x0 = [Math.cos((v.ang * Math.PI) / 180) * 2, Math.sin((v.ang * Math.PI) / 180) * 2]
  const tr = useMemo(() => {
    const f = (_t: number, x: number[]) => [x[1], -v.k * x[0] - v.c * x[1]]
    let x = [...x0]
    const pts: [number, number][] = [],
      t: number[] = [],
      V: number[] = [],
      Vd: number[] = []
    for (let i = 0; i < 1500; i++) {
      pts.push([x[0], x[1]])
      if (i % 5 === 0) {
        t.push(i * 0.01)
        V.push(p1 * x[0] * x[0] + 2 * p2 * x[0] * x[1] + p3 * x[1] * x[1])
        Vd.push(-(x[0] * x[0] + x[1] * x[1]))
      }
      x = rk4(f, 0, x, 0.01)
      if (Math.hypot(x[0], x[1]) > 50) break
    }
    return { pts, t, V, Vd }
  }, [v.k, v.c, v.ang]) // eslint-disable-line react-hooks/exhaustive-deps
  const draw = (g: CanvasRenderingContext2D, W: number, H: number) => {
    g.fillStyle = C.bg
    g.fillRect(0, 0, W, H)
    const pw = Math.min(H - 20, W * 0.5),
      cx = 20 + pw / 2,
      cy = H / 2,
      sc = pw / 6
    g.strokeStyle = C.axis
    g.lineWidth = 1
    g.beginPath()
    g.moveTo(cx - pw / 2, cy)
    g.lineTo(cx + pw / 2, cy)
    g.moveTo(cx, cy - pw / 2)
    g.lineTo(cx, cy + pw / 2)
    g.stroke()
    if (pd) {
      // level sets V = c : ellipses via parametrisation using eigen-decomposition of P
      const m = (p1 + p3) / 2,
        dd = Math.hypot((p1 - p3) / 2, p2),
        l1 = m + dd,
        l2 = m - dd,
        ang = 0.5 * Math.atan2(2 * p2, p1 - p3)
      for (const lev of [0.5, 1.5, 3, 6, 10]) {
        g.save()
        g.translate(cx, cy)
        g.rotate(-ang)
        g.strokeStyle = C.grid
        g.lineWidth = 1.5
        g.beginPath()
        g.ellipse(0, 0, Math.sqrt(lev / l1) * sc, Math.sqrt(lev / l2) * sc, 0, 0, 7)
        g.stroke()
        g.restore()
      }
    }
    g.strokeStyle = C.blue
    g.lineWidth = 2
    g.beginPath()
    tr.pts.forEach(([x, y], i) => {
      const px = cx + x * sc,
        py = cy - y * sc
      i ? g.lineTo(px, py) : g.moveTo(px, py)
    })
    g.stroke()
    g.fillStyle = C.orange
    g.beginPath()
    g.arc(cx + x0[0] * sc, cy - x0[1] * sc, 5, 0, 7)
    g.fill()
    text(g, 'x₁', cx + pw / 2 - 18, cy - 6, C.axis, 12)
    text(g, 'x₂', cx + 6, cy - pw / 2 + 12, C.axis, 12)
    text(
      g,
      pd ? 'grey: level curves V = const' : 'no positive-definite P: not asymptotically stable',
      16,
      H - 10,
      pd ? C.text : C.red,
      12,
    )
    plotBox(
      g,
      { x: pw + 60, y: 24, w: W - pw - 80, h: H - 74 },
      [
        { x: tr.t, y: pd ? tr.V : [], color: C.green, label: 'V(x(t)) decreases' },
        { x: tr.t, y: tr.Vd, color: C.red, label: 'V̇ = −‖x‖² < 0' },
      ],
      { xlabel: 't [s]' },
    )
  }
  return (
    <Lab2D
      title="Lyapunov stability of a linear system"
      sub="AᵀP + PA = −Q ⇒ V = xᵀPx, V̇ = −xᵀQx"
      draw={draw}
      readout={
        pd
          ? `P=\\begin{bmatrix}${fmt(p1, 2)}&${fmt(p2, 2)}\\\\${fmt(p2, 2)}&${fmt(p3, 2)}\\end{bmatrix}\\succ0\\ \\Rightarrow\\ \\text{asymptotically stable}`
          : `P=\\begin{bmatrix}${fmt(p1, 2)}&${fmt(p2, 2)}\\\\${fmt(p2, 2)}&${fmt(p3, 2)}\\end{bmatrix}\\ \\text{not positive definite}`
      }
      controls={
        <>
          <Slider
            label="k"
            name="stiffness"
            def="System x₁′ = x₂, x₂′ = −k x₁ − c x₂ (a mass–spring–damper with unit mass)."
            value={v.k}
            min={-1}
            max={6}
            step={0.1}
            unit=""
            onChange={(x) => set('k', x)}
          />
          <Slider
            label="c"
            name="damping"
            def="Damping coefficient; negative damping pumps energy in."
            value={v.c}
            min={-1}
            max={3}
            step={0.05}
            unit=""
            onChange={(x) => set('c', x)}
          />
          <Slider
            label="\varphi"
            name="starting direction"
            def="Direction of the initial state (orange dot) at radius 2."
            value={v.ang}
            min={0}
            max={360}
            step={5}
            unit="°"
            onChange={(x) => set('ang', x)}
          />
          <Note>
            If a positive-definite P solves AᵀP + PA = −Q for some Q &gt; 0, then V = xᵀPx is a Lyapunov
            function: it is positive and strictly decreasing along every trajectory, so the origin is
            asymptotically stable (equivalent to all eigenvalues in the left half-plane). The grey ellipses
            are level sets of V; trajectories cross them inward. Make c negative or k negative: no
            positive-definite P exists.
          </Note>
        </>
      }
    />
  )
}
