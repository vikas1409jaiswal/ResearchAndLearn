import { useEffect, useRef, useState } from 'react'
import { Btn, Choice, Note, Slider } from '@shared/components/Controls'
import { Lab } from '@shared/components/Lab'
import { Axes, Box, Frame, Pt } from '../components/three'
import { useVals } from '@shared/vals'
import { D2R, mul, num, rpy, trans, type Mat4, type Vec3 } from '../lib/math'
import { record } from '../lib/progress'

const rnd = (a: number, b: number) => a + Math.random() * (b - a)
const newTarget = (full: boolean) => ({
  al: Math.round(rnd(-120, 120)),
  be: Math.round(rnd(-75, 75)),
  ps: Math.round(rnd(-170, 170)),
  p: (full ? [rnd(-1.5, 1.5), rnd(-1.5, 1.5), rnd(0.2, 2)] : [0, 0, 0.5]).map((x) => +x.toFixed(1)) as Vec3,
})
const pose = (al: number, be: number, ps: number, p: Vec3): Mat4 =>
  mul(trans(...p), rpy(al * D2R, be * D2R, ps * D2R))
const rotErr = (A: Mat4, B: Mat4) => {
  let tr = 0
  for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) tr += A[i * 4 + j] * B[i * 4 + j]
  return Math.acos(Math.max(-1, Math.min(1, (tr - 1) / 2))) / D2R
}

export default function L17PoseMatch() {
  const [full, setFull] = useState('full')
  const [tg, setTg] = useState(() => newTarget(true))
  const [v, set, setV] = useVals({ ox: 0, oy: 0, oz: 0.5, al: 0, be: 0, ps: 0 })
  const [hints, setHints] = useState(0)
  const [done, setDone] = useState(false)
  const isFull = full === 'full'
  const Tt = pose(tg.al, tg.be, tg.ps, tg.p),
    Tu = pose(v.al, v.be, v.ps, isFull ? [v.ox, v.oy, v.oz] : [0, 0, 0.5])
  const pe = Math.hypot(Tt[3] - Tu[3], Tt[7] - Tu[7], Tt[11] - Tu[11]),
    re = rotErr(Tt, Tu)
  const solved = pe < 0.15 && re < 8
  const score = Math.max(20, 100 - 30 * hints)
  const rec = useRef(false)
  useEffect(() => {
    if (solved && !rec.current) {
      rec.current = true
      setDone(true)
      record('frames', score)
      record('rpy', score)
    }
  }, [solved, score])
  const next = (f = isFull) => {
    setTg(newTarget(f))
    setV({ ox: 0, oy: 0, oz: 0.5, al: 0, be: 0, ps: 0 })
    setHints(0)
    setDone(false)
    rec.current = false
  }
  return (
    <Lab
      title="Pose Match — put your frame on the target"
      sub="ghost frame = target"
      cam={{ dist: 8, target: [0, 0, 0.8] }}
      readout={`\\text{position error}=${num(pe, 2)}\\ \\text{m}\\qquad \\text{orientation error}=${num(re, 1)}^\\circ\\qquad ${solved ? '\\color{#2e9560}{\\textbf{matched!}}' : '\\text{(need}<0.15\\text{ m and }<8^\\circ)'}`}
      controls={
        <>
          <Choice
            label="What to match"
            value={full}
            options={[
              ['full', 'position + orientation'],
              ['rot', 'orientation only'],
            ]}
            onChange={(f) => {
              setFull(f)
              next(f === 'full')
            }}
          />
          {isFull && (
            <>
              <Slider
                label="{}^U Q_{Borg,x}"
                value={v.ox}
                min={-3}
                max={3}
                step={0.1}
                unit=""
                onChange={(x) => set('ox', x)}
              />
              <Slider
                label="{}^U Q_{Borg,y}"
                value={v.oy}
                min={-3}
                max={3}
                step={0.1}
                unit=""
                onChange={(x) => set('oy', x)}
              />
              <Slider
                label="{}^U Q_{Borg,z}"
                value={v.oz}
                min={-1}
                max={3}
                step={0.1}
                unit=""
                onChange={(x) => set('oz', x)}
              />
            </>
          )}
          <Slider
            label="\alpha\ (\text{roll}, x)"
            value={v.al}
            min={-180}
            max={180}
            onChange={(x) => set('al', x)}
          />
          <Slider
            label="\beta\ (\text{pitch}, y)"
            value={v.be}
            min={-180}
            max={180}
            onChange={(x) => set('be', x)}
          />
          <Slider
            label="\psi\ (\text{yaw}, z)"
            value={v.ps}
            min={-180}
            max={180}
            onChange={(x) => set('ps', x)}
          />
          <div className={'stat' + (solved ? ' ok' : '')}>
            {solved ? (
              <>
                ✅ Matched! Score <b>{score}</b> saved{done ? '' : ''}.
              </>
            ) : (
              <>
                Match the ghost frame. Hints used: <b>{hints}</b>
              </>
            )}
          </div>
          <Btn onClick={() => setHints(hints + 1)}>Hint: reveal target</Btn>
          <Btn onClick={() => next()}>New target</Btn>
          {hints > 0 && (
            <Note>
              Target: α={tg.al}°, β={tg.be}°, ψ={tg.ps}°{isFull && <>, origin=({tg.p.join(', ')})</>}
            </Note>
          )}
          <Note>
            Tip: set roll, then pitch, then yaw — and watch the colored axes of your frame line up with the
            ghost axes.
          </Note>
        </>
      }
    >
      <Axes len={1.4} sub="U" />
      <Frame T={Tt}>
        <Box size={[0.5, 0.3, 0.2]} color="#9aa7bd" opacity={0.25} />
        <Axes len={1} labels={false} th={0.012} />
      </Frame>
      <Frame T={Tu}>
        <Box size={[0.5, 0.3, 0.2]} color={solved ? '#3ddc84' : '#f0b429'} opacity={0.7} />
        <Axes len={1.1} sub="B" />
      </Frame>
      <Pt p={[Tt[3], Tt[7], Tt[11]]} r={0.05} color="#9aa7bd" />
    </Lab>
  )
}
