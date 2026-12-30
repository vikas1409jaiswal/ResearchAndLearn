import { Lab } from '../../../components/Lab'
import { ClockControls } from '../../ClockControls'
import { treeLayout } from '../../math/layout.ts'
import { Graph3D } from '../../parts/Graph3D'
import { useClock } from '../../useClock.ts'

const parents = [-1, 0, 0, 1, 1, 2, 2]
const places = treeLayout(parents, 1.2, 1.3)

export default function GraphExample() {
  const clock = useClock(3)
  const step = Math.min(1, Math.floor(clock.t))
  return (
    <Lab
      title="Graph3D: a message passed down a tree"
      grid={false}
      cam={{ az: -90, el: 8, target: [0, 0, -1.3], dist: 9 }}
      controls={<ClockControls clock={clock} />}
    >
      <Graph3D
        nodes={places.map((at, i) => ({
          id: 'n' + i,
          at,
          state: i === 0 ? 'root' : undefined,
          color: i === 0 ? '#f0b429' : undefined,
        }))}
        links={parents.flatMap((p, i): [string, string][] => (p < 0 ? [] : [['n' + p, 'n' + i]]))}
        messages={parents.flatMap((p, i) =>
          p >= 0 && (p === 0) === (step === 0) && clock.t < 2
            ? [{ from: 'n' + p, to: 'n' + i, t: clock.t - step }]
            : [],
        )}
      />
    </Lab>
  )
}
