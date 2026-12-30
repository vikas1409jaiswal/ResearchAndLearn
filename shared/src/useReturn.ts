import { useEffect } from 'react'

/**
 * Calls `again` when what the browser stores may have changed under an open page: it was brought back with
 * Back, which does not draw it anew, or another tab wrote.
 */
export function useReturn(again: () => void): void {
  useEffect(() => {
    const restored = (e: PageTransitionEvent) => e.persisted && again()
    window.addEventListener('pageshow', restored)
    window.addEventListener('storage', again)
    return () => {
      window.removeEventListener('pageshow', restored)
      window.removeEventListener('storage', again)
    }
  }, [again])
}
