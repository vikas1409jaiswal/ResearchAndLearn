import { useCallback, useState } from 'react'
import { applyTheme, readTheme, setTheme, type Theme } from '../theme'
import { useReturn } from '../useReturn'

export function ThemeSelect() {
  const [theme, set] = useState(readTheme)
  useReturn(
    useCallback(() => {
      const now = readTheme()
      set(now)
      applyTheme(now)
    }, []),
  )
  return (
    <label className="theme">
      Theme{' '}
      <select
        value={theme}
        onChange={(e) => {
          const next = e.target.value as Theme
          set(next)
          setTheme(next)
        }}
      >
        <option value="system">System</option>
        <option value="light">Light</option>
        <option value="dark">Dark</option>
      </select>
    </label>
  )
}
