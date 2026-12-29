import { Note, Sl } from '@shared/components/Controls'
import { Lab2D } from '@shared/components/Lab'
import { C, text, arrow } from '@shared/draw'
import { fmt, useVals } from '@shared/vals'

export default function L11Balance() {
  const [v, set] = useVals({ m1: 100, m2: 80, a2: 90, m3: 60, a3: 210 })
  const A = [0, v.a2, v.a3].map((d) => (d * Math.PI) / 180),
    M = [v.m1, v.m2, v.m3]
  const Sx = M.reduce((s, m, i) => s + m * Math.cos(A[i]), 0),
    Sy = M.reduce((s, m, i) => s + m * Math.sin(A[i]), 0),
    Rm = Math.hypot(Sx, Sy),
    ang = ((Math.atan2(-Sy, -Sx) * 180) / Math.PI + 360) % 360
  const draw = (g: CanvasRenderingContext2D, W: number, H: number) => {
    g.fillStyle = C.bg
    g.fillRect(0, 0, W, H)
    const sc = Math.min(W / 700, H / 520) * 1.1,
      cx = W * 0.25,
      cy = H * 0.5,
      cols = [C.blue, C.orange, C.green]
    g.strokeStyle = C.axis
    g.beginPath()
    g.arc(cx, cy, 30, 0, 7)
    g.stroke()
    text(g, 'rotating masses', cx - 50, cy - 90 * sc * 2, C.text, 12)
    M.forEach((m, i) => {
      const x = cx + m * sc * 1.2 * Math.cos(A[i]),
        y = cy - m * sc * 1.2 * Math.sin(A[i])
      arrow(g, cx, cy, x, y, cols[i], 3, 9)
      text(g, 'm' + (i + 1), x + 6, y, cols[i], 12)
    })
    arrow(
      g,
      cx,
      cy,
      cx + Rm * sc * 1.2 * Math.cos(Math.atan2(-Sy, -Sx)),
      cy - Rm * sc * 1.2 * Math.sin(Math.atan2(-Sy, -Sx)),
      C.red,
      3,
      9,
    )
    text(g, 'balance', cx + 8, cy + 20, C.red, 12)
    let px = W * 0.6,
      py = H * 0.62
    text(g, 'polygon of m·r vectors', px - 30, 30, C.text, 12)
    M.forEach((m, i) => {
      const nx = px + m * sc * 1.2 * Math.cos(A[i]),
        ny = py - m * sc * 1.2 * Math.sin(A[i])
      arrow(g, px, py, nx, ny, cols[i], 3, 9)
      px = nx
      py = ny
    })
    arrow(g, px, py, W * 0.6, H * 0.62, C.red, 3, 9)
    text(g, 'closing vector = balancing m·r', W * 0.6 - 60, H * 0.62 + 30, C.red, 12)
  }
  return (
    <Lab2D
      title="Balancing rotating masses in one plane"
      sub="vector polygon of m·r terms: the closing vector is the balancing mass"
      draw={draw}
      readout={`\\sum m_ir_i\\cos\\theta_i=${fmt(Sx, 1)},\\ \\sum m_ir_i\\sin\\theta_i=${fmt(Sy, 1)}\\quad |mr|_{bal}=${fmt(Rm, 1)}\\ \\text{kg·mm at}\\ ${fmt(ang, 0)}^\\circ\\quad F=\\omega^2\\sum m_ir_i`}
      controls={
        <>
          <Sl
            v={v}
            set={set}
            k="m1"
            label={'m_1r_1'}
            name="mass 1 (at 0°)"
            def="Mass times radius of the first weight. It lies at 0°, from which the other angles are measured."
            min={10}
            max={200}
            step={5}
            unit=" kg·mm"
          />
          <Sl
            v={v}
            set={set}
            k="m2"
            label={'m_2r_2'}
            name="mass 2"
            def="Mass times radius of the second weight."
            min={10}
            max={200}
            step={5}
            unit=" kg·mm"
          />
          <Sl
            v={v}
            set={set}
            k="a2"
            label={'\\theta_2'}
            name="angle of mass 2"
            def="Direction of the second weight, measured from the first."
            min={0}
            max={360}
            step={5}
            unit="°"
          />
          <Sl
            v={v}
            set={set}
            k="m3"
            label={'m_3r_3'}
            name="mass 3"
            def="Mass times radius of the third weight."
            min={10}
            max={200}
            step={5}
            unit=" kg·mm"
          />
          <Sl
            v={v}
            set={set}
            k="a3"
            label={'\\theta_3'}
            name="angle of mass 3"
            def="Direction of the third weight, measured from the first."
            min={0}
            max={360}
            step={5}
            unit="°"
          />
          <Note>
            {
              'A rotating mass m at radius r gives a centrifugal force m r ω² along its radius. For static balance in a single plane the vector sum of the m·r products must be zero: the polygon must close. If it does not, the closing vector (reversed) is the balancing m·r to be added at the opposite angle. Unbalance force grows with the square of speed. Masses in different planes also need a couple balance (dynamic balance).'
            }
          </Note>
        </>
      }
    />
  )
}
