import { useMemo, useState } from 'react'
import { Note, Slider } from '@shared/components/Controls'
import { Lab2D } from '@shared/components/Lab'
import { C, plotBox, text } from '@shared/draw'

type V = [number, number]
// clip polygon to the half-plane y <= wl (water below)
function clip(poly: V[], wl: number): V[] {
  const out: V[] = []
  for (let i = 0; i < poly.length; i++) {
    const a = poly[i],
      b = poly[(i + 1) % poly.length],
      ina = a[1] <= wl,
      inb = b[1] <= wl
    if (ina) out.push(a)
    if (ina !== inb) {
      const t = (wl - a[1]) / (b[1] - a[1])
      out.push([a[0] + t * (b[0] - a[0]), wl])
    }
  }
  return out
}
function areaCentroid(p: V[]): { A: number; c: V } {
  let A = 0,
    cx = 0,
    cy = 0
  for (let i = 0; i < p.length; i++) {
    const [x0, y0] = p[i],
      [x1, y1] = p[(i + 1) % p.length],
      k = x0 * y1 - x1 * y0
    A += k
    cx += (x0 + x1) * k
    cy += (y0 + y1) * k
  }
  A /= 2
  return A === 0 ? { A: 0, c: [0, 0] } : { A, c: [cx / (6 * A), cy / (6 * A)] }
}
/** Box b×h (per unit length), density ratio s, heel angle φ. Returns waterline, centres, righting arm. */
function solve(b: number, h: number, s: number, phi: number) {
  const ph = (phi * Math.PI) / 180,
    cs = Math.cos(ph),
    sn = Math.sin(ph)
  const corners: V[] = [
    [-b / 2, -h / 2],
    [b / 2, -h / 2],
    [b / 2, h / 2],
    [-b / 2, h / 2],
  ]
  const rot = corners.map(([x, y]) => [x * cs - y * sn, x * sn + y * cs] as V) // G at origin
  const target = s * b * h
  let lo = -h * 2,
    hi = h * 2
  for (let i = 0; i < 50; i++) {
    const mid = (lo + hi) / 2
    if (areaCentroid(clip(rot, mid)).A < target) lo = mid
    else hi = mid
  }
  const wl = (lo + hi) / 2,
    sub = areaCentroid(clip(rot, wl))
  return { rot, wl, B: sub.c, GZ: -sub.c[0] } // B moves toward the immersed (lower) side; GZ>0 means a restoring moment
}

export default function L03Buoyancy() {
  const [s, setS] = useState(0.5)
  const [wd, setWd] = useState(2)
  const [ht, setHt] = useState(1)
  const [phi, setPhi] = useState(15)
  const d = s * ht,
    BM = wd ** 2 / (12 * d),
    BG = ht / 2 - d / 2,
    GM = BM - BG
  const curve = useMemo(() => {
    const xs: number[] = [],
      ys: number[] = []
    for (let a = 0; a <= 90; a += 2) {
      xs.push(a)
      ys.push(solve(wd, ht, s, a).GZ)
    }
    return { xs, ys }
  }, [wd, ht, s])
  const cur = solve(wd, ht, s, phi)
  const draw = (g: CanvasRenderingContext2D, W: number, H: number) => {
    const sc = Math.min(160, (W * 0.5) / Math.max(wd, ht) / 1.4),
      cx = W * 0.26,
      cy = H * 0.36
    g.fillStyle = '#1d4e89'
    g.fillRect(0, cy - cur.wl * sc, W * 0.52, H)
    const poly = cur.rot.map(([x, y]) => [cx + x * sc, cy - y * sc] as V)
    g.fillStyle = 'rgba(232,195,106,.9)'
    g.strokeStyle = '#fff'
    g.lineWidth = 1.5
    g.beginPath()
    poly.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)))
    g.closePath()
    g.fill()
    g.stroke()
    g.fillStyle = C.red
    g.beginPath()
    g.arc(cx, cy, 5, 0, 7)
    g.fill()
    text(g, 'G', cx + 8, cy - 6, C.red, 13)
    g.fillStyle = C.green
    g.beginPath()
    g.arc(cx + cur.B[0] * sc, cy - cur.B[1] * sc, 5, 0, 7)
    g.fill()
    text(g, 'B', cx + cur.B[0] * sc + 8, cy - cur.B[1] * sc + 14, C.green, 13)
    text(g, `waterline sits at draft ${d.toFixed(2)} m when upright`, 12, H - 12, C.axis)
    const { X, Y } = plotBox(
      g,
      { x: W * 0.62, y: 40, w: W * 0.34, h: H - 110 },
      [{ x: curve.xs, y: curve.ys, color: C.orange }],
      { xlabel: 'heel angle φ (°)', ylabel: 'righting arm GZ (m)', xr: [0, 90] },
    )
    g.fillStyle = '#fff'
    g.beginPath()
    g.arc(X(phi), Y(cur.GZ), 5, 0, 7)
    g.fill()
    g.strokeStyle = C.axis
    g.beginPath()
    g.moveTo(X(0), Y(0))
    g.lineTo(X(90), Y(0))
    g.stroke()
  }
  return (
    <Lab2D
      title="Floating box — buoyancy & stability"
      sub="B = centre of buoyancy · G = centre of gravity"
      draw={draw}
      readout={`\\text{draft}=s\\,h=${d.toFixed(2)}\\ \\text{m}\\quad \\overline{BM}=\\dfrac{I}{V}=\\dfrac{b^2}{12\\,d}=${BM.toFixed(2)}\\quad \\overline{GM}=\\overline{BM}-\\overline{BG}=${GM.toFixed(2)}\\ \\text{m}\\ \\Rightarrow\\ ${GM > 0 ? '\\color{#3ddc84}{\\text{stable}}' : '\\color{#ff5560}{\\text{unstable (heels over)}}'}`}
      controls={
        <>
          <Slider
            label="s"
            value={s}
            min={0.1}
            max={0.95}
            step={0.01}
            unit=""
            name="density ratio"
            def="Density of the box divided by density of water. The box floats while s < 1."
            onChange={setS}
          />
          <Slider
            label="b"
            value={wd}
            min={0.5}
            max={4}
            step={0.1}
            unit=" m"
            name="width"
            def="Width of the box in the plane of the figure."
            onChange={setWd}
          />
          <Slider
            label="h"
            value={ht}
            min={0.3}
            max={3}
            step={0.1}
            unit=" m"
            name="height"
            def="Height of the box."
            onChange={setHt}
          />
          <Slider
            label="\varphi"
            value={phi}
            min={0}
            max={90}
            unit="°"
            name="heel angle"
            def="Angle by which the box is tilted. The righting arm GZ is the horizontal distance between G and B."
            onChange={setPhi}
          />
          <Note>
            GM &gt; 0 gives a restoring moment for small heels. Try b = 0.5, h = 3, s = 0.5: a tall thin box
            is unstable and the curve starts negative. Positive GZ pushes the box back upright.
          </Note>
        </>
      }
    />
  )
}
