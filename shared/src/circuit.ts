import { C } from './draw'

export type Comp = 'R' | 'C' | 'L' | 'V' | 'I' | 'wire' | 'gnd' | 'sw'
/** Draw a two-terminal component between (x0,y0) and (x1,y1) with a lead-in/out; label sits to one side. */
export function comp(
  g: CanvasRenderingContext2D,
  kind: Comp,
  x0: number,
  y0: number,
  x1: number,
  y1: number,
  label = '',
  color = C.text,
  side = 1,
) {
  const len = Math.hypot(x1 - x0, y1 - y0),
    a = Math.atan2(y1 - y0, x1 - x0)
  g.save()
  g.translate(x0, y0)
  g.rotate(a)
  g.strokeStyle = color
  g.fillStyle = color
  g.lineWidth = 2
  const mid = len / 2,
    bw = Math.min(46, len * 0.55)
  g.beginPath()
  g.moveTo(0, 0)
  if (kind === 'wire') g.lineTo(len, 0)
  else if (kind === 'R') {
    g.lineTo(mid - bw / 2, 0)
    const n = 6,
      w = bw / n
    for (let i = 0; i < n; i++) g.lineTo(mid - bw / 2 + w * (i + 0.5), i % 2 ? 9 : -9)
    g.lineTo(mid + bw / 2, 0)
    g.lineTo(len, 0)
  } else if (kind === 'L') {
    g.lineTo(mid - bw / 2, 0)
    const n = 4,
      w = bw / n
    for (let i = 0; i < n; i++) g.arc(mid - bw / 2 + w * (i + 0.5), 0, w / 2, Math.PI, 0)
    g.moveTo(mid + bw / 2, 0)
    g.lineTo(len, 0)
  } else if (kind === 'C') {
    g.lineTo(mid - 4, 0)
    g.moveTo(mid - 4, -14)
    g.lineTo(mid - 4, 14)
    g.moveTo(mid + 4, -14)
    g.lineTo(mid + 4, 14)
    g.moveTo(mid + 4, 0)
    g.lineTo(len, 0)
  } else if (kind === 'V') {
    g.lineTo(mid - 4, 0)
    g.moveTo(mid - 4, -16)
    g.lineTo(mid - 4, 16)
    g.moveTo(mid + 4, -9)
    g.lineTo(mid + 4, 9)
    g.moveTo(mid + 4, 0)
    g.lineTo(len, 0)
  } else if (kind === 'I') {
    g.lineTo(mid - 14, 0)
    g.moveTo(mid + 14, 0)
    g.lineTo(len, 0)
    g.moveTo(mid + 14, 0)
    g.arc(mid, 0, 14, 0, Math.PI * 2)
    g.moveTo(mid - 8, 0)
    g.lineTo(mid + 8, 0)
    g.lineTo(mid + 3, -4)
    g.moveTo(mid + 8, 0)
    g.lineTo(mid + 3, 4)
  } else if (kind === 'sw') {
    g.lineTo(mid - 14, 0)
    g.moveTo(mid + 14, 0)
    g.lineTo(len, 0)
    g.moveTo(mid - 14, 0)
    g.lineTo(mid + 12, -16)
  }
  g.stroke()
  if (kind === 'sw') {
    g.beginPath()
    g.arc(mid - 14, 0, 3, 0, 7)
    g.arc(mid + 14, 0, 3, 0, 7)
    g.fill()
  }
  g.restore()
  if (label) {
    const nx = -Math.sin(a) * side,
      ny = Math.cos(a) * side
    g.fillStyle = color
    g.font = '12.5px system-ui'
    g.textAlign = 'center'
    g.fillText(label, (x0 + x1) / 2 + nx * 28, (y0 + y1) / 2 + ny * 28 + 4)
  }
}
export function gnd(g: CanvasRenderingContext2D, x: number, y: number, color = C.text) {
  g.strokeStyle = color
  g.lineWidth = 2
  g.beginPath()
  g.moveTo(x, y)
  g.lineTo(x, y + 8)
  for (let i = 0; i < 3; i++) {
    g.moveTo(x - 12 + i * 4, y + 8 + i * 5)
    g.lineTo(x + 12 - i * 4, y + 8 + i * 5)
  }
  g.stroke()
}
export function dot(g: CanvasRenderingContext2D, x: number, y: number, color = C.text, r = 3.5) {
  g.fillStyle = color
  g.beginPath()
  g.arc(x, y, r, 0, 7)
  g.fill()
}
/** Moving charge dots along a polyline, speed ∝ current (sign = direction). */
export function flow(
  g: CanvasRenderingContext2D,
  pts: [number, number][],
  i: number,
  t: number,
  color = C.yellow,
) {
  const seg: number[] = []
  let total = 0
  for (let k = 1; k < pts.length; k++) {
    const d = Math.hypot(pts[k][0] - pts[k - 1][0], pts[k][1] - pts[k - 1][1])
    seg.push(d)
    total += d
  }
  const n = Math.max(2, Math.round(total / 26)),
    v = Math.max(-1, Math.min(1, i)) * 40
  g.fillStyle = color
  for (let j = 0; j < n; j++) {
    let s = ((((j / n) * total + v * t) % total) + total) % total,
      k = 0
    while (s > seg[k]) {
      s -= seg[k]
      k++
    }
    const f = s / seg[k]
    g.beginPath()
    g.arc(pts[k][0] + (pts[k + 1][0] - pts[k][0]) * f, pts[k][1] + (pts[k + 1][1] - pts[k][1]) * f, 2.6, 0, 7)
    g.fill()
  }
}
export const eng = (v: number, unit: string, d = 3) => {
  const a = Math.abs(v),
    p =
      a >= 1e9
        ? [1e9, 'G']
        : a >= 1e6
          ? [1e6, 'M']
          : a >= 1e3
            ? [1e3, 'k']
            : a >= 1 || a === 0
              ? [1, '']
              : a >= 1e-3
                ? [1e-3, 'm']
                : a >= 1e-6
                  ? [1e-6, 'µ']
                  : [1e-9, 'n']
  return `${(v / (p[0] as number)).toPrecision(d)} ${p[1]}${unit}`
}
/** Same as eng() but as TeX: 51.7\,\text{mA}. */
export const engTex = (v: number, unit: string, d = 3) =>
  eng(v, unit, d)
    .replace(/^(\S+) (.*)$/, (_, n, u) => `${n}\\,\\text{${u.replace('Ω', '}\\Omega\\text{')}}`)
    .replace(/\\text\{\}/g, '')
