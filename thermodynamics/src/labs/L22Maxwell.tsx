import { Note, Sl } from '@shared/components/Controls'
import { LabSplit } from '@shared/components/Lab'
import { C, plotBox, text } from '@shared/draw'
import { Path, Pt } from '@shared/three/parts/basic'
import { Surface } from '@shared/three/parts/Surface'
import type { Vec3 } from '@shared/three/math/vec'
import { fmt, lin, useVals } from '@shared/vals'
import { V0, fromSV, maxwellPair } from '../lib/relations.ts'
import { Frame } from './Frame.tsx'
import { GridSurface } from './GridSurface.tsx'

// The box of the picture: s − s0 from −0.5 to 0.5 kJ/(kg K), v from 0.5 to 1.5 m³/kg, u up to 700 kJ/kg
const X = (s: number) => s * 4
const Y = (v: number) => (v - 1) * 4
const Z = (u: number) => u / 250
const sheet = (x: number, y: number) => Z(fromSV(x / 4, y / 4 + 1).u)

export default function L22Maxwell() {
  const [v, set] = useVals({ s: 0, v: 0.9 })
  const here = fromSV(v.s, v.v),
    m = maxwellPair(v.s, v.v)
  // The slopes of u(s, v) are T and −p
  const plane = (s: number, q: number): Vec3 => [
    X(s),
    Y(q),
    Z(here.u + here.T * (s - v.s) - here.p * (q - v.v)) + 0.01,
  ]
  const d = 0.18
  const patch = [-d, 0, d].map((a) => [-d, 0, d].map((b) => plane(v.s + b, v.v + a)))
  const lineS = lin(-0.5, 0.5, 40).map((s): Vec3 => [X(s), Y(v.v), Z(fromSV(s, v.v).u) + 0.02])
  const lineV = lin(0.5, 1.5, 40).map((q): Vec3 => [X(v.s), Y(q), Z(fromSV(v.s, q).u) + 0.02])

  const draw = (g: CanvasRenderingContext2D, W: number, H: number) => {
    g.fillStyle = C.bg
    g.fillRect(0, 0, W, H)
    const vs = lin(0.5, 1.5, 60)
    const pairs = vs.map((q) => maxwellPair(v.s, q))
    const box = plotBox(
      g,
      { x: 56, y: 24, w: W - 76, h: H - 74 },
      [
        { x: vs, y: pairs.map((p) => p.dTdv), color: C.blue, label: '(∂T/∂v)ₛ' },
        { x: vs, y: pairs.map((p) => -p.minusDpds), color: C.blue },
      ].slice(0, 1),
      { xr: [0.5, 1.5], yr: [-500, 0], xlabel: 'v [m³/kg]', ylabel: 'K kg/m³' },
    )
    // The second derivative as dots, so that both can be seen on one curve
    g.fillStyle = C.orange
    lin(0.5, 1.5, 15).forEach((q) => {
      g.beginPath()
      g.arc(box.X(q), box.Y(-maxwellPair(v.s, q).minusDpds), 4, 0, 7)
      g.fill()
    })
    text(g, 'dots: −(∂p/∂s)ᵥ', box.X(1.05), box.Y(-420), C.orange, 12)
    g.strokeStyle = '#ffffff'
    g.lineWidth = 2
    g.beginPath()
    g.arc(box.X(v.v), box.Y(m.dTdv), 8, 0, 7)
    g.stroke()
  }

  return (
    <LabSplit
      title="A property surface and its tangent plane"
      sub="u(s, v) of air: the slope along s is T, the slope along v is −p"
      cam={{ dist: 9, az: -35, el: 32, target: [0, 0, 1.2] }}
      grid={false}
      draw={draw}
      readout={`T=${fmt(here.T, 0)}\\ \\text{K}\\quad p=${fmt(here.p, 0)}\\ \\text{kPa}\\quad \\left(\\dfrac{\\partial T}{\\partial v}\\right)_s=${fmt(m.dTdv, 1)}\\quad -\\left(\\dfrac{\\partial p}{\\partial s}\\right)_v=${fmt(-m.minusDpds, 1)}`}
      controls={
        <>
          <Sl
            v={v}
            set={set}
            k="s"
            label="s-s_0"
            name="entropy"
            def="Specific entropy above that of air at 300 K and 100 kPa."
            min={-0.3}
            max={0.3}
            step={0.02}
            unit=" kJ/(kg K)"
          />
          <Sl
            v={v}
            set={set}
            k="v"
            label="v"
            name="specific volume"
            def={`Volume per kg; ${V0.toFixed(3)} m³/kg is air at 300 K and 100 kPa.`}
            min={0.7}
            max={1.3}
            step={0.01}
            unit=" m³/kg"
          />
          <Note>
            The white patch is the tangent plane. Its slope along the red line is T and along the blue line
            −p. Because u is a single smooth surface, the order of differentiation does not matter: that is
            the Maxwell relation on the right.
          </Note>
        </>
      }
    >
      <Surface f={sheet} x={[-2, 2]} y={[-2, 2]} n={40} />
      <GridSurface rows={patch} color={() => '#ffffff'} opacity={0.65} />
      <Path points={lineS} color="#ff5560" width={3} />
      <Path points={lineV} color="#5b8cff" width={3} />
      <Pt p={[X(v.s), Y(v.v), Z(here.u) + 0.03]} r={0.09} color="#ffb347" />
      <Frame from={[-2, -2, 0]} to={[2.2, 2.2, 3]} names={['s', 'v', 'u']} />
    </LabSplit>
  )
}
