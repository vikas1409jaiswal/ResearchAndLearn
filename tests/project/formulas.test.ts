// Formulas of the quizzes, which show a few questions drawn by lot, and formulas that HTML would cut off
import assert from 'node:assert/strict'
import { test } from 'node:test'
import katex from 'katex'
import { parseSync } from 'vite'
import { courses, list, read } from '../support/courses.ts'
import { evaluate } from '../support/groups.ts'

/** The value of a constant at the top of a file, as JavaScript sees it. */
function constant<T>(path: string, name: string): T {
  const code = read(path)
  const { program } = parseSync(path, code)
  const init = program.body
    .map((node) => (node.type === 'ExportNamedDeclaration' ? node.declaration : node))
    .flatMap((node) => (node?.type === 'VariableDeclaration' ? node.declarations : []))
    .find(({ id }) => id.type === 'Identifier' && id.name === name)?.init
  assert.ok(init, `${path}: no ${name}`)
  return evaluate(code.slice(init.start, init.end))
}
interface Question {
  q: string
  o: string[]
  a: number
  why: string
}
const macros = constant<Record<string, string>>('shared/src/components/Tex.tsx', 'MACROS')

/** The browser takes `<` for the start of a tag before one of these, and the rest of the formula is lost. */
const opensTag = /<[a-z/!?]/i

/** What is wrong with a question: its formulas, or the number of the right answer. */
function problems({ q, o, a, why }: Question): string[] {
  const broken = [q, ...o, why].flatMap((text) => {
    const parts = text.split('$')
    if (parts.length % 2 === 0) return [`odd number of $: ${text}`]
    return parts.flatMap((tex, i) => {
      if (i % 2 === 0) return []
      if (opensTag.test(tex)) return [`use \\lt, < starts a tag here: ${tex}`]
      try {
        katex.renderToString(tex, { macros: { ...macros } })
        return []
      } catch (error) {
        return [`${error}`]
      }
    })
  })
  return o[a] === undefined ? [...broken, `no answer ${a}: ${q}`] : broken
}

for (const course of courses)
  test(`${course}: every quiz question can be shown`, () => {
    const files = list(`${course}/src/labs`).filter((file) => file.endsWith('Quiz.tsx'))
    assert.equal(files.length, 1)
    // A course with practice questions keeps its quiz bank beside them, where the test page reads it too
    const lab = `${course}/src/labs/${files[0]}`
    const bank = read(lab).includes('const BANK')
      ? constant<Question[]>(lab, 'BANK')
      : constant<Question[]>(`${course}/src/quiz.ts`, 'QUIZ')
    assert.ok(bank.length)
    assert.deepEqual(bank.flatMap(problems), [])
  })

test('the check finds a broken question', () => {
  const good = { q: '$x^2$', o: ['$1$', '2'], a: 1, why: 'so' }
  assert.deepEqual(problems(good), [])
  assert.equal(problems({ ...good, q: '$\\frac{1$' }).length, 1)
  assert.equal(problems({ ...good, q: '$a<b$' }).length, 1)
  assert.equal(problems({ ...good, why: 'costs $5' }).length, 1)
  assert.equal(problems({ ...good, a: 2 }).length, 1)
})

/** Formulas of a lesson in which `<` starts a tag. Tags that surround text between two formulas do not count. */
const cutOff = (html: string): string[] =>
  html
    .replace(/<\/?[a-z][a-z0-9]*(\s[^<>$]*)?>/g, '\n') // real tags, which close before a formula starts
    .split(/\$\$?/)
    .filter((tex, i) => i % 2 === 1 && opensTag.test(tex))

for (const course of courses)
  test(`${course}: no formula in a lesson is cut off by a <`, () => {
    const found = list(`${course}/src/content`).flatMap((file) =>
      cutOff(read(`${course}/src/content/${file}`)).map((tex) => `${file}: ${tex}`),
    )
    assert.deepEqual(found, [])
  })

test('the check finds a formula that is cut off', () => {
  assert.deepEqual(cutOff('<p>if $V_1<V_2$ then</p>'), ['V_1<V_2'])
  assert.deepEqual(cutOff('<p class="x">$a \\lt b$, $c < d$, $1<2$ <b>and</b> $$e$$</p>'), [])
})

// Lesson formulas, parsed as strictly as KaTeX can (spec 05)

const ENTITIES: Record<string, string> = { lt: '<', gt: '>', amp: '&', nbsp: '\u00a0' }

/** Formulas of a lesson that KaTeX does not accept, and how many formulas there are. */
function parseFormulas(html: string): { count: number; broken: string[] } {
  // The app typesets no formula in these
  const shown = html.replace(/<(script|style|pre|code)\b[\s\S]*?<\/\1>|<!--[\s\S]*?-->/g, '')
  const parts = shown.split(/(\$\$[\s\S]*?\$\$|\$[^$]*\$)/)
  const broken = parts.flatMap((text, i) => {
    if (i % 2 === 0)
      return text.includes('$') ? [`a $ without its partner near: ${text.trim().slice(0, 60)}`] : []
    const displayMode = text.startsWith('$$')
    const tex = text
      .slice(displayMode ? 2 : 1, displayMode ? -2 : -1)
      .replace(/&(lt|gt|amp|nbsp);/g, (_, name: string) => ENTITIES[name])
    try {
      katex.renderToString(tex, { displayMode, macros: { ...macros }, strict: 'error' })
      return []
    } catch (error) {
      return [`${error}`]
    }
  })
  return { count: (parts.length - 1) / 2, broken }
}

/** `parseFormulas` over files of lessons, with the name of the file before each problem. */
function parseFiles(files: string[], textOf: (file: string) => string): { count: number; broken: string[] } {
  const results = files.map((file) => ({ file, ...parseFormulas(textOf(file)) }))
  return {
    count: results.reduce((n, r) => n + r.count, 0),
    broken: results.flatMap(({ file, broken }) => broken.map((problem) => `${file}: ${problem}`)),
  }
}

for (const course of courses)
  test(`${course}: every formula in a lesson can be parsed`, () => {
    const { count, broken } = parseFiles(list(`${course}/src/content`), (file) =>
      read(`${course}/src/content/${file}`),
    )
    assert.ok(count, 'no formula found')
    assert.deepEqual(broken, [])
  })

test('a broken formula is reported with the name of its file', () => {
  const files: Record<string, string> = { '01.0.html': '<p>$x$</p>', '07.1.html': '<p>$\\frac{1$</p>' }
  const { broken } = parseFiles(Object.keys(files), (file) => files[file])
  assert.equal(broken.length, 1)
  assert.match(broken[0], /^07\.1\.html: /)
})

test('the check finds a formula that cannot be parsed', () => {
  assert.deepEqual(parseFormulas('<p>$a &lt; b$</p> $$\\frac12$$ <pre>$x</pre>'), { count: 2, broken: [] })
  for (const html of ['$\\frac{1$', '$\\nosuch$', 'it costs $5', '$$x % y$$'])
    assert.equal(parseFormulas(html).broken.length, 1, html)
})
