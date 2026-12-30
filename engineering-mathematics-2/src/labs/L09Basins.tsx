import { Choice, Note, Sl } from '@shared/components/Controls'
import { Lab } from '@shared/components/Lab'
import { colorMap } from '@shared/three/math/color'
import { Path, Pt, type Vec3 } from '@shared/three/parts/basic'
import { Label } from '@shared/three/parts/text'
import { fmt, useVals } from '@shared/vals'
import { newtonComplex, newtonPath, POLYNOMIALS, type Poly } from '../lib/roots'
import { ColorSurface } from './ColorSurface'

const HEIGHT = 0.05 // scene units per step
const SIZE = 2

export default function L09Basins() {
  const [v, set] = useVals({ poly: 'cube' as Poly, x: -0.6, y: 0.4, max: 20 })
  const p = POLYNOMIALS[v.poly]
  const run = (x: number, y: number) => newtonComplex(p, [x, y], v.max)
  const steps = (x: number, y: number) => HEIGHT * run(x, y).steps
  // One shade for each direction of the root reached; black where there is none
  const colour = (x: number, y: number): [number, number, number] => {
    const r = run(x, y)
    if (!r.converged) return [0.05, 0.05, 0.05]
    const turn = (Math.atan2(r.end[1], r.end[0]) / (2 * Math.PI) + 1) % 1
    return colorMap(0.15 + 0.8 * turn)
  }
  const chosen = run(v.x, v.y)
  const lift = HEIGHT * v.max + 0.2
  // Iterates outside the square are not drawn, and the line breaks there
  const pieces: Vec3[][] = [[]]
  for (const [a, b] of newtonPath(p, [v.x, v.y], v.max))
    if (Math.abs(a) <= SIZE && Math.abs(b) <= SIZE) pieces[pieces.length - 1].push([a, b, lift])
    else if (pieces[pieces.length - 1].length) pieces.push([])
  return (
    <Lab
      title="Newton's method in the complex plane"
      sub="height is the number of steps, colour the root reached"
      cam={{ az: -90, el: 60, dist: 8.5, target: [0, 0, 0.4] }}
      readout={
        chosen.converged
          ? `\\text{from }(${fmt(v.x)},${fmt(v.y)})\\text{: the root }(${fmt(chosen.end[0])},${fmt(chosen.end[1])})\\text{ after ${chosen.steps} steps}`
          : `\\text{no root reached in ${v.max} steps}`
      }
      controls={
        <>
          <Choice
            label="Polynomial"
            value={v.poly}
            options={[
              ['cube', 'z³ − 1'],
              ['fourth', 'z⁴ − 1'],
              ['trap', 'z³ − 2z + 2 (has a cycle)'],
            ]}
            onChange={(poly) => set('poly', poly)}
          />
          <Sl
            v={v}
            set={set}
            k="x"
            label="x"
            name="starting point, real part"
            def="Where Newton's method starts."
            min={-2}
            max={2}
            step={0.05}
          />
          <Sl
            v={v}
            set={set}
            k="y"
            label="y"
            name="starting point, imaginary part"
            def="The other coordinate of the start."
            min={-2}
            max={2}
            step={0.05}
          />
          <Sl
            v={v}
            set={set}
            k="max"
            label="K"
            name="most steps allowed"
            def="A start that has not converged after this many steps is drawn black."
            min={4}
            max={30}
            step={1}
          />
          <Note>
            Flat places converge quickly. The white line, drawn above the surface, joins the iterates from
            your starting point.
          </Note>
        </>
      }
    >
      <ColorSurface
        id={`${v.poly} ${v.max}`}
        height={steps}
        color={colour}
        x={[-SIZE, SIZE]}
        y={[-SIZE, SIZE]}
        n={120}
      />
      {pieces.map((piece, i) => (
        <Path key={i} points={piece} width={2} />
      ))}
      {pieces.flat().map((q, i) => (
        <Pt key={i} p={q} r={0.03} />
      ))}
      <Pt p={[v.x, v.y, lift]} r={0.08} color="#ff5560" />
      <Label position={[SIZE + 0.3, 0, 0]}>Re z</Label>
      <Label position={[0, SIZE + 0.3, 0]}>Im z</Label>
    </Lab>
  )
}
