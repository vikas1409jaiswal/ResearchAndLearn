import { Choice, Note, Slider } from '@shared/components/Controls'
import { Lab2D } from '@shared/components/Lab'
import { C, text } from '@shared/draw'
import { useVals } from '@shared/vals'

export default function L21Latch() {
  const [v, set] = useVals({ kind: 'dlatch', dper: 7, tpd: 0.4 })
  const Tc = 10,
    tEnd = 40,
    dt = 0.05,
    N = Math.round(tEnd / dt)
  const clk = (t: number) => (t % Tc < Tc / 2 ? 1 : 0)
  const D = (t: number) => (Math.floor(t / (v.dper / 2)) % 2 ? 1 : 0)
  const ts: number[] = [],
    cl: number[] = [],
    d: number[] = [],
    q: number[] = []
  let Q = 0,
    prev = 0,
    lastTog = -1e9
  for (let k = 0; k < N; k++) {
    const t = k * dt,
      c = clk(t),
      dd = D(t)
    if (v.kind === 'dlatch') {
      if (c) Q = dd
    } // transparent while CLK = 1
    else if (v.kind === 'dff') {
      if (c && !prev) Q = dd
    } // rising edge only
    else if (v.kind === 'jkLevel') {
      if (c && t - lastTog >= v.tpd) {
        Q = 1 - Q
        lastTog = t
      }
    } // J=K=1, race-around
    else if (c && !prev) Q = 1 - Q // JK edge toggle
    prev = c
    ts.push(t)
    cl.push(c)
    d.push(dd)
    q.push(Q)
  }
  const draw = (g: CanvasRenderingContext2D, W: number, H: number) => {
    g.fillStyle = C.bg
    g.fillRect(0, 0, W, H)
    const x0 = 70,
      w = W - x0 - 16,
      rows = v.kind.startsWith('jk')
        ? ([['CLK', cl, C.orange]] as [string, number[], string][])
        : ([
            ['CLK', cl, C.orange],
            ['D', d, C.blue],
          ] as [string, number[], string][])
    const all: [string, number[], string][] = [...rows, ['Q', q, C.green]],
      rh = Math.min(80, (H - 40) / all.length)
    all.forEach(([name, s, col], r) => {
      const y0 = 24 + r * rh + rh * 0.8,
        hgt = rh * 0.55
      text(g, name, 16, y0 - hgt / 2 + 4, col, 14)
      g.strokeStyle = col
      g.lineWidth = 2
      g.beginPath()
      s.forEach((val, k) => {
        const x = x0 + (ts[k] / tEnd) * w,
          y = y0 - val * hgt
        k ? g.lineTo(x, y) : g.moveTo(x, y)
      })
      g.stroke()
    })
    g.strokeStyle = C.grid
    g.lineWidth = 1
    for (let t = Tc; t < tEnd; t += Tc) {
      const x = x0 + (t / tEnd) * w
      g.beginPath()
      g.moveTo(x, 20)
      g.lineTo(x, H - 18)
      g.stroke()
    }
    text(
      g,
      v.kind.startsWith('jk')
        ? 'J = K = 1 (toggle mode)'
        : `D changes every ${v.dper / 2} time units, unrelated to the clock`,
      x0,
      H - 6,
      C.axis,
      12,
    )
  }
  const toggles = q.filter((x, k) => k && x !== q[k - 1]).length
  return (
    <Lab2D
      title="Latch versus flip-flop: level versus edge triggering"
      sub="transparent while CLK = 1 vs sample at the edge"
      draw={draw}
      readout={`\\text{Q changes: }${toggles}\\text{ in 4 clock periods}`}
      controls={
        <>
          <Choice
            label="Storage element"
            value={v.kind}
            options={[
              ['dlatch', 'D latch (level)'],
              ['dff', 'D flip-flop (rising edge)'],
              ['jkLevel', 'JK level-sensitive, J=K=1'],
              ['jkEdge', 'JK edge-triggered, J=K=1'],
            ]}
            onChange={(x) => set('kind', x)}
          />
          <Slider
            label="T_D"
            name="data period"
            def="Period of the data waveform D, which is not synchronised to the clock."
            value={v.dper}
            min={3}
            max={19}
            step={1}
            unit=""
            onChange={(x) => set('dper', x)}
          />
          <Slider
            label="t_{pd}"
            name="propagation delay"
            def="Delay of the latch loop; with J = K = 1 a level-sensitive JK toggles once per t_pd while CLK is high (race-around)."
            value={v.tpd}
            min={0.1}
            max={2}
            step={0.1}
            unit=""
            onChange={(x) => set('tpd', x)}
          />
          <Note>
            A D latch follows D for the whole time CLK is high, so Q can change several times per clock; a
            flip-flop samples D only at the clock edge, so Q changes at most once per cycle. A level-sensitive
            JK with J = K = 1 'races around' and toggles repeatedly while CLK is high — cured by master–slave
            or edge triggering.
          </Note>
        </>
      }
    />
  )
}
