import { Lab2D } from '@shared/components/Lab'
import { Choice, Note, Slider } from '@shared/components/Controls'
import { useVals } from '@shared/vals'
import { D2R, num } from '../lib/math'
import { C, arrow, text } from '@shared/draw'

const L1 = 1,
  L2 = 0.8
/** Eigen-decomposition of the symmetric 2×2 [[a,b],[b,c]]: returns eigenvalues (l1≥l2) and the angle of the first eigenvector. */
function eig(a: number, b: number, c: number) {
  const m = (a + c) / 2,
    d = Math.hypot((a - c) / 2, b)
  return { l1: m + d, l2: Math.max(0, m - d), ang: 0.5 * Math.atan2(2 * b, a - c) }
}

export default function L24Statics() {
  const [v, set] = useVals({ t1: 40, t2: 70, F: 20, dir: -90, ell: 'both' })
  const q1 = v.t1 * D2R,
    q2 = v.t2 * D2R,
    s1 = Math.sin(q1),
    c1 = Math.cos(q1),
    s12 = Math.sin(q1 + q2),
    c12 = Math.cos(q1 + q2)
  const J = [
    [-L1 * s1 - L2 * s12, -L2 * s12],
    [L1 * c1 + L2 * c12, L2 * c12],
  ]
  const Fx = v.F * Math.cos(v.dir * D2R),
    Fy = v.F * Math.sin(v.dir * D2R)
  const tau = [J[0][0] * Fx + J[1][0] * Fy, J[0][1] * Fx + J[1][1] * Fy] // τ = Jᵀ F
  const det = J[0][0] * J[1][1] - J[0][1] * J[1][0]
  const A = eig(
    J[0][0] ** 2 + J[0][1] ** 2,
    J[0][0] * J[1][0] + J[0][1] * J[1][1],
    J[1][0] ** 2 + J[1][1] ** 2,
  )

  const draw = (g: CanvasRenderingContext2D, w: number, h: number) => {
    g.fillStyle = C.bg
    g.fillRect(0, 0, w, h)
    const k = Math.min(w, h) / 4.6,
      ox = w / 2,
      oy = h * 0.62
    const P = (x: number, y: number): [number, number] => [ox + x * k, oy - y * k]
    g.strokeStyle = C.grid
    g.lineWidth = 1
    for (let r = 0.5; r <= 2; r += 0.5) {
      g.beginPath()
      g.arc(ox, oy, r * k, 0, 2 * Math.PI)
      g.stroke()
    }
    const e: [number, number] = [L1 * c1, L1 * s1],
      t: [number, number] = [e[0] + L2 * c12, e[1] + L2 * s12]
    const ellipse = (sa: number, sb: number, color: string, fill: string, label: string, dy: number) => {
      g.save()
      g.translate(...P(t[0], t[1]))
      g.rotate(-A.ang)
      g.beginPath()
      g.ellipse(0, 0, Math.min(sa, 3) * k, Math.min(sb, 3) * k, 0, 0, 2 * Math.PI)
      g.fillStyle = fill
      g.fill()
      g.strokeStyle = color
      g.lineWidth = 2
      g.stroke()
      g.restore()
      text(g, label, 12, 20 + dy, color, 12)
    }
    const s1v = Math.sqrt(A.l1),
      s2v = Math.sqrt(A.l2)
    if (v.ell !== 'force')
      ellipse(
        s1v * 0.5,
        s2v * 0.5,
        C.green,
        'rgba(61,220,132,.15)',
        'green: velocity ellipse (easy to move along the long axis)',
        0,
      )
    if (v.ell !== 'vel')
      ellipse(
        (1 / Math.max(s1v, 0.05)) * 0.5,
        (1 / Math.max(s2v, 0.05)) * 0.5,
        C.orange,
        'rgba(255,179,71,.12)',
        'orange: force ellipse (strong along the long axis) – perpendicular to the green one',
        18,
      )
    // arm
    g.strokeStyle = C.blue
    g.lineWidth = 8
    g.lineCap = 'round'
    g.beginPath()
    g.moveTo(...P(0, 0))
    g.lineTo(...P(...e))
    g.lineTo(...P(...t))
    g.stroke()
    g.fillStyle = C.text
    for (const p of [[0, 0], e, t] as [number, number][]) {
      g.beginPath()
      g.arc(...P(...p), 5, 0, 2 * Math.PI)
      g.fill()
    }
    // force arrow at the tip
    const s = 1.2 / 30
    const [tx, ty] = P(t[0], t[1])
    arrow(g, tx, ty, tx + Fx * s * k, ty - Fy * s * k, C.red, 3, 11)
    text(g, `F=${num(v.F, 0)} N`, tx + Fx * s * k + 6, ty - Fy * s * k - 6, C.red, 12)
    // joint torque indicators
    text(g, `τ₁=${num(tau[0], 1)} N·m`, ox - 40, oy + 30, tau[0] >= 0 ? C.cyan : C.purple, 13)
    text(
      g,
      `τ₂=${num(tau[1], 1)} N·m`,
      ...(P(...e).map((x, i) => x + (i ? 24 : -24)) as [number, number]),
      tau[1] >= 0 ? C.cyan : C.purple,
      13,
    )
  }
  return (
    <Lab2D
      title="Statics: joint torques that hold a tip force (planar 2R)"
      sub="τ = Jᵀ F"
      draw={draw}
      readout={`J=\\begin{bmatrix}${num(J[0][0])}&${num(J[0][1])}\\\\${num(J[1][0])}&${num(J[1][1])}\\end{bmatrix},\\ \\det J=${num(det, 3)}\\qquad \\tau=J^TF=\\begin{bmatrix}${num(tau[0], 1)}\\\\${num(tau[1], 1)}\\end{bmatrix}\\text{ N m}\\qquad \\sigma=\\big(${num(Math.sqrt(A.l1), 2)},\\ ${num(Math.sqrt(A.l2), 2)}\\big)`}
      controls={
        <>
          <Slider label="\theta_1" value={v.t1} min={-90} max={180} onChange={(x) => set('t1', x)} />
          <Slider label="\theta_2" value={v.t2} min={-170} max={170} onChange={(x) => set('t2', x)} />
          <Slider
            label="F"
            name="tip force"
            def="Magnitude of the force the environment pushes on the tool tip (the arm must resist it)."
            value={v.F}
            min={0}
            max={50}
            unit=" N"
            onChange={(x) => set('F', x)}
          />
          <Slider
            label="\phi_F"
            name="force direction"
            def="Direction of the tip force in the x–y plane (−90° = straight down, like a payload)."
            value={v.dir}
            min={-180}
            max={180}
            onChange={(x) => set('dir', x)}
          />
          <Choice
            label="Ellipse shown"
            value={v.ell}
            options={[
              ['both', 'both'],
              ['vel', 'velocity'],
              ['force', 'force'],
            ]}
            onChange={(x) => set('ell', x)}
          />
          <Note>
            Drive θ₂ → 0 (arm straight): the green velocity ellipse collapses to a line and the orange force
            ellipse stretches without limit. Along the singular direction the arm can resist huge forces with{' '}
            <b>zero</b> joint torque — the same reason a straight arm holds a heavy bag so easily.
          </Note>
        </>
      }
    />
  )
}
