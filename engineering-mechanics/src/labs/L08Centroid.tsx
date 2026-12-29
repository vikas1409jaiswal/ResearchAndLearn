import { Note, Slider } from '@shared/components/Controls'
import { Lab2D } from '@shared/components/Lab'
import { C, text } from '@shared/draw'
import { fmt, useVals } from '@shared/vals'

export default function L08Centroid() {
  const [v, set] = useVals({ d: 60, hx: 140, hy: 40 })
  const b = 200,
    h = 120
  const Ar = b * h,
    Ah = (Math.PI * v.d * v.d) / 4,
    A = Ar - Ah
  const xb = (Ar * (b / 2) - Ah * v.hx) / A,
    yb = (Ar * (h / 2) - Ah * v.hy) / A
  const Ixr = (b * h ** 3) / 12 + Ar * (yb - h / 2) ** 2,
    Ixh = (Math.PI * v.d ** 4) / 64 + Ah * (yb - v.hy) ** 2
  const Ic = Ixr - Ixh
  const Iyr = (h * b ** 3) / 12 + Ar * (xb - b / 2) ** 2,
    Iyh = (Math.PI * v.d ** 4) / 64 + Ah * (xb - v.hx) ** 2
  const draw = (g: CanvasRenderingContext2D, W: number, H: number) => {
    g.fillStyle = C.bg
    g.fillRect(0, 0, W, H)
    const sc = Math.min((W - 160) / b, (H - 140) / h),
      ox = 70,
      oy = H - 70
    const X = (x: number) => ox + x * sc,
      Y = (y: number) => oy - y * sc
    g.fillStyle = '#2b3a5c'
    g.fillRect(X(0), Y(h), b * sc, h * sc)
    g.fillStyle = C.bg
    g.beginPath()
    g.arc(X(v.hx), Y(v.hy), (v.d / 2) * sc, 0, 7)
    g.fill()
    g.strokeStyle = C.axis
    g.lineWidth = 1
    g.beginPath()
    g.moveTo(X(0), Y(0))
    g.lineTo(X(b + 10), Y(0))
    g.moveTo(X(0), Y(0))
    g.lineTo(X(0), Y(h + 10))
    g.stroke()
    g.strokeStyle = C.orange
    g.setLineDash([5, 4])
    g.beginPath()
    g.moveTo(X(xb), Y(0))
    g.lineTo(X(xb), Y(h))
    g.moveTo(X(0), Y(yb))
    g.lineTo(X(b), Y(yb))
    g.stroke()
    g.setLineDash([])
    g.fillStyle = C.orange
    g.beginPath()
    g.arc(X(xb), Y(yb), 6, 0, 7)
    g.fill()
    text(g, `centroid (${xb.toFixed(1)}, ${yb.toFixed(1)}) mm`, X(xb) + 10, Y(yb) - 10, C.orange, 12)
    g.fillStyle = C.red
    g.beginPath()
    g.arc(X(b / 2), Y(h / 2), 4, 0, 7)
    g.fill()
    text(g, 'centroid of full rectangle', X(b / 2) - 60, Y(h / 2) + 18, C.red, 11)
    text(g, 'O', X(0) - 14, Y(0) + 14, C.text, 12)
  }
  return (
    <Lab2D
      title="Centroid and second moment of a composite area"
      sub="rectangle 200 × 120 mm with a circular hole: negative-area method and the parallel-axis theorem"
      draw={draw}
      readout={`A=${fmt(A, 0)}\\ \\text{mm}^2\\quad \\bar x=\\dfrac{\\sum A_ix_i}{\\sum A_i}=${fmt(xb, 1)},\\ \\bar y=${fmt(yb, 1)}\\ \\text{mm}\\quad \\bar I_x=${fmt(Ic / 1e6, 3)}\\times10^{6}\\ \\text{mm}^4\\quad \\bar I_y=${fmt((Iyr - Iyh) / 1e6, 3)}\\times10^{6}\\ \\text{mm}^4`}
      controls={
        <>
          <Slider
            label="d"
            name="hole diameter"
            def="Diameter of the circular cut-out (treated as a negative area)."
            value={v.d}
            min={0}
            max={100}
            step={2}
            unit=" mm"
            onChange={(q) => set('d', q)}
          />
          <Slider
            label="x_h"
            name="hole centre x"
            def="Horizontal position of the hole centre."
            value={v.hx}
            min={50}
            max={150}
            step={2}
            unit=" mm"
            onChange={(q) => set('hx', q)}
          />
          <Slider
            label="y_h"
            name="hole centre y"
            def="Vertical position of the hole centre."
            value={v.hy}
            min={30}
            max={90}
            step={2}
            unit=" mm"
            onChange={(q) => set('hy', q)}
          />
          <Note>
            Split the shape into simple pieces, treat holes as negative areas, and take moments: x̄ =
            ΣAᵢxᵢ/ΣAᵢ. The centroid moves away from the hole. For the area moment of inertia, each piece
            contributes its own centroidal Ī plus A d² (parallel-axis theorem), and the hole’s contribution is
            subtracted. The centroid of a symmetric shape lies on its axis of symmetry.
          </Note>
        </>
      }
    />
  )
}
