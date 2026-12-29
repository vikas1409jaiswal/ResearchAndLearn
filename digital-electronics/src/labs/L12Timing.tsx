import { useState } from 'react'
import { Note, Slider } from '@shared/components/Controls'
import { Lab2D } from '@shared/components/Lab'
import { C, text } from '@shared/draw'

/** FF1 → combinational logic → FF2, with clock skew: setup and hold slack. */
export default function L12Timing() {
  const [T, setT] = useState(5),
    [tcq, setTcq] = useState(0.5),
    [tl, setTl] = useState(3),
    [tsu, setTsu] = useState(0.3),
    [th, setTh] = useState(0.2),
    [sk, setSk] = useState(0)
  const tcqMin = 0.6 * tcq,
    tlMin = 0.15 * tl // contamination delays
  const late = tcq + tl,
    early = tcqMin + tlMin
  const setupSlack = T + sk - tsu - late,
    holdSlack = early - sk - th
  const fmax = 1000 / (tcq + tl + tsu - sk)
  const draw = (g: CanvasRenderingContext2D, W: number, H: number) => {
    const span = T * 1.55 + 1,
      x0 = 90,
      sx = (W - x0 - 20) / span,
      X = (t: number) => x0 + t * sx
    const clk = (off: number, y: number, col: string, nm: string) => {
      text(g, nm, 12, y + 6, col, 13)
      g.strokeStyle = col
      g.lineWidth = 2
      g.beginPath()
      g.moveTo(X(0), y + 12)
      for (let k = -1; k < 3; k++) {
        const a = k * T + off,
          b = a + T / 2
        if (a >= 0) {
          g.lineTo(X(a), y + 12)
          g.lineTo(X(a), y - 14)
        }
        if (b >= 0) {
          g.lineTo(X(b), y - 14)
          g.lineTo(X(b), y + 12)
        }
      }
      g.lineTo(X(span), y + 12)
      g.stroke()
    }
    clk(0, 40, C.yellow, 'CLK1')
    clk(Math.max(sk, 0), 100, C.orange, 'CLK2')
    if (sk < 0) text(g, '(CLK2 leads CLK1)', X(0) + 4, 126, C.axis, 11)
    // data at FF2 input: stable until early (+T for next), unstable between early and late
    const yD = 190
    text(g, 'D2', 12, yD + 6, C.blue, 13)
    g.fillStyle = '#1e3a2a'
    g.fillRect(X(0), yD - 14, X(early) - X(0), 28)
    g.fillRect(X(late), yD - 14, X(T + early) - X(late), 28)
    g.fillRect(X(T + late), yD - 14, X(span) - X(T + late), 28)
    g.fillStyle = 'rgba(255,200,80,.25)'
    g.fillRect(X(early), yD - 14, X(late) - X(early), 28)
    g.fillRect(X(T + early), yD - 14, X(T + late) - X(T + early), 28)
    text(g, 'old', X(0) + 4, yD + 5, C.green, 11)
    text(g, 'changing', X(early) + 4, yD + 5, C.orange, 11)
    text(g, 'new data valid', X(late) + 6, yD + 5, C.green, 11)
    text(g, 'launch', X(0) - 4, 74, C.yellow, 11, 'right')
    // capture edge + setup/hold windows
    const cap = T + sk,
      ok1 = setupSlack >= 0,
      ok2 = holdSlack >= 0
    g.fillStyle = ok1 ? 'rgba(61,220,132,.35)' : 'rgba(255,85,96,.45)'
    g.fillRect(X(cap - tsu), yD - 30, tsu * sx, 60)
    g.fillStyle = ok2 ? 'rgba(61,220,132,.35)' : 'rgba(255,85,96,.45)'
    g.fillRect(X(cap), yD - 30, th * sx, 60)
    g.strokeStyle = C.orange
    g.lineWidth = 2
    g.beginPath()
    g.moveTo(X(cap), yD - 36)
    g.lineTo(X(cap), yD + 36)
    g.stroke()
    text(g, 'capture edge', X(cap), yD - 42, C.orange, 11, 'center')
    text(g, 'tsu', X(cap - tsu / 2), yD + 48, C.text, 11, 'center')
    text(g, 'th', X(cap + th / 2), yD + 48, C.text, 11, 'center')
    // delay budget bar
    const by = 275,
      items: [string, number, string][] = [
        ['tcq', tcq, C.blue],
        ['logic', tl, C.purple],
        ['tsu', tsu, C.cyan],
      ]
    let xx = X(0)
    text(g, 'setup budget:', 12, by + 4, C.axis, 12)
    items.forEach(([nm, d, col]) => {
      g.fillStyle = col
      g.fillRect(xx, by - 12, d * sx, 24)
      text(g, nm, xx + (d * sx) / 2, by + 4, '#0b1020', 11, 'center')
      xx += d * sx
    })
    g.strokeStyle = ok1 ? C.green : C.red
    g.lineWidth = 2
    g.beginPath()
    g.moveTo(X(T + sk), by - 20)
    g.lineTo(X(T + sk), by + 20)
    g.stroke()
    text(g, 'T + skew', X(T + sk), by + 34, ok1 ? C.green : C.red, 11, 'center')
    text(
      g,
      `setup slack ${setupSlack.toFixed(2)} ns ${ok1 ? '✓' : '✗ VIOLATION — slow the clock'}`,
      12,
      H - 40,
      ok1 ? C.green : C.red,
      14,
    )
    text(
      g,
      `hold slack ${holdSlack.toFixed(2)} ns ${ok2 ? '✓' : '✗ VIOLATION — slowing the clock does NOT help'}`,
      12,
      H - 16,
      ok2 ? C.green : C.red,
      14,
    )
  }
  return (
    <Lab2D
      title="Setup, hold and the maximum clock frequency"
      sub="FF1 → logic → FF2 with clock skew"
      draw={draw}
      readout={`T\\ge t_{cq}+t_{logic}+t_{su}-t_{skew}\\ \\Rightarrow\\ f_{max}=${fmax.toFixed(0)}\\text{ MHz}\\qquad \\text{hold: }t_{cq,min}+t_{logic,min}\\ge t_h+t_{skew}\\ (\\text{slack }${holdSlack.toFixed(2)}\\text{ ns})`}
      controls={
        <>
          <Slider
            label="T"
            value={T}
            min={1}
            max={10}
            step={0.1}
            unit=" ns"
            name="clock period"
            def="Clock period (frequency = 1/T)."
            onChange={setT}
          />
          <Slider
            label="t_{cq}"
            value={tcq}
            min={0.1}
            max={1.5}
            step={0.05}
            unit=" ns"
            name="clock-to-Q delay"
            def="Time from clock edge until the launching flip-flop's output is valid."
            onChange={setTcq}
          />
          <Slider
            label="t_{logic}"
            value={tl}
            min={0.2}
            max={8}
            step={0.1}
            unit=" ns"
            name="logic delay"
            def="Worst-case delay of the combinational logic between the flip-flops (the shortest path is taken as 15 % of this)."
            onChange={setTl}
          />
          <Slider
            label="t_{su}"
            value={tsu}
            min={0.05}
            max={1}
            step={0.05}
            unit=" ns"
            name="setup time"
            def="Data must be stable this long BEFORE the capturing edge."
            onChange={setTsu}
          />
          <Slider
            label="t_{h}"
            value={th}
            min={0}
            max={1}
            step={0.05}
            unit=" ns"
            name="hold time"
            def="Data must stay stable this long AFTER the capturing edge."
            onChange={setTh}
          />
          <Slider
            label="skew"
            value={sk}
            min={-1}
            max={1.5}
            step={0.05}
            unit=" ns"
            name="clock skew"
            def="Capture clock arrives this much later than the launch clock. Positive skew helps setup but hurts hold."
            onChange={setSk}
          />
          <Note>
            Setup is a race against the <i>next</i> edge: the slowest path must settle t<sub>su</sub> before
            it. Fix by lengthening T. Hold is a race against the <i>same</i> edge: the fastest path must not
            change the data before t<sub>h</sub> has passed. Period does not appear in the hold equation, so
            it cannot be fixed by slowing the clock — add delay or reduce skew. Drag skew positive until hold
            turns red.
          </Note>
        </>
      }
    />
  )
}
