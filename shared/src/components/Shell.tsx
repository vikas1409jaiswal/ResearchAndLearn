import { lazy, Suspense, useEffect, useRef, useState } from 'react'
import { HashRouter, Route, Routes } from 'react-router-dom'
import type { CourseConfig } from '../course'
import { Lesson } from './Lesson'
import { GroupsContext } from './LessonLink'
import { Sidebar } from './Sidebar'
import { SkipLink } from './SkipLink'
import { startOffline } from '../offline'
import { preparePrinting } from '../print'
import { Search } from '../search/Search'

const Kit = lazy(() => import('../three/kit/Kit'))

/** Menu button, course menu and the current page. */
export function Shell({ cfg }: { cfg: CourseConfig }) {
  const [open, setOpen] = useState(false)
  const button = useRef<HTMLButtonElement>(null)
  useEffect(() => startOffline('../'), [])
  useEffect(preparePrinting, [])
  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return
      setOpen(false)
      button.current?.focus()
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [open])
  return (
    <HashRouter>
      <SkipLink />
      <button ref={button} id="menu" aria-expanded={open} aria-controls="side" onClick={() => setOpen(!open)}>
        ☰ Menu
      </button>
      <Sidebar cfg={cfg} open={open} close={() => setOpen(false)} />
      <Search root="../" course={cfg.slug} />
      <GroupsContext.Provider value={cfg.groups}>
        <Routes>
          <Route path="/" element={<Lesson cfg={cfg} />} />
          {/* For authors of labs; it is not in the menu */}
          <Route
            path="/kit"
            element={
              <Suspense>
                <Kit />
              </Suspense>
            }
          />
          {/* The rest of the address names a part of the page */}
          <Route path="/:id/*" element={<Lesson cfg={cfg} />} />
        </Routes>
      </GroupsContext.Provider>
    </HashRouter>
  )
}
