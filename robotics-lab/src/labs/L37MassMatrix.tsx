import { Note, Slider } from '@shared/components/Controls'
import { Lab2D } from '@shared/components/Lab'
import { useVals } from '@shared/vals'
import { D2R, num } from '../lib/math'
import { C, plotBox } from '@shared/draw'

export default function L37MassMatrix() {
  const [v, set] = useVals({ m1: 4, m2: 2, l1: 1, l2: 0.8, t1: 30, t2: 60 })
  const g0 = 9.81
  const M = (c2: number) => ({
    a: v.m2 * v.l2 ** 2 + 2 * v.m2 * v.l1 * v.l2 * c2 + (v.m1 + v.m2) * v.l1 ** 2,
    b: v.m2 * v.l2 ** 2 + v.m2 * v.l1 * v.l2 * c2,
    d: v.m2 * v.l2 ** 2,
  })
  const c2 = Math.cos(v.t2 * D2R),
    m = M(c2)
  const det = m.a * m.d - m.b * m.b,
    tr = m.a + m.d,
    disc = Math.sqrt(Math.max(0, (tr * tr) / 4 - det))
  const cond = (tr / 2 + disc) / Math.max(tr / 2 - disc, 1e-9)
  const xs: number[] = [],
    A: number[] = [],
    B: number[] = [],
    D: number[] = [],
    th1: number[] = [],
    G1: number[] = [],
    G2: number[] = []
  for (let i = 0; i <= 120; i++) {
    const t2 = -180 + (i * 360) / 120,
      mm = M(Math.cos(t2 * D2R))
    xs.push(t2)
    A.push(mm.a)
    B.push(mm.b)
    D.push(mm.d)
    const t1 = -180 + (i * 360) / 120
    th1.push(t1)
    G1.push(v.m2 * v.l2 * g0 * Math.cos((t1 + v.t2) * D2R) + (v.m1 + v.m2) * v.l1 * g0 * Math.cos(t1 * D2R))
    G2.push(v.m2 * v.l2 * g0 * Math.cos((t1 + v.t2) * D2R))
  }
  const hc = v.m2 * v.l1 * v.l2 * Math.sin(v.t2 * D2R)
  const draw = (g: CanvasRenderingContext2D, w: number, h: number) => {
    g.fillStyle = C.bg
    g.fillRect(0, 0, w, h)
    const mg = 58,
      hh = (h - 3 * 30) / 2
    plotBox(
      g,
      { x: mg, y: 20, w: w - mg - 16, h: hh },
      [
        { x: xs, y: A, color: C.blue, label: 'M₁₁' },
        { x: xs, y: B, color: C.green, label: 'M₁₂ = M₂₁' },
        { x: xs, y: D, color: C.orange, label: 'M₂₂' },
        { x: [v.t2, v.t2], y: [0, Math.max(...A)], color: C.red, dash: [3, 3], label: 'current θ₂' },
      ],
      { xlabel: 'θ₂ [deg]' },
    )
    plotBox(
      g,
      { x: mg, y: 20 + hh + 44, w: w - mg - 16, h: hh },
      [
        { x: th1, y: G1, color: C.blue, label: 'G₁ [N·m]' },
        { x: th1, y: G2, color: C.orange, label: 'G₂ [N·m]' },
        {
          x: [v.t1, v.t1],
          y: [Math.min(...G1), Math.max(...G1)],
          color: C.red,
          dash: [3, 3],
          label: 'current θ₁',
        },
      ],
      { xlabel: 'θ₁ [deg]' },
    )
  }
  return (
    <Lab2D
      title="Manipulator dynamics terms: M(q), V and G"
      sub="τ = M(q) q̈ + V(q, q̇) + G(q)"
      draw={draw}
      readout={`M=\\begin{bmatrix}${num(m.a)}&${num(m.b)}\\\\${num(m.b)}&${num(m.d)}\\end{bmatrix}\\ \\text{kg m}^2\\quad \\det M=${num(det, 2)}\\quad \\kappa(M)=${num(cond, 1)}\\quad h=m_2l_1l_2\\sin\\theta_2=${num(hc, 2)}`}
      controls={
        <>
          <Slider
            label="m_1"
            name="link 1 mass"
            def="Point mass at the end of link 1."
            value={v.m1}
            min={0.5}
            max={10}
            step={0.5}
            unit=" kg"
            onChange={(x) => set('m1', x)}
          />
          <Slider
            label="m_2"
            name="link 2 mass"
            def="Point mass at the end of link 2 (tip payload)."
            value={v.m2}
            min={0.5}
            max={10}
            step={0.5}
            unit=" kg"
            onChange={(x) => set('m2', x)}
          />
          <Slider
            label="l_1"
            name="link 1 length"
            def="Length of link 1."
            value={v.l1}
            min={0.3}
            max={1.5}
            step={0.1}
            unit=" m"
            onChange={(x) => set('l1', x)}
          />
          <Slider
            label="l_2"
            name="link 2 length"
            def="Length of link 2."
            value={v.l2}
            min={0.3}
            max={1.5}
            step={0.1}
            unit=" m"
            onChange={(x) => set('l2', x)}
          />
          <Slider
            label="\theta_1"
            value={v.t1}
            min={-180}
            max={180}
            unit="°"
            onChange={(x) => set('t1', x)}
          />
          <Slider
            label="\theta_2"
            value={v.t2}
            min={-180}
            max={180}
            unit="°"
            onChange={(x) => set('t2', x)}
          />
          <Note>
            M depends only on θ₂: stretching the arm (θ₂ = 0) maximises the inertia felt by joint 1, folding
            it (θ₂ = 180°) minimises it. M₁₂ is the dynamic coupling: torque on joint 2 accelerates joint 1
            and vice versa. The Coriolis/centripetal terms scale with h = m₂l₁l₂ sinθ₂.
          </Note>
        </>
      }
    />
  )
}
