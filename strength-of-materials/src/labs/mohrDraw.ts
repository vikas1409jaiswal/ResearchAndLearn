import { C, text } from '@shared/draw'
import { mohrCircles } from '../lib/stress.ts'

/** The three Mohr circles of the principal stresses, with marked points (σ, τ); σ to the right, |τ| up. */
export function drawMohr(
  g: CanvasRenderingContext2D,
  W: number,
  H: number,
  principal: [number, number, number],
  points: { s: number; t: number; color: string; label: string }[],
) {
  g.fillStyle = C.bg
  g.fillRect(0, 0, W, H)
  const circles = mohrCircles(...principal)
  const big = circles[0]
  const scale = Math.min((W - 60) / Math.max(2 * big.radius, 60), (H - 80) / (2 * Math.max(big.radius, 30)))
  const X = (s: number) => W / 2 + (s - big.centre) * scale
  const Y = (t: number) => H / 2 - t * scale
  g.strokeStyle = C.axis
  g.lineWidth = 1
  g.beginPath()
  g.moveTo(10, H / 2)
  g.lineTo(W - 10, H / 2)
  if (X(0) > 4 && X(0) < W - 4) {
    g.moveTo(X(0), 12)
    g.lineTo(X(0), H - 12)
  }
  g.stroke()
  text(g, 'σ (MPa)', W - 62, H / 2 - 24, C.axis, 12)
  text(g, 'τ (MPa)', Math.min(Math.max(X(0) + 6, 6), W - 56), 20, C.axis, 12)
  circles.forEach((c, i) => {
    g.strokeStyle = [C.blue, C.cyan, C.purple][i]
    g.lineWidth = i ? 1.5 : 2.5
    g.beginPath()
    g.arc(X(c.centre), Y(0), c.radius * scale, 0, 2 * Math.PI)
    g.stroke()
  })
  principal.forEach((s, i) =>
    text(g, `σ${i + 1} ${s.toFixed(0)}`, X(s), Y(0) + 14 + 13 * i, C.text, 11, 'center'),
  )
  for (const p of points) {
    g.fillStyle = p.color
    g.beginPath()
    g.arc(X(p.s), Y(p.t), 5, 0, 2 * Math.PI)
    g.fill()
    text(g, p.label, X(p.s) + 7, Y(p.t) - 6, p.color, 12)
  }
}
