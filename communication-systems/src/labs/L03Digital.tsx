import { useState } from 'react'
import { Choice, Note, Slider } from '@shared/components/Controls'
import { Lab2D } from '@shared/components/Lab'
import { C, plotBox, text } from '@shared/draw'

type Mod = 'bpsk' | 'qpsk' | '16qam'
const erfc = (x: number) => {
  const z = Math.abs(x),
    t = 1 / (1 + 0.5 * z),
    r =
      t *
      Math.exp(
        -z * z -
          1.26551223 +
          t *
            (1.00002368 +
              t *
                (0.37409196 +
                  t *
                    (0.09678418 +
                      t *
                        (-0.18628806 +
                          t *
                            (0.27886807 +
                              t * (-1.13520398 + t * (1.48851587 + t * (-0.82215223 + t * 0.17087277)))))))),
      )
  return x >= 0 ? r : 2 - r
}
const Q = (x: number) => 0.5 * erfc(x / Math.SQRT2)
const ber = (m: Mod, ebn0: number) =>
  m === 'bpsk' || m === 'qpsk' ? Q(Math.sqrt(2 * ebn0)) : 0.75 * Q(Math.sqrt(0.8 * ebn0))
function rng(seed: number) {
  let s = seed
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0
    return s / 4294967296
  }
}
export default function L03Digital() {
  const [mod, setMod] = useState<Mod>('qpsk'),
    [snr, setSnr] = useState(10)
  const ebn0 = 10 ** (snr / 10)
  const bits = mod === 'bpsk' ? 1 : mod === 'qpsk' ? 2 : 4
  const pts: [number, number][] =
    mod === 'bpsk'
      ? [
          [-1, 0],
          [1, 0],
        ]
      : mod === 'qpsk'
        ? ([
            [-1, -1],
            [-1, 1],
            [1, -1],
            [1, 1],
          ].map(([a, b]) => [a / Math.SQRT2, b / Math.SQRT2]) as [number, number][])
        : (() => {
            const l = [-3, -1, 1, 3],
              r: [number, number][] = []
            for (const a of l) for (const b of l) r.push([a / Math.sqrt(10), b / Math.sqrt(10)])
            return r
          })()
  const Es = 1,
    N0 = Es / (bits * ebn0),
    sd = Math.sqrt(N0 / 2)
  const draw = (g: CanvasRenderingContext2D, w: number, h: number) => {
    const half = Math.min(h - 80, w * 0.42),
      cx = 70 + half / 2,
      cy = 40 + half / 2,
      sc = half / 3
    g.strokeStyle = C.grid
    g.strokeRect(70, 40, half, half)
    g.beginPath()
    g.moveTo(70, cy)
    g.lineTo(70 + half, cy)
    g.moveTo(cx, 40)
    g.lineTo(cx, 40 + half)
    g.stroke()
    const rand = rng(7)
    const gauss = () => Math.sqrt(-2 * Math.log(rand() + 1e-12)) * Math.cos(2 * Math.PI * rand())
    g.fillStyle = C.cyan + '88'
    for (let i = 0; i < 700; i++) {
      const p = pts[Math.floor(rand() * pts.length)]
      g.beginPath()
      g.arc(cx + (p[0] + sd * gauss()) * sc, cy - (p[1] + sd * gauss()) * sc, 2, 0, 7)
      g.fill()
    }
    g.fillStyle = C.orange
    for (const p of pts) {
      g.beginPath()
      g.arc(cx + p[0] * sc, cy - p[1] * sc, 5, 0, 7)
      g.fill()
    }
    text(g, 'received constellation (700 symbols)', 70, 30, C.axis, 12)
    const xs: number[] = [],
      b1: number[] = [],
      b2: number[] = [],
      b3: number[] = []
    for (let d = 0; d <= 16; d += 0.25) {
      xs.push(d)
      const e = 10 ** (d / 10)
      b1.push(Math.log10(Math.max(1e-9, ber('bpsk', e))))
      b3.push(Math.log10(Math.max(1e-9, ber('16qam', e))))
      b2.push(0)
    }
    const bx = 70 + half + 70
    const { X, Y } = plotBox(
      g,
      { x: bx, y: 40, w: w - bx - 30, h: half },
      [
        { x: xs, y: b1, color: C.green, label: 'BPSK / QPSK' },
        { x: xs, y: b3, color: C.red, label: '16-QAM' },
      ],
      { xr: [0, 16], yr: [-9, 0], xlabel: 'Eb/N0 (dB)', ylabel: 'log10 BER' },
    )
    const cur = Math.log10(Math.max(1e-9, ber(mod, ebn0)))
    g.fillStyle = '#fff'
    g.beginPath()
    g.arc(X(Math.min(16, snr)), Y(cur), 6, 0, 7)
    g.fill()
  }
  const b = ber(mod, ebn0)
  return (
    <Lab2D
      title="Digital modulation — constellations and bit-error rate"
      sub="symbols plus Gaussian noise; BER from the Q-function"
      draw={draw}
      readout={`P_b\\approx ${mod === '16qam' ? '\\tfrac34Q\\!\\left(\\sqrt{0.8E_b/N_0}\\right)' : 'Q\\!\\left(\\sqrt{2E_b/N_0}\\right)'}=${b < 1e-9 ? '<10^{-9}' : b.toExponential(1)}\\quad ${bits}\\text{ bit/symbol}\\quad E_b/N_0=${snr}\\text{ dB}`}
      controls={
        <>
          <Choice
            label="Modulation scheme"
            value={mod}
            options={[
              ['bpsk', 'BPSK (1 bit)'],
              ['qpsk', 'QPSK (2 bits)'],
              ['16qam', '16-QAM (4 bits)'],
            ]}
            onChange={setMod}
          />
          <Slider
            label="E_b/N_0"
            value={snr}
            min={0}
            max={16}
            step={0.5}
            unit=" dB"
            name="energy per bit over noise density"
            def="Normalised signal-to-noise ratio; the fair way to compare modulations."
            onChange={setSnr}
          />
          <Note>
            Packing more bits into each symbol (16-QAM) brings the points closer together, so the same noise
            causes more errors — you need roughly 4 dB more Eb/N0 than QPSK for the same BER, in exchange for
            4× the spectral efficiency of BPSK. QPSK has the same BER as BPSK but twice the data rate in the
            same bandwidth.
          </Note>
        </>
      }
    />
  )
}
