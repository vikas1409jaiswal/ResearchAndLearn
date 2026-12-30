import { Choice, Note, Sl } from '@shared/components/Controls'
import { Lab } from '@shared/components/Lab'
import { Axes, Path, Pt, type Vec3 } from '@shared/three/parts/basic'
import { Label } from '@shared/three/parts/text'
import { fmt, useVals } from '@shared/vals'
import { coupled, iterate, radius, type Method } from '../lib/iterative'

const SOLUTION = [1, 1, 1]
const REACH = 3.5 // iterates further out than this are not drawn

export default function L11Iterates() {
  const [v, set] = useVals({ method: 'jacobi' as Method, c: 0.4, steps: 8 })
  const A = coupled(v.c)
  const b = A.map((row) => row.reduce((sum, a, j) => sum + a * SOLUTION[j], 0))
  const all = iterate(A, b, [-1.5, 1.5, -1], v.method, v.steps)
  const rho = radius(A, v.method)
  const last = all[all.length - 1]
  const error = Math.hypot(...last.map((x, i) => x - SOLUTION[i]))
  const inside = (p: number[]) => p.every((x) => Math.abs(x) <= REACH)
  const stop = all.findIndex((p) => !inside(p))
  const shown = (stop < 0 ? all : all.slice(0, stop)) as Vec3[]
  return (
    <Lab
      title="Iterates on their way to the solution"
      sub="1 on the diagonal of A, c everywhere else; the solution is (1, 1, 1)"
      cam={{ az: -55, el: 25, dist: 11, target: [0, 0, 0.3] }}
      readout={`\\rho=${fmt(rho, 3)}\\qquad |x_{${v.steps}}-x|=${fmt(error, 4)}\\qquad \\text{${rho < 1 ? 'converges' : 'diverges'}}`}
      controls={
        <>
          <Choice
            label="Method"
            value={v.method}
            options={[
              ['jacobi', 'Jacobi'],
              ['seidel', 'Gauss–Seidel'],
            ]}
            onChange={(m) => set('method', m)}
          />
          <Sl
            v={v}
            set={set}
            k="c"
            label="c"
            name="coupling between the equations"
            def="The entries off the diagonal. Jacobi fails above a half, Gauss–Seidel does not for c below 1."
            min={-0.45}
            max={0.9}
            step={0.05}
          />
          <Sl
            v={v}
            set={set}
            k="steps"
            label="k"
            name="number of sweeps"
            def="How many times all three equations have been used."
            min={0}
            max={30}
            step={1}
          />
          <Note>
            White: the path of the iterates from the red start. Yellow: the solution. Iterates that leave the
            box are not drawn.
          </Note>
        </>
      }
    >
      <Path points={shown} width={2.5} />
      {shown.map((p, i) => (
        <Pt key={i} p={p} r={i === 0 ? 0.11 : 0.06} color={i === 0 ? '#ff5560' : '#8ea2c8'} />
      ))}
      <Pt p={[1, 1, 1]} r={0.13} color="#ffd166" />
      <Label position={[1, 1, 1.35]}>solution</Label>
      <Axes len={2.2} th={0.015} />
    </Lab>
  )
}
