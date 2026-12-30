import { useEffect, useMemo, useState } from 'react'
import { Btn, Slider } from '@shared/components/Controls'
import { Lab } from '@shared/components/Lab'
import { Tex } from '@shared/components/Tex'
import { Arm, Path } from '../components/three'
import { D2R, R2D, T4tex, fkChain, num, pos, rpyFrom, type JointRow, type Vec3 } from '../lib/math'
import { PRESETS, type PresetKey } from '../lib/presets'

interface Row {
  t: 'R' | 'P'
  th: number
  d: number
  a: number
  al: number
  q: number
} // angles in degrees

const fromPreset = (k: PresetKey): Row[] =>
  PRESETS[k].rows.map((r, i) => ({
    t: r.t,
    th: r.t === 'R' ? 0 : Math.round(r.th * R2D),
    d: r.t === 'R' ? r.d : 0,
    a: r.a,
    al: Math.round(r.al * R2D),
    q: PRESETS[k].q0[i],
  }))

const NAMES = { th: 'theta', d: 'd', a: 'a', al: 'alpha' } as const

export default function L16Playground() {
  const [data, setData] = useState<Row[]>(() => fromPreset('articulated'))
  const [preset, setPreset] = useState<PresetKey>('articulated')
  const [tracing, setTracing] = useState(false)
  const [trail, setTrail] = useState<Vec3[]>([])

  const rows = useMemo<JointRow[]>(
    () =>
      data.map((r) => ({
        t: r.t,
        th: r.t === 'R' ? 0 : r.th * D2R,
        d: r.d,
        a: r.a,
        al: r.al * D2R,
        off: r.t === 'R' ? r.th * D2R : r.d,
        lo: -180,
        hi: 180,
      })),
    [data],
  )
  const q = data.map((r) => (r.t === 'R' ? r.q * D2R : r.q))
  const T = fkChain(rows, q)[rows.length],
    p = pos(T)
  const ang = rpyFrom(T)
  useEffect(() => {
    if (tracing) setTrail((t) => [...t.slice(-600), p])
  }, [JSON.stringify(q), tracing]) // eslint-disable-line

  const upd = (i: number, patch: Partial<Row>) =>
    setData((d) => d.map((r, j) => (j === i ? { ...r, ...patch } : r)))
  const loadPreset = (k: PresetKey) => {
    setPreset(k)
    setData(fromPreset(k))
    setTrail([])
  }
  const copy = () => {
    const txt =
      'i  type theta d a alpha\n' +
      data.map((r, i) => `${i + 1}  ${r.t}  ${r.th}  ${r.d}  ${r.a}  ${r.al}`).join('\n')
    void navigator.clipboard?.writeText(txt)
    alert('Copied:\n' + txt)
  }
  return (
    <>
      <Lab
        title="Custom serial arm"
        sub="edit the table below"
        cam={{ dist: 8, az: -55, el: 24, target: [0, 0, 1.2] }}
        readout={`{}^{0}_{${data.length}}T=${T4tex(T)}\\qquad \\text{RPY}:\\ \\alpha=${num(ang.al * R2D, 1)}^\\circ,\\ \\beta=${num(ang.be * R2D, 1)}^\\circ,\\ \\psi=${num(ang.ps * R2D, 1)}^\\circ`}
        controls={
          <>
            {data.map((r, i) => (
              <Slider
                key={i}
                label={r.t === 'R' ? `q_${i + 1}\\ (\\theta)` : `q_${i + 1}\\ (d)`}
                value={r.q}
                min={r.t === 'R' ? -180 : -2}
                max={r.t === 'R' ? 180 : 2}
                {...(r.t === 'R' ? {} : { step: 0.05, unit: ' m' })}
                onChange={(x) => upd(i, { q: x })}
              />
            ))}
            <Btn
              onClick={() =>
                setData((d) =>
                  d.map((r) => ({
                    ...r,
                    q:
                      r.t === 'R'
                        ? Math.round(Math.random() * 360 - 180)
                        : +(Math.random() * 2 - 1).toFixed(2),
                  })),
                )
              }
            >
              Random pose
            </Btn>
            <Btn onClick={() => setData((d) => d.map((r) => ({ ...r, q: 0 })))}>Zero pose</Btn>
            <Btn
              on={tracing}
              onClick={() => {
                setTracing(!tracing)
                setTrail([])
              }}
            >
              Trace tool: {tracing ? 'on' : 'off'}
            </Btn>
          </>
        }
      >
        <Arm rows={rows} q={q} frameLen={0.3} linkR={0.05} />
        <Path points={trail} />
      </Lab>
      <h3>DH table (edit live)</h3>
      <div className="eq">
        <table className="dhtab">
          <thead>
            <tr>
              <th>#</th>
              <th>type</th>
              <th>
                <Tex>{'\\theta_i\\ (°)'}</Tex>
              </th>
              <th>
                <Tex>{'d_i\\ (m)'}</Tex>
              </th>
              <th>
                <Tex>{'a_i\\ (m)'}</Tex>
              </th>
              <th>
                <Tex>{'\\alpha_i\\ (°)'}</Tex>
              </th>
              <th />
            </tr>
          </thead>
          <tbody>
            {data.map((r, i) => (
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
                <td>
                  <button onClick={() => data.length > 1 && setData((d) => d.filter((_, j) => j !== i))}>
                    ✕
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p>
        <button
          className="pillbtn"
          onClick={() =>
            data.length < 8 && setData((d) => [...d, { t: 'R', th: 0, d: 0, a: 0.8, al: 0, q: 0 }])
          }
        >
          + add joint
        </button>{' '}
        Load preset:{' '}
        <select
          aria-label="Robot preset"
          value={preset}
          onChange={(e) => loadPreset(e.target.value as PresetKey)}
        >
          {(Object.keys(PRESETS) as PresetKey[]).map((k) => (
            <option key={k} value={k}>
              {PRESETS[k].title}
            </option>
          ))}
        </select>{' '}
        <button className="pillbtn" onClick={copy}>
          copy table
        </button>
      </p>
    </>
  )
}
