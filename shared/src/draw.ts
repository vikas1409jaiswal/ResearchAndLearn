/** Small canvas-drawing helpers shared by the 2-D labs. All colours are for the dark lab background. */
export const C = {
  bg: '#101827',
  grid: '#26324a',
  axis: '#6b7da3',
  text: '#c6d3ee',
  blue: '#5b8cff',
  orange: '#ffb347',
  green: '#3ddc84',
  red: '#ff5560',
  purple: '#b48cff',
  cyan: '#4fd6e8',
  yellow: '#ffd84d',
}

export function arrow(
  g: CanvasRenderingContext2D,
  x0: number,
  y0: number,
  x1: number,
  y1: number,
  color = C.orange,
  lw = 2,
  head = 8,
) {
  const a = Math.atan2(y1 - y0, x1 - x0)
  g.strokeStyle = color
  g.fillStyle = color
  g.lineWidth = lw
  g.beginPath()
  g.moveTo(x0, y0)
  g.lineTo(x1, y1)
  g.stroke()
  g.beginPath()
  g.moveTo(x1, y1)
  g.lineTo(x1 - head * Math.cos(a - 0.4), y1 - head * Math.sin(a - 0.4))
  g.lineTo(x1 - head * Math.cos(a + 0.4), y1 - head * Math.sin(a + 0.4))
  g.closePath()
  g.fill()
}
export function text(
  g: CanvasRenderingContext2D,
  s: string,
  x: number,
  y: number,
  color = C.text,
  size = 12,
  align: CanvasTextAlign = 'left',
) {
  g.fillStyle = color
  g.font = `${size}px system-ui, sans-serif`
  g.textAlign = align
  g.fillText(s, x, y)
}
export function line(
  g: CanvasRenderingContext2D,
  pts: [number, number][],
  color = C.blue,
  lw = 2,
  dash: number[] = [],
) {
  if (!pts.length) return
  g.strokeStyle = color
  g.lineWidth = lw
  g.setLineDash(dash)
  g.beginPath()
  pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)))
  g.stroke()
  g.setLineDash([])
}
export interface Curve {
  x: number[]
  y: number[]
  color?: string
  label?: string
  dash?: number[]
}
export interface Box {
  x: number
  y: number
  w: number
  h: number
}
/** Axes with ticks + curves inside a pixel box. Returns the data→pixel mappers so callers can add markers. */
export function plotBox(
  g: CanvasRenderingContext2D,
  b: Box,
  curves: Curve[],
  o: {
    xlabel?: string
    ylabel?: string
    xr?: [number, number]
    yr?: [number, number]
    logx?: boolean
    logy?: boolean
  } = {},
) {
  const xs = curves.flatMap((c) => c.x),
    ys = curves.flatMap((c) => c.y)
  let [x0, x1] = o.xr ?? [Math.min(...xs), Math.max(...xs)]
  let [y0, y1] = o.yr ?? [Math.min(...ys), Math.max(...ys)]
  if (y1 - y0 < 1e-12) {
    y0 -= 1
    y1 += 1
  }
  if (x1 - x0 < 1e-12) {
    x0 -= 1
    x1 += 1
  }
  const fx = (v: number) => (o.logx ? Math.log10(v) : v),
    fy = (v: number) => (o.logy ? Math.log10(v) : v)
  const X = (v: number) => b.x + ((fx(v) - fx(x0)) / (fx(x1) - fx(x0))) * b.w
  const Y = (v: number) => b.y + b.h - ((fy(v) - fy(y0)) / (fy(y1) - fy(y0))) * b.h
  g.save()
  g.strokeStyle = C.grid
  g.lineWidth = 1
  g.font = '11px system-ui'
  g.fillStyle = C.axis
  for (let i = 0; i <= 4; i++) {
    const yv = o.logy ? 10 ** (fy(y0) + ((fy(y1) - fy(y0)) * i) / 4) : y0 + ((y1 - y0) * i) / 4
    g.beginPath()
    g.moveTo(b.x, Y(yv))
    g.lineTo(b.x + b.w, Y(yv))
    g.stroke()
    g.textAlign = 'right'
    g.fillText(tick(yv), b.x - 4, Y(yv) + 4)
    const xv = o.logx ? 10 ** (fx(x0) + ((fx(x1) - fx(x0)) * i) / 4) : x0 + ((x1 - x0) * i) / 4
    g.beginPath()
    g.moveTo(X(xv), b.y)
    g.lineTo(X(xv), b.y + b.h)
    g.stroke()
    g.textAlign = 'center'
    g.fillText(tick(xv), X(xv), b.y + b.h + 14)
  }
  g.strokeStyle = C.axis
  g.strokeRect(b.x, b.y, b.w, b.h)
  if (o.xlabel) text(g, o.xlabel, b.x + b.w / 2, b.y + b.h + 28, C.text, 12, 'center')
  if (o.ylabel) {
    g.translate(b.x - 38, b.y + b.h / 2)
    g.rotate(-Math.PI / 2)
    text(g, o.ylabel, 0, 0, C.text, 12, 'center')
  }
  g.restore()
  g.save()
  g.beginPath()
  g.rect(b.x, b.y, b.w, b.h)
  g.clip()
  curves.forEach((c, k) => {
    line(
      g,
      c.x.map((x, i) => [X(x), Y(c.y[i])] as [number, number]),
      c.color ?? [C.blue, C.orange, C.green, C.red][k % 4],
      2,
      c.dash,
    )
  })
  g.restore()
  curves.forEach((c, k) => {
    if (c.label)
      text(g, c.label, b.x + 8 + k * 110, b.y + 14, c.color ?? [C.blue, C.orange, C.green, C.red][k % 4])
  })
  return { X, Y }
}
const tick = (v: number) =>
  Math.abs(v) >= 1000 || (Math.abs(v) < 0.01 && v !== 0)
    ? v.toExponential(0)
    : String(Math.round(v * 100) / 100)
export const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v))

export type PlotSpec = { curves: Curve[]; opts?: Parameters<typeof plotBox>[3]; mark?: [number, number] }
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
        dash: c.dash,
      })),
      s.opts,
    )
    if (s.mark && Number.isFinite(s.mark[0]) && Number.isFinite(s.mark[1])) {
      g.fillStyle = C.red
      g.beginPath()
      g.arc(m.X(s.mark[0]), m.Y(s.mark[1]), 5, 0, 7)
      g.fill()
    }
  })
}
