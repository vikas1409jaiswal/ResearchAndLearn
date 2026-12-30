import { useEffect, useMemo, useRef, useState } from 'react'
import { Btn, Note, Slider } from '@shared/components/Controls'
import { Lab } from '@shared/components/Lab'
import { Arm } from '../components/three'
import { D2R, R2D, fkChain, num, pos, qFromUI, type JointRow } from '../lib/math'
import { PRESETS, type PresetKey } from '../lib/presets'
import { record } from '../lib/progress'

interface Row {
  t: 'R' | 'P'
  th: number
  d: number
  a: number
  al: number
} // degrees
const POOL: PresetKey[] = ['articulated', 'scara', 'cylindrical', 'spherical']
const rnd = (a: number, b: number) => a + Math.random() * (b - a)
const toJoint = (r: Row): JointRow => ({
  t: r.t,
  th: r.t === 'R' ? 0 : r.th * D2R,
  d: r.d,
  a: r.a,
  al: r.al * D2R,
  off: r.t === 'R' ? r.th * D2R : r.d,
  lo: -180,
  hi: 180,
})
const blank = (n: number): Row[] => Array.from({ length: n }, () => ({ t: 'R', th: 0, d: 0, a: 0, al: 0 }))

function newGame() {
  const key = POOL[Math.floor(Math.random() * POOL.length)],
    P = PRESETS[key]
  const tests = Array.from({ length: 40 }, () => P.rows.map((r) => rnd(r.lo, r.hi)))
  return { key, P, tests }
}

const NAMES = { th: 'theta', d: 'd', a: 'a', al: 'alpha' } as const

export default function L19DhDetective() {
  const [game, setGame] = useState(newGame)
  const { P, tests } = game
  const [rows, setRows] = useState<Row[]>(() => blank(P.rows.length))
  const [u, setU] = useState<number[]>(P.q0)
  const [hints, setHints] = useState<string[]>([])
  const rec = useRef(false)

  const jr = useMemo(() => rows.map(toJoint), [rows])
  const rms = useMemo(() => {
    let s = 0
    for (const t of tests) {
      const a = pos(fkChain(P.rows, qFromUI(P.rows, t))[P.rows.length])
      const b = pos(
        fkChain(
          jr,
          t.map((v, i) => (rows[i].t === 'R' ? v * D2R : v)),
        )[jr.length],
      )
      s += (a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2 + (a[2] - b[2]) ** 2
    }
    return Math.sqrt(s / tests.length)
  }, [jr, rows, tests, P])
  const solved = rms < 0.02
  const match = Math.round(100 * Math.exp(-rms * 2.5))
  const score = Math.max(20, 100 - 15 * hints.length)
  useEffect(() => {
    if (solved && !rec.current) {
      rec.current = true
      record('dh', score)
    }
  }, [solved, score])

  const upd = (i: number, patch: Partial<Row>) =>
    setRows((d) => d.map((r, j) => (j === i ? { ...r, ...patch } : r)))
  const hint = () => {
    const i = hints.length,
      n = P.rows.length
    const k = Math.floor(i / 2) % n,
      r = P.rows[k]
    const text =
      i % 2 === 0
        ? `Joint ${k + 1} is ${r.t === 'R' ? 'REVOLUTE (R)' : 'PRISMATIC (P)'}.`
        : `Joint ${k + 1}: ${r.t === 'R' ? `θ is the variable; d=${num(r.d, 2)}` : `d is the variable; θ=${num(r.th * R2D, 0)}°`}, a=${num(r.a, 2)}, α=${num(r.al * R2D, 0)}°.`
    setHints((h) => [...h, text])
  }
  const again = () => {
    const g = newGame()
    setGame(g)
    setRows(blank(g.P.rows.length))
    setU(g.P.q0)
    setHints([])
    rec.current = false
  }
  const q = qFromUI(P.rows, u),
    qu = u.map((v, i) => (rows[i].t === 'R' ? v * D2R : v))
  return (
    <>
      <Lab
        title="DH Detective — rebuild the mystery arm's DH table"
        sub="grey = mystery arm · yellow = yours"
        cam={{ dist: 7, az: -55, el: 22, target: [0, 0, 1] }}
        readout={`\\text{tip-position RMS error over 40 test poses}=${num(rms, 3)}\\ \\text{m}\\qquad \\text{match}=${match}\\%\\qquad ${solved ? '\\color{#2e9560}{\\textbf{solved!}}' : ''}`}
        controls={
          <>
            {P.rows.map((r, i) => (
              <Slider
                key={i}
                label={`q_${i + 1}\\ (${rows[i].t === 'R' ? '\\theta' : 'd'})`}
                value={u[i]}
                min={r.lo}
                max={r.hi}
                {...(r.t === 'R' ? {} : { step: 0.05, unit: ' m' })}
                onChange={(x) => setU((s) => s.map((y, j) => (j === i ? x : y)))}
              />
            ))}
            <div className={'stat' + (solved ? ' ok' : '')}>
              {solved ? (
                <>
                  ✅ Solved with <b>{hints.length}</b> hints — score <b>{score}</b> saved.
                </>
              ) : (
                <>
                  Match: <b>{match}%</b>
                  <div className="meter">
                    <i style={{ width: match + '%' }} />
                  </div>
                </>
              )}
            </div>
            <Btn onClick={hint}>Hint ({hints.length} used)</Btn>
            <Btn onClick={again}>New mystery arm</Btn>
            {hints.map((h, i) => (
              <Note key={i}>💡 {h}</Note>
            ))}
            <Note>
              Same slider values drive both arms. The mystery arm has {P.rows.length} joints; compare the two
              and adjust the table below until the yellow arm hides the grey one.
            </Note>
          </>
        }
      >
        <Arm rows={P.rows} q={q} frames={false} ghost linkR={0.07} color="#7d8798" />
        <Arm rows={jr} q={qu} frameLen={0.25} linkR={0.045} />
      </Lab>
      <h3>Your DH table</h3>
      <div className="eq">
        <table className="dhtab">
          <thead>
            <tr>
              <th>#</th>
              <th>type</th>
              <th>θᵢ (°)</th>
              <th>dᵢ (m)</th>
              <th>aᵢ (m)</th>
              <th>αᵢ (°)</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r, i) => (
              <tr key={i}>
                <td>{i + 1}</td>
                <td>
                  <select
                    aria-label={`joint type, joint ${i + 1}`}
                    value={r.t}
                    onChange={(e) => upd(i, { t: e.target.value as 'R' | 'P' })}
                  >
                    <option>R</option>
                    <option>P</option>
                  </select>
                </td>
                {(['th', 'd', 'a', 'al'] as const).map((k) => (
                  <td key={k}>
                    <input
                      aria-label={`${NAMES[k]}, joint ${i + 1}`}
                      type="number"
                      step="any"
                      value={r[k]}
                      onChange={(e) => upd(i, { [k]: parseFloat(e.target.value) || 0 })}
                    />
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p style={{ color: 'var(--muted)', fontSize: 14 }}>
        Remember: for an R joint the θ column is only an offset (the slider supplies the variable); for a P
        joint the d column is the offset. Matching is judged on tool <i>position</i>.
      </p>
    </>
  )
}
