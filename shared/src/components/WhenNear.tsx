import { useEffect, useRef, useState, type ReactNode } from 'react'

/** Shows its content once it comes near the screen, so that a lab and what it needs load only then.
 * A lab not yet shown has nothing to focus, so the first Tab shows it too: a keyboard user must not pass it by. */
export function WhenNear({ now, children }: { now?: boolean; children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null)
  const [near, setNear] = useState(false)
  // Once shown it stays, also when it was asked for by `now`
  if (now && !near) setNear(true)
  useEffect(() => {
    if (near || !ref.current) return
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) setNear(true)
      },
      { rootMargin: '800px' },
    )
    observer.observe(ref.current)
    const onTab = (e: KeyboardEvent) => {
      if (e.key === 'Tab') setNear(true)
    }
    window.addEventListener('keydown', onTab)
    return () => {
      observer.disconnect()
      window.removeEventListener('keydown', onTab)
    }
  }, [near])
  if (near) return children
  return (
    <div className="lab" ref={ref} data-lab-pending>
      <header>Loading lab…</header>
    </div>
  )
}
