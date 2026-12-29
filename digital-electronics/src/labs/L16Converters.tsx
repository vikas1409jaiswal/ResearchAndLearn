import { useState } from 'react'
import { Btn, Note, Slider } from '@shared/components/Controls'
import { Lab2D } from '@shared/components/Lab'
import { C, plotBox, text } from '@shared/draw'

export function Dac() {
  const [n, setN] = useState(4),
    [code, setCode] = useState(10),
    [Vref, setV] = useState(5)
  const N = 2 ** n,
    d = Math.min(code, N - 1),
    Vo = (Vref * d) / N,
    lsb = Vref / N
  const codes = Array.from({ length: N }, (_, i) => i)
  const draw = (g: CanvasRenderingContext2D, W: number, H: number) => {
    g.fillStyle = C.bg
    g.fillRect(0, 0, W, H)
    const { X, Y } = plotBox(
      g,
      { x: 56, y: 24, w: W - 90, h: H - 130 },
      [
        { x: codes, y: codes.map((c) => (Vref * c) / N), color: C.blue },
        { x: [0, N - 1], y: [Vref, Vref], color: C.grid, dash: [4, 4] },
      ],
      { xlabel: 'digital code', ylabel: 'Vout [V]', xr: [0, N - 1], yr: [0, Vref] },
    )
    g.fillStyle = C.blue
    codes.forEach((c) => {
      g.beginPath()
      g.arc(X(c), Y((Vref * c) / N), 3, 0, 7)
      g.fill()
    })
    g.fillStyle = C.yellow
    g.beginPath()
    g.arc(X(d), Y(Vo), 6, 0, 7)
    g.fill()
    const bx = 56,
      by = H - 62
    for (let b = n - 1; b >= 0; b--) {
      const on = (d >> b) & 1,
        x = bx + (n - 1 - b) * 64
      g.fillStyle = on ? '#1e5d3a' : '#141c2b'
      g.strokeStyle = on ? C.green : C.axis
      g.lineWidth = 2
      g.fillRect(x, by, 56, 38)
      g.strokeRect(x, by, 56, 38)
      text(g, `b${b}=${on}`, x + 28, by + 18, on ? C.green : C.axis, 13, 'center')
      text(g, `${((Vref * 2 ** b) / N).toFixed(2)} V`, x + 28, by + 32, C.axis, 10, 'center')
    }
    text(g, `Vout = ${Vo.toFixed(3)} V`, bx + n * 64 + 14, by + 26, C.yellow, 16)
  }
  return (
    <Lab2D
      title="R-2R ladder DAC"
      sub="each bit contributes Vref·2ᵇ/2ⁿ — binary-weighted by the ladder"
      draw={draw}
      readout={`V_{out}=V_{ref}\\dfrac{D}{2^n}=${Vref}\\cdot\\dfrac{${d}}{${N}}=${Vo.toFixed(3)}\\text{ V}\\qquad 1\\text{ LSB}=\\dfrac{V_{ref}}{2^n}=${lsb.toFixed(3)}\\text{ V}`}
      controls={
        <>
          <Slider
            label="n"
            value={n}
            min={2}
            max={6}
            unit=" bits"
            name="resolution"
            def="Number of input bits."
            onChange={setN}
          />
          <Slider
            label="D"
            value={d}
            min={0}
            max={N - 1}
            unit=""
            name="digital code"
            def="Input code (decimal)."
            onChange={setCode}
          />
          <Slider
            label="Vref"
            value={Vref}
            min={1}
            max={10}
            step={0.5}
            unit=" V"
            name="reference voltage"
            def="Full-scale reference."
            onChange={setV}
          />
          <Note>
            Only two resistor values (R and 2R) are needed: looking into any node of the ladder, the
            resistance towards the LSB is always 2R, so each node splits the signal in half. That is why
            accuracy depends on resistor <i>ratios</i>, easy to match on a chip. The maximum output is (1 −
            2⁻ⁿ)·Vref — never quite Vref.
          </Note>
        </>
      }
    />
  )
}
export function Sar() {
  const [n, setN] = useState(6),
    [Vref] = useState(5),
    [Vin, setVin] = useState(3.37),
    [step, setStep] = useState(6)
  const N = 2 ** n,
    trials: { code: number; v: number; keep: boolean }[] = []
  let code = 0
  for (let b = n - 1; b >= 0; b--) {
    const t = code | (1 << b),
      v = (Vref * t) / N,
      keep = Vin >= v
    if (keep) code = t
    trials.push({ code: t, v, keep })
  }
  const k = Math.min(step, n),
    final = code,
    Vq = (Vref * final) / N,
    err = Vin - Vq,
    lsb = Vref / N
  const draw = (g: CanvasRenderingContext2D, W: number, H: number) => {
    g.fillStyle = C.bg
    g.fillRect(0, 0, W, H)
    const xs = trials.map((_, i) => i + 1)
    const { X, Y } = plotBox(
      g,
      { x: 56, y: 24, w: W - 90, h: H - 125 },
      [
        { x: [0, n + 0.5], y: [Vin, Vin], color: C.yellow },
        { x: [0, n + 0.5], y: [Vref, Vref], color: C.grid, dash: [4, 4] },
      ],
      { xlabel: 'clock cycle', ylabel: 'DAC trial voltage [V]', xr: [0, n + 0.5], yr: [0, Vref] },
    )
    text(g, 'Vin', X(n + 0.5) - 26, Y(Vin) - 6, C.yellow, 12)
    trials.slice(0, k).forEach((t, i) => {
      const x = X(xs[i])
      g.fillStyle = t.keep ? C.green : C.red
      g.fillRect(x - 14, Y(t.v) - 3, 28, 6)
      text(g, t.keep ? 'keep' : 'drop', x, Y(t.v) - 10, t.keep ? C.green : C.red, 11, 'center')
    })
    const bits = trials
      .slice(0, k)
      .map((t) => (t.keep ? '1' : '0'))
      .join('')
      .padEnd(n, '·')
    text(g, `bits decided (MSB first): ${bits}`, 56, H - 48, C.text, 15)
    text(
      g,
      k === n
        ? `result ${final} → ${Vq.toFixed(3)} V,  error ${err.toFixed(3)} V (< 1 LSB = ${lsb.toFixed(3)})`
        : `cycle ${k}/${n}: trial = ${k ? trials[k - 1].v.toFixed(3) : '—'} V`,
      56,
      H - 22,
      C.yellow,
      14,
    )
  }
  return (
    <Lab2D
      title="Successive-approximation ADC"
      sub="binary search: n clock cycles for n bits, one comparator and a DAC"
      draw={draw}
      readout={`\\text{cycles}=n=${n}\\quad \\text{code}=\\lfloor V_{in}\\,2^n/V_{ref}\\rfloor=${final}\\quad e_q\\in[0,1\\text{ LSB})\\quad SQNR=6.02n+1.76=${(6.02 * n + 1.76).toFixed(1)}\\text{ dB}`}
      controls={
        <>
          <Slider
            label="Vin"
            value={Vin}
            min={0}
            max={4.99}
            step={0.01}
            unit=" V"
            name="input voltage"
            def="Analog input held by the sample-and-hold."
            onChange={setVin}
          />
          <Slider
            label="n"
            value={n}
            min={3}
            max={10}
            unit=" bits"
            name="resolution"
            def="Number of bits."
            onChange={(v) => {
              setN(v)
              setStep(v)
            }}
          />
          <Slider
            label="step"
            value={k}
            min={0}
            max={n}
            unit=""
            name="clock cycle shown"
            def="How far through the conversion to look."
            onChange={setStep}
          />
          <Btn onClick={() => setStep(n)}>Show full conversion</Btn>
          <Note>
            Start with the MSB set: the DAC outputs Vref/2. If Vin is above it, keep the bit; otherwise drop
            it. Then try the next bit — a binary search that halves the uncertainty each cycle. Each extra bit
            doubles the number of levels (6 dB of SQNR) but costs one more clock cycle; a flash ADC does it in
            one step with 2ⁿ − 1 comparators.
          </Note>
        </>
      }
    />
  )
}
export default function L16Converters() {
  return (
    <>
      <Dac />
      <Sar />
    </>
  )
}
