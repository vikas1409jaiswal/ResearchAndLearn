import { useState } from 'react'
import { Btn, Note, Slider } from '@shared/components/Controls'
import { Lab2D } from '@shared/components/Lab'
import { C, text } from '@shared/draw'

const LAB = ['p1', 'p2', 'd3', 'p4', 'd5', 'd6', 'd7']
const CHK: number[][] = [
  [1, 3, 5, 7],
  [2, 3, 6, 7],
  [4, 5, 6, 7],
]
export default function L02Hamming() {
  const [d, setD] = useState([1, 0, 1, 1]) // d3 d5 d6 d7
  const [e1, setE1] = useState(0)
  const [e2, setE2] = useState(0)
  const w = Array(8).fill(0)
  w[3] = d[0]
  w[5] = d[1]
  w[6] = d[2]
  w[7] = d[3]
  w[1] = w[3] ^ w[5] ^ w[7]
  w[2] = w[3] ^ w[6] ^ w[7]
  w[4] = w[5] ^ w[6] ^ w[7]
  const flips = Array(8).fill(0)
  if (e1) flips[e1] ^= 1
  if (e2) flips[e2] ^= 1
  const r = w.map((v, i) => v ^ flips[i])
  const s = CHK.map((c) => c.reduce((a, i) => a ^ r[i], 0))
  const pos = s[0] + 2 * s[1] + 4 * s[2]
  const fixed = r.slice()
  if (pos) fixed[pos] ^= 1
  const nErr = flips.filter(Boolean).length
  const ok = fixed.every((v, i) => v === w[i])
  const verdict =
    nErr === 0
      ? 'no error: syndrome 000'
      : nErr === 1
        ? `single error at position ${pos} located and corrected`
        : `double error: syndrome points at ${pos || 'nothing'} — miscorrected (SEC-DED needs one more parity bit)`
  const draw = (g: CanvasRenderingContext2D, W: number) => {
    const cw = Math.min(74, (W - 120) / 7),
      x0 = 90
    const row = (label: string, v: number[], y: number, col: (i: number) => string) => {
      text(g, label, 10, y + 26, C.axis, 12)
      for (let i = 1; i <= 7; i++) {
        const x = x0 + (i - 1) * cw
        g.fillStyle = '#141c2b'
        g.strokeStyle = col(i)
        g.lineWidth = 2
        g.fillRect(x + 2, y, cw - 4, 40)
        g.strokeRect(x + 2, y, cw - 4, 40)
        text(g, String(v[i]), x + cw / 2, y + 28, col(i), 20, 'center')
      }
    }
    for (let i = 1; i <= 7; i++)
      text(
        g,
        `${LAB[i - 1]}`,
        x0 + (i - 1) * cw + cw / 2,
        22,
        [1, 2, 4].includes(i) ? C.orange : C.blue,
        13,
        'center',
      )
    for (let i = 1; i <= 7; i++) text(g, `pos ${i}`, x0 + (i - 1) * cw + cw / 2, 38, C.axis, 10, 'center')
    row('sent', w, 46, (i) => ([1, 2, 4].includes(i) ? C.orange : C.blue))
    row('received', r, 106, (i) => (r[i] !== w[i] ? C.red : C.axis))
    CHK.forEach((c, k) => {
      const y = 176 + k * 34
      text(g, `check ${k + 1}  (p${1 << k}: positions ${c.join(',')})`, 10, y + 16, C.text, 12)
      text(
        g,
        `parity ${s[k] ? 'FAIL → s' + (k + 1) + ' = 1' : 'ok → s' + (k + 1) + ' = 0'}`,
        x0 + 300,
        y + 16,
        s[k] ? C.red : C.green,
        13,
      )
      c.forEach((i) => {
        g.fillStyle = s[k] ? 'rgba(255,85,96,.35)' : 'rgba(61,220,132,.3)'
        g.fillRect(x0 + (i - 1) * cw + cw / 2 - 5, y + 20, 10, 6)
      })
    })
    row('corrected', fixed, 290, (i) => (fixed[i] !== w[i] ? C.red : C.green))
    text(g, `syndrome s₃s₂s₁ = ${s[2]}${s[1]}${s[0]}₂ = ${pos}`, 10, 352, C.yellow, 15)
    text(g, verdict, 10, 376, ok ? C.green : C.red, 14)
  }
  return (
    <Lab2D
      title="Hamming (7,4) code — single-error correction"
      sub="3 parity bits protect 4 data bits; the syndrome is the position of the error"
      draw={draw}
      readout={`n=2^m-1=7,\\ k=n-m=4,\\ d_{min}=3\\quad s=\\text{pos of flipped bit}=${pos}\\quad ${nErr > 1 ? '\\text{2 errors: miscorrected}' : '\\text{corrects }t=\\lfloor (d_{min}-1)/2\\rfloor=1'}`}
      controls={
        <>
          {['d3', 'd5', 'd6', 'd7'].map((n, i) => (
            <Btn key={n} on={!!d[i]} onClick={() => setD(d.map((v, j) => (j === i ? 1 - v : v)))}>
              {n} = {d[i]}
            </Btn>
          ))}
          <Slider
            label="e₁"
            value={e1}
            min={0}
            max={7}
            unit=""
            name="first error position"
            def="Channel flips the bit at this position (0 = no flip)."
            onChange={setE1}
          />
          <Slider
            label="e₂"
            value={e2}
            min={0}
            max={7}
            unit=""
            name="second error position"
            def="A second flipped bit. Hamming(7,4) can only correct one, so a double error is silently miscorrected."
            onChange={setE2}
          />
          <Note>
            Parity bits sit at the power-of-two positions 1, 2, 4. Each parity bit covers every position whose
            binary index contains that bit. After the channel, recompute the three parities: the failing ones
            form the binary number of the corrupted position — no table lookup. With two errors the syndrome
            points at a wrong third bit and the "correction" adds a third error. Adding an overall parity bit
            (SEC-DED) distinguishes the cases.
          </Note>
        </>
      }
    />
  )
}
