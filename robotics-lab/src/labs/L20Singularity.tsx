import { useEffect, useRef, useState } from 'react'
import { Btn, Note, Slider } from '@shared/components/Controls'
import { Lab } from '@shared/components/Lab'
import { Arm } from '../components/three'
import { det3, jac } from '../lib/jacobian'
import { fkChain, num, qFromUI } from '../lib/math'
import { PRESETS } from '../lib/presets'
import { record } from '../lib/progress'

const P = PRESETS.articulated
const [a2, a3] = [P.rows[1].a, P.rows[2].a]
const WMAX = a2 * a3 * Math.sqrt(a2 * a2 + a3 * a3) // loose scale for the gauge

export default function L20Singularity() {
  const [u, setU] = useState<number[]>([30, 60, -70])
  const [found, setFound] = useState<{ elbow: boolean; over: boolean }>({ elbow: false, over: false })
  const [hints, setHints] = useState(0)
  const q = qFromUI(P.rows, u),
    Ts = fkChain(P.rows, q),
    J = jac(P.rows, Ts)
  const w = Math.abs(det3([J[0], J[1], J[2]]))
  const r = a2 * Math.cos(q[1]) + a3 * Math.cos(q[1] + q[2]),
    s3 = Math.sin(q[2])
  const elbow = Math.abs(a3 * s3) < 0.06,
    over = Math.abs(r) < 0.06
  const near = w < 0.05 || elbow || over
  useEffect(() => {
    if ((elbow && !found.elbow) || (over && !found.over))
      setFound((f) => ({ elbow: f.elbow || elbow, over: f.over || over }))
  }, [elbow, over, found])
  const all = found.elbow && found.over
  const rec = useRef(false)
  useEffect(() => {
    if (all && !rec.current) {
      rec.current = true
      record('jacobian', Math.max(30, 100 - 30 * hints))
    }
  }, [all, hints])
  const reset = () => {
    setFound({ elbow: false, over: false })
    setHints(0)
    rec.current = false
    setU([30, 60, -70])
  }
  return (
    <Lab
      title="Singularity Hunter — find the poses where det J = 0"
      sub="articulated 3R"
      cam={{ dist: 6.5, az: -55, el: 20, target: [0, 0, 1.3] }}
      readout={`|\\det J|=${num(w, 3)}\\qquad ${near ? '\\color{#e5484d}{\\textbf{singular}}' : '\\text{regular}'}\\qquad r=a_2c_2+a_3c_{23}=${num(r, 2)},\\ \\ s_3=${num(s3, 2)}`}
      controls={
        <>
          {P.rows.map((rw, i) => (
            <Slider
              key={i}
              label={`\\theta_${i + 1}`}
              value={u[i]}
              min={rw.lo}
              max={rw.hi}
              onChange={(x) => setU((s) => s.map((y, j) => (j === i ? x : y)))}
            />
          ))}
          <div className="stat">
            <b>Manipulability</b> |det J|
            <div className="meter">
              <i
                style={{
                  width: Math.min(100, (w / WMAX) * 100) + '%',
                  background: near ? '#e5484d' : undefined,
                }}
              />
            </div>
          </div>
          <div className={'stat' + (found.elbow ? ' ok' : '')}>
            {found.elbow ? '✅' : '⬜'} 1. Elbow singularity (arm fully stretched or folded)
          </div>
          <div className={'stat' + (found.over ? ' ok' : '')}>
            {found.over ? '✅' : '⬜'} 2. Wrist above the base axis (r = 0)
          </div>
          {all && (
            <div className="stat ok">
              🎉 Both found. Score <b>{Math.max(30, 100 - 30 * hints)}</b> saved.
            </div>
          )}
          <Btn onClick={() => setHints(hints + 1)}>Hint</Btn>
          <Btn onClick={reset}>Reset</Btn>
          {hints >= 1 && (
            <Note>
              1: |θ₃| = 0 stretches the elbow. 2: make the wrist directly above the base: need r = a₂c₂ +
              a₃c₂₃ = 0.
            </Note>
          )}
          {hints >= 2 && (
            <Note>
              For 2: lean the shoulder back past vertical (θ₂ &gt; 90°) and fold the elbow so the hand returns
              over the base — e.g. θ₂ ≈ 130°, θ₃ ≈ −90°, then fine-tune until r ≈ 0.
            </Note>
          )}
        </>
      }
    >
      <Arm rows={P.rows} q={q} frameLen={0.25} linkR={0.06} color={near ? '#ff6b6b' : '#f0b429'} />
    </Lab>
  )
}
