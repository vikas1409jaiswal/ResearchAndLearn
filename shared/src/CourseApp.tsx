import { lazy, Suspense, useEffect, useState, type ComponentType } from 'react'
import { HashRouter, Link, NavLink, Route, Routes, useParams } from 'react-router-dom'
import { Prose } from './components/Prose'

export interface Page {
  id: string
  title: string
  sub?: string
}
export interface Group {
  name: string
  pages: Page[]
}
export interface CourseConfig {
  title: string
  subtitle: string
  groups: Group[]
  /** id -> lab component (pages without one show only their text) */
  labs: Record<string, ComponentType>
  /** import.meta.glob('./content/*.html', { query: '?raw', import: 'default', eager: true }) */
  content: Record<string, string>
}
export { lazy }

export function CourseApp({ cfg }: { cfg: CourseConfig }) {
  const flat = cfg.groups.flatMap((g) => g.pages)
  const text = (id: string, part: 0 | 1) => cfg.content[`./content/${id}.${part}.html`] ?? ''
  const path = (id: string) => (id === 'home' ? '/' : '/' + id)

  function Lesson() {
    const { id = 'home' } = useParams()
    const Labc = cfg.labs[id]
    const i = flat.findIndex((p) => p.id === id)
    useEffect(() => {
      window.scrollTo(0, 0)
    }, [id])
    if (i < 0)
      return (
        <main>
          <p>Page not found.</p>
        </main>
      )
    const prev = flat[i - 1],
      next = flat[i + 1]
    return (
      <main key={id}>
        <Prose html={text(id, 0)} />
        {Labc && (
          <Suspense
            fallback={
              <div className="lab">
                <header>Loading lab…</header>
              </div>
            }
          >
            <Labc />
          </Suspense>
        )}
        <Prose html={text(id, 1)} />
        <div className="pager">
          {prev ? (
            <Link to={path(prev.id)}>
              <small>← Previous</small>
              {prev.title}
            </Link>
          ) : (
            <span />
          )}
          {next ? (
            <Link to={path(next.id)}>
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
  function Sidebar({ close }: { close: () => void }) {
    const [open] = useState(false)
    return (
      <nav id="side" className={open ? 'open' : ''}>
        <h1>{cfg.title}</h1>
        <div className="sub">{cfg.subtitle}</div>
        <a href="../" style={{ fontSize: 12.5, display: 'block', margin: '4px 0 8px' }}>
          ← All courses
        </a>
        {cfg.groups.map((g) => (
          <div key={g.name}>
            <h4>{g.name}</h4>
            {g.pages.map((p) => (
              <NavLink
                key={p.id}
                to={path(p.id)}
                end
                onClick={close}
                className={({ isActive }) => (isActive ? 'cur' : '')}
              >
                {p.title}
                {p.sub && <small>{p.sub}</small>}
              </NavLink>
            ))}
          </div>
        ))}
      </nav>
    )
  }
  return <Shell Sidebar={Sidebar} Lesson={Lesson} />
}

function Shell({
  Sidebar,
  Lesson,
}: {
  Sidebar: ComponentType<{ close: () => void }>
  Lesson: ComponentType
}) {
  const [open, setOpen] = useState(false)
  return (
    <HashRouter>
      <button id="menu" onClick={() => setOpen(!open)}>
        ☰ Menu
      </button>
      <div className={open ? 'open' : ''}>
        <Sidebar close={() => setOpen(false)} />
        <Routes>
          <Route path="/" element={<Lesson />} />
          <Route path="/:id" element={<Lesson />} />
        </Routes>
      </div>
    </HashRouter>
  )
}
