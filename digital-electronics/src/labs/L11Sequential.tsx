import { useRef, useState } from 'react'
import { Btn, Choice, Note, Slider } from '@shared/components/Controls'
import { Lab2D } from '@shared/components/Lab'
import { C, text } from '@shared/draw'

type FF = 'D' | 'T' | 'JK' | 'SR'
function next(ff: FF, q: number, i1: number, i2: number): { q: number; bad?: boolean } {
  if (ff === 'D') return { q: i1 }
  if (ff === 'T') return { q: q ^ i1 }
  if (ff === 'JK') return { q: i1 && i2 ? 1 - q : i1 ? 1 : i2 ? 0 : q }
  if (i1 && i2) return { q, bad: true }
  return { q: i1 ? 1 : i2 ? 0 : q }
}
export function FlipFlop() {
  const [ff, setFF] = useState<FF>('JK')
  const [i1, setI1] = useState(1)
  const [i2, setI2] = useState(0)
  const [q, setQ] = useState(0)
  const hist = useRef<{ clk: number; a: number; b: number; q: number }[]>([{ clk: 0, a: 1, b: 0, q: 0 }])
  const names: Record<FF, [string, string]> = { D: ['D', ''], T: ['T', ''], JK: ['J', 'K'], SR: ['S', 'R'] }
  const push = (clk: number, nq: number) => {
    hist.current = [...hist.current, { clk, a: i1, b: i2, q: nq }].slice(-24)
  }
  const tick = () => {
    const r = next(ff, q, i1, i2)
    push(1, r.q)
    setQ(r.q)
    push(0, r.q)
  }
  const bad = ff === 'SR' && i1 && i2
  const draw = (g: CanvasRenderingContext2D, W: number) => {
    const n = hist.current,
      step = (W - 100) / 24,
      rows: [string, 'clk' | 'a' | 'b' | 'q', string][] = [
        ['CLK', 'clk', C.yellow],
        [names[ff][0], 'a', C.blue],
        ...(names[ff][1] ? [[names[ff][1], 'b', C.purple] as [string, 'b', string]] : []),
        ['Q', 'q', C.green],
      ]
    rows.forEach(([nm, key, col], r) => {
      const y = 40 + r * 70
      text(g, nm, 20, y + 6, col, 14)
      g.strokeStyle = col
      g.lineWidth = 2
      g.beginPath()
      n.forEach((s, k) => {
        const x = 60 + k * step,
          yy = y + 10 - s[key] * 28
        if (k) g.lineTo(x, y + 10 - n[k - 1][key] * 28)
        else g.moveTo(x, yy)
        g.lineTo(x, yy)
      })
      g.lineTo(60 + 24 * step, y + 10 - n[n.length - 1][key] * 28)
      g.stroke()
    })
    text(g, bad ? 'S = R = 1 is forbidden — output undefined' : '', 60, 40 + rows.length * 70 + 10, C.red, 13)
  }
  return (
    <Lab2D
      title="Flip-flops — edge-triggered memory"
      sub="press the clock: the output changes only on the clock edge"
      draw={draw}
      readout={
        ff === 'D'
          ? 'Q^{+}=D'
          : ff === 'T'
            ? 'Q^{+}=T\\oplus Q'
            : ff === 'JK'
              ? 'Q^{+}=J\\bar Q+\\bar K Q'
              : 'Q^{+}=S+\\bar R Q\\quad(SR\\ne11)'
      }
      controls={
        <>
          <Choice
            label="Flip-flop type"
            value={ff}
            options={[
              ['D', 'D flip-flop'],
              ['T', 'T flip-flop'],
              ['JK', 'JK flip-flop'],
              ['SR', 'SR flip-flop'],
            ]}
            onChange={(v) => {
              setFF(v)
              setQ(0)
              hist.current = [{ clk: 0, a: i1, b: i2, q: 0 }]
            }}
          />
          <Btn on={!!i1} onClick={() => setI1(1 - i1)}>
            {names[ff][0]} = {i1}
          </Btn>
          {names[ff][1] && (
            <Btn on={!!i2} onClick={() => setI2(1 - i2)}>
              {names[ff][1]} = {i2}
            </Btn>
          )}
          <Btn onClick={tick}>⏵ Clock pulse</Btn>
          <div style={{ margin: '8px 0', fontSize: 18 }}>
            Q = <b style={{ color: q ? C.green : C.axis }}>{q}</b> &nbsp; Q̄ = {1 - q}
          </div>
          <Note>
            D copies its input; T toggles when T = 1 (a divide-by-2); JK = SR without the forbidden state (J =
            K = 1 toggles). Change inputs <i>between</i> clock pulses and watch Q ignore them until the next
            edge.
          </Note>
        </>
      }
    />
  )
}

export function Counter() {
  const [bitsN, setBits] = useState(3)
  const [mod, setMod] = useState(8)
  const [speed, setSpeed] = useState(1.5)
  const m = Math.min(mod, 2 ** bitsN)
  const draw = (g: CanvasRenderingContext2D, W: number, H: number, t: number) => {
    const cycles = 20,
      step = (W - 110) / cycles,
      tick = Math.floor(t * speed)
    const val = (k: number) => k % m
    const bitsArr = Array.from({ length: bitsN }, (_, b) => b)
    const rows = ['CLK', ...bitsArr.map((b) => `Q${b}`)]
    rows.forEach((nm, r) => {
      const y = 36 + r * 62
      text(g, nm, 16, y + 6, r ? C.green : C.yellow, 14)
      g.strokeStyle = r ? C.green : C.yellow
      g.lineWidth = 2
      g.beginPath()
      const lvl = (k: number) => (r === 0 ? (k % 2 === 0 ? 1 : 0) : (val(Math.floor(k / 2)) >> (r - 1)) & 1)
      for (let k = 0; k < cycles * 2; k++) {
        const x = 60 + (k * step) / 2,
          yy = y + 10 - lvl(k) * 26
        if (k) g.lineTo(x, y + 10 - lvl(k - 1) * 26)
        else g.moveTo(x, yy)
        g.lineTo(x, yy)
      }
      g.lineTo(60 + cycles * step, y + 10 - lvl(cycles * 2 - 1) * 26)
      g.stroke()
    })
    const cur = tick % cycles,
      x = 60 + cur * step
    g.fillStyle = 'rgba(255,255,255,.08)'
    g.fillRect(x, 16, step, 62 * rows.length)
    const v = val(tick)
    text(g, `count = ${v}  (${v.toString(2).padStart(bitsN, '0')})`, W / 2, H - 30, C.yellow, 20, 'center')
  }
  return (
    <Lab2D
      title="Asynchronous counter timing diagram"
      sub="each Q divides the previous frequency by 2"
      animate
      draw={draw}
      readout={`f_{Q_k}=\\dfrac{f_{clk}}{2^{k+1}}\\qquad \\text{modulus}=${Math.min(mod, 2 ** bitsN)}\\ (\\text{counts }0\\text{ to }${Math.min(mod, 2 ** bitsN) - 1})\\qquad ${bitsN}\\text{ flip-flops: max modulus }2^{${bitsN}}=${2 ** bitsN}`}
      controls={
        <>
          <Slider
            label="n"
            value={bitsN}
            min={2}
            max={4}
            unit=" FFs"
            name="flip-flops"
            def="Number of T flip-flops in the chain."
            onChange={(v) => {
              setBits(v)
              setMod((p) => Math.min(p, 2 ** v))
            }}
          />
          <Slider
            label="N"
            value={mod}
            min={2}
            max={2 ** bitsN}
            unit=""
            name="modulus"
            def="Count 0…N−1 then reset (a decade counter has N = 10 and needs 4 flip-flops)."
            onChange={setMod}
          />
          <Slider
            label="f"
            value={speed}
            min={0.5}
            max={5}
            step={0.1}
            unit=" Hz"
            name="display speed"
            def="How quickly the cursor scans through the clock pulses."
            onChange={setSpeed}
          />
          <Note>
            A chain of toggling flip-flops is a binary counter: Q0 toggles every clock, Q1 every two, …
            Resetting at N makes a mod-N counter. A decade counter (N = 10) resets when the count reaches
            1010.
          </Note>
        </>
      }
    />
  )
}
export default function L05Sequential() {
  return (
    <>
      <FlipFlop />
      <Counter />
    </>
  )
}
