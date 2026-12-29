import { Btn, Note, Slider } from '@shared/components/Controls'
import { Lab } from '@shared/components/Lab'
import { arcPoints, Arm, Path, Pt } from '../components/three'
import { useVals } from '@shared/vals'
import { R2D, fkChain, num, pos, type Vec3 } from '../lib/math'
import { PRESETS } from '../lib/presets'

const P2 = PRESETS.planar2R.rows,
  P3 = PRESETS.articulated.rows
const cl = (x: number) => Math.max(-1, Math.min(1, x))
function solve2(x: number, y: number, l1: number, l2: number, sg: number) {
  const raw = (x * x + y * y - l1 * l1 - l2 * l2) / (2 * l1 * l2),
    c2 = cl(raw),
    s2 = sg * Math.sqrt(1 - c2 * c2)
  return {
    ok: Math.abs(raw) <= 1,
    q: [Math.atan2(y, x) - Math.atan2(l2 * s2, l1 + l2 * c2), Math.atan2(s2, c2)],
  }
}

export default function L12Ik() {
  const [v, set] = useVals({ mode: '2r', x: 1.5, y: 1.2, z: 1.6, el: 1, fr: 1 })
  const is2 = v.mode === '2r',
    rows = is2 ? P2 : P3
  const target: Vec3 = [v.x, v.y, is2 ? 0 : v.z]
  const solve = (el: number) => {
    if (is2) {
      const o = solve2(v.x, v.y, P2[0].a, P2[1].a, el)
      return { ok: o.ok, q: o.q }
    }
    const rr = Math.hypot(v.x, v.y),
      th1 = Math.atan2(v.y, v.x) + (v.fr === 1 ? 0 : Math.PI)
    const o = solve2(v.fr * rr, v.z - P3[0].d, P3[1].a, P3[2].a, el)
    return { ok: o.ok, q: [th1, ...o.q] }
  }
  const a = solve(v.el),
    b = solve(-v.el)
  const tip = pos(fkChain(rows, a.q)[rows.length])
  const err = Math.hypot(tip[0] - target[0], tip[1] - target[1], tip[2] - target[2])
  const names = is2 ? ['\\theta_1', '\\theta_2'] : ['\\theta_1', '\\theta_2', '\\theta_3']
  const sol = a.q.map((q, i) => `${names[i]}=${num(q * R2D, 1)}^\\circ`).join(',\\ ')
  const R0 = P2[0].a + P2[1].a,
    R1 = Math.abs(P2[0].a - P2[1].a)
  return (
    <Lab
      title="Inverse kinematics: move the target"
      sub="solid = chosen solution · grey = the other one"
      cam={{ dist: 7.5, az: -60, el: 26, target: [0.5, 0, 1] }}
      readout={
        `${sol}\\qquad \\text{FK check: tip}=(${tip.map((x) => num(x, 2)).join(',\\ ')}),\\ \\ \\text{error}=${err.toFixed(3)}` +
        (a.ok ? '' : '\\quad\\color{#e5484d}{\\text{target out of reach — arm stretched toward it}}')
      }
      controls={
        <>
          <Btn on={is2} onClick={() => set('mode', '2r')}>
            Planar 2R
          </Btn>
          <Btn on={!is2} onClick={() => set('mode', '3r')}>
            Articulated 3R
          </Btn>
          <Slider
            label="x_{target}"
            value={v.x}
            min={-3}
            max={3}
            step={0.05}
            unit=""
            onChange={(x) => set('x', x)}
          />
          <Slider
            label="y_{target}"
            value={v.y}
            min={-3}
            max={3}
            step={0.05}
            unit=""
            onChange={(x) => set('y', x)}
          />
          {!is2 && (
            <Slider
              label="z_{target}"
              value={v.z}
              min={-0.5}
              max={3.5}
              step={0.05}
              unit=""
              onChange={(x) => set('z', x)}
            />
          )}
          <Btn on={v.el === 1} onClick={() => set('el', 1)}>
            Elbow +
          </Btn>
          <Btn on={v.el === -1} onClick={() => set('el', -1)}>
            Elbow −
          </Btn>
          {!is2 && (
            <>
              <Btn on={v.fr === 1} onClick={() => set('fr', 1)}>
                Front
              </Btn>
              <Btn on={v.fr === -1} onClick={() => set('fr', -1)}>
                Back
              </Btn>
            </>
          )}
          <Note>
            {is2
              ? 'Link lengths L₁ = 1.6, L₂ = 1.2 (arm moves in the x–y plane).'
              : 'd₁ = 0.7, a₂ = 1.3, a₃ = 1.1.'}
          </Note>
        </>
      }
    >
      <Arm rows={rows} q={a.q} frameLen={0.25} linkR={0.06} />
      <Arm rows={rows} q={b.q} frames={false} ghost linkR={0.04} color="#777777" />
      <Pt p={target} r={0.1} color={a.ok ? '#ff5560' : '#ff9f43'} />
      {is2 && (
        <>
          <Path points={arcPoints(R0, 0, Math.PI * 2, 'xy', 90)} color="#4a5a7a" dashed />
          <Path points={arcPoints(R1, 0, Math.PI * 2, 'xy', 90)} color="#4a5a7a" dashed />
        </>
      )}
    </Lab>
  )
}
