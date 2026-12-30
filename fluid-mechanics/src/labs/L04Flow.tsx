import { Btn, Note, Sl, Slider } from '@shared/components/Controls'
import { Lab, Lab2D } from '@shared/components/Lab'
import { AxisFrame } from '@shared/three/parts/AxisFrame'
import { Path, Pt } from '@shared/three/parts/basic'
import { GridSurface } from '@shared/three/parts/GridSurface'
import { type Vec3 } from '@shared/three/math/vec'
import { useClock } from '@shared/three/useClock'
import { fmt, lin, useVals } from '@shared/vals'
import { element, cylinderFlow } from '../lib/motion.ts'
import { Vector } from './Vector.tsx'
import { useState } from 'react'
import { arrow, C, line, text } from '@shared/draw'

function ElementLab() {
  const [v, set] = useVals({ e: 0, a: 1, b: -1, U: 0.5 })
  // Stop before the stretching carries the element out of view
  const growth = Math.sqrt(Math.max(0, v.e * v.e + v.a * v.b))
  const span = growth > 0 ? Math.min(3, 1.2 / growth) : 3
  const clock = useClock(span)
  const t = Math.min(clock.t, span)
  const el = element(v.e, v.a, v.b)
  const shift = v.U * (t - span / 2)
  const at = (x: number, y: number, z: number): Vec3 => {
    const [px, py] = el.move(x, y, t)
    return [px + shift, py, z]
  }
  const half = 0.6
  const square = [
    [-half, -half],
    [half, -half],
    [half, half],
    [-half, half],
    [-half, -half],
  ]
  const face = lin(-half, half, 4).map((y) => lin(-half, half, 4).map((x) => at(x, y, 0.35)))

  return (
    <Lab
      title="A fluid element that moves, spins and deforms"
      sub="an element of a flow with a constant velocity gradient, followed from a square"
      cam={{ dist: 5.2, az: -90, el: 62, target: [0, 0, 0] }}
      readout={`\\omega_z=\\dfrac{\\partial v}{\\partial x}-\\dfrac{\\partial u}{\\partial y}=${fmt(el.vorticity)}\\ \\text{s}^{-1}\\quad \\varepsilon_{xy}=\\tfrac12\\left(\\dfrac{\\partial u}{\\partial y}+\\dfrac{\\partial v}{\\partial x}\\right)=${fmt(el.shear)}\\quad \\varepsilon_{xx}=-\\varepsilon_{yy}=${fmt(el.stretch)}\\quad t=${fmt(t, 1)}\\ \\text{s}`}
      controls={
        <>
          <Sl
            v={v}
            set={set}
            k="a"
            label="\partial u/\partial y"
            name="shear of u"
            def="Rate at which the x velocity grows with y."
            min={-1}
            max={1}
            step={0.1}
            unit=" s⁻¹"
          />
          <Sl
            v={v}
            set={set}
            k="b"
            label="\partial v/\partial x"
            name="shear of v"
            def="Rate at which the y velocity grows with x."
            min={-1}
            max={1}
            step={0.1}
            unit=" s⁻¹"
          />
          <Sl
            v={v}
            set={set}
            k="e"
            label="\partial u/\partial x"
            name="stretching rate"
            def="Rate of stretching along x. The flow is incompressible, so y shrinks at the same rate."
            min={-0.5}
            max={0.5}
            step={0.05}
            unit=" s⁻¹"
          />
          <Sl
            v={v}
            set={set}
            k="U"
            label="U"
            name="translation speed"
            def="Speed at which the whole element is carried along x."
            min={0}
            max={1}
            step={0.1}
            unit=" m/s"
          />
          <Btn on={clock.playing} onClick={clock.toggle}>
            {clock.playing ? 'Pause' : 'Play'}
          </Btn>
          <Btn onClick={clock.step}>Step</Btn>
          <Note>
            The dashed square is the element at the start. With the two shears equal and opposite it spins
            without changing shape; with them equal it deforms without spinning.
          </Note>
        </>
      }
    >
      <GridSurface rows={face} color={(j, i) => ((i + j) % 2 ? '#4da3ff' : '#7fe0ff')} opacity={0.85} />
      <Path points={square.map(([x, y]): Vec3 => [x + shift, y, 0.3])} dashed />
      <Path points={square.map(([x, y]) => at(x, y, 0.37))} width={3} color="#ffb347" />
      {/* A cross fixed in the fluid: its mean turning is the spin */}
      <Path points={[at(-half, 0, 0.38), at(half, 0, 0.38)]} color="#ff5560" width={3} />
      <Path points={[at(0, -half, 0.38), at(0, half, 0.38)]} color="#3ddc84" width={3} />
      <Pt p={at(half, 0, 0.4)} r={0.08} color="#ff5560" />
      <Vector at={[shift, 0, 0.45]} v={[v.U, 0, 0]} color="#c58bff" />
      <AxisFrame from={[-2.4, -1.8, 0]} to={[2.4, 1.8, 1]} names={['x', 'y', 'z']} />
    </Lab>
  )
}

/** Potential flow past a cylinder: uniform stream + doublet + free vortex (circulation Γ). */
function CylinderLab() {
  const [U, setU] = useState(2)
  const [R, setR] = useState(0.8)
  const [G, setG] = useState(0)
  const [show, setShow] = useState<'stream' | 'cp'>('stream')
  const vel = cylinderFlow(U, R, G)
  const lift = 1.2 * U * G // rho = 1.2 kg/m^3 (air)
  const arg = G / (4 * Math.PI * U * R)
  const stag =
    Math.abs(arg) <= 1
      ? `\\theta_s=${((Math.asin(-arg) * 180) / Math.PI).toFixed(0)}^\\circ`
      : '\\text{stagnation point off the cylinder}'
  const draw = (g: CanvasRenderingContext2D, W: number, H: number, t: number) => {
    const sc = Math.min(W, H) / 9,
      cx = W / 2,
      cy = H / 2
    const P = (x: number, y: number): [number, number] => [cx + x * sc, cy - y * sc]
    // streamlines: seed on the left and integrate (RK2)
    for (let k = -14; k <= 14; k++) {
      const y0 = k * 0.28
      let x = -5.5,
        y = y0
      const pts: [number, number][] = []
      for (let n = 0; n < 900 && x < 5.5; n++) {
        if (x * x + y * y < R * R * 1.001) break
        pts.push(P(x, y))
        const [u1, v1] = vel(x, y),
          sp = Math.hypot(u1, v1) || 1,
          ds = 0.03
        const mx = x + ((u1 / sp) * ds) / 2,
          my = y + ((v1 / sp) * ds) / 2,
          [u2, v2] = vel(mx, my),
          sp2 = Math.hypot(u2, v2) || 1
        x += (u2 / sp2) * ds
        y += (v2 / sp2) * ds
      }
      line(g, pts, 'rgba(91,140,255,.55)', 1.4)
    }
    // animated tracer particles
    for (let k = 0; k < 90; k++) {
      let x = -5.5 + ((k * 37 + t * U * 0.8) % 11),
        y = (((k * 0.7548776662) % 1) - 0.5) * 8
      if (x * x + y * y < R * R) continue
      const [px, py] = P(x, y)
      g.fillStyle = C.cyan
      g.beginPath()
      g.arc(px, py, 1.8, 0, 7)
      g.fill()
    }
    g.fillStyle = '#e8c36a'
    g.beginPath()
    g.arc(cx, cy, R * sc, 0, 7)
    g.fill()
    // surface pressure coefficient: Cp = 1 - (V/U)^2; Cp>0 pushes in, Cp<0 sucks out
    if (show === 'cp') {
      for (let a = 0; a < 360; a += 10) {
        const th = (a * Math.PI) / 180,
          [u, v] = vel(R * Math.cos(th), R * Math.sin(th))
        const cp = 1 - (u * u + v * v) / (U * U),
          len = Math.min(70, Math.abs(cp) * 22)
        const [px, py] = P(R * Math.cos(th), R * Math.sin(th)),
          nx = Math.cos(th),
          ny = -Math.sin(th)
        if (cp > 0) arrow(g, px + nx * len, py + ny * len, px, py, C.red, 2, 5)
        else arrow(g, px, py, px + nx * len, py + ny * len, C.green, 2, 5)
      }
      text(g, 'red: pressure pushes in (Cp > 0) · green: suction pulls out (Cp < 0)', 12, H - 12, C.text)
    }
    arrow(g, 20, 28, 70, 28, C.orange, 3)
    text(g, 'U', 76, 32, C.orange, 13)
    if (G !== 0)
      arrow(g, W - 70, H / 2, W - 70, H / 2 - Math.sign(lift) * Math.min(80, Math.abs(lift) * 2.5), C.red, 4)
  }
  return (
    <Lab2D
      title="Potential flow past a cylinder — streamlines & lift"
      sub="uniform stream + doublet + vortex"
      animate
      draw={draw}
      readout={`\\psi=Ur\\sin\\theta\\Big(1-\\dfrac{R^2}{r^2}\\Big)+\\dfrac{\\Gamma}{2\\pi}\\ln r\\qquad \\text{Lift per metre: } L'=\\rho U\\Gamma=${lift.toFixed(1)}\\ \\text{N/m (air)}\\qquad ${stag}`}
      controls={
        <>
          <Slider
            label="U"
            value={U}
            min={0.5}
            max={5}
            step={0.1}
            unit=" m/s"
            name="free-stream speed"
            def="Speed of the undisturbed uniform flow far from the cylinder."
            onChange={setU}
          />
          <Slider
            label="R"
            value={R}
            min={0.3}
            max={1.4}
            step={0.05}
            unit=" m"
            name="cylinder radius"
            def="Radius of the cylinder, set by the doublet strength: κ = U R²."
            onChange={setR}
          />
          <Slider
            label="\Gamma"
            value={G}
            min={-12}
            max={12}
            step={0.5}
            unit=" m²/s"
            name="circulation"
            def="Strength of the vortex superposed on the flow. Positive = clockwise. It produces lift (Kutta–Joukowski)."
            onChange={setG}
          />
          <Btn on={show === 'stream'} onClick={() => setShow('stream')}>
            Streamlines
          </Btn>
          <Btn on={show === 'cp'} onClick={() => setShow('cp')}>
            Surface pressure
          </Btn>
          <Note>
            With Γ = 0 the flow is symmetric — no drag, no lift (d'Alembert's paradox). Add circulation: speed
            rises on one side, pressure drops, and the body is pushed sideways (Magnus effect). When |Γ| &gt;
            4πUR the stagnation point leaves the surface.
          </Note>
        </>
      }
    />
  )
}

export default function L04Flow() {
  return (
    <>
      <ElementLab />
      <CylinderLab />
    </>
  )
}
