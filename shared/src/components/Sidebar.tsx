import { NavLink } from 'react-router-dom'
import { pagePath, type CourseConfig } from '../course'

/** Course menu. On a small screen it is shown only while `open`. */
export function Sidebar({ cfg, open, close }: { cfg: CourseConfig; open: boolean; close: () => void }) {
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
              to={pagePath(p.id)}
              end
              onClick={close}
              className={({ isActive }) => (isActive ? 'cur' : '')}
            >
              {cfg.numbered && p.id.length === 2 && `${p.id} · `}
              {p.title}
              {p.sub && <small>{p.sub}</small>}
            </NavLink>
          ))}
        </div>
      ))}
    </nav>
  )
}
