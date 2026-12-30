// Spec 10, requirement 6 and "a printed lesson shows every derivation": printing opens the derivations and
// puts a still picture in the place of a lab, and afterwards the page is as the student left it.
// The page is a stand-in: derivations and canvases, and the two print events of the window.
import assert from 'node:assert/strict'
import { test, type TestContext } from 'node:test'
import { preparePrinting } from '../../shared/src/print.ts'

interface Still {
  src: string
  alt: string
  className: string
  remove: () => void
}

/** A canvas; `after` puts a picture beside it. A 3D one holds its picture only just after `draw`. */
function canvas({ width = 300, label = null as string | null, threeD = false } = {}) {
  const classes = new Set<string>()
  const beside: Still[] = []
  let drawn = !threeD
  return {
    width,
    height: width ? 200 : 0,
    beside,
    classes,
    classList: {
      add: (name: string) => void classes.add(name),
      remove: (name: string) => void classes.delete(name),
    },
    getAttribute: (name: string) => (name === 'aria-label' ? label : null),
    draw: threeD ? () => void (drawn = true) : undefined,
    toDataURL: () => (drawn ? 'data:image/png;base64,picture' : 'data:image/png;base64,empty'),
    after: (still: Still) => {
      beside.push(still)
      still.remove = () => void beside.splice(beside.indexOf(still), 1)
    },
  }
}

function page(t: TestContext, open: boolean[], canvases: ReturnType<typeof canvas>[] = []) {
  const derivations = open.map((o) => ({ open: o }))
  const events = new EventTarget()
  const globals = {
    window: events,
    document: {
      querySelectorAll: (selector: string) => {
        if (selector.includes('canvas')) return canvases
        assert.match(selector, /details/)
        return selector.includes(':not([open])') ? derivations.filter((d) => !d.open) : derivations
      },
      createElement: () => ({ src: '', alt: '', className: '', remove: () => {} }),
    },
  }
  for (const [name, value] of Object.entries(globals)) {
    const before = Object.getOwnPropertyDescriptor(globalThis, name)
    Object.defineProperty(globalThis, name, { configurable: true, value })
    t.after(() => {
      if (before) Object.defineProperty(globalThis, name, before)
      else delete (globalThis as Record<string, unknown>)[name]
    })
  }
  const stop = preparePrinting()
  return {
    stop,
    open: () => derivations.map((d) => d.open),
    print: () => events.dispatchEvent(new Event('beforeprint')),
    done: () => events.dispatchEvent(new Event('afterprint')),
  }
}

test('every derivation is open on paper, and only those the student opened stay open after', (t) => {
  const lesson = page(t, [false, true, false])
  assert.deepEqual(lesson.open(), [false, true, false])
  lesson.print()
  assert.deepEqual(lesson.open(), [true, true, true])
  lesson.done()
  assert.deepEqual(lesson.open(), [false, true, false])
  // A second printing works like the first
  lesson.print()
  assert.deepEqual(lesson.open(), [true, true, true])
  lesson.done()
  assert.deepEqual(lesson.open(), [false, true, false])
})

test('a lab is printed as a still picture in its place, and comes back after', (t) => {
  const flat = canvas({ label: 'Picture: Fin' })
  const solid = canvas({ threeD: true })
  const lesson = page(t, [], [flat, solid])
  for (const round of [1, 2]) {
    lesson.print()
    for (const c of [flat, solid]) {
      assert.equal(c.beside.length, 1, `round ${round}`)
      assert.equal(c.beside[0].src, 'data:image/png;base64,picture')
      assert.equal(c.beside[0].className, 'still')
      assert.ok(c.beside[0].alt, 'the picture has a description')
      assert.ok(c.classes.has('printed'))
    }
    assert.equal(flat.beside[0].alt, 'Picture: Fin')
    lesson.done()
    for (const c of [flat, solid]) {
      assert.equal(c.beside.length, 0)
      assert.equal(c.classes.size, 0)
    }
  }
})

test('a canvas with no size has no picture', (t) => {
  const empty = canvas({ width: 0 })
  const lesson = page(t, [], [empty])
  lesson.print()
  assert.equal(empty.beside.length, 0)
  assert.equal(empty.classes.size, 0)
  lesson.done()
})

test('after leaving, printing no longer changes the page', (t) => {
  const lab = canvas()
  const lesson = page(t, [false], [lab])
  lesson.stop()
  lesson.print()
  assert.deepEqual(lesson.open(), [false])
  assert.equal(lab.beside.length, 0)
})
