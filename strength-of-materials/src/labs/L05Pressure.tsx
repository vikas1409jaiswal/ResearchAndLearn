import { useMemo, useState } from 'react'
import * as THREE from 'three'
import { Choice, Note, Sl } from '@shared/components/Controls'
import { LabSplit } from '@shared/components/Lab'
import { C, plotBox } from '@shared/draw'
import { Arrow, Label } from '@shared/three/parts/basic'
import { useDispose } from '@shared/three/useDispose'
import { fmt, lin, useVals } from '@shared/vals'
import { lame } from '../lib/failure.ts'
import { stressColor } from './stressColor.ts'

const SWEEP = 1.5 * Math.PI // a quarter is cut away

export default function L05Pressure() {
  const [shown, setShown] = useState<'hoop' | 'radial'>('hoop')
  const [v, set] = useVals({ pi: 20, po: 0, ri: 100, t: 60 })
  const ro = v.ri + v.t
  const c = lame(v.pi, v.po, v.ri, ro)
  const thin = ((v.pi - v.po) * v.ri) / v.t
  const stress = shown === 'hoop' ? c.hoop : c.radial
  const k = 1.6 / ro,
    height = 1.8

  // The two ring-shaped ends and the two cut faces, coloured by the stress at each radius
  const geometry = useMemo(() => {
    const s = lame(v.pi, v.po, v.ri, v.ri + v.t)
    const f = shown === 'hoop' ? s.hoop : s.radial
    const top = Math.max(Math.abs(s.hoop(v.ri)), Math.abs(s.hoop(v.ri + v.t)), v.pi, v.po, 1e-9)
    const scale = 1.6 / (v.ri + v.t)
    const flat: number[] = [],
      colors: number[] = []
    const point = (r: number, a: number, z: number) => {
      flat.push(r * scale * Math.cos(a), r * scale * Math.sin(a), z)
      colors.push(...stressColor(f(r) / top))
    }
    const quad = (p: [number, number, number][]) =>
      [p[0], p[1], p[2], p[0], p[2], p[3]].forEach((q) => point(...q))
    const rs = lin(v.ri, v.ri + v.t, 16),
      angles = lin(0, SWEEP, 72)
    rs.slice(1).forEach((r, i) => {
      for (const z of [-height / 2, height / 2])
        angles.slice(1).forEach((a, j) => {
          quad([
            [rs[i], angles[j], z],
            [r, angles[j], z],
            [r, a, z],
            [rs[i], a, z],
          ])
        })
      for (const a of [0, SWEEP])
        quad([
          [rs[i], a, -height / 2],
          [r, a, -height / 2],
          [r, a, height / 2],
          [rs[i], a, height / 2],
        ])
    })
    const g = new THREE.BufferGeometry()
    g.setAttribute('position', new THREE.Float32BufferAttribute(flat, 3))
    g.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3))
    return g
  }, [v.pi, v.po, v.ri, v.t, shown])
  useDispose(geometry)

  const wall = (radius: number) => (
    <mesh rotation={[Math.PI / 2, 0, 0]}>
      <cylinderGeometry args={[radius * k, radius * k, height, 72, 1, true, Math.PI / 2, SWEEP]} />
      <meshLambertMaterial color="#8fa3c7" side={THREE.DoubleSide} />
    </mesh>
  )
  const draw = (g: CanvasRenderingContext2D, W: number, H: number) => {
    g.fillStyle = C.bg
    g.fillRect(0, 0, W, H)
    const rs = lin(v.ri, ro, 60)
    const values = [...rs.map(c.hoop), ...rs.map(c.radial), thin, 0]
    plotBox(
      g,
      { x: 58, y: 24, w: W - 80, h: H - 80 },
      [
        { x: rs, y: rs.map(c.hoop), color: C.orange, label: 'hoop σθ (Lamé)' },
        { x: rs, y: rs.map(c.radial), color: C.cyan, label: 'radial σr (Lamé)' },
        { x: [v.ri, ro], y: [thin, thin], color: C.red, dash: [5, 4], label: 'thin-wall Δp r/t' },
      ],
      {
        xlabel: 'radius r (mm)',
        ylabel: 'stress (MPa)',
        xr: [v.ri, ro],
        yr: [Math.min(...values) * 1.1 - 1, Math.max(...values) * 1.15 + 1],
      },
    )
  }
  return (
    <LabSplit
      title="Thick cylinder — radial and hoop stress"
      sub="a quarter cut away; the cut faces are coloured by the chosen stress (red tension, blue compression)"
      cam={{ dist: 7, az: -20, el: 38, target: [0, 0, 0] }}
      grid={false}
      draw={draw}
      readout={`\\sigma_\\theta(r_i)=${fmt(c.hoop(v.ri), 1)},\\ \\sigma_\\theta(r_o)=${fmt(c.hoop(ro), 1)}\\ \\text{MPa}\\quad \\Delta p\\,r_i/t=${fmt(thin, 1)}\\quad t/r_i=${fmt(v.t / v.ri, 2)}\\quad \\text{largest shown}=${fmt(Math.max(Math.abs(stress(v.ri)), Math.abs(stress(ro))), 1)}`}
      controls={
        <>
          <Choice
            label="Colour shows"
            value={shown}
            options={[
              ['hoop', 'Hoop stress'],
              ['radial', 'Radial stress'],
            ]}
            onChange={setShown}
          />
          <Sl
            v={v}
            set={set}
            k="pi"
            label="p_i"
            name="internal pressure"
            def="Pressure on the inner surface."
            min={0}
            max={60}
            step={1}
            unit=" MPa"
          />
          <Sl
            v={v}
            set={set}
            k="po"
            label="p_o"
            name="external pressure"
            def="Pressure on the outer surface."
            min={0}
            max={60}
            step={1}
            unit=" MPa"
          />
          <Sl
            v={v}
            set={set}
            k="ri"
            label="r_i"
            name="inner radius"
            def="Inside radius."
            min={50}
            max={300}
            step={10}
            unit=" mm"
          />
          <Sl
            v={v}
            set={set}
            k="t"
            label="t"
            name="wall thickness"
            def="Outer radius minus inner radius."
            min={5}
            max={150}
            step={5}
            unit=" mm"
          />
          <Note>
            The radial stress equals minus the pressure on each surface. With the pressure inside, the hoop
            stress is largest at the inner surface. The white arrow is the pressure on the inside.
          </Note>
        </>
      }
    >
      <mesh geometry={geometry}>
        <meshBasicMaterial vertexColors side={THREE.DoubleSide} />
      </mesh>
      {wall(v.ri)}
      {wall(ro)}
      {v.pi > 0 && (
        <group rotation={[0, 0, Math.PI / 4]}>
          <Arrow dir={[1, 0, 0]} len={v.ri * k} color="#ffffff" th={0.02} head={0.12} />
        </group>
      )}
      <Label position={[0, 0, height / 2 + 0.7]}>cylinder axis</Label>
      <Label position={[ro * k + 0.25, 0, height / 2]}>{`${shown} stress on the cut`}</Label>
    </LabSplit>
  )
}
