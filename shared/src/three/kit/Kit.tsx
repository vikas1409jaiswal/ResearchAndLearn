// Every part of the 3D kit with its code, for authors of labs. Open it at #/kit in any course.
import { useState, type ComponentType } from 'react'
import { Link } from 'react-router-dom'
import { Choice } from '../../components/Controls'
import SurfaceExample from './examples/SurfaceExample'
import SurfaceExampleCode from './examples/SurfaceExample.tsx?raw'
import FieldExample from './examples/FieldExample'
import FieldExampleCode from './examples/FieldExample.tsx?raw'
import ParticlesExample from './examples/ParticlesExample'
import ParticlesExampleCode from './examples/ParticlesExample.tsx?raw'
import BodyExample from './examples/BodyExample'
import BodyExampleCode from './examples/BodyExample.tsx?raw'
import SectionExample from './examples/SectionExample'
import SectionExampleCode from './examples/SectionExample.tsx?raw'
import DeformedExample from './examples/DeformedExample'
import DeformedExampleCode from './examples/DeformedExample.tsx?raw'
import GraphExample from './examples/GraphExample'
import GraphExampleCode from './examples/GraphExample.tsx?raw'
import CellsExample from './examples/CellsExample'
import CellsExampleCode from './examples/CellsExample.tsx?raw'
import SplitExample from './examples/SplitExample'
import SplitExampleCode from './examples/SplitExample.tsx?raw'

const EXAMPLES = {
  surface: { name: 'Surface', Example: SurfaceExample, code: SurfaceExampleCode },
  field: { name: 'VectorField, FieldLines', Example: FieldExample, code: FieldExampleCode },
  particles: { name: 'Particles, useClock', Example: ParticlesExample, code: ParticlesExampleCode },
  body: { name: 'Body', Example: BodyExample, code: BodyExampleCode },
  section: { name: 'Section', Example: SectionExample, code: SectionExampleCode },
  deformed: { name: 'Deformed', Example: DeformedExample, code: DeformedExampleCode },
  graph: { name: 'Graph3D', Example: GraphExample, code: GraphExampleCode },
  cells: { name: 'Cells', Example: CellsExample, code: CellsExampleCode },
  split: { name: 'LabSplit, Dimension', Example: SplitExample, code: SplitExampleCode },
} satisfies Record<string, { name: string; Example: ComponentType; code: string }>
type Key = keyof typeof EXAMPLES

export default function Kit() {
  const [key, setKey] = useState<Key>('surface')
  const { Example, code } = EXAMPLES[key]
  return (
    <main data-kit>
      <h1 className="title">3D lab kit</h1>
      <p className="lede">
        The parts in shared/src/three, each with one example. Z is up. Camera buttons, drawing on change and
        the message without WebGL come with every lab.
      </p>
      <p>
        <Choice
          label="Example"
          value={key}
          options={(Object.keys(EXAMPLES) as Key[]).map((k) => [k, EXAMPLES[k].name])}
          onChange={setKey}
        />
      </p>
      <Example key={key} />
      <h2>Code</h2>
      <pre>
        <code>{code}</code>
      </pre>
      <div className="pager">
        <Link to="/">
          <small>← Back</small>
          Overview
        </Link>
      </div>
    </main>
  )
}
