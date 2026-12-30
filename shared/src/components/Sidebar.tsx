import { NavLink } from 'react-router-dom'
import { courseFacts } from '../catalogue'
import { lessonNumbers, numberedTitle, pagePath, type CourseConfig } from '../course'
import { ThemeSelect } from './ThemeSelect'

/** Course menu. On a small screen it is shown only while `open`. */
export function Sidebar({ cfg, open, close }: { cfg: CourseConfig; open: boolean; close: () => void }) {
  const { title, subtitle } = courseFacts(cfg.slug)
  const numbers = lessonNumbers(cfg.groups)
  return (
    <nav id="side" aria-label="Course" className={open ? 'open' : ''}>
      <h1>{title}</h1>
      <div className="sub">{subtitle}</div>
      <a href="../" style={{ fontSize: 12.5, display: 'block', margin: '4px 0 8px' }}>
        ← All courses
      </a>
      <ThemeSelect />
      {cfg.groups.map((g) => (
        <div key={g.name}>
          <h4>{g.name}</h4>
          {g.pages.map((p) => (
            <NavLink
              key={p.id}
              to={pagePath(p.id)}
              onClick={close}
              className={({ isActive }) => (isActive ? 'cur' : '')}
            >
              {numberedTitle(p, numbers)}
              {p.sub && <small>{p.sub}</small>}
            </NavLink>
          ))}
        </div>
      ))}
    </nav>
  )
}
