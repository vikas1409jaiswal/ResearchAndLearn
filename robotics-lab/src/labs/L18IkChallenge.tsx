import { useEffect, useRef, useState } from 'react'
import { Btn, Note, Slider } from '@shared/components/Controls'
import { Lab } from '@shared/components/Lab'
import { LessonLink } from '@shared/components/LessonLink'
import { Arm, Path, Pt } from '../components/three'
import { R2D, fkChain, num, pos, qFromUI, type Vec3 } from '../lib/math'
import { ik3R } from '../lib/ik'
import { PRESETS } from '../lib/presets'
import { record } from '../lib/progress'

const P = PRESETS.articulated
const rnd = (a: number, b: number) => a + Math.random() * (b - a)
const newTarget = (): Vec3 =>
  pos(
    fkChain(
      P.rows,
      qFromUI(
        P.rows,
        P.rows.map((r) => rnd(r.lo * 0.8, r.hi * 0.8)),
      ),
    )[3],
  ).map((x) => +x.toFixed(2)) as Vec3

export default function L18IkChallenge() {
  const [tg, setTg] = useState<Vec3>(newTarget)
  const [u, setU] = useState<number[]>([0, 45, -45])
  const [peek, setPeek] = useState(false)
  const [moves, setMoves] = useState(0)
  const [streak, setStreak] = useState(0)
  const q = qFromUI(P.rows, u)
  const tip = pos(fkChain(P.rows, q)[3])
  const dist = Math.hypot(tip[0] - tg[0], tip[1] - tg[1], tip[2] - tg[2])
  const solved = dist < 0.15
  const score = peek ? 0 : Math.max(30, 100 - Math.max(0, moves - 12) * 3)
  const rec = useRef(false)
  useEffect(() => {
    if (solved && !rec.current) {
      rec.current = true
      record('ik', score)
      record('fk', score)
      setStreak((s) => s + (peek ? 0 : 1))
    }
  }, [solved, score, peek])
  const sol = ik3R(tg)
  const next = () => {
    setTg(newTarget())
    setPeek(false)
    setMoves(0)
    rec.current = false
  }
  const show = () => {
    setPeek(true)
    setU(sol.q.map((x, i) => Math.round(x * R2D * (i === 0 ? 1 : 1))))
  }
  return (
    <Lab
      title="IK Challenge — reach the red target"
      sub="3R articulated arm"
      cam={{ dist: 7, az: -55, el: 22, target: [0.5, 0.3, 1.2] }}
      readout={`\\text{distance to target}=${num(dist, 2)}\\ \\text{m}\\qquad \\text{tip}=(${tip.map((x) => num(x, 2)).join(',\\ ')})\\qquad ${solved ? '\\color{#2e9560}{\\textbf{reached!}}' : '\\text{(need}<0.15\\text{ m)}'}`}
      controls={
        <>
          {P.rows.map((r, i) => (
            <Slider
              key={i}
              label={`\\theta_${i + 1}`}
              value={u[i]}
              min={r.lo}
              max={r.hi}
              onChange={(x) => {
                setU((s) => s.map((y, j) => (j === i ? x : y)))
                setMoves((m) => m + 1)
              }}
            />
          ))}
          <div className={'stat' + (solved ? ' ok' : '')}>
            {solved ? (
              <>
                ✅ Reached in <b>{moves}</b> moves.{' '}
                {peek ? (
                  'Solution was shown — scored 0.'
                ) : (
                  <>
                    Score <b>{score}</b> saved.
                  </>
                )}
              </>
            ) : (
              <>
                Moves: <b>{moves}</b> · clean-solve streak: <b>{streak}</b>
              </>
            )}
          </div>
          <Btn onClick={show}>Show solution</Btn>
          <Btn onClick={next}>New target</Btn>
          <Note>
            Think first: θ₁ points the arm at the target's direction, then θ₂ and θ₃ decide reach and height (
            <LessonLink id="12" />
            ).
          </Note>
        </>
      }
    >
      <Arm rows={P.rows} q={q} frameLen={0.25} linkR={0.06} />
      <Pt p={tg} r={0.13} color={solved ? '#3ddc84' : '#ff5560'} />
      <Path points={[tip, tg]} color="#ffcc66" dashed />
    </Lab>
  )
}
