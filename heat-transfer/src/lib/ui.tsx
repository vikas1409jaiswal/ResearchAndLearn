import { Slider } from '@shared/components/Controls'
import { C, plotBox } from '@shared/draw'

type Vs = Record<string, number>
export function Sl(p: {
  v: Vs
  set: (k: any, x: any) => void
  k: string
  label: string
  name: string
  min: number
  max: number
  step: number
  unit?: string
}) {
  return (
    <Slider
      label={p.label}
      name={p.name}
      def={p.name}
      value={p.v[p.k]}
      min={p.min}
      max={p.max}
      step={p.step}
      unit={p.unit ?? ''}
      onChange={(q) => p.set(p.k, q)}
    />
  )
}
export type Curve = { x: number[]; y: number[]; color?: string; label?: string }
export type PlotSpec = { curves: Curve[]; opts?: Record<string, any>; mark?: [number, number] }
/** Lay out 1–4 plots in the canvas (1 full, 2 side by side, 3–4 in a 2×2 grid) with an optional marker dot on each. */
export function plots(g: CanvasRenderingContext2D, W: number, H: number, specs: PlotSpec[]) {
  g.fillStyle = C.bg
  g.fillRect(0, 0, W, H)
  const n = specs.length,
    cols = n <= 2 ? n : 2,
    rows = Math.ceil(n / cols)
  const cw = W / cols,
    ch = H / rows
  specs.forEach((s, i) => {
    const bx = (i % cols) * cw + 56,
      by = Math.floor(i / cols) * ch + 20
    const m = plotBox(
      g,
      { x: bx, y: by, w: cw - 80, h: ch - 66 },
      s.curves.map((c, j) => ({
        x: c.x,
        y: c.y,
        color: c.color ?? [C.blue, C.orange, C.green, C.red][j % 4],
        label: c.label ?? '',
      })),
      (s.opts ?? {}) as any,
    )
    if (s.mark && Number.isFinite(s.mark[0]) && Number.isFinite(s.mark[1])) {
      g.fillStyle = C.red
      g.beginPath()
      g.arc(m.X(s.mark[0]), m.Y(s.mark[1]), 5, 0, 7)
      g.fill()
    }
  })
}
