import { useMemo, useSyncExternalStore } from 'react'
import { CHANGED } from '../progress'
import { browserStorage } from '../visits'

const subscribe = (changed: () => void) => {
  window.addEventListener(CHANGED, changed)
  window.addEventListener('storage', changed)
  return () => {
    window.removeEventListener(CHANGED, changed)
    window.removeEventListener('storage', changed)
  }
}

/** What `read` returns, read again whenever the text stored under `key` changes. */
export function useStored<T>(key: string, read: () => T): T {
  const text = useSyncExternalStore(subscribe, () => browserStorage()?.getItem(key) ?? '')
  // `read` is made anew on every render; only a change of the stored text matters
  // eslint-disable-next-line react-hooks/exhaustive-deps
  return useMemo(() => read(), [text, key])
}
