import { Note, Slider } from '@shared/components/Controls'
import { Lab2D } from '@shared/components/Lab'
import { C, text } from '@shared/draw'
import { useVals } from '@shared/vals'

export default function L23Ripple() {
  const [v, set] = useVals({ n: 4, tpd: 10, T: 60, from: 7 })
  const n = v.n,
    from = Math.min(v.from, (1 << n) - 2),
    steps = 3
  // negative-edge triggered ripple counter: bit i toggles (i+1)*tpd after the clock edge when all lower bits fall 1→0
  const bitAt = (i: number, t: number) => {
    // value of Qi at time t (ns), counting transitions k→k+1 at k*T (k from `from`)
    let cur = (from >> i) & 1
    for (let k = 0; k < steps; k++) {
      const cnt = from + k
      if (
        (cnt & ((1 << i) - 1)) === (1 << i) - 1 &&
        ((cnt >> i) & 1) !== (((cnt + 1) >> i) & 1) &&
        t >= (k + 0.5) * v.T + (i + 1) * v.tpd
      )
        cur = ((cnt + 1) >> i) & 1
    }
    return cur
  }
  const tEnd = (steps + 0.5) * v.T
  const draw = (g: CanvasRenderingContext2D, W: number, H: number) => {
    g.fillStyle = C.bg
    g.fillRect(0, 0, W, H)
    const x0 = 56,
      w = W - x0 - 14,
      rows = n + 1,
      rh = Math.min(48, (H - 70) / rows)
    const X = (t: number) => x0 + (t / tEnd) * w
    for (let r = 0; r < rows; r++) {
      const y0 = 24 + r * rh + rh * 0.75,
        hgt = rh * 0.5,
        name = r === 0 ? 'CLK' : `Q${r - 1}`,
        col = r === 0 ? C.orange : C.green
      text(g, name, 12, y0 - hgt / 2 + 4, col, 13)
      g.strokeStyle = col
      g.lineWidth = 2
      g.beginPath()
      for (let k = 0; k <= 400; k++) {
        const t = (k / 400) * tEnd,
          val = r === 0 ? (t % v.T < v.T / 2 ? 1 : 0) : bitAt(r - 1, t)
        const x = X(t),
          y = y0 - val * hgt
        k ? g.lineTo(x, y) : g.moveTo(x, y)
      }
      g.stroke()
    }
    // transient states seen at the first clock edge
    const t1 = v.T / 2,
      seen: number[] = []
    for (let k = 0; k <= 200; k++) {
      const t = t1 + (k / 200) * (n + 1) * v.tpd
      let s = 0
      for (let i = 0; i < n; i++) s |= bitAt(i, t) << i
      if (!seen.length || seen[seen.length - 1] !== s) seen.push(s)
    }
    g.strokeStyle = C.red
    g.setLineDash([4, 4])
    g.beginPath()
    g.moveTo(X(t1), 20)
    g.lineTo(X(t1), H - 36)
    g.stroke()
    g.setLineDash([])
    text(
      g,
      `outputs after the first falling edge: ${seen.map((s) => s.toString(2).padStart(n, '0')).join(' → ')}`,
      x0,
      H - 14,
      C.yellow,
      12,
    )
  }
  const fmax = 1 / (n * v.tpd * 1e-9) / 1e6,
    fsync = 1 / ((v.tpd + 6) * 1e-9) / 1e6
  return (
    <Lab2D
      title="Ripple (asynchronous) versus synchronous counters"
      sub="each stage is clocked by the previous output"
      draw={draw}
      readout={`t_{settle}=n\\,t_{pd}=${n * v.tpd}\\ \\text{ns}\\quad f_{max}^{ripple}\\approx\\frac{1}{n\\,t_{pd}}=${fmax.toFixed(0)}\\ \\text{MHz}\\quad f_{max}^{sync}\\approx\\frac{1}{t_{pd}+t_{and}}=${fsync.toFixed(0)}\\ \\text{MHz}`}
      controls={
        <>
          <Slider
            label="n"
            name="number of bits"
            def="Counter length in flip-flops."
            value={v.n}
            min={2}
            max={8}
            unit=""
            onChange={(x) => set('n', x)}
          />
          <Slider
            label="t_{pd}"
            name="flip-flop delay"
            def="Clock-to-Q propagation delay of each flip-flop, in ns."
            value={v.tpd}
            min={2}
            max={25}
            unit=" ns"
            onChange={(x) => set('tpd', x)}
          />
          <Slider
            label="T"
            name="clock period"
            def="Clock period in ns. Output is only valid if T is longer than n·t_pd."
            value={v.T}
            min={30}
            max={200}
            step={5}
            unit=" ns"
            onChange={(x) => set('T', x)}
          />
          <Slider
            label="start"
            name="starting count"
            def="Count value before the first falling clock edge."
            value={v.from}
            min={0}
            max={30}
            unit=""
            onChange={(x) => set('from', x)}
          />
          <Note>
            In a ripple counter the carry ripples through the flip-flops, so after a transition such as 0111 →
            1000 the outputs briefly show 0110, 0100, 0000 before settling at 1000 — glitch states that wreck
            any decoder driven by it. A synchronous counter clocks all stages together and uses AND gates for
            the toggle conditions, so its speed is independent of n (apart from AND-gate depth).
          </Note>
        </>
      }
    />
  )
}
