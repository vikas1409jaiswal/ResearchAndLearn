import { useEffect, useRef } from 'react'

export interface Series {
  x: number[]
  y: number[]
  label?: string
  color?: string
}
/** Minimal canvas line plot on the lab's dark background. */
export function Plot({ series, marker, xlabel }: { series: Series[]; marker?: number; xlabel?: string }) {
  const ref = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    const cv = ref.current
    if (!cv || series.length === 0) return
    const dpr = Math.min(devicePixelRatio, 2),
      W = cv.clientWidth,
      H = cv.clientHeight
    cv.width = W * dpr
    cv.height = H * dpr
    const g = cv.getContext('2d')!
    g.scale(dpr, dpr)
    g.clearRect(0, 0, W, H)
    const pad = { l: 44, r: 10, t: 10, b: 24 }
    const xs = series.flatMap((s) => s.x),
      ys = series.flatMap((s) => s.y)
    const x0 = Math.min(...xs),
      x1 = Math.max(...xs)
    let y0 = Math.min(...ys),
      y1 = Math.max(...ys)
    if (y1 - y0 < 1e-9) {
      y0 -= 1
      y1 += 1
    }
    const X = (x: number) => pad.l + ((x - x0) / (x1 - x0 || 1)) * (W - pad.l - pad.r)
    const Y = (y: number) => H - pad.b - ((y - y0) / (y1 - y0)) * (H - pad.t - pad.b)
    g.strokeStyle = '#2b3750'
    g.fillStyle = '#9db0d4'
    g.font = '11px system-ui'
    g.lineWidth = 1
    for (let i = 0; i <= 4; i++) {
      const yy = y0 + ((y1 - y0) * i) / 4
      g.beginPath()
      g.moveTo(pad.l, Y(yy))
      g.lineTo(W - pad.r, Y(yy))
      g.stroke()
      g.fillText(yy.toFixed(1), 4, Y(yy) + 4)
    }
    for (let i = 0; i <= 4; i++) {
      const xx = x0 + ((x1 - x0) * i) / 4
      g.fillText(xx.toFixed(1), X(xx) - 8, H - 8)
    }
    if (xlabel) g.fillText(xlabel, W - pad.r - g.measureText(xlabel).width, H - 20)
    const colors = ['#5b8cff', '#ffb347', '#3ddc84', '#ff5560']
    series.forEach((s, k) => {
      g.strokeStyle = s.color ?? colors[k % 4]
      g.lineWidth = 2
      g.beginPath()
      s.x.forEach((x, i) => (i ? g.lineTo(X(x), Y(s.y[i])) : g.moveTo(X(x), Y(s.y[i]))))
      g.stroke()
      g.fillStyle = g.strokeStyle
      g.fillText(s.label ?? '', pad.l + 8 + k * 100, pad.t + 10)
    })
    if (marker !== undefined) {
      g.strokeStyle = '#ffffff88'
      g.beginPath()
      g.moveTo(X(marker), pad.t)
      g.lineTo(X(marker), H - pad.b)
      g.stroke()
    }
  })
  return <canvas ref={ref} style={{ width: '100%', height: 200, display: 'block', background: '#101827' }} />
}
