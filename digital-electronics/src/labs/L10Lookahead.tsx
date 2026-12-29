import { useState } from 'react'
import { Note, Slider } from '@shared/components/Controls'
import { Lab2D } from '@shared/components/Lab'
import { C, plotBox, text } from '@shared/draw'

export default function L10Lookahead() {
  const [A, setA] = useState(0b01101011),
    [B, setB] = useState(0b00010101),
    [n, setN] = useState(32),
    [k, setK] = useState(4),
    [tg, setTg] = useState(0.2)
  const bit = (v: number, i: number) => (v >> i) & 1
  const g_ = Array.from({ length: 8 }, (_, i) => bit(A, i) & bit(B, i)),
    p_ = Array.from({ length: 8 }, (_, i) => bit(A, i) ^ bit(B, i))
  const c: number[] = [0]
  for (let i = 0; i < 8; i++) c.push(g_[i] | (p_[i] & c[i]))
  const s = p_.map((p, i) => p ^ c[i])
  // longest run of propagate bits starting from a generate: the real carry-chain length
  let run = 0,
    best = 0
  for (let i = 0; i < 8; i++) {
    if (p_[i]) {
      run++
      best = Math.max(best, run)
    } else run = 0
  }
  const ns = Array.from({ length: 61 }, (_, i) => 4 + i)
  const tR = (m: number) => (2 * m + 1) * tg,
    tG = (m: number) => (2 * Math.ceil(m / k) + 4) * tg,
    tH = (m: number) => (2 + 4 * Math.ceil(Math.log(m) / Math.log(k) - 1e-9)) * tg
  const draw = (g: CanvasRenderingContext2D, W: number, H: number) => {
    const col = (v: number) => (v ? C.green : '#64748b'),
      cw = Math.min(70, (W - 130) / 8),
      x0 = 100
    const rows: [string, (i: number) => number][] = [
      ['a', (i) => bit(A, i)],
      ['b', (i) => bit(B, i)],
      ['g = ab', (i) => g_[i]],
      ['p = a⊕b', (i) => p_[i]],
      ['c_i', (i) => c[i]],
      ['s = p⊕c', (i) => s[i]],
    ]
    rows.forEach(([nm, fn], r) => {
      text(g, nm, 12, 38 + r * 26, C.axis, 12)
      for (let k2 = 0; k2 < 8; k2++) {
        const i = 7 - k2
        text(g, String(fn(i)), x0 + k2 * cw + cw / 2, 38 + r * 26, col(fn(i)), 16, 'center')
      }
    })
    for (let k2 = 0; k2 < 8; k2++) text(g, `i=${7 - k2}`, x0 + k2 * cw + cw / 2, 16, C.axis, 11, 'center')
    text(g, `A=${A}  B=${B}  A+B=${A + B}   (carry chain length ${best})`, 12, 38 + 6 * 26 + 8, C.yellow, 13)
    text(
      g,
      'c₁ = g₀ + p₀c₀    c₂ = g₁ + p₁g₀ + p₁p₀c₀    c₃ = g₂ + p₂g₁ + p₂p₁g₀ + p₂p₁p₀c₀',
      12,
      38 + 6 * 26 + 28,
      C.cyan,
      12,
    )
    const { X, Y } = plotBox(
      g,
      { x: 62, y: 250, w: W - 90, h: H - 300 },
      [
        { x: ns, y: ns.map(tR), color: C.red, label: 'ripple' },
        { x: ns, y: ns.map(tG), color: C.orange, label: 'group CLA' },
        { x: ns, y: ns.map(tH), color: C.green, label: 'hierarchical' },
      ],
      { xlabel: 'word length n [bits]', ylabel: 'add time [ns]' },
    )
    g.fillStyle = C.yellow
    for (const f of [tR, tG, tH]) {
      g.beginPath()
      g.arc(X(n), Y(f(n)), 4, 0, 7)
      g.fill()
    }
  }
  return (
    <Lab2D
      title="Carry look-ahead: generate, propagate and add time"
      sub="all carries computed in parallel from g and p; plot shows why wide adders use it"
      draw={draw}
      readout={`g_i=a_ib_i,\\ p_i=a_i\\oplus b_i,\\ c_{i+1}=g_i+p_ic_i\\qquad t_{ripple}=${tR(n).toFixed(1)}\\text{ ns},\\ t_{group}=${tG(n).toFixed(1)},\\ t_{hier}=${tH(n).toFixed(1)}\\ \\text{at }n=${n}`}
      controls={
        <>
          <Slider
            label="A"
            value={A}
            min={0}
            max={255}
            unit=""
            name="operand A"
            def="8-bit operand A."
            onChange={setA}
          />
          <Slider
            label="B"
            value={B}
            min={0}
            max={255}
            unit=""
            name="operand B"
            def="8-bit operand B."
            onChange={setB}
          />
          <Slider
            label="n"
            value={n}
            min={4}
            max={64}
            unit=" bits"
            name="word length"
            def="Width of the adder in the delay plot."
            onChange={setN}
          />
          <Slider
            label="k"
            value={k}
            min={2}
            max={8}
            unit=""
            name="look-ahead group size"
            def="Bits per look-ahead block (4 is the classic 74182 style)."
            onChange={setK}
          />
          <Slider
            label="t_g"
            value={tg}
            min={0.05}
            max={0.5}
            step={0.05}
            unit=" ns"
            name="gate delay"
            def="Delay of one simple gate."
            onChange={setTg}
          />
          <Note>
            A bit position <i>generates</i> a carry if both inputs are 1 (g), and <i>propagates</i> an
            incoming carry if exactly one is 1 (p). Because c<sub>i+1</sub> = g<sub>i</sub> + p<sub>i</sub>c
            <sub>i</sub> can be unrolled, every carry is a two-level AND-OR of g, p and c₀: no waiting for a
            ripple. Cost: the gates grow with n, so real adders use groups. Try A = 255, B = 1: all bits
            propagate — the worst case for ripple. The plot's linear/linear/logarithmic growth is the point.
          </Note>
        </>
      }
    />
  )
}
