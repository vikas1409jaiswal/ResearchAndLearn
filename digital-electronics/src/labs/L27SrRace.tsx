import { Note, Slider } from '@shared/components/Controls'
import { Lab2D } from '@shared/components/Lab'
import { C, text } from '@shared/draw'
import { useVals } from '@shared/vals'

export default function L27SrRace() {
  const [v, set] = useVals({ d1: 10, d2: 10, skew: 0 }) // delays in 0.1 ns units, skew in 0.1 ns
  const N = 400,
    tRel = 100
  const S = (k: number) => (k < tRel ? 1 : 0),
    R = (k: number) => (k < tRel + v.skew ? 1 : 0)
  const Q = new Array(N).fill(0),
    Qb = new Array(N).fill(0)
  for (let k = 1; k < N; k++) {
    const k1 = k - v.d1,
      k2 = k - v.d2
    Q[k] = k1 >= 0 ? (R(k1) || Qb[k1] ? 0 : 1) : 0
    Qb[k] = k2 >= 0 ? (S(k2) || Q[k2] ? 0 : 1) : 0
  }
  const tail = Q.slice(-60),
    osc = tail.some((x, i) => i && x !== tail[i - 1]),
    final = osc ? 'oscillating / metastable' : tail[tail.length - 1] ? 'Q = 1' : 'Q = 0'
  const draw = (g: CanvasRenderingContext2D, W: number, H: number) => {
    g.fillStyle = C.bg
    g.fillRect(0, 0, W, H)
    const x0 = 60,
      w = W - x0 - 14,
      rh = (H - 40) / 4
    ;(
      [
        ['S', Array.from({ length: N }, (_, k) => S(k)), C.blue],
        ['R', Array.from({ length: N }, (_, k) => R(k)), C.orange],
        ['Q', Q, C.green],
        ["Q'", Qb, C.red],
      ] as [string, number[], string][]
    ).forEach(([n, s, col], r) => {
      const y0 = 20 + r * rh + rh * 0.8,
        hg = rh * 0.5
      text(g, n, 16, y0 - hg / 2 + 4, col, 14)
      g.strokeStyle = col
      g.lineWidth = 2
      g.beginPath()
      s.forEach((val, k) => {
        const x = x0 + (k / N) * w,
          y = y0 - val * hg
        k ? g.lineTo(x, y) : g.moveTo(x, y)
      })
      g.stroke()
    })
    const xr = x0 + (tRel / N) * w
    g.strokeStyle = C.axis
    g.setLineDash([4, 4])
    g.beginPath()
    g.moveTo(xr, 16)
    g.lineTo(xr, H - 24)
    g.stroke()
    g.setLineDash([])
    text(g, 'S and R both released (1 → 0)', xr + 6, H - 8, C.text, 12)
    text(g, final, x0, 14, osc ? C.red : C.green, 13)
  }
  return (
    <Lab2D
      title="Asynchronous SR latch: race and metastability"
      sub="cross-coupled NOR gates with propagation delays"
      draw={draw}
      readout={`\\text{result: ${final}}\\quad t_{d1}=${(v.d1 / 10).toFixed(1)},\\ t_{d2}=${(v.d2 / 10).toFixed(1)}\\ \\text{ns};\\ \\text{skew}=${(v.skew / 10).toFixed(1)}\\ \\text{ns}`}
      controls={
        <>
          <Slider
            label="t_{d1}"
            name="NOR1 delay"
            def="Propagation delay of the gate producing Q."
            value={v.d1}
            min={3}
            max={25}
            unit=" ×0.1 ns"
            onChange={(x) => set('d1', x)}
          />
          <Slider
            label="t_{d2}"
            name="NOR2 delay"
            def="Propagation delay of the gate producing Q'."
            value={v.d2}
            min={3}
            max={25}
            unit=" ×0.1 ns"
            onChange={(x) => set('d2', x)}
          />
          <Slider
            label="skew"
            name="R lags S"
            def="How much later R falls than S when both are released from 1 to 0."
            value={v.skew}
            min={-20}
            max={20}
            unit=" ×0.1 ns"
            onChange={(x) => set('skew', x)}
          />
          <Note>
            With S = R = 1 both outputs are forced to 0 (invalid). If S and R are released at exactly the same
            time and the gates are identical, both outputs rise together and fall together, oscillating
            forever (or hanging between levels: metastability). A little skew or delay mismatch decides the
            winner — which is why S = R = 1 is a forbidden input and why asynchronous circuits must obey
            fundamental-mode rules (one input change at a time).
          </Note>
        </>
      }
    />
  )
}
