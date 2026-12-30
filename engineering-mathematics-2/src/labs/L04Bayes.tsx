import { Note, Sl } from '@shared/components/Controls'
import { Lab2D } from '@shared/components/Lab'
import { C, text } from '@shared/draw'
import { fmt, useVals } from '@shared/vals'
import { bayes } from '../lib/probability'

export default function L04Bayes() {
  const [v, set] = useVals({ prior: 0.05, sens: 0.95, spec: 0.9 })
  const r = bayes({ prior: v.prior, sensitivity: v.sens, specificity: v.spec })
  const draw = (g: CanvasRenderingContext2D, W: number, H: number) => {
    g.fillStyle = C.bg
    g.fillRect(0, 0, W, H)
    const left = 30,
      top = 34,
      w = W - 60,
      h = H - 130
    // Width: with or without the condition. Height inside each column: the share that tests positive.
    const split = left + w * v.prior
    const cell = (x: number, width: number, y: number, height: number, color: string) => {
      g.fillStyle = color
      g.fillRect(x, y, width, height)
      g.strokeStyle = C.bg
      g.strokeRect(x, y, width, height)
    }
    cell(left, split - left, top, h * v.sens, C.red)
    cell(left, split - left, top + h * v.sens, h * (1 - v.sens), '#7a3b42')
    cell(split, left + w - split, top, h * (1 - v.spec), C.orange)
    cell(split, left + w - split, top + h * (1 - v.spec), h * v.spec, '#2f3f63')
    text(g, 'condition', left, top - 10, C.text)
    text(g, 'no condition', left + w, top - 10, C.text, 12, 'right')
    // Of the positive results, which part is real
    const y = H - 56
    cell(left, w * r.posterior, y, 22, C.red)
    cell(left + w * r.posterior, w * (1 - r.posterior), y, 22, C.orange)
    text(g, 'among the positive results: with the condition (red), without (orange)', left, y - 8, C.text)
    text(g, 'positive results are the two upper blocks', left, H - 14, C.text)
  }
  return (
    <Lab2D
      title="What a positive result means"
      sub="areas are probabilities"
      draw={draw}
      readout={`P(+)=${fmt(r.positive, 4)}\\qquad P(C\\mid +)=\\dfrac{${fmt(r.truePositive, 4)}}{${fmt(r.positive, 4)}}=${fmt(r.posterior, 3)}`}
      controls={
        <>
          <Sl
            v={v}
            set={set}
            k="prior"
            label="P(C)"
            name="prior probability"
            def="The share that has the condition before anything is tested."
            min={0.001}
            max={0.5}
            step={0.001}
          />
          <Sl
            v={v}
            set={set}
            k="sens"
            label="s"
            name="sensitivity"
            def="Probability of a positive result when the condition is present."
            min={0.5}
            max={1}
            step={0.005}
          />
          <Sl
            v={v}
            set={set}
            k="spec"
            label="t"
            name="specificity"
            def="Probability of a negative result when the condition is absent."
            min={0.5}
            max={1}
            step={0.005}
          />
          <Note>
            With a rare condition, most positive results can be false even when the test is good: the orange
            block is thin, but very wide.
          </Note>
        </>
      }
    />
  )
}
