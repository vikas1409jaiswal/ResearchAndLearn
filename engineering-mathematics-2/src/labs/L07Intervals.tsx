import { Choice, Note, Sl } from '@shared/components/Controls'
import { Lab2D } from '@shared/components/Lab'
import { C, text } from '@shared/draw'
import { fmt, useVals } from '@shared/vals'
import { intervals, type Level } from '../lib/statistics'

const MU = 50
const COUNT = 60

export default function L07Intervals() {
  const [v, set] = useVals({ level: '95' as Level, n: 16, sigma: 10, seed: 1 })
  const all = intervals(MU, v.sigma, v.n, v.level, COUNT, v.seed)
  const hits = all.filter((i) => i.covers).length
  const half = (all[0].high - all[0].low) / 2
  const draw = (g: CanvasRenderingContext2D, W: number, H: number) => {
    g.fillStyle = C.bg
    g.fillRect(0, 0, W, H)
    // Wide enough for any interval at this σ; it does not depend on n, so a larger sample looks narrower
    const half = 3.5 * v.sigma
    const X = (value: number) => 20 + ((value - (MU - half)) / (2 * half)) * (W - 40)
    all.forEach((interval, i) => {
      const y = 24 + (i / COUNT) * (H - 50)
      g.strokeStyle = interval.covers ? C.blue : C.red
      g.lineWidth = interval.covers ? 1.5 : 3
      g.beginPath()
      g.moveTo(X(interval.low), y)
      g.lineTo(X(interval.high), y)
      g.stroke()
      g.fillStyle = g.strokeStyle
      g.fillRect(X(interval.mean) - 1.5, y - 2, 3, 4)
    })
    g.strokeStyle = C.green
    g.lineWidth = 1.5
    g.beginPath()
    g.moveTo(X(MU), 14)
    g.lineTo(X(MU), H - 22)
    g.stroke()
    text(g, `${MU - half}`, 20, H - 8, C.text)
    text(g, `${MU + half}`, W - 20, H - 8, C.text, 12, 'right')
    text(g, `true mean ${MU}`, X(MU), H - 8, C.text, 12, 'center')
  }
  return (
    <Lab2D
      title="Sixty samples, sixty confidence intervals"
      sub="red intervals miss the true mean"
      draw={draw}
      readout={`\\bar x\\pm z\\dfrac{\\sigma}{\\sqrt n},\\ \\text{half width}=${fmt(half)}\\qquad \\text{covering}=${hits}/${COUNT}`}
      controls={
        <>
          <Choice
            label="Confidence level"
            value={v.level}
            options={[
              ['80', '80 %'],
              ['90', '90 %'],
              ['95', '95 %'],
              ['99', '99 %'],
            ]}
            onChange={(level) => set('level', level)}
          />
          <Sl
            v={v}
            set={set}
            k="n"
            label="n"
            name="size of each sample"
            def="Four times the size halves the width of the interval."
            min={2}
            max={100}
            step={1}
          />
          <Sl
            v={v}
            set={set}
            k="sigma"
            label="\sigma"
            name="standard deviation of the population"
            def="Taken as known here. A wider population gives wider intervals."
            min={2}
            max={20}
            step={1}
          />
          <Sl
            v={v}
            set={set}
            k="seed"
            label="r"
            name="run number"
            def="Each number draws another sixty samples."
            min={1}
            max={50}
            step={1}
          />
          <Note>The level is a property of the method over many samples, not of one interval.</Note>
        </>
      }
    />
  )
}
