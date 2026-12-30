import { useMemo, useState } from 'react'
import * as THREE from 'three'
import { Choice, Note, Slider } from '@shared/components/Controls'
import { LabSplit } from '@shared/components/Lab'
import { C, plotBox } from '@shared/draw'
import { Arrow, Box } from '@shared/three/parts/basic'
import { Deformed } from '@shared/three/parts/Deformed'
import { Dimension, Label } from '@shared/three/parts/text'
import { useDispose } from '@shared/three/useDispose'
import { lin } from '@shared/vals'
import { proppedCantilever, solveBeam, type Beam } from '../lib/beam'

const S = 0.6 // scene units per metre of span
const HALF = 0.1 // half the depth of the drawn beam

/** A round number (1, 2 or 5 times a power of ten) that draws a deflection of `most` metres no taller than 0.8. */
function magnification(most: number) {
  if (!(most > 0)) return 1
  const limit = 0.8 / (most * S)
  const power = 10 ** Math.floor(Math.log10(limit))
  return power * (limit / power >= 5 ? 5 : limit / power >= 2 ? 2 : 1)
}

export default function L02Beam() {
  const [sup, setSup] = useState<Beam['support'] | 'prop'>('ss')
  const [P, setP] = useState(20),
    [a, setA] = useState(2),
    [w, setW] = useState(10),
    [L, setL] = useState(6)
  const [EI, setEI] = useState(20000)
  const [sp, setSp] = useState(4)
  const aa = Math.min(a, L)
  const prop = Math.min(sp, L)
  const propped = sup === 'prop' ? proppedCantilever({ P, a: aa, w, L, EI }, prop) : null
  const { shear, moment, deflection } =
    propped ?? solveBeam({ support: sup as Beam['support'], P, a: aa, w, L, EI })
  const xs = lin(0, L, 241),
    V = xs.map(shear),
    M = xs.map(moment),
    D = xs.map((x) => deflection(x) * 1000)
  const Mmax = Math.max(...M.map(Math.abs)),
    Vmax = Math.max(...V.map(Math.abs)),
    Dmax = Math.max(...D.map(Math.abs))
  const times = magnification(Dmax / 1000)

  // Position along the scene's x axis of the section at x metres, and how far it has moved down there
  const X = (x: number) => (x - L / 2) * S
  const Z = (x: number) => deflection(x) * S * times
  const geometry = useMemo(() => new THREE.BoxGeometry(L * S, 0.5, 2 * HALF, 80, 1, 1), [L])
  useDispose(geometry)

  const draw = (g: CanvasRenderingContext2D, W: number, H: number) => {
    g.fillStyle = C.bg
    g.fillRect(0, 0, W, H)
    const left = 58,
      h = Math.max((H - 132) / 3, 20)
    const panel = (i: number) => ({ x: left, y: 16 + i * (h + 34), w: W - left - 18, h })
    const range = (most: number, pad: number): [number, number] => [-most * 1.2 - pad, most * 1.2 + pad]
    plotBox(g, panel(0), [{ x: xs, y: V, color: C.blue }], {
      ylabel: 'V (kN)',
      xr: [0, L],
      yr: range(Vmax, 1),
    })
    plotBox(g, panel(1), [{ x: xs, y: M, color: C.red }], {
      ylabel: 'M (kN·m)',
      xr: [0, L],
      yr: range(Mmax, 1),
    })
    plotBox(g, panel(2), [{ x: xs, y: D, color: C.green }], {
      ylabel: 'y (mm)',
      xlabel: 'x (m)',
      xr: [0, L],
      yr: range(Dmax, 0.1),
    })
  }
  return (
    <LabSplit
      title="Beam bending — shear force, bending moment, deflection"
      sub="the deflected beam beside its diagrams (sagging moment +)"
      cam={{ dist: 6.5, az: -80, el: 12, target: [0, 0, 0] }}
      grid={false}
      draw={draw}
      overlay={<div className="legend">deflection drawn ×{times}</div>}
      readout={`|V|_{max}=${Vmax.toFixed(1)}\\ \\text{kN}\\quad |M|_{max}=${Mmax.toFixed(1)}\\ \\text{kN·m}\\quad |y|_{max}=${Dmax.toFixed(2)}\\ \\text{mm}`}
      controls={
        <>
          <Choice
            label="Beam support"
            value={sup}
            options={[
              ['ss', 'Simply supported'],
              ['cant', 'Cantilever (fixed at left)'],
              ['prop', 'Cantilever with a prop'],
            ]}
            onChange={setSup}
          />
          <Slider
            label="P"
            value={P}
            min={0}
            max={60}
            step={2}
            unit=" kN"
            name="point load"
            def="Concentrated load; a step in the shear diagram and a kink in the moment diagram."
            onChange={setP}
          />
          <Slider
            label="a"
            value={aa}
            min={0.5}
            max={L}
            step={0.5}
            unit=" m"
            name="load position"
            def="Distance of the point load from the left end."
            onChange={setA}
          />
          <Slider
            label="w"
            value={w}
            min={0}
            max={30}
            step={1}
            unit=" kN/m"
            name="UDL intensity"
            def="Uniformly distributed load: shear varies linearly, moment parabolically."
            onChange={setW}
          />
          <Slider
            label="L"
            value={L}
            min={2}
            max={10}
            step={0.5}
            unit=" m"
            name="span"
            def="Beam length; deflection grows with L⁴ for a UDL."
            onChange={setL}
          />
          <Slider
            label="EI"
            value={EI}
            min={5000}
            max={60000}
            step={1000}
            unit=" kN·m²"
            name="flexural rigidity"
            def="Young's modulus × second moment of area: resistance to bending."
            onChange={setEI}
          />
          {sup === 'prop' && (
            <Slider
              label="s"
              value={prop}
              min={0.5}
              max={L}
              step={0.5}
              unit=" m"
              name="prop position"
              def="Cantilever with a prop only: distance of the prop from the wall."
              onChange={setSp}
            />
          )}
          <Note>
            dM/dx = V and dV/dx = −w: the slope of each diagram is the value of the one above. Maximum moment
            occurs where V = 0 (or changes sign). The beam's colour shows how far each section has moved, and
            the faint net is its shape before loading.
          </Note>
        </>
      }
    >
      <Deformed
        geometry={geometry}
        displacement={(p) => [0, 0, deflection(p[0] / S + L / 2) * S]}
        factor={times}
      />
      {sup === 'ss' ? (
        [0, L].map((x) => (
          // A support: a wedge with its point under the end of the beam
          <mesh key={x} position={[X(x), 0, -HALF - 0.15]} rotation={[Math.PI / 2, 0, 0]}>
            <coneGeometry args={[0.18, 0.3, 4]} />
            <meshLambertMaterial color="#5b8cff" />
          </mesh>
        ))
      ) : (
        <Box size={[0.2, 0.9, 1.1]} color="#5b8cff" position={[X(0) - 0.1, 0, 0]} />
      )}
      {propped && (
        <>
          <mesh position={[X(prop), 0, -HALF - 0.15]} rotation={[Math.PI / 2, 0, 0]}>
            <coneGeometry args={[0.18, 0.3, 4]} />
            <meshLambertMaterial color="#f0b429" />
          </mesh>
          <Label position={[X(prop), 0, -HALF - 0.45]}>prop {propped.R.toFixed(1)} kN</Label>
        </>
      )}
      {P > 0 && (
        <group position={[X(aa), 0, Z(aa) + HALF + 0.9]}>
          <Arrow dir={[0, 0, -1]} len={0.9} color="#ffb347" th={0.035} head={0.2} />
          <Label position={[0, 0, 0.18]}>{P} kN</Label>
        </group>
      )}
      {w > 0 &&
        lin(0, L, 13).map((x, i) => (
          <group key={i} position={[X(x), 0, Z(x) + HALF + 0.4]}>
            <Arrow dir={[0, 0, -1]} len={0.4} color="#3ddc84" th={0.012} head={0.1} />
          </group>
        ))}
      {w > 0 && <Label position={[X(L), 0, Z(L) + HALF + 0.7]}>{w} kN/m</Label>}
      <Dimension a={[X(0), 0, -1.2]} b={[X(L), 0, -1.2]} text={`L = ${L} m`} />
      {P > 0 && aa < L && <Dimension a={[X(0), 0, -0.8]} b={[X(aa), 0, -0.8]} text={`a = ${aa} m`} />}
    </LabSplit>
  )
}
