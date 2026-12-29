import { useMemo, useState } from 'react'
import { Btn, Note, Slider } from '@shared/components/Controls'
import { Lab2D } from '@shared/components/Lab'
import { padd, pmul, roots, type Cx } from '@shared/numeric'
import { C, text } from '@shared/draw'

/** Characteristic polynomial of 1 + K (s+z) / ((s+p1)(s+p2)(s+p3)) (z<0 → no zero). */
function charPoly(K: number, z: number | null, ps: number[]): number[] {
  const den = pmul(pmul([1, ps[0]], [1, ps[1]]), [1, ps[2]])
  const num = z === null ? [1] : [1, z]
  return padd(
    den,
    num.map((x) => x * K),
  )
}
function track(prev: Cx[], now: Cx[]): Cx[] {
  const used = new Set<number>(),
    out: Cx[] = []
  prev.forEach((p) => {
    let best = -1,
      bd = 1e9
    now.forEach((q, j) => {
      if (used.has(j)) return
      const d = Math.hypot(p[0] - q[0], p[1] - q[1])
      if (d < bd) {
        bd = d
        best = j
      }
    })
    used.add(best)
    out.push(now[best])
  })
  return out
}
export default function L03RootLocus() {
  const [p2, setP2] = useState(2),
    [p3, setP3] = useState(4)
  const [zero, setZero] = useState(false),
    [z, setZ] = useState(3)
  const [K, setK] = useState(10)
  const ps = [0, p2, p3],
    zz = zero ? z : null
  const locus = useMemo(() => {
    const branches: Cx[][] = [[], [], []]
    let prev: Cx[] = ps.map((p) => [-p, 0] as Cx),
      Kc = Infinity
    for (let i = 0; i <= 600; i++) {
      const k = 0.0005 * Math.pow(1.02, i * 1.0) * 10,
        r = track(prev, roots(charPoly(k, zz, ps)))
      r.forEach((c, b) => branches[b].push(c))
      prev = r
      if (Kc === Infinity && r.some((c) => c[0] > 0)) Kc = k
    }
    return { branches, Kc }
  }, [p2, p3, zero, z]) // eslint-disable-line react-hooks/exhaustive-deps
  const cur = roots(charPoly(K, zz, ps))
  const stable = cur.every((c) => c[0] < -1e-9)
  const draw = (g: CanvasRenderingContext2D, W: number, H: number) => {
    const xr = [-Math.max(8, p3 + 3), 3],
      pw = W - 40,
      ph = H - 40,
      X = (v: number) => 20 + ((v - xr[0]) / (xr[1] - xr[0])) * pw,
      sc = pw / (xr[1] - xr[0]),
      Y = (v: number) => 20 + ph / 2 - v * sc
    g.strokeStyle = '#26324a'
    g.lineWidth = 1
    for (let v = Math.ceil(xr[0]); v <= xr[1]; v++) {
      g.beginPath()
      g.moveTo(X(v), 20)
      g.lineTo(X(v), H - 20)
      g.stroke()
    }
    for (let v = -8; v <= 8; v++) {
      g.beginPath()
      g.moveTo(20, Y(v))
      g.lineTo(W - 20, Y(v))
      g.stroke()
    }
    g.strokeStyle = C.axis
    g.lineWidth = 1.5
    g.beginPath()
    g.moveTo(20, Y(0))
    g.lineTo(W - 20, Y(0))
    g.moveTo(X(0), 20)
    g.lineTo(X(0), H - 20)
    g.stroke()
    g.fillStyle = 'rgba(255,85,96,.07)'
    g.fillRect(X(0), 20, W - 20 - X(0), ph)
    text(g, 'unstable (RHP)', X(0) + 6, 36, C.red, 11)
    locus.branches.forEach((br, i) => {
      g.strokeStyle = [C.blue, C.green, C.orange][i]
      g.lineWidth = 2
      g.beginPath()
      br.forEach(([re, im], k) => (k ? g.lineTo(X(re), Y(im)) : g.moveTo(X(re), Y(im))))
      g.stroke()
    })
    const mark = (re: number, im: number, kind: 'x' | 'o' | 'dot', col: string) => {
      const px = X(re),
        py = Y(im)
      g.strokeStyle = col
      g.fillStyle = col
      g.lineWidth = 2.5
      g.beginPath()
      if (kind === 'x') {
        g.moveTo(px - 6, py - 6)
        g.lineTo(px + 6, py + 6)
        g.moveTo(px - 6, py + 6)
        g.lineTo(px + 6, py - 6)
      } else if (kind === 'o') g.arc(px, py, 6, 0, 7)
      else g.arc(px, py, 5, 0, 7)
      kind === 'dot' ? g.fill() : g.stroke()
    }
    ps.forEach((p) => mark(-p, 0, 'x', '#fff'))
    if (zz !== null) mark(-zz, 0, 'o', '#fff')
    cur.forEach(([re, im]) => mark(re, im, 'dot', stable ? C.green : C.red))
    text(
      g,
      `K = ${K.toFixed(1)}  →  ${stable ? 'stable' : 'UNSTABLE'}`,
      W - 28,
      H - 28,
      stable ? C.green : C.red,
      14,
      'right',
    )
  }
  return (
    <Lab2D
      title="Root locus — poles of the closed loop as K grows"
      sub="× = open-loop poles · ○ = zero · dots = closed-loop poles at the chosen K"
      draw={draw}
      readout={`1+K\\,G(s)H(s)=0\\ \\Rightarrow\\ \\text{poles of }\\dfrac{KG}{1+KG}\\quad G=\\dfrac{${zero ? `(s+${z})` : '1'}}{s(s+${p2})(s+${p3})}\\quad K_{crit}\\approx${Number.isFinite(locus.Kc) ? locus.Kc.toFixed(1) : '\\infty'}`}
      controls={
        <>
          <Slider
            label="K"
            value={K}
            min={0}
            max={150}
            step={0.5}
            unit=""
            name="loop gain"
            def="Gain of the proportional controller. The dots are the closed-loop poles for this K."
            onChange={setK}
          />
          <Slider
            label="p_2"
            value={p2}
            min={0.5}
            max={8}
            step={0.5}
            unit=""
            name="open-loop pole 2"
            def="Second open-loop pole at s = −p₂. (The first is at the origin: a type-1 system.)"
            onChange={setP2}
          />
          <Slider
            label="p_3"
            value={p3}
            min={0.5}
            max={10}
            step={0.5}
            unit=""
            name="open-loop pole 3"
            def="Third open-loop pole at s = −p₃."
            onChange={setP3}
          />
          <Btn on={zero} onClick={() => setZero(!zero)}>
            Add a zero
          </Btn>
          {zero && (
            <Slider
              label="z"
              value={z}
              min={0.5}
              max={10}
              step={0.5}
              unit=""
              name="zero location"
              def="Zero at s = −z; it pulls the locus to the left and stabilises the loop."
              onChange={setZ}
            />
          )}
          <Note>
            Branches start at the poles (K = 0) and end at zeros or infinity. When a branch crosses the
            imaginary axis the loop goes unstable. Adding a zero bends branches to the left — the idea behind
            lead compensation and derivative action.
          </Note>
        </>
      }
    />
  )
}
