import { useState, type MouseEvent, type ReactNode } from 'react'
import { spokenSymbol, spokenValue } from '../spoken'
import { Tex } from './Tex'

export interface Gloss {
  name: string
  def: string
}
let glossFn: (label: string) => Gloss | undefined = () => undefined
/** A course can register a symbol glossary: label (TeX) -> name + hover definition. */
export const setGlossary = (f: (label: string) => Gloss | undefined) => {
  glossFn = f
}
interface SliderProps {
  label: string // TeX
  value: number
  min: number
  max: number
  step?: number
  unit?: string
  onChange: (v: number) => void
}
/** name is shown next to the symbol and def on hover. Leave out both to take them from the course glossary. */
type SliderText = { name: string; def: string } | { name?: undefined; def?: undefined }
export function Slider({
  label,
  value,
  min,
  max,
  step = 1,
  unit = '°',
  onChange,
  name,
  def,
}: SliderProps & SliderText) {
  const g: Gloss | undefined = name ? { name, def } : glossFn(label)
  const [tip, setTip] = useState<{ x: number; y: number } | null>(null)
  const show = (e: MouseEvent<HTMLDivElement>) => {
    const r = e.currentTarget.getBoundingClientRect()
    setTip({ x: Math.max(8, r.left - 278), y: Math.min(r.top, window.innerHeight - 140) })
  }
  // Two decimals, or as many as a finer step has
  const places = Math.max(2, String(step).split('.')[1]?.length ?? 0)
  const shown = step < 1 ? value.toFixed(places) : value
  return (
    <div className="row" onMouseEnter={g ? show : undefined} onMouseLeave={() => setTip(null)}>
      <label>
        <span>
          <Tex>{label}</Tex>
          {g?.name && <em className="sname">{g.name}</em>}
        </span>
        <output>{shown + unit}</output>
      </label>
      <input
        type="range"
        aria-label={g?.name ?? spokenSymbol(label)}
        aria-valuetext={spokenValue(shown, unit)}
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
/** Slider for one value of useVals: <Sl v={v} set={set} k="a" … />. It has no unit unless one is given. */
export function Sl<K extends string>({
  v,
  set,
  k,
  unit = '',
  ...rest
}: {
  v: Record<K, number>
  set: (k: K, x: number) => void
  k: K
  label: string
  name: string
  def: string
  min: number
  max: number
  step: number
  unit?: string
}) {
  return <Slider {...rest} unit={unit} value={v[k]} onChange={(x) => set(k, x)} />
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
  label,
}: {
  /** What is being chosen, for a screen reader */
  label: string
  value: T
  options: [T, string][]
  onChange: (v: T) => void
}) {
  return (
    <select aria-label={label} value={value} onChange={(e) => onChange(e.target.value as T)}>
      {options.map(([v, t]) => (
        <option key={v} value={v}>
          {t}
        </option>
      ))}
    </select>
  )
}
export const Note = ({ children }: { children: ReactNode }) => <div className="note">{children}</div>
