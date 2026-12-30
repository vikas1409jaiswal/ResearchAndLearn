import { useMemo, useState } from 'react'
import * as THREE from 'three'
import { Choice, Note, Sl } from '@shared/components/Controls'
import { LabSplit } from '@shared/components/Lab'
import { C, plotBox, text } from '@shared/draw'
import { Arrow, Box, Label, Path, Pt } from '@shared/three/parts/basic'
import type { Vec3 } from '@shared/three/math/vec'
import { useDispose } from '@shared/three/useDispose'
import { fmt, lin, useVals } from '@shared/vals'
import { eulerLoad, K, modeShape, secantStress, type Ends } from '../lib/failure.ts'

const E = 200e3,
  SY = 250
const NAMES: Record<Ends, string> = {
  pp: 'Pinned–pinned',
  fp: 'Fixed–pinned',
  ff: 'Fixed–fixed',
  fc: 'Fixed–free',
}

export default function L03Column() {
  const [ends, setEnds] = useState<Ends>('pp')
  const [v, set] = useVals({ L: 2, d: 40, e: 2, amp: 0.4 })
  const I = (Math.PI * v.d ** 4) / 64,
    A = (Math.PI * v.d * v.d) / 4,
    r = v.d / 4,
    Le = K[ends] * v.L * 1000
  const Pcr = eulerLoad(E, I, v.L * 1000, ends) / 1000,
    Py = (SY * A) / 1000
  // Load at which the greatest stress of a slightly off-centre column reaches yield, found by halving
  const column = { A, r, c: v.d / 2, e: v.e, Le, E }
  let lo = 0,
    hi = Math.min(Pcr, Py) * 1000
  for (let i = 0; i < 50; i++) {
    const mid = (lo + hi) / 2
    if (secantStress(mid, column) > SY) hi = mid
    else lo = mid
  }
  const Ps = lo / 1000
  const H = 3.2
  const x = (s: number) => v.amp * modeShape(ends, s)
  const geometry = useMemo(() => {
    const points = lin(0, 1, 60).map((s) => new THREE.Vector3(v.amp * modeShape(ends, s), 0, (s - 0.5) * H))
    return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points), 120, 0.03 + v.d / 1000, 16)
  }, [ends, v.amp, v.d])
  useDispose(geometry)

  const draw = (g: CanvasRenderingContext2D, W: number, Hh: number) => {
    g.fillStyle = C.bg
    g.fillRect(0, 0, W, Hh)
    const slender = lin(20, 300, 140),
      euler = slender.map((l) => Math.min((Math.PI ** 2 * E) / (l * l), 2 * SY))
    const { X, Y } = plotBox(
      g,
      { x: 58, y: 24, w: W - 80, h: Hh - 80 },
      [
        { x: slender, y: euler, color: C.blue, label: 'Euler' },
        { x: [20, 300], y: [SY, SY], color: C.orange, label: 'yield' },
      ],
      { xr: [20, 300], yr: [0, 1.6 * SY], xlabel: 'slenderness KL/r', ylabel: 'mean stress P/A (MPa)' },
    )
    const lambda = Le / r
    if (lambda < 20 || lambda > 300) {
      text(g, 'this column is off the chart', 70, 60, C.red, 12)
      return
    }
    g.fillStyle = C.red
    g.beginPath()
    g.arc(X(lambda), Y(Math.min(1.6 * SY, (Pcr * 1000) / A)), 6, 0, 2 * Math.PI)
    g.fill()
    g.fillStyle = C.green
    g.beginPath()
    g.arc(X(lambda), Y((Ps * 1000) / A), 5, 0, 2 * Math.PI)
    g.fill()
    text(g, 'green: first yield with eccentricity e', 70, Hh - 92, C.green, 12)
  }
  const foot: Vec3 = [0, 0, -H / 2],
    head: Vec3 = [x(1), 0, H / 2]
  return (
    <LabSplit
      title="Column buckling — the first mode for each end condition"
      sub="steel, solid round, E = 200 GPa, yield 250 MPa"
      cam={{ dist: 9.5, az: -90, el: 6, target: [0, 0, 0] }}
      grid={false}
      draw={draw}
      readout={`K=${fmt(K[ends], 3)}\\quad \\lambda=${fmt(Le / r, 0)}\\quad P_{cr}=${fmt(Pcr, 1)}\\ \\text{kN}\\quad P_{yield}=${fmt(Py, 0)}\\ \\text{kN}\\quad P_{first\\,yield}(e)=${fmt(Ps, 1)}\\ \\text{kN}\\quad \\text{${Pcr < Py ? 'slender' : 'stocky'}}`}
      controls={
        <>
          <Choice
            label="End conditions"
            value={ends}
            options={(Object.keys(NAMES) as Ends[]).map((k) => [k, NAMES[k]] as [Ends, string])}
            onChange={setEnds}
          />
          <Sl
            v={v}
            set={set}
            k="L"
            label="L"
            name="length"
            def="Actual length between the ends."
            min={0.3}
            max={5}
            step={0.1}
            unit=" m"
          />
          <Sl
            v={v}
            set={set}
            k="d"
            label="d"
            name="diameter"
            def="The second moment of area grows with the fourth power of d."
            min={15}
            max={100}
            step={1}
            unit=" mm"
          />
          <Sl
            v={v}
            set={set}
            k="e"
            label="e"
            name="eccentricity"
            def="Distance of the load line from the column's axis, used by the secant formula."
            min={0}
            max={20}
            step={0.5}
            unit=" mm"
          />
          <Sl
            v={v}
            set={set}
            k="amp"
            label="\delta"
            name="drawn amplitude"
            def="The buckled shape has no definite size; this only sets how large it is drawn."
            min={0}
            max={0.8}
            step={0.05}
          />
          <Note>
            The dashed line is the straight column. The yellow dots are the points of zero moment; the
            distance between them in the buckled shape (or its mirror image) is the effective length KL. The
            secant figure is exact for pinned and fixed–free columns, and only a design approximation for the
            other two.
          </Note>
        </>
      }
    >
      <mesh geometry={geometry}>
        <meshLambertMaterial color="#8fa3c7" />
      </mesh>
      <Path points={[foot, [0, 0, H / 2]]} color="#ffffff" dashed />
      {ends === 'pp' ? (
        <Pt p={foot} r={0.1} color="#f0b429" />
      ) : (
        <Box size={[0.9, 0.5, 0.18]} color="#5b8cff" position={[0, 0, -H / 2 - 0.09]} />
      )}
      {ends === 'pp' || ends === 'fp' ? (
        <Pt p={head} r={0.1} color="#f0b429" />
      ) : ends === 'ff' ? (
        <Box size={[0.9, 0.5, 0.18]} color="#5b8cff" position={[0, 0, H / 2 + 0.09]} />
      ) : null}
      {ends === 'fc' && <Pt p={head} r={0.1} color="#f0b429" />}
      {ends === 'ff' &&
        [0.25, 0.75].map((s) => <Pt key={s} p={[x(s), 0, (s - 0.5) * H]} r={0.08} color="#f0b429" />)}
      {ends === 'fp' && <Pt p={[x(1 - K.fp), 0, (0.5 - K.fp) * H]} r={0.08} color="#f0b429" />}
      <group position={[head[0], 0, H / 2 + 0.9]}>
        <Arrow dir={[0, 0, -1]} len={0.65} color="#ffb347" th={0.035} head={0.2} />
        <Label position={[0, 0, 0.2]}>P</Label>
      </group>
      <Label position={[-1.3, 0, -H / 2 - 0.35]}>{NAMES[ends]}</Label>
    </LabSplit>
  )
}
