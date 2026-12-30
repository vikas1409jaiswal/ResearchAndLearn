import { lazy, Suspense, useEffect, useId, useRef, useState, type ReactNode } from 'react'
import type { CamSpec } from '../three/math/camera'
import { reducedMotion } from '../three/useClock'
import { LabBoundary } from './LabBoundary'
import { Tex } from './Tex'

// three.js comes with the 3D view: a 2D lab never asks for it
const SceneView = lazy(() => import('../three/Scene').then((m) => ({ default: m.SceneView })))
const loading3d = (
  <div className="view">
    <p className="nogl">Loading lab…</p>
  </div>
)

export type { CamSpec }
interface LabProps {
  /** What the lab shows, for a screen reader; made from its title and controls when not given */
  description?: string
  title: string
  sub?: string
  cam?: CamSpec
  controls: ReactNode
  /** TeX shown under the 3D view */
  readout?: string
  children: ReactNode // 3D content
  below?: ReactNode // extra DOM below (plots…)
  /** Text over the 3D view, such as a colour bar */
  overlay?: ReactNode
  /** The floor grid at z = 0 */
  grid?: boolean
}

/** Shared lab frame: header + full-screen toggle + view | controls + readout. */
export function LabShell({
  title,
  sub,
  view,
  controls,
  readout,
  below,
  two,
  description,
}: {
  /** What the lab shows, for a screen reader; made from its title and controls when not given */
  description?: string
  /** Two views side by side: the controls go below them */
  two?: boolean
  title: string
  sub?: string
  view: ReactNode
  controls: ReactNode
  readout?: string
  below?: ReactNode
}) {
  const ref = useRef<HTMLDivElement>(null)
  const [expanded, setExpanded] = useState(false)
  const describedBy = useId()
  const [described, setDescribed] = useState('')
  // Controls appear and change with the lab's state, and a 3D or 2D view may load later
  useEffect(() => {
    const lab = ref.current
    if (!lab) return
    const update = () => {
      for (const canvas of lab.querySelectorAll('canvas:not([role])')) {
        canvas.setAttribute('role', 'img')
        canvas.setAttribute('aria-label', `Picture: ${title}`)
      }
      const names = [...lab.querySelectorAll('.ctl input, .ctl select')]
        .map((c) => c.getAttribute('aria-label') ?? c.closest('label')?.textContent?.trim())
        .filter(Boolean)
      // Setting the same text again draws nothing
      setDescribed(
        description ??
          [`${title}.`, sub && `${sub}.`, names.length && `Controls: ${[...new Set(names)].join(', ')}.`]
            .filter(Boolean)
            .join(' '),
      )
    }
    update()
    const observer = new MutationObserver(update)
    observer.observe(lab, { childList: true, subtree: true, attributeFilter: ['aria-label'] })
    return () => observer.disconnect()
  }, [title, sub, description])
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
    <div
      ref={ref}
      role="group"
      aria-label={`Lab: ${title}`}
      aria-describedby={describedBy}
      className={'lab' + (two ? ' two' : '') + (expanded ? ' expanded' : '')}
    >
      <p className="sr" id={describedBy}>
        {described}
      </p>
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
export function Lab({
  title,
  sub,
  cam,
  controls,
  readout,
  children,
  below,
  overlay,
  grid,
  description,
}: LabProps) {
  const view = (
    <LabBoundary className="view">
      <LabBoundary className="view">
        <Suspense fallback={loading3d}>
          <SceneView cam={cam} overlay={overlay} grid={grid}>
            {children}
          </SceneView>
        </Suspense>
      </LabBoundary>
    </LabBoundary>
  )
  return (
    <LabShell
      title={title}
      sub={sub}
      view={view}
      controls={controls}
      readout={readout}
      below={below}
      description={description}
    />
  )
}

/** A 3D view beside a 2D plot of the same state. On a narrow screen the plot goes under the view. */
export function LabSplit({
  draw,
  animate,
  title,
  sub,
  cam,
  controls,
  readout,
  children,
  below,
  overlay,
  grid,
  description,
}: LabProps & {
  draw: (g: CanvasRenderingContext2D, w: number, h: number, t: number) => void
  animate?: boolean
}) {
  const view = (
    <div className="split">
      <Suspense fallback={loading3d}>
        <SceneView cam={cam} overlay={overlay} grid={grid}>
          {children}
        </SceneView>
      </Suspense>
      <div className="view">
        <Canvas2D draw={draw} animate={animate} />
      </div>
    </div>
  )
  return (
    <LabShell
      two
      title={title}
      sub={sub}
      view={view}
      controls={controls}
      readout={readout}
      below={below}
      description={description}
    />
  )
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
  // With reduced motion an animation shows its first moment until the student presses play
  const [allowed, setAllowed] = useState(() => !reducedMotion())
  // Starting the lab's own Run button asks for motion too
  const wasAnimating = useRef(animate)
  useEffect(() => {
    if (animate && !wasAnimating.current) setAllowed(true)
    wasAnimating.current = animate
  }, [animate])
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
      dr.current(g, W, H, allowed ? (now - t0) / 1000 : 0)
      if (animate && allowed) id = requestAnimationFrame(paint)
    }
    id = requestAnimationFrame(paint)
    return () => cancelAnimationFrame(id)
  })
  return (
    <>
      <canvas ref={ref} className={className} />
      {animate && !allowed && (
        <button className="play" onClick={() => setAllowed(true)}>
          ▶ Play
        </button>
      )}
    </>
  )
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
  description,
}: {
  description?: string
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
  return (
    <LabShell
      title={title}
      sub={sub}
      view={view}
      controls={controls}
      readout={readout}
      below={below}
      description={description}
    />
  )
}
