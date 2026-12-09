import { OrbitControls } from '@react-three/drei'
import { Canvas } from '@react-three/fiber'
import { useEffect, useRef, useState, type ReactNode } from 'react'
import { Tex } from './Tex'

export interface CamSpec { dist?: number; az?: number; el?: number; target?: [number, number, number] }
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

/** 3D lab shell: orbit view + control panel + live readout + full-screen toggle. */
export function Lab({ title, sub, cam, controls, readout, children, below }: LabProps) {
  const { dist = 7, az = -50, el = 24, target = [0, 0, 0.5] } = cam ?? {}
  const ref = useRef<HTMLDivElement>(null)
  const [expanded, setExpanded] = useState(false)

  useEffect(() => {
    const onFs = () => { if (!document.fullscreenElement) setExpanded(false) }
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') setExpanded(false) }
    document.addEventListener('fullscreenchange', onFs)
    document.addEventListener('keydown', onKey)
    return () => { document.removeEventListener('fullscreenchange', onFs); document.removeEventListener('keydown', onKey) }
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
  const c = Math.cos(el * D2R)
  const position: [number, number, number] = [target[0] + dist * c * Math.cos(az * D2R), target[1] + dist * c * Math.sin(az * D2R), target[2] + dist * Math.sin(el * D2R)]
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
        <div className="view">
          <Canvas camera={{ position, fov: 45, near: 0.05, far: 300, up: [0, 0, 1] }} dpr={[1, 2]} gl={{ antialias: true }}>
            <color attach="background" args={['#101827']} />
            <ambientLight intensity={1.5} />
            <directionalLight position={[3, -4, 6]} intensity={2.2} />
            <gridHelper args={[10, 10, '#4a5a7a', '#26324a']} rotation={[Math.PI / 2, 0, 0]} />
            <OrbitControls makeDefault target={target} enableDamping={false} maxDistance={60} minDistance={0.8} />
            {children}
          </Canvas>
          <div className="hint">drag: orbit · right-drag: pan · wheel: zoom</div>
        </div>
        <div className="ctl">{controls}</div>
      </div>
      {readout !== undefined && <div className="out"><Tex display>{readout}</Tex></div>}
      {below}
    </div>
  )
}
