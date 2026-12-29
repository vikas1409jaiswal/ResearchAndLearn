import { OrbitControls } from '@react-three/drei'
import { Canvas } from '@react-three/fiber'
import { useEffect, useRef, useState, type ReactNode } from 'react'
import { Tex } from './Tex'

export interface CamSpec {
  dist?: number
  az?: number
  el?: number
  target?: [number, number, number]
}
interface LabProps {
  title: string
  sub?: string
  cam?: CamSpec
  controls: ReactNode
  /** TeX shown under the 3D view */
  readout?: string
  children: ReactNode // 3D content
  below?: ReactNode // extra DOM below (plots…)
}
const D2R = Math.PI / 180

/** Shared lab frame: header + full-screen toggle + view | controls + readout. */
export function LabShell({
  title,
  sub,
  view,
  controls,
  readout,
  below,
}: {
  title: string
  sub?: string
  view: ReactNode
  controls: ReactNode
  readout?: string
  below?: ReactNode
}) {
  const ref = useRef<HTMLDivElement>(null)
  const [expanded, setExpanded] = useState(false)
  useEffect(() => {
    const onFs = () => {
      if (!document.fullscreenElement) setExpanded(false)
    }
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setExpanded(false)
    }
    document.addEventListener('fullscreenchange', onFs)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('fullscreenchange', onFs)
      document.removeEventListener('keydown', onKey)
    }
  }, [])
  const toggle = () => {
    if (expanded) {
      if (document.fullscreenElement) void document.exitFullscreen()
      setExpanded(false)
    } else {
      setExpanded(true)
      void ref.current?.requestFullscreen?.().catch(() => {})
    }
  }
  return (
    <div ref={ref} className={'lab' + (expanded ? ' expanded' : '')}>
      <header>
        <div>{title}</div>
        <span>
          {sub}
          <button className="fs" onClick={toggle} title="Expand / collapse full screen (Esc to exit)">
            {expanded ? '✕ Exit full screen' : '⛶ Full screen'}
          </button>
        </span>
      </header>
      <div className="body">
        {view}
        <div className="ctl">{controls}</div>
      </div>
      {readout !== undefined && (
        <div className="out">
          <Tex display>{readout}</Tex>
        </div>
      )}
      {below}
    </div>
  )
}

/** 3D lab: orbit view + control panel + live readout + full-screen toggle (Z is up). */
export function Lab({ title, sub, cam, controls, readout, children, below }: LabProps) {
  const { dist = 7, az = -50, el = 24, target = [0, 0, 0.5] } = cam ?? {}
  const c = Math.cos(el * D2R)
  const position: [number, number, number] = [
    target[0] + dist * c * Math.cos(az * D2R),
    target[1] + dist * c * Math.sin(az * D2R),
    target[2] + dist * Math.sin(el * D2R),
  ]
  const view = (
    <div className="view">
      <Canvas
        camera={{ position, fov: 45, near: 0.05, far: 300, up: [0, 0, 1] }}
        dpr={[1, 2]}
        gl={{ antialias: true }}
      >
        <color attach="background" args={['#101827']} />
        <ambientLight intensity={1.5} />
        <directionalLight position={[3, -4, 6]} intensity={2.2} />
        <gridHelper args={[10, 10, '#4a5a7a', '#26324a']} rotation={[Math.PI / 2, 0, 0]} />
        <OrbitControls makeDefault target={target} enableDamping={false} maxDistance={60} minDistance={0.8} />
        {children}
      </Canvas>
      <div className="hint">drag: orbit · right-drag: pan · wheel: zoom</div>
    </div>
  )
  return <LabShell title={title} sub={sub} view={view} controls={controls} readout={readout} below={below} />
}

/** Redraws on every render, and every animation frame when `animate` is set. draw(g, width, height, seconds). */
export function Canvas2D({
  draw,
  animate = false,
  className = '',
}: {
  draw: (g: CanvasRenderingContext2D, w: number, h: number, t: number) => void
  animate?: boolean
  className?: string
}) {
  const ref = useRef<HTMLCanvasElement>(null)
  const dr = useRef(draw)
  dr.current = draw
  useEffect(() => {
    const cv = ref.current
    if (!cv) return
    let id = 0
    const t0 = performance.now()
    const paint = (now: number) => {
      const dpr = Math.min(devicePixelRatio, 2),
        W = cv.clientWidth,
        H = cv.clientHeight
      if (cv.width !== Math.round(W * dpr) || cv.height !== Math.round(H * dpr)) {
        cv.width = Math.round(W * dpr)
        cv.height = Math.round(H * dpr)
      }
      const g = cv.getContext('2d')!
      g.setTransform(dpr, 0, 0, dpr, 0, 0)
      g.clearRect(0, 0, W, H)
      dr.current(g, W, H, (now - t0) / 1000)
      if (animate) id = requestAnimationFrame(paint)
    }
    id = requestAnimationFrame(paint)
    return () => cancelAnimationFrame(id)
  })
  return <canvas ref={ref} className={className} />
}

/** 2-D lab (circuits, plots, schematics …): same frame as Lab but with a canvas view. */
export function Lab2D({
  title,
  sub,
  controls,
  readout,
  draw,
  animate,
  below,
  hint,
}: {
  title: string
  sub?: string
  controls: ReactNode
  readout?: string
  draw: (g: CanvasRenderingContext2D, w: number, h: number, t: number) => void
  animate?: boolean
  below?: ReactNode
  hint?: string
}) {
  const view = (
    <div className="view">
      <Canvas2D draw={draw} animate={animate} />
      {hint && <div className="hint">{hint}</div>}
    </div>
  )
  return <LabShell title={title} sub={sub} view={view} controls={controls} readout={readout} below={below} />
}
