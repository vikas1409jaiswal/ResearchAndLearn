import { useMemo } from 'react'
import * as THREE from 'three'
import { Note, Sl } from '@shared/components/Controls'
import { LabSplit } from '@shared/components/Lab'
import { C, plotBox, text } from '@shared/draw'
import { Box, Label } from '@shared/three/parts/basic'
import { useDispose } from '@shared/three/useDispose'
import { fmt, lin, useVals } from '@shared/vals'
import { necking, permanentStrain, tensilePoint, yieldStrain } from '../lib/stress.ts'

const HALF = 1.2 // half the gauge length as drawn, before loading
const R = 0.45

/** The specimen at true strain eps at its narrowest section: uniform up to necking, then a local neck. */
function specimen(eps: number, n: number) {
  const even = Math.min(eps, n),
    extra = Math.max(eps - n, 0)
  const half = HALF * (Math.exp(even) + 0.12 * extra)
  const radius = (z: number) =>
    R * Math.exp(-even / 2) * Math.exp((-extra / 2) * Math.exp(-((z / 0.35) ** 2)))
  const points = lin(-half, half, 80).map((z) => new THREE.Vector2(radius(z), z))
  const geometry = new THREE.LatheGeometry(points, 40)
  geometry.rotateX(Math.PI / 2)
  return { geometry, half, neck: radius(0) }
}

export default function L06Tensile() {
  const [v, set] = useVals({ E: 200, K: 600, n: 0.2, eps: 0.1 })
  const m = { E: v.E * 1000, K: v.K, n: v.n }
  const p = tensilePoint(m, v.eps),
    neck = necking(m)
  const plastic = v.eps > yieldStrain(m),
    necked = v.eps > v.n
  const shape = useMemo(() => specimen(v.eps, v.n), [v.eps, v.n])
  useDispose(shape.geometry)

  const draw = (g: CanvasRenderingContext2D, W: number, H: number) => {
    g.fillStyle = C.bg
    g.fillRect(0, 0, W, H)
    const xs = lin(0, 0.6, 600),
      pts = xs.map((e) => tensilePoint(m, e))
    const { X, Y } = plotBox(
      g,
      { x: 58, y: 24, w: W - 80, h: H - 80 },
      [
        { x: xs, y: pts.map((q) => q.trueStress), color: C.orange, label: 'true stress σ = P/A' },
        { x: xs, y: pts.map((q) => q.engStress), color: C.blue, label: 'engineering stress P/A₀' },
      ],
      {
        xlabel: 'true strain at the narrowest section',
        ylabel: 'stress (MPa)',
        xr: [0, 0.6],
        yr: [0, v.K * 1.05],
      },
    )
    for (const [y, color] of [
      [p.trueStress, C.orange],
      [p.engStress, C.blue],
    ] as const) {
      g.fillStyle = color
      g.beginPath()
      g.arc(X(v.eps), Y(y), 5, 0, 2 * Math.PI)
      g.fill()
    }
    g.strokeStyle = C.red
    g.setLineDash([4, 4])
    g.beginPath()
    g.moveTo(X(v.n), Y(0))
    g.lineTo(X(v.n), Y(v.K))
    g.stroke()
    g.setLineDash([])
    text(g, 'necking: ε = n', X(v.n) + 5, Y(v.K * 0.12), C.red, 12)
  }
  return (
    <LabSplit
      title="Tensile test — the specimen and its two stress–strain curves"
      sub="constant volume: the bar gets thinner as it gets longer"
      cam={{ dist: 6.5, az: -90, el: 8, target: [0, 0, 0] }}
      grid={false}
      draw={draw}
      readout={`\\sigma_{true}=${fmt(p.trueStress, 0)}\\ \\text{MPa}\\quad \\sigma_{eng}=${fmt(p.engStress, 0)}\\ \\text{MPa}\\quad \\sigma_u=${fmt(neck.engUltimate, 0)}\\ \\text{MPa}\\quad \\varepsilon_{set}=${fmt(permanentStrain(m, v.eps) * 100, 2)}\\%\\quad \\text{${necked ? 'necking' : plastic ? 'uniform plastic stretching' : 'elastic'}}`}
      controls={
        <>
          <Sl
            v={v}
            set={set}
            k="eps"
            label="\varepsilon"
            name="true strain"
            def="Natural logarithm of original over current area at the narrowest section."
            min={0}
            max={0.6}
            step={0.005}
          />
          <Sl
            v={v}
            set={set}
            k="n"
            label="n"
            name="hardening exponent"
            def="Exponent of the law σ = Kεⁿ; necking starts at ε = n."
            min={0.05}
            max={0.4}
            step={0.01}
          />
          <Sl
            v={v}
            set={set}
            k="K"
            label="K"
            name="strength coefficient"
            def="True stress of the power law at a true strain of 1."
            min={300}
            max={1200}
            step={20}
            unit=" MPa"
          />
          <Sl
            v={v}
            set={set}
            k="E"
            label="E"
            name="Young's modulus"
            def="Slope of the elastic line."
            min={70}
            max={210}
            step={5}
            unit=" GPa"
          />
          <Note>
            Up to ε = n the whole gauge length thins evenly. After that one section thins faster than the
            rest: the load falls although the true stress at the neck still rises. The shape of the neck is
            drawn for illustration, and the extra stress caused by the neck's curvature is left out.
          </Note>
        </>
      }
    >
      <mesh geometry={shape.geometry}>
        <meshLambertMaterial color="#b9c4d8" side={THREE.DoubleSide} />
      </mesh>
      {[-1, 1].map((s) => (
        <Box key={s} size={[1.1, 1.1, 0.4]} color="#5b8cff" position={[0, 0, s * (shape.half + 0.2)]} />
      ))}
      <Label position={[0.95, 0, shape.half + 0.2]}>grip</Label>
      <Label position={[shape.neck + 0.5, 0, 0]}>{necked ? 'neck' : 'gauge length'}</Label>
    </LabSplit>
  )
}
