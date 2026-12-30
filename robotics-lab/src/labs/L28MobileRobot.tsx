import { reducedMotion } from '@shared/three/useClock'
import { useRef, useState } from 'react'
import { Btn, Choice, Note, Slider } from '@shared/components/Controls'
import { Lab2D } from '@shared/components/Lab'
import { useRaf, useVals } from '@shared/vals'
import { R2D, num } from '../lib/math'
import { C, arrow, text } from '@shared/draw'

const B = 0.5 // wheel separation [m]
type St = { x: number; y: number; th: number; trail: [number, number][] }
const wrap = (a: number) => Math.atan2(Math.sin(a), Math.cos(a))

export default function L28MobileRobot() {
  const [v, set] = useVals({ mode: 'manual', vl: 0.6, vr: 1.0, gx: 3, gy: 2, kr: 0.8, ka: 2.5, kb: -1 })
  const [run, setRun] = useState(() => !reducedMotion())
  const s = useRef<St>({ x: 0, y: 0, th: 0, trail: [] })
  const [, force] = useState(0)
  const vr = useRef(v)
  vr.current = v
  useRaf((dt) => {
    const p = vr.current,
      st = s.current
    let V: number, W: number
    if (p.mode === 'manual') {
      V = (p.vl + p.vr) / 2
      W = (p.vr - p.vl) / B
    } else {
      const dx = p.gx - st.x,
        dy = p.gy - st.y,
        rho = Math.hypot(dx, dy),
        al = wrap(Math.atan2(dy, dx) - st.th),
        be = wrap(-st.th - al)
      V = p.kr * rho
      W = p.ka * al + p.kb * be
      if (Math.abs(al) > Math.PI / 2) {
        V = -V
        W = p.ka * wrap(al - Math.PI) + p.kb * wrap(-st.th - (al - Math.PI))
      }
      V = Math.max(-1.2, Math.min(1.2, V))
    }
    // exact arc integration for a small step
    st.x += V * dt * Math.cos(st.th + (W * dt) / 2)
    st.y += V * dt * Math.sin(st.th + (W * dt) / 2)
    st.th = wrap(st.th + W * dt)
    st.trail.push([st.x, st.y])
    if (st.trail.length > 600) st.trail.shift()
    force((n) => n + 1)
  }, run)
  const st = s.current
  const V = v.mode === 'manual' ? (v.vl + v.vr) / 2 : 0,
    W = v.mode === 'manual' ? (v.vr - v.vl) / B : 0
  const draw = (g: CanvasRenderingContext2D, w: number, h: number) => {
    g.fillStyle = C.bg
    g.fillRect(0, 0, w, h)
    const k = Math.min(w, h) / 9,
      ox = w / 2,
      oy = h / 2
    const P = (x: number, y: number): [number, number] => [ox + x * k, oy - y * k]
    g.strokeStyle = C.grid
    g.lineWidth = 1
    for (let i = -6; i <= 6; i++) {
      g.beginPath()
      g.moveTo(...P(i, -5))
      g.lineTo(...P(i, 5))
      g.stroke()
      g.beginPath()
      g.moveTo(...P(-6, i))
      g.lineTo(...P(6, i))
      g.stroke()
    }
    g.strokeStyle = C.cyan
    g.lineWidth = 2
    g.beginPath()
    st.trail.forEach((t, i) => (i ? g.lineTo(...P(...t)) : g.moveTo(...P(...t))))
    g.stroke()
    if (v.mode === 'goal') {
      g.strokeStyle = C.green
      g.lineWidth = 2
      const [a, b] = P(v.gx, v.gy)
      g.beginPath()
      g.arc(a, b, 9, 0, 2 * Math.PI)
      g.stroke()
      text(g, 'goal', a + 12, b - 8, C.green)
    } else if (Math.abs(W) > 1e-3) {
      // instantaneous centre of curvature
      const R = V / W,
        cx = st.x - R * Math.sin(st.th),
        cy = st.y + R * Math.cos(st.th)
      g.setLineDash([4, 4])
      g.strokeStyle = C.orange
      g.beginPath()
      g.arc(...P(cx, cy), Math.abs(R) * k, 0, 2 * Math.PI)
      g.stroke()
      g.setLineDash([])
      g.fillStyle = C.orange
      g.beginPath()
      g.arc(...P(cx, cy), 4, 0, 2 * Math.PI)
      g.fill()
      text(g, 'ICC', P(cx, cy)[0] + 8, P(cx, cy)[1] - 6, C.orange)
    }
    const [rx, ry] = P(st.x, st.y)
    g.save()
    g.translate(rx, ry)
    g.rotate(-st.th)
    g.fillStyle = C.blue
    g.fillRect(-0.3 * k, (-B / 2) * k, 0.6 * k, B * k)
    g.fillStyle = '#222'
    g.fillRect(-0.12 * k, (-B / 2) * k - 4, 0.24 * k, 7)
    g.fillRect(-0.12 * k, (B / 2) * k - 3, 0.24 * k, 7)
    g.restore()
    arrow(g, rx, ry, rx + Math.cos(st.th) * 0.55 * k, ry - Math.sin(st.th) * 0.55 * k, C.yellow, 3, 9)
  }
  return (
    <Lab2D
      title="Differential-drive robot: kinematics and go-to-goal control"
      sub="v=(v_R+v_L)/2 · ω=(v_R−v_L)/b"
      draw={draw}
      hint="robot pose (x, y, θ) integrates from wheel speeds"
      readout={`\\dot x=v\\cos\\theta,\\ \\dot y=v\\sin\\theta,\\ \\dot\\theta=\\omega\\qquad \\text{pose}=(${num(st.x, 2)},\\ ${num(st.y, 2)},\\ ${num(st.th * R2D, 0)}^\\circ)${v.mode === 'manual' ? `\\qquad v=${num(V, 2)},\\ \\omega=${num(W, 2)},\\ R_{ICC}=${Math.abs(W) < 1e-3 ? '\\infty' : num(V / W, 2)}` : `\\qquad \\rho=${num(Math.hypot(v.gx - st.x, v.gy - st.y), 2)}\\ \\text{m}`}`}
      controls={
        <>
          <Choice
            label="Drive mode"
            value={v.mode}
            options={[
              ['manual', 'wheel speeds'],
              ['goal', 'go to goal'],
            ]}
            onChange={(x) => set('mode', x)}
          />
          {v.mode === 'manual' ? (
            <>
              <Slider
                label="v_L"
                name="left wheel speed"
                def="Speed of the left wheel's contact point. Equal speeds drive straight; opposite speeds spin on the spot."
                value={v.vl}
                min={-1.5}
                max={1.5}
                step={0.05}
                unit=" m/s"
                onChange={(x) => set('vl', x)}
              />
              <Slider
                label="v_R"
                name="right wheel speed"
                def="Speed of the right wheel's contact point."
                value={v.vr}
                min={-1.5}
                max={1.5}
                step={0.05}
                unit=" m/s"
                onChange={(x) => set('vr', x)}
              />
            </>
          ) : (
            <>
              <Slider
                label="x_g"
                name="goal x"
                def="Goal x-position; the robot's final heading is also driven to 0."
                value={v.gx}
                min={-5}
                max={5}
                step={0.1}
                unit=" m"
                onChange={(x) => set('gx', x)}
              />
              <Slider
                label="y_g"
                name="goal y"
                def="Goal y-position."
                value={v.gy}
                min={-4}
                max={4}
                step={0.1}
                unit=" m"
                onChange={(x) => set('gy', x)}
              />
              <Slider
                label="k_\rho"
                name="distance gain"
                def="v = kρ·ρ: speed proportional to distance to goal. Must be > 0."
                value={v.kr}
                min={0.1}
                max={2}
                step={0.05}
                unit=""
                onChange={(x) => set('kr', x)}
              />
              <Slider
                label="k_\alpha"
                name="heading gain"
                def="ω = kα·α + kβ·β where α is the bearing error. Stability needs kα > kρ."
                value={v.ka}
                min={0.1}
                max={6}
                step={0.1}
                unit=""
                onChange={(x) => set('ka', x)}
              />
              <Slider
                label="k_\beta"
                name="final-angle gain"
                def="Steers the final orientation; must be negative for stability (Siegwart's condition kρ>0, kβ<0, kα−kρ>0)."
                value={v.kb}
                min={-4}
                max={0}
                step={0.1}
                unit=""
                onChange={(x) => set('kb', x)}
              />
            </>
          )}
          <Btn
            onClick={() => {
              s.current = { x: 0, y: 0, th: 0, trail: [] }
            }}
          >
            Reset to origin
          </Btn>
          <Btn onClick={() => setRun(!run)}>{run ? '⏸ Pause' : '▶ Run'}</Btn>
          <Note>
            Manual: v_L≠v_R traces a circle about the orange ICC; v_L=−v_R spins on the spot. Goal mode: break
            the stability condition (k_α&lt;k_ρ or k_β&gt;0) and watch the robot spiral instead of settling.
          </Note>
        </>
      }
    />
  )
}
