import { lazy, Suspense, useEffect, useState, type ComponentType } from 'react'
import { HashRouter, NavLink, Route, Routes, useParams, Link } from 'react-router-dom'
import { Prose } from './components/Prose'
import { content, FLAT, GROUPS } from './lessons'

const labs: Record<string, ComponentType> = {
  home: lazy(() => import('./labs/Hero')),
  notation: lazy(() => import('./labs/NotationGen')),
  '01': lazy(() => import('./labs/L01Anatomy')),
  '02': lazy(() => import('./labs/L02Workspace')),
  '02b': lazy(() => import('./labs/L02bWorkspaceGallery')),
  '03': lazy(() => import('./labs/L03Encoder')),
  '04': lazy(() => import('./labs/L04Frames')),
  '05': lazy(() => import('./labs/L05Transform')),
  '06': lazy(() => import('./labs/L06Rotations')),
  '07': lazy(() => import('./labs/L07CylSph')),
  '08': lazy(() => import('./labs/L08Rpy')),
  '09': lazy(() => import('./labs/L09Dh')),
  '10': lazy(() => import('./labs/L10Fk')),
  '11': lazy(() => import('./labs/L11Spatial')),
  '12': lazy(() => import('./labs/L12Ik')),
  '13': lazy(() => import('./labs/L13Jacobian')),
  '14': lazy(() => import('./labs/L14Trajectory')),
  '15': lazy(() => import('./labs/L15Dynamics')),
  '16': lazy(() => import('./labs/L16Playground')),
  '17': lazy(() => import('./labs/L17PoseMatch')),
  '18': lazy(() => import('./labs/L18IkChallenge')),
  '19': lazy(() => import('./labs/L19DhDetective')),
  '20': lazy(() => import('./labs/L20Singularity')),
  '21': lazy(() => import('./labs/L21RotationPredictor')),
  '22': lazy(() => import('./labs/L22Quiz')),
  '23': lazy(() => import('./labs/L23Quaternions')),
  '24': lazy(() => import('./labs/L24Statics')),
  '25': lazy(() => import('./labs/L25Redundancy')),
  '26': lazy(() => import('./labs/L26PathPlanning')),
  '27': lazy(() => import('./labs/L27Camera')),
  '28': lazy(() => import('./labs/L28MobileRobot')),
  '29': lazy(() => import('./labs/L29JointServo')),
  '30': lazy(() => import('./labs/L30InverseDynamics')),
  '31': lazy(() => import('./labs/L31ViaPoints')),
  '32': lazy(() => import('./labs/L32WristIK')),
  '33': lazy(() => import('./labs/L33GearRatio')),
  '34': lazy(() => import('./labs/L34ComputedTorque')),
  '35': lazy(() => import('./labs/L35ForceControl')),
  '36': lazy(() => import('./labs/L36VelocityProp')),
  '37': lazy(() => import('./labs/L37MassMatrix')),
  '38': lazy(() => import('./labs/L38Program')),
  progress: lazy(() => import('./labs/Progress')),
}

function Lesson() {
  const { id = 'home' } = useParams()
  const Labc = labs[id]
  const i = FLAT.findIndex((p) => p.id === id)
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [id])
  if (!Labc) return <p>Page not found.</p>
  const prev = FLAT[i - 1],
    next = FLAT[i + 1]
  return (
    <main key={id}>
      <Prose html={content(id, 0)} />
      <Suspense
        fallback={
          <div className="lab">
            <header>Loading 3D lab…</header>
          </div>
        }
      >
        <Labc />
      </Suspense>
      <Prose html={content(id, 1)} />
      <div className="pager">
        {prev ? (
          <Link to={prev.id === 'home' ? '/' : '/' + prev.id}>
            <small>← Previous</small>
            {prev.title}
          </Link>
        ) : (
          <span />
        )}
        {next ? (
          <Link to={'/' + next.id}>
            <small>Next →</small>
            {next.title}
          </Link>
        ) : (
          <span />
        )}
      </div>
    </main>
  )
}

function Sidebar({ open, close }: { open: boolean; close: () => void }) {
  return (
    <nav id="side" className={open ? 'open' : ''}>
      <h1>Robotics Lab Notes</h1>
      <div className="sub">NPTEL · IIT Kharagpur · Robotics</div>
      <a href="../" style={{ fontSize: 12.5, display: 'block', margin: '4px 0 8px' }}>
        ← All courses
      </a>
      {GROUPS.map((g) => (
        <div key={g.name}>
          <h4>{g.name}</h4>
          {g.pages.map((p) => (
            <NavLink
              key={p.id}
              to={p.id === 'home' ? '/' : '/' + p.id}
              end
              onClick={close}
              className={({ isActive }) => (isActive ? 'cur' : '')}
            >
              {p.id.length === 2 ? p.id + ' · ' : ''}
              {p.title}
              {p.sub && <small>{p.sub}</small>}
            </NavLink>
          ))}
        </div>
      ))}
    </nav>
  )
}

export default function App() {
  const [open, setOpen] = useState(false)
  return (
    <HashRouter>
      <button id="menu" onClick={() => setOpen(!open)}>
        ☰ Menu
      </button>
      <div className={open ? 'open' : ''}>
        <Sidebar open={open} close={() => setOpen(false)} />
        <Routes>
          <Route path="/" element={<Lesson />} />
          <Route path="/:id" element={<Lesson />} />
        </Routes>
      </div>
    </HashRouter>
  )
}
