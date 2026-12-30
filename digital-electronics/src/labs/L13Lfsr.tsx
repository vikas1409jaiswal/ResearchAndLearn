import { useMemo, useState } from 'react'
import { Btn, Choice, Note, Slider } from '@shared/components/Controls'
import { Lab2D } from '@shared/components/Lab'
import { C, text } from '@shared/draw'

type Kind = 'lfsr' | 'ring' | 'johnson'
const TAPS: Record<number, number[]> = {
  3: [3, 2],
  4: [4, 3],
  5: [5, 3],
  6: [6, 5],
  7: [7, 6],
  8: [8, 6, 5, 4],
}
export default function L13Lfsr() {
  const [kind, setKind] = useState<Kind>('lfsr')
  const [n, setN] = useState(4),
    [speed, setSpeed] = useState(2)
  const [taps, setTaps] = useState<number[]>(TAPS[4])
  const seq = useMemo(() => {
    const out: number[][] = []
    let s: number[] = Array(n).fill(0)
    s[0] = 1 // s[0] is the first (MSB-side) cell
    if (kind === 'johnson') s = Array(n).fill(0)
    for (let k = 0; k < 600; k++) {
      out.push(s.slice())
      if (kind === 'lfsr') {
        const fb = taps.reduce((a, t) => a ^ s[t - 1], 0)
        s = [fb, ...s.slice(0, n - 1)]
      } else if (kind === 'ring') s = [s[n - 1], ...s.slice(0, n - 1)]
      else s = [1 - s[n - 1], ...s.slice(0, n - 1)]
      if (k > 0 && s.every((v, i) => v === out[0][i])) break
    }
    return out
  }, [kind, n, taps])
  const period = seq.length,
    maxP = kind === 'lfsr' ? 2 ** n - 1 : kind === 'ring' ? n : 2 * n
  const setBits = (v: number) => {
    setN(v)
    setTaps(TAPS[v] ?? [v, v - 1])
  }
  const draw = (g: CanvasRenderingContext2D, W: number, _H: number, t: number) => {
    const k = ((Math.floor(t * speed) % period) + period) % period,
      s = seq[k],
      cw = Math.min(60, (W - 100) / n),
      x0 = 60,
      y0 = 70
    for (let i = 0; i < n; i++) {
      const x = x0 + i * cw
      g.fillStyle = s[i] ? '#1e5d3a' : '#141c2b'
      g.strokeStyle = s[i] ? C.green : C.axis
      g.lineWidth = 2
      g.fillRect(x, y0, cw - 8, 44)
      g.strokeRect(x, y0, cw - 8, 44)
      text(g, String(s[i]), x + (cw - 8) / 2, y0 + 30, s[i] ? C.green : C.text, 20, 'center')
      text(g, `Q${i + 1}`, x + (cw - 8) / 2, y0 - 8, C.axis, 11, 'center')
      if (i < n - 1) {
        g.strokeStyle = C.axis
        g.beginPath()
        g.moveTo(x + cw - 8, y0 + 22)
        g.lineTo(x + cw, y0 + 22)
        g.stroke()
      }
    }
    // feedback path
    const xl = x0 + (n - 1) * cw + (cw - 8) / 2
    g.strokeStyle = C.orange
    g.lineWidth = 2
    g.beginPath()
    g.moveTo(xl, y0 + 44)
    g.lineTo(xl, y0 + 80)
    g.lineTo(x0 - 20, y0 + 80)
    g.lineTo(x0 - 20, y0 + 22)
    g.lineTo(x0, y0 + 22)
    g.stroke()
    if (kind === 'lfsr')
      taps
        .filter((tp) => tp < n)
        .forEach((tp) => {
          const x = x0 + (tp - 1) * cw + (cw - 8) / 2
          g.beginPath()
          g.moveTo(x, y0 + 44)
          g.lineTo(x, y0 + 80)
          g.stroke()
          g.fillStyle = C.orange
          g.beginPath()
          g.arc(x, y0 + 80, 4, 0, 7)
          g.fill()
        })
    text(
      g,
      kind === 'lfsr'
        ? `feedback = XOR of Q${taps.join(', Q')}`
        : kind === 'ring'
          ? 'Q_n fed straight back to Q₁'
          : 'Q̄_n fed back to Q₁ (twisted ring)',
      x0,
      y0 + 104,
      C.orange,
      12,
    )
    text(
      g,
      `state ${k + 1} of ${period}:  ${s.join('')}   (${parseInt(s.join(''), 2)})`,
      x0,
      y0 + 140,
      C.yellow,
      15,
    )
    // state-sequence strip
    const sw = Math.max(2, Math.min(10, (W - 80) / Math.min(period, 64))),
      cnt = Math.min(period, 64)
    text(g, `sequence (first ${cnt} states, bit Q${n} shown as output stream):`, x0, y0 + 176, C.axis, 12)
    for (let j = 0; j < cnt; j++) {
      g.fillStyle = seq[j][n - 1] ? C.green : '#2b3750'
      g.fillRect(x0 + j * sw, y0 + 188, sw - 1, 20)
      if (j === k) {
        g.strokeStyle = C.yellow
        g.lineWidth = 2
        g.strokeRect(x0 + j * sw - 1, y0 + 186, sw + 1, 24)
      }
    }
    text(
      g,
      `period = ${period}    (maximum possible for this type: ${maxP})${period === maxP ? '  ✓' : '  ✗ not maximal'}`,
      x0,
      y0 + 240,
      period === maxP ? C.green : C.red,
      14,
    )
  }
  return (
    <Lab2D
      title="Shift registers: ring, Johnson and LFSR counters"
      sub="three ways to wire the last cell back to the first"
      animate
      draw={draw}
      readout={
        kind === 'lfsr'
          ? `\\text{LFSR period}\\le 2^{n}-1=${2 ** n - 1}\\quad\\text{(measured }${period}\\text{)};\\ \\text{taps }${taps.join(',')}\\ \\leftrightarrow\\ x^{${n}}+${taps
              .filter((x) => x < n)
              .map((x) => `x^{${x}}+`)
              .join('')}1`
          : kind === 'ring'
            ? `\\text{ring: period}=n=${n}\\ (\\text{one-hot, no decoding})`
            : `\\text{Johnson: period}=2n=${2 * n}\\ (\\text{2-input decode of any state})`
      }
      controls={
        <>
          <Choice
            label="Counter type"
            value={kind}
            options={[
              ['lfsr', 'LFSR (XOR feedback)'],
              ['ring', 'Ring counter'],
              ['johnson', 'Johnson counter'],
            ]}
            onChange={(v) => setKind(v)}
          />
          <Slider
            label="n"
            value={n}
            min={3}
            max={8}
            unit=" FFs"
            name="register length"
            def="Number of flip-flops in the shift register."
            onChange={setBits}
          />
          <Slider
            label="f"
            value={speed}
            min={0.5}
            max={8}
            step={0.5}
            unit=" Hz"
            name="clock speed"
            def="Display speed."
            onChange={setSpeed}
          />
          {kind === 'lfsr' && (
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4 }}>
              {Array.from({ length: n }, (_, i) => i + 1).map((tp) => (
                <Btn
                  key={tp}
                  on={taps.includes(tp)}
                  onClick={() =>
                    setTaps(
                      taps.includes(tp) ? taps.filter((x) => x !== tp) : [...taps, tp].sort((a, b) => a - b),
                    )
                  }
                >
                  tap Q{tp}
                </Btn>
              ))}
              <Btn onClick={() => setTaps(TAPS[n] ?? taps)}>Primitive taps</Btn>
            </div>
          )}
          <Note>
            An LFSR with the right taps (a primitive polynomial) cycles through all 2ⁿ − 1 nonzero states,
            giving a pseudo-random bit stream — used in BIST, CRC, scramblers and spread-spectrum codes.
            Switch taps and watch the period collapse. The all-zero state is a trap: XOR feedback keeps it at
            zero. Ring counters give a one-hot ring of n states; the Johnson (twisted-ring) counter doubles
            that to 2n for the same flip-flops and any state decodes with one 2-input gate.
          </Note>
        </>
      }
    />
  )
}
