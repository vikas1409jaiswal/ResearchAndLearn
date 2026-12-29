import { useState } from 'react'
import { Slider } from '@shared/components/Controls'
import { Lab } from '@shared/components/Lab'
import { Axes, Box, Frame } from '../components/three'
import { D2R, I, col, mul, rot, type Axis } from '../lib/math'
import { record } from '../lib/progress'

const AX: Axis[] = ['x', 'y', 'z']
const pick = <T,>(a: T[]) => a[Math.floor(Math.random() * a.length)]
function gen() {
  const a1 = pick(AX),
    a2 = pick(AX.filter((a) => a !== a1)),
    g1 = pick([90, -90]),
    g2 = pick([90, -90]),
    local = Math.random() < 0.5,
    ask = pick([0, 1, 2])
  return { a1, a2, g1, g2, local, ask }
}
const OPTS: [string, number[]][] = [
  ['+x̂', [1, 0, 0]],
  ['−x̂', [-1, 0, 0]],
  ['+ŷ', [0, 1, 0]],
  ['−ŷ', [0, -1, 0]],
  ['+ẑ', [0, 0, 1]],
  ['−ẑ', [0, 0, -1]],
]
const name = (v: number[]) => OPTS.find(([, o]) => o.every((x, i) => Math.round(v[i]) === x))![0]

export default function L21RotationPredictor() {
  const [q, setQ] = useState(gen)
  const [ans, setAns] = useState<string | null>(null)
  const [stage, setStage] = useState(0)
  const [stats, setStats] = useState({ ok: 0, n: 0 })
  const R1 = rot(q.a1, q.g1 * D2R),
    R2 = rot(q.a2, q.g2 * D2R)
  const stages = [I(), R1, q.local ? mul(R1, R2) : mul(R2, R1)]
  const R = stages[2]
  const correct = name(col(R, q.ask))
  const bn = ['x̂', 'ŷ', 'ẑ'][q.ask]
  const choose = (o: string) => {
    if (ans) return
    setAns(o)
    setStage(2)
    const ok = o === correct
    setStats((s) => ({ ok: s.ok + (ok ? 1 : 0), n: s.n + 1 }))
    record('rotations', ok ? 100 : 0)
  }
  const next = () => {
    setQ(gen())
    setAns(null)
    setStage(0)
  }
  const sign = (g: number) => (g > 0 ? '+90°' : '−90°')
  return (
    <>
      <div className="callout">
        <b className="h">
          Question {stats.n + (ans ? 0 : 1)} · score {stats.ok}/{stats.n}
        </b>
        Frame <i>B</i> starts aligned with <i>U</i>. Rotate it{' '}
        <b>
          {sign(q.g1)} about {q.local ? 'its own' : 'the fixed'} {q.a1}̂ axis
        </b>
        , then{' '}
        <b>
          {sign(q.g2)} about {q.local ? 'its own (new)' : 'the fixed'} {q.a2}̂ axis
        </b>
        . Where does{' '}
        <b>
          {bn}
          <sub>B</sub>
        </b>{' '}
        point, in frame <i>U</i>?
        <div className="opts">
          {OPTS.map(([o]) => (
            <button
              key={o}
              disabled={!!ans}
              className={ans ? (o === correct ? 'right' : o === ans ? 'wrong' : '') : ''}
              onClick={() => choose(o)}
            >
              {o}
            </button>
          ))}
        </div>
        {ans && (
          <p>
            {ans === correct ? '✅ Correct.' : `❌ It is ${correct}.`}{' '}
            {q.local ? 'Local axes → post-multiply: R = R₁R₂.' : 'Fixed axes → pre-multiply: R = R₂R₁.'} Use
            the slider in the 3D view to replay the two steps.
          </p>
        )}
        {ans && (
          <button className="pillbtn" onClick={next}>
            Next question →
          </button>
        )}
      </div>
      <Lab
        title="Rotation Predictor — check your answer in 3D"
        sub={ans ? 'step through the rotations' : 'answer first, then replay here'}
        cam={{ dist: 6, az: -50, el: 25, target: [0, 0, 0.3] }}
        controls={
          <>
            <Slider
              label="\text{step}"
              value={stage}
              min={0}
              max={2}
              unit=""
              name="rotation step"
              def="0 = start aligned with U, 1 = after the first rotation, 2 = after the second."
              onChange={setStage}
            />
          </>
        }
      >
        <Axes len={1.5} sub="U" />
        <Frame T={stages[ans ? stage : 0]}>
          <Box size={[0.8, 0.5, 0.3]} color="#f0b429" opacity={ans ? 0.7 : 0.2} />
          <Axes len={1.1} sub={ans ? 'B' : ''} labels={!!ans} />
        </Frame>
      </Lab>
    </>
  )
}
