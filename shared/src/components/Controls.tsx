import { useState, type MouseEvent, type ReactNode } from 'react'
export interface Gloss {
  name: string
  def: string
}
let glossFn: (label: string) => Gloss | undefined = () => undefined
/** A course can register a symbol glossary: label (TeX) -> name + hover definition. */
export const setGlossary = (f: (label: string) => Gloss | undefined) => {
  glossFn = f
}
import { Tex } from './Tex'

interface SliderProps {
  label: string // TeX
  value: number
  min: number
  max: number
  step?: number
  unit?: string
  onChange: (v: number) => void
  name?: string // short name shown next to the symbol
  def?: string // hover definition (defaults come from lib/glossary.ts)
}
export function Slider({ label, value, min, max, step = 1, unit = '°', onChange, name, def }: SliderProps) {
  const g: Gloss | undefined = name || def ? { name: name ?? '', def: def ?? '' } : glossFn(label)
  const [tip, setTip] = useState<{ x: number; y: number } | null>(null)
  const show = (e: MouseEvent<HTMLDivElement>) => {
    const r = e.currentTarget.getBoundingClientRect()
    setTip({ x: Math.max(8, r.left - 278), y: Math.min(r.top, window.innerHeight - 140) })
  }
  return (
    <div className="row" onMouseEnter={g ? show : undefined} onMouseLeave={() => setTip(null)}>
      <label>
        <span>
          <Tex>{label}</Tex>
          {g?.name && <em className="sname">{g.name}</em>}
        </span>
        <output>{(step < 1 ? value.toFixed(2) : value) + unit}</output>
      </label>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(+e.target.value)}
      />
      {tip && g && (
        <div className="tip" style={{ left: tip.x, top: tip.y }}>
          <b>{g.name}</b>
          {g.def}
        </div>
      )}
    </div>
  )
}
export function Btn({ children, on, onClick }: { children: ReactNode; on?: boolean; onClick: () => void }) {
  return (
    <button className={on ? 'on' : ''} onClick={onClick}>
      {children}
    </button>
  )
}
export function Choice<T extends string>({
  value,
  options,
  onChange,
}: {
  value: T
  options: [T, string][]
  onChange: (v: T) => void
}) {
  return (
    <select value={value} onChange={(e) => onChange(e.target.value as T)}>
      {options.map(([v, t]) => (
        <option key={v} value={v}>
          {t}
        </option>
      ))}
    </select>
  )
}
export const Note = ({ children }: { children: ReactNode }) => <div className="note">{children}</div>
