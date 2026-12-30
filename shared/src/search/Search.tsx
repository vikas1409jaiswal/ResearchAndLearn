/// <reference path="../virtual.d.ts" />
import { useEffect, useMemo, useRef, useState } from 'react'
import { index, search, type Indexed } from './match'
import type { Entry } from './entry'

/** Whether the keys go to a text field, where `/` is a letter like any other. */
const typing = (target: EventTarget | null) =>
  target instanceof HTMLElement &&
  (target.isContentEditable || target.matches('input:not([type=range],[type=checkbox]), textarea, select'))

interface Props {
  /** From this page to the folder that holds the courses: `./` on the home page, `../` in a course */
  root: string
  /** The course of this page */
  course?: string
}

/** The search button and window. `/` and Ctrl+K open it; the index is fetched when it first opens. */
export function Search({ root, course }: Props) {
  const dialog = useRef<HTMLDialogElement>(null)
  const [wanted, setWanted] = useState(false)
  const [indexed, setIndexed] = useState<Indexed[] | null>(null)
  const [failed, setFailed] = useState(false)
  const [query, setQuery] = useState('')
  const [chosen, setChosen] = useState(0)

  const open = () => {
    setWanted(true)
    if (!dialog.current?.open) dialog.current?.showModal()
  }
  const close = () => dialog.current?.close()
  // a click on the dimmed surround closes the window; a drag that only ends there does not
  const pressedOutside = useRef(false)

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const short = (e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k'
      if (!short && (e.key !== '/' || e.ctrlKey || e.metaKey || e.altKey || typing(e.target))) return
      e.preventDefault()
      open()
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [])

  useEffect(() => {
    if (!wanted || indexed) return
    import('virtual:search-index').then(
      (m) => setIndexed(index(m.default)),
      () => setFailed(true),
    )
  }, [wanted, indexed])

  const found = useMemo(() => (indexed ? search(indexed, query) : []), [indexed, query])
  const href = (e: Entry) => {
    if (e.planned) return undefined
    if (e.course === course) return e.id ? `#/${e.id}` : '#/'
    return `${root}${e.course}/${e.id ? `#/${e.id}` : ''}`
  }
  const move = (to: number) => {
    const next = (to + found.length) % found.length
    setChosen(next)
    document.getElementById(`found-${next}`)?.scrollIntoView({ block: 'nearest' })
  }

  return (
    <>
      <button type="button" id="find" onClick={open} aria-keyshortcuts="/ Control+K">
        Search <kbd>/</kbd>
      </button>
      <dialog
        ref={dialog}
        className="search"
        aria-label="Search all courses"
        onPointerDown={(e) => (pressedOutside.current = e.target === dialog.current)}
        onClick={(e) => pressedOutside.current && e.target === dialog.current && close()}
      >
        <div className="inner">
          <input
            type="search"
            role="combobox"
            aria-label="Search courses, lessons and quantities"
            aria-expanded={found.length > 0}
            aria-controls="found"
            aria-activedescendant={found[chosen] ? `found-${chosen}` : undefined}
            placeholder="Search courses, lessons, quantities…"
            value={query}
            autoFocus
            onChange={(e) => {
              setQuery(e.target.value)
              setChosen(0)
            }}
            onKeyDown={(e) => {
              // a search field would otherwise only empty itself
              if (e.key === 'Escape') {
                e.preventDefault()
                // the open menu or lab below does not take it as well
                e.stopPropagation()
                return close()
              }
              if (!found.length) return
              if (e.key === 'ArrowDown') move(chosen + 1)
              else if (e.key === 'ArrowUp') move(chosen - 1)
              else if (e.key === 'Enter') document.querySelector<HTMLElement>(`#found-${chosen} a`)?.click()
              else return
              e.preventDefault()
            }}
          />
          <p className="count" role="status">
            {failed
              ? 'Search could not be loaded.'
              : !indexed
                ? 'Loading…'
                : query && !found.length
                  ? 'Nothing found.'
                  : query
                    ? `${found.length} result${found.length > 1 ? 's' : ''}`
                    : ''}
          </p>
          <ul id="found" role="listbox" aria-label="Results">
            {found.map((e, i) => (
              <li
                key={`${e.course}/${e.id ?? ''}`}
                id={`found-${i}`}
                role="option"
                aria-selected={i === chosen}
                aria-disabled={e.planned}
                onMouseMove={() => setChosen(i)}
              >
                <a href={href(e)} onClick={e.planned ? undefined : close} tabIndex={-1}>
                  <b>{e.number ? `${e.number} · ${e.title}` : e.title}</b>
                  <small>
                    {e.id ? e.courseTitle : e.planned ? 'Course · planned' : 'Course'}
                    {e.sub ? ` — ${e.sub}` : ''}
                  </small>
                </a>
              </li>
            ))}
          </ul>
        </div>
      </dialog>
    </>
  )
}
