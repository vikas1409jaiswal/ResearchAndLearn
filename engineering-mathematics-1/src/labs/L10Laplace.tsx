import { Choice, Note, Sl } from '@shared/components/Controls'
import { LabSplit } from '@shared/components/Lab'
import { C, plots } from '@shared/draw'
import { Axes, Path, Pt, Seg } from '@shared/three/parts/basic'
import { Surface } from '@shared/three/parts/Surface'
import { Label } from '@shared/three/parts/text'
import { fmt, lin, useVals } from '@shared/vals'
import { magnitude, poles, signalAt, type Signal } from '../lib/laplace'

const HALF = 4 // the plane shown runs from -HALF to HALF in both directions
const CAP = 3 // |F| is cut off here, at the poles

const FORMULA: Record<Signal, string> = {
  step: 'f=1,\\ F=\\dfrac1s',
  exponential: 'f=e^{-at},\\ F=\\dfrac1{s+a}',
  ramp: 'f=te^{-at},\\ F=\\dfrac1{(s+a)^2}',
  sine: 'f=e^{-at}\\sin\\omega t,\\ F=\\dfrac{\\omega}{(s+a)^2+\\omega^2}',
}

export default function L10Laplace() {
  const [v, set] = useVals({ signal: 'sine' as Signal, a: 0.6, w: 2 })
  const height = (s: number, u: number) => Math.min(CAP, magnitude(v.signal, v.a, v.w, [s, u]))
  const at = poles(v.signal, v.a, v.w)
  const right = Math.max(...at.map(([re]) => re))
  const fate =
    right < 0
      ? 'the signal dies away'
      : right > 0
        ? 'the signal grows'
        : 'the signal neither dies nor grows fast'
  const draw = (g: CanvasRenderingContext2D, W: number, H: number) => {
    const ts = lin(0, 10, 300)
    plots(g, W, H, [
      {
        curves: [
          {
            x: ts,
            y: ts.map((t) => Math.max(-5, Math.min(5, signalAt(v.signal, v.a, v.w, t)))),
            color: C.blue,
            label: 'f(t)',
          },
        ],
        opts: { xlabel: 't [s]', ylabel: 'f(t)' },
      },
    ])
  }
  return (
    <LabSplit
      title="The size of F(s) over the complex plane"
      sub="floor: s = σ + iω; height: |F(s)|"
      cam={{ az: -55, el: 35, dist: 12, target: [0, 0, 0.8] }}
      draw={draw}
      readout={`${FORMULA[v.signal]}\\qquad \\text{largest real part of a pole: }${fmt(right)}\\quad(\\text{${fate}})`}
      controls={
        <>
          <Choice
            label="Signal"
            value={v.signal}
            options={[
              ['sine', 'decaying sine'],
              ['exponential', 'exponential'],
              ['ramp', 't × exponential'],
              ['step', 'unit step'],
            ]}
            onChange={(s) => set('signal', s)}
          />
          <Sl
            v={v}
            set={set}
            k="a"
            label="a"
            name="decay rate"
            def="How fast the signal dies away. A negative value makes it grow. The poles stand at real part −a."
            min={-1}
            max={3}
            step={0.1}
            unit=" /s"
          />
          <Sl
            v={v}
            set={set}
            k="w"
            label="\omega"
            name="angular frequency"
            def="How fast the sine oscillates. It puts the poles at imaginary parts plus and minus this value."
            min={0.5}
            max={3.5}
            step={0.1}
            unit=" rad/s"
          />
          <Note>
            Red poles mark where |F| has no bound; the surface is cut off at 3. The yellow line is the
            imaginary axis, where |F| is the frequency response.
          </Note>
        </>
      }
    >
      <Surface f={height} x={[-HALF, HALF]} y={[-HALF, HALF]} n={70} levels={7} />
      {at.map(([re, im], i) => (
        <group key={i}>
          <Seg a={[re, im, 0]} b={[re, im, CAP + 0.3]} r={0.035} color="#ff5560" />
          <Pt p={[re, im, CAP + 0.3]} r={0.12} color="#ff5560" />
        </group>
      ))}
      <Path points={lin(-HALF, HALF, 80).map((u) => [0, u, height(0, u) + 0.02])} color="#ffd166" width={3} />
      <Label position={[HALF + 0.5, 0, 0]}>σ</Label>
      <Label position={[0, HALF + 0.5, 0]}>iω</Label>
      <Axes len={HALF + 0.2} th={0.01} labels={false} />
    </LabSplit>
  )
}
