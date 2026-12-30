import { OrbitControls } from '@react-three/drei'
import { Canvas, useThree } from '@react-three/fiber'
import { useEffect, useRef, useState, type ReactNode, type RefObject } from 'react'
import { Object3D } from 'three'
import { cameraPosition, DEFAULT_CAM, VIEWS, type CamSpec, type ViewName } from './math/camera.ts'

// Z is up in every lab
Object3D.DEFAULT_UP.set(0, 0, 1)

/** What a test can ask of a 3D canvas: draw now, and how much it has drawn and holds. */
export interface SceneCanvas extends HTMLCanvasElement {
  draw: () => void
  stats: () => { frames: number; geometries: number }
}

let supported: boolean | undefined
/** Whether this browser can draw 3D at all. */
function hasWebGL(): boolean {
  if (supported === undefined) {
    const gl = document.createElement('canvas').getContext('webgl2')
    supported = !!gl
    gl?.getExtension('WEBGL_lose_context')?.loseContext()
  }
  return supported
}

/** Whether the element is on screen, in a tab that is shown. */
function useOnScreen(ref: RefObject<HTMLElement | null>): boolean {
  const [shown, setShown] = useState(true)
  useEffect(() => {
    let inView = true
    const update = () => setShown(inView && !document.hidden)
    const observer = new IntersectionObserver(([entry]) => {
      inView = entry.isIntersecting
      update()
    })
    if (ref.current) observer.observe(ref.current)
    document.addEventListener('visibilitychange', update)
    return () => {
      observer.disconnect()
      document.removeEventListener('visibilitychange', update)
    }
  }, [ref])
  return shown
}

/** Draws again after every change of the lab: a part may move something without the renderer noticing. */
function Redraw() {
  const invalidate = useThree((s) => s.invalidate)
  useEffect(() => invalidate())
  return null
}

function Hooks({ onLost }: { onLost: (lost: boolean) => void }) {
  const gl = useThree((s) => s.gl)
  const scene = useThree((s) => s.scene)
  const camera = useThree((s) => s.camera)
  const invalidate = useThree((s) => s.invalidate)
  useEffect(() => {
    const canvas = gl.domElement as SceneCanvas
    canvas.draw = () => gl.render(scene, camera)
    canvas.stats = () => ({ frames: gl.info.render.frame, geometries: gl.info.memory.geometries })
    const lost = (event: Event) => {
      event.preventDefault()
      onLost(true)
    }
    const restored = () => {
      onLost(false)
      invalidate()
    }
    canvas.addEventListener('webglcontextlost', lost)
    canvas.addEventListener('webglcontextrestored', restored)
    return () => {
      canvas.removeEventListener('webglcontextlost', lost)
      canvas.removeEventListener('webglcontextrestored', restored)
    }
  }, [gl, scene, camera, invalidate, onLost])
  return null
}

interface Command {
  view: ViewName
  /** Counts the clicks, so that the same view can be chosen again */
  n: number
}

/** Moves the camera when a view button is pressed. */
function CameraRig({ command, cam }: { command: Command; cam: Required<CamSpec> }) {
  const camera = useThree((s) => s.camera)
  const controls = useThree((s) => s.controls) as unknown as {
    target: { set: (...p: number[]) => void }
    update: () => void
  } | null
  const invalidate = useThree((s) => s.invalidate)
  const done = useRef(0)
  useEffect(() => {
    if (command.n === done.current || !controls) return
    done.current = command.n
    const view = command.view === 'reset' ? cam : { ...cam, ...VIEWS[command.view] }
    camera.position.set(...cameraPosition(view))
    controls.target.set(...view.target)
    controls.update()
    invalidate()
  })
  return null
}

const BUTTONS: [ViewName, string][] = [
  ['front', 'Front'],
  ['side', 'Side'],
  ['top', 'Top'],
  ['iso', 'Iso'],
  ['reset', 'Reset'],
]

export interface SceneProps {
  cam?: CamSpec
  /** Text over the view, such as a colour bar */
  overlay?: ReactNode
  /** 3D content */
  children: ReactNode
  /** The floor grid at z = 0 */
  grid?: boolean
}

/** The 3D view of a lab: orbit, view buttons, Z up. It draws only when something changes and it is on screen. */
export function SceneView({ cam, overlay, grid = true, children }: SceneProps) {
  const full = { ...DEFAULT_CAM, ...cam }
  const ref = useRef<HTMLDivElement>(null)
  const shown = useOnScreen(ref)
  const [lost, setLost] = useState(false)
  const [command, setCommand] = useState<Command>({ view: 'reset', n: 0 })
  if (!hasWebGL())
    return (
      <div className="view">
        <p className="nogl">
          The 3D view needs WebGL, which this browser does not offer. The controls and numbers still work.
        </p>
      </div>
    )
  return (
    <div className="view" ref={ref}>
      <Canvas
        frameloop={shown ? 'demand' : 'never'}
        camera={{ position: cameraPosition(full), fov: 45, near: 0.05, far: 300, up: [0, 0, 1] }}
        dpr={[1, 2]}
        gl={{ antialias: true }}
      >
        <color attach="background" args={['#101827']} />
        <ambientLight intensity={1.5} />
        <directionalLight position={[3, -4, 6]} intensity={2.2} />
        {grid && <gridHelper args={[10, 10, '#4a5a7a', '#26324a']} rotation={[Math.PI / 2, 0, 0]} />}
        <OrbitControls
          makeDefault
          target={full.target}
          enableDamping={false}
          maxDistance={60}
          minDistance={0.8}
        />
        <CameraRig command={command} cam={full} />
        <Hooks onLost={setLost} />
        <Redraw />
        {children}
      </Canvas>
      <div className="cams">
        {BUTTONS.map(([view, name]) => (
          <button key={view} onClick={() => setCommand((c) => ({ view, n: c.n + 1 }))}>
            {name}
          </button>
        ))}
      </div>
      {overlay}
      {lost && <p className="nogl">The 3D view stopped. It returns when the graphics system does.</p>}
      <div className="hint">drag: orbit · right-drag: pan · wheel: zoom</div>
    </div>
  )
}
