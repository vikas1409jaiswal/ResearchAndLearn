import { useState } from 'react'
import { Btn, Choice, Note, Sl } from '@shared/components/Controls'
import { LabSplit } from '@shared/components/Lab'
import { C, plotBox, text } from '@shared/draw'
import { Box, Label } from '@shared/three/parts/basic'
import { Particles } from '@shared/three/parts/Particles'
import type { Vec3 } from '@shared/three/math/vec'
import { useClock } from '@shared/three/useClock'
import { fmt, lin, useVals } from '@shared/vals'
import { SPECIES, bounce, mixingEntropy, mixture } from '../lib/mixtures.ts'

type Key = keyof typeof SPECIES
const COUNT = 240
/** A fixed scatter from 0 to 1, the same on every frame. */
const scatter = (k: number) => Math.abs(Math.sin(k * 12.9898) * 43758.5453) % 1

export default function L16Mixtures() {
  const [a, setA] = useState<Key>('H2'),
    [b, setB] = useState<Key>('CO2')
  const [v, set] = useVals({ y: 0.5, p: 100, T: 300 })
  const A = SPECIES[a],
    B = SPECIES[b],
    m = mixture(A, B, v.y),
    same = a === b
  const dS = same ? 0 : mixingEntropy(v.y)
  const clock = useClock(12)
  // The partition is taken out after one second
  const free = clock.t > 1
  const nA = Math.round(v.y * COUNT)

  // Gas A starts on the left, B on the right. Speeds go as the square root of T/M.
  const place = (i: number, left: boolean, M: number): Vec3 => {
    const speed = Math.min(Math.sqrt(v.T / M) * 0.5, 4)
    const vx = (scatter(i + 7) - 0.5) * speed,
      vy = (scatter(i + 13) - 0.5) * speed,
      vz = (scatter(i + 29) - 0.5) * speed
    const t = clock.t,
      before = Math.min(t, 1),
      after = Math.max(t - 1, 0)
    // In its own half until the partition goes, then in the whole box
    const x0 = bounce(scatter(i + 1) * 2, vx * before, 2)
    const x = (left ? 0 : 2) + x0
    return [
      (free ? bounce(x, vx * after, 4) : x) - 2,
      bounce(scatter(i + 2) * 2, vy * t, 2) - 1,
      bounce(scatter(i + 3) * 2, vz * t, 2) - 1,
    ]
  }
  const first = Array.from({ length: nA }, (_, i) => place(i, true, A.M))
  const second = Array.from({ length: COUNT - nA }, (_, i) => place(i + nA, false, B.M))

  const draw = (g: CanvasRenderingContext2D, W: number, H: number) => {
    g.fillStyle = C.bg
    g.fillRect(0, 0, W, H)
    const ys = lin(0.001, 0.999, 120)
    const box = plotBox(
      g,
      { x: 56, y: 24, w: W - 76, h: H - 100 },
      [{ x: ys, y: ys.map((y) => (same ? 0 : mixingEntropy(y))), color: C.green, label: 'ΔS per mole' }],
      { xlabel: `mole fraction of ${A.n}`, ylabel: 'J/(mol K)', xr: [0, 1], yr: [0, 6.5] },
    )
    g.fillStyle = C.orange
    g.beginPath()
    g.arc(box.X(v.y), box.Y(dS), 6, 0, 7)
    g.fill()
    text(
      g,
      `p_A = ${(v.y * v.p).toFixed(0)} kPa   p_B = ${((1 - v.y) * v.p).toFixed(0)} kPa`,
      56,
      H - 14,
      C.text,
      12,
    )
  }

  const options = (Object.keys(SPECIES) as Key[]).map((k) => [k, SPECIES[k].n] as [Key, string])
  return (
    <LabSplit
      title="Two gases mixing"
      sub="blue gas A, orange gas B; the partition is removed after one second"
      cam={{ dist: 8.5, az: -75, el: 16, target: [0, 0, 0] }}
      grid={false}
      draw={draw}
      readout={`M_m=${fmt(m.M, 2)}\\ \\text{kg/kmol}\\quad R_m=${fmt(m.R, 3)},\\ c_{p,m}=${fmt(m.cp, 3)}\\ \\text{kJ/(kg K)}\\quad \\Delta S_{mix}=${fmt(dS, 2)}\\ \\text{J/(mol K)}`}
      controls={
        <>
          <Choice label="Gas A" value={a} onChange={setA} options={options} />
          <Choice label="Gas B" value={b} onChange={setB} options={options} />
          <Sl
            v={v}
            set={set}
            k="y"
            label="y_A"
            name="mole fraction of gas A"
            def="Moles of gas A over all moles."
            min={0.05}
            max={0.95}
            step={0.01}
            unit=""
          />
          <Sl
            v={v}
            set={set}
            k="p"
            label="p"
            name="mixture pressure"
            def="Total pressure, the same on both sides before mixing."
            min={20}
            max={500}
            step={10}
            unit=" kPa"
          />
          <Sl
            v={v}
            set={set}
            k="T"
            label="T"
            name="temperature"
            def="Both gases are at this temperature; it sets how fast the particles move."
            min={200}
            max={1000}
            step={20}
            unit=" K"
          />
          <Btn on={clock.playing} onClick={clock.toggle}>
            {clock.playing ? 'Pause' : 'Play'}
          </Btn>
          <Note>
            {same
              ? 'The same gas on both sides: taking the partition out changes nothing, and no entropy is made.'
              : 'Each gas spreads into the whole volume as if the other were absent.'}{' '}
            The particles are a picture, not a calculation.
          </Note>
        </>
      }
    >
      <Box size={[4.1, 2.1, 2.1]} position={[0, 0, 0]} color="#8fa3c7" opacity={0.1} />
      {!free && <Box size={[0.05, 2.1, 2.1]} position={[0, 0, 0]} color="#ffffff" opacity={0.5} />}
      <Particles points={first} r={0.06} color="#5b8cff" />
      <Particles points={second} r={0.06} color="#ffb347" />
      <Label position={[-1.6, 0, 1.4]}>{A.n}</Label>
      <Label position={[1.6, 0, 1.4]}>{B.n}</Label>
    </LabSplit>
  )
}
