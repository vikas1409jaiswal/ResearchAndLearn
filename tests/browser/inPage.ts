// Code that runs inside the page. Each function is sent to the browser as text, so it can use nothing from outside.

/** What the test adds to `window`. */
interface Watched {
  problems: string[]
  /** Set by Playwright: takes the screenshot of a failure */
  reportFailure: (message: string, setting: string) => Promise<void>
}
export interface Counts {
  sliders: number
  options: number
  buttons: number
}

/** Runs before the page's own code: collects exceptions, console errors and broken numbers drawn on a canvas. */
export function watch(): void {
  const w = window as unknown as Watched
  w.problems = []
  // "Print lesson" is pressed like any button, and must not open a print dialog
  window.print = () => {}
  // Quizzes and challenges draw lots: the same ones in every run
  let seed = 7
  Math.random = () => (seed = (seed * 16807) % 2147483647) / 2147483647
  const add = (text: string) => w.problems.push(text.split('\n')[0].slice(0, 300))
  window.addEventListener('error', (e) => add(`exception: ${e.error?.message ?? e.message}`))
  window.addEventListener('unhandledrejection', (e) => add(`exception: ${e.reason}`))
  const log = console.error
  console.error = (...args: unknown[]) => {
    add(`console error: ${args.map(String).join(' ')}`)
    log(...args)
  }
  const proto = CanvasRenderingContext2D.prototype
  for (const name of ['fillText', 'strokeText'] as const) {
    const draw = proto[name]
    proto[name] = function (text, x, y, ...rest) {
      if (/NaN|Infinity|undefined/.test(text)) add(`text on a canvas: "${text}"`)
      else if (!Number.isFinite(x) || !Number.isFinite(y)) add(`text on a canvas has no position: "${text}"`)
      draw.call(this, text, x, y, ...rest)
    }
  }
}

/** Moves every slider to both ends, picks every option and presses every button, and looks for problems. */
export async function useControls(): Promise<Counts> {
  const w = window as unknown as Watched
  const counts: Counts = { sliders: 0, options: 0, buttons: 0 }
  const seen = new Set<string>()
  const moved = new Set<string>()
  const all = <T extends Element>(selector: string) => [...document.querySelectorAll<T>(`main ${selector}`)]
  const sliders = () => all<HTMLInputElement>('input[type=range]')
  const selects = () => all<HTMLSelectElement>('select')
  const buttons = () => all<HTMLButtonElement>('button:not(.fs)').filter((b) => !b.disabled)

  /** Two frames: React has rendered and the canvases are drawn. */
  const drawn = () => new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done)))
  const nameOf = (input: Element) => {
    const label = input.closest('.row')?.querySelector('label')
    return label?.querySelector('.sname')?.textContent || label?.textContent || 'slider'
  }
  const setting = () =>
    [
      ...sliders().map((s) => `${nameOf(s)} = ${s.value}`),
      ...selects().map((s) => `option "${s.selectedOptions[0]?.text}"`),
    ].join(', ')

  const isBlank = (canvas: HTMLCanvasElement) => {
    if (!canvas.width || !canvas.height) return true
    const copy = document.createElement('canvas')
    copy.width = 64
    copy.height = 48
    const g = copy.getContext('2d', { willReadFrequently: true })!
    // A 3D canvas draws only on change, and keeps the picture only until the browser has shown it
    ;(canvas as HTMLCanvasElement & { draw?: () => void }).draw?.()
    g.drawImage(canvas, 0, 0, 64, 48)
    const pixels = new Uint32Array(g.getImageData(0, 0, 64, 48).data.buffer)
    return pixels.every((p) => p === pixels[0])
  }
  const anyBlank = () => all<HTMLCanvasElement>('canvas').some(isBlank)

  const look = async (step: string) => {
    const found = w.problems.splice(0)
    for (const lab of all('.lab, .calc')) {
      const copy = lab.cloneNode(true) as Element
      copy.querySelectorAll('.note, .tip, header, .katex-mathml').forEach((e) => e.remove())
      const text = copy.textContent!.replaceAll('\u200b', '') // KaTeX puts these between symbols
      let from = 0
      // One message for each value, so that an "n/a" that is allowed cannot hide another failure
      for (const { 0: value, index } of text.matchAll(/NaN|Infinity|undefined|n\/a/g)) {
        found.push(`readout: "${text.slice(Math.max(from, index - 25), index)}${value}"`)
        from = index + value.length
      }
    }
    for (const e of all('.katex-error')) found.push(`formula: ${e.getAttribute('title')?.slice(0, 150)}`)
    for (const e of all(':not(.katex, .katex *, .lab, .lab *, script, style)'))
      for (const node of e.childNodes)
        if (node.nodeType === Node.TEXT_NODE && node.textContent!.includes('$'))
          found.push(`formula not shown: "${node.textContent!.trim().slice(0, 80)}"`)
    if (anyBlank()) {
      await new Promise((done) => setTimeout(done, 500))
      await drawn()
      if (anyBlank()) found.push('empty canvas')
    }
    for (const message of found) {
      if (seen.has(message)) continue
      seen.add(message)
      await w.reportFailure(message, `${step}${setting() && ` [${setting()}]`}`)
    }
  }
  const set = async (input: HTMLInputElement | HTMLSelectElement, value: string) => {
    // React only notices a value that was set through the prototype
    Object.getOwnPropertyDescriptor(Object.getPrototypeOf(input), 'value')!.set!.call(input, value)
    input.dispatchEvent(new Event(input instanceof HTMLSelectElement ? 'change' : 'input', { bubbles: true }))
    await drawn()
  }
  const moveSliders = async (step: string, onlyNew = false) => {
    for (let i = 0; i < sliders().length; i++) {
      if (onlyNew && moved.has(nameOf(sliders()[i]))) continue
      moved.add(nameOf(sliders()[i]))
      const start = sliders()[i].value
      for (const end of ['min', 'max'] as const) {
        const slider = sliders()[i]
        if (!slider) return
        await set(slider, slider[end])
        counts.sliders++
        await look(`${step}${nameOf(slider)} at its ${end}imum`)
      }
      if (sliders()[i]) await set(sliders()[i], start)
    }
  }

  await drawn()
  await look('at the start')
  await moveSliders('')
  for (let i = 0; i < selects().length; i++) {
    const start = selects()[i].value
    for (const { value, text } of [...selects()[i].options]) {
      if (value === start || !selects()[i]) continue
      await set(selects()[i], value)
      counts.options++
      await look(`option "${text}"`)
      await moveSliders(`option "${text}", `)
    }
    if (selects()[i]) await set(selects()[i], start)
  }
  const pressed = new Set<Element>()
  const MOST = 60 // a button can bring new ones without end, such as "New quiz"
  while (pressed.size < MOST) {
    const button = buttons().find((b) => !pressed.has(b))
    if (!button) break
    pressed.add(button)
    const step = `button "${button.textContent!.trim().slice(0, 40)}"`
    button.click()
    await drawn()
    counts.buttons++
    await look(step)
    await moveSliders(`${step}, `, true)
  }
  return counts
}

/** Width of the page and what sticks out of the window, or undefined if everything fits. */
export async function tooWide(): Promise<string | undefined> {
  const closed = [...document.querySelectorAll('details:not([open])')] as HTMLDetailsElement[]
  for (const details of closed) details.open = true
  await new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done)))
  const { scrollWidth, clientWidth } = document.documentElement
  if (scrollWidth <= clientWidth) return
  const out = [...document.querySelectorAll('main *')].find(
    (e) => e.getBoundingClientRect().right > clientWidth + 1,
  )
  return `${scrollWidth} px wide in a window of ${clientWidth} px, see ${out?.tagName.toLowerCase()}.${out?.getAttribute('class') ?? ''}`
}
