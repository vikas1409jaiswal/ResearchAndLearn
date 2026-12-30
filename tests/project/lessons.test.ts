// Spec 05: lessons at the standard (.claude/spec/LESSON-STANDARD.md)
import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { test } from 'node:test'
import type { Page } from '../../shared/src/course.ts'
import { PARTS } from '../../shared/src/lessonParts.ts'
import {
  courseProblems,
  coverage,
  leadsSomewhere,
  loadCourses,
  standardProblems,
  type Course,
} from '../../tools/lessons.ts'
import { at, courses, read } from '../support/courses.ts'
import { groupsIn } from '../support/groups.ts'

const all = loadCourses()

for (const course of courses)
  test(`${course}: lessons at the standard are complete and their links lead somewhere`, () => {
    assert.deepEqual(courseProblems(course, all), [])
  })

// A small lesson that meets the standard, and copies of it broken in one way each (requirement 5)

const NAMES = [
  'goals',
  'idea',
  'definitions',
  'assumptions',
  'derivation',
  'examples',
  'limits',
  'mistakes',
  'practice',
  'further',
] as const
type Name = (typeof NAMES)[number]

const step = '<li><div>$a=b$</div><div class="why">a stated law</div></li>'
const deriv = (body: string) => `<details class="deriv"><summary>Derivation</summary>${body}</details>`
const steps = `<ol class="steps">${step}</ol>`
const example = '<div class="example"><h3>One</h3><p>$1+1=2$</p></div>'
const answer = '<details class="answer"><summary>Answer</summary>2</details>'
const solution = '<details class="solution"><summary>Solution</summary>$1+1=2$</details>'
const problem = (body = answer + solution) => `<li class="problem">Add 1 and 1. ${body}</li>`
const section = (name: string, body: string) =>
  `<section data-part="${name}"><h2>Heading</h2>${body}</section>\n`
const source = '<p class="source">A book, Ch. 3.</p>'

const body: Record<Name, string> = {
  goals: '<p>Add.</p>',
  idea: '<p>Picture.</p>',
  definitions: '<p>$a$, in m.</p>',
  assumptions: '<ol><li>Steady.</li></ol>',
  derivation: deriv(steps),
  examples: example + example,
  limits: '<p>Small $a$.</p>',
  mistakes: '<ul><li>One.</li><li>Two.</li></ul>',
  practice: `<ol>${problem().repeat(4)}</ol>`,
  further: `<p>More.</p>${source}`,
}

const BEFORE: Name[] = NAMES.slice(0, 5)
const AFTER: Name[] = NAMES.slice(5)

interface Change {
  body?: Partial<Record<Name, string>>
  before?: string[]
  after?: string[]
  hasLab?: boolean
}
function problemsOf({ body: changed = {}, before = BEFORE, after = AFTER, hasLab = true }: Change = {}) {
  const text = (names: string[]) =>
    names.map((name) => section(name, { ...body, ...changed }[name as Name])).join('')
  return standardProblems({ before: text(before), after: text(after), hasLab })
}

/** The lesson has exactly one problem, and its message matches. */
function only(found: string[], message: RegExp, what = '') {
  assert.equal(found.length, 1, `${what}: ${JSON.stringify(found)}`)
  assert.match(found[0], message, what)
}

test('the parts are those of the standard, in its order', () => {
  assert.deepEqual([...PARTS], [...NAMES])
})

test('the small lesson used below has no problem', () => {
  assert.deepEqual(problemsOf(), [])
})

test('a missing part is reported by name, and so is a missing lab', () => {
  for (const name of NAMES)
    only(
      problemsOf({ before: BEFORE.filter((n) => n !== name), after: AFTER.filter((n) => n !== name) }),
      new RegExp(`missing.*\\b${name}\\b`),
      name,
    )
  only(problemsOf({ hasLab: false }), /missing.*\blab\b/)
})

test('parts out of order are reported, on either side of the lab', () => {
  only(
    problemsOf({ before: ['idea', 'goals', 'definitions', 'assumptions', 'derivation'] }),
    /\b(goals|idea)\b.*order/,
  )
  only(
    problemsOf({ after: ['examples', 'mistakes', 'limits', 'practice', 'further'] }),
    /\b(limits|mistakes)\b.*order/,
  )
})

test('a part on the wrong side of the lab is reported', () => {
  only(
    problemsOf({ before: BEFORE.filter((n) => n !== 'derivation'), after: ['derivation', ...AFTER] }),
    /\bderivation\b.*before the lab/,
  )
  only(
    problemsOf({ before: [...BEFORE, 'examples'], after: AFTER.filter((n) => n !== 'examples') }),
    /\bexamples\b.*after the lab/,
  )
})

test('fewer than two examples, two mistakes or four problems is reported', () => {
  only(problemsOf({ body: { examples: example } }), /2 examples/)
  only(problemsOf({ body: { mistakes: '<ul><li>One.</li></ul>' } }), /2 mistakes/)
  only(problemsOf({ body: { practice: `<ol>${problem().repeat(3)}</ol>` } }), /4 problems/)
})

test('a problem without an answer or without a solution is reported with its place', () => {
  const emptyAnswer = '<details class="answer"><summary>Answer</summary> </details>'
  const emptySolution = '<details class="solution"><summary>Solution</summary></details>'
  const cases: [string, RegExp][] = [
    [solution, /problem 3\b.*answer/],
    [answer, /problem 3\b.*solution/],
    [emptyAnswer + solution, /problem 3\b.*answer/],
    [answer + emptySolution, /problem 3\b.*solution/],
  ]
  for (const [inside, message] of cases)
    only(
      problemsOf({
        body: { practice: `<ol>${problem().repeat(2)}${problem(inside)}${problem()}</ol>` },
      }),
      message,
      inside,
    )
})

test('a derivation without steps is reported', () => {
  only(problemsOf({ body: { derivation: '<p>It can be shown.</p>' } }), /derivation.*steps/, 'no list')
  // a second block beside a good one
  only(
    problemsOf({ body: { derivation: deriv(steps) + deriv('<p>It can be shown.</p>') } }),
    /without steps/,
    'details',
  )
  only(
    problemsOf({ body: { derivation: deriv(steps) + '<div class="proof"><p>Clear.</p></div>' } }),
    /without steps/,
    'proof',
  )
})

test('a derivation whose list of steps is empty is reported', () => {
  only(problemsOf({ body: { derivation: '<ol class="steps"></ol>' } }), /steps/)
})

test('a step without a reason is reported', () => {
  for (const bad of ['<li><div>$c=d$</div></li>', '<li><div>$c=d$</div><div class="why"> </div></li>'])
    only(
      problemsOf({ body: { derivation: deriv(`<ol class="steps">${step}${bad}</ol>`) } }),
      /without a reason/,
      bad,
    )
})

test('"Going further" without a book chapter is reported', () => {
  for (const further of ['<p>More.</p>', '<p>More.</p><p class="source">A book.</p>'])
    only(problemsOf({ body: { further } }), /chapter/, further)
})

// Links, and which pages get the full check

/** A course of one page `07` with a lab, whose lesson is the small one with `extra` in its idea. */
function small(extra = '', standard: Page['standard'] | null = 1, idea = body.idea): Course {
  const changed = { ...body, idea: idea + extra }
  return {
    pages: [
      { id: 'home', title: 'Overview' },
      // null: a page without the mark (`undefined` would take the default)
      { id: '07', title: 'Seven', ...(standard !== null && { standard }) },
      { id: '08', title: 'Eight' },
    ],
    labs: new Map([['07', 'labs/L07']]),
    text: (id, side) =>
      id === '07' ? (side ? AFTER : BEFORE).map((n) => section(n, changed[n])).join('') : '',
  }
}

const GOOD = [
  '#/',
  '#/07',
  '#/08',
  '#/07/derivation',
  '#/07/further',
  '#/07/lab',
  '../b/',
  '../b/#/07',
  '../b/#/07/derivation',
  '../b/index.html#/07/lab',
]
const BAD = [
  '#/99',
  '#/07/nothing',
  '#/99/derivation',
  '#/08/derivation',
  '#/08/lab',
  '../nothing/',
  '../b/#/99',
  '../b/#/07/nothing',
]

test('a link to a page, a part, the lab or another course leads somewhere only if the target exists', () => {
  const two = new Map([
    ['a', small()],
    ['b', small()],
  ])
  for (const href of GOOD) assert.ok(leadsSomewhere('a', href, two), href)
  for (const href of BAD) assert.ok(!leadsSomewhere('a', href, two), href)
})

test('each link that leads nowhere is the one problem reported, with course and page', () => {
  for (const href of BAD) {
    const two = new Map([
      ['a', small(`<a href="${href}">there</a>`)],
      ['b', small()],
    ])
    const found = courseProblems('a', two)
    only(found, /^a\/07: .*nowhere/, href)
    assert.ok(found[0].endsWith(href), found[0])
  }
})

test('the full check applies only to pages marked 1', () => {
  const broken = (standard: Page['standard'] | null) =>
    courseProblems('a', new Map([['a', small('', standard, '<ol class="steps"><li>no reason</li></ol>')]]))
  assert.equal(broken(1).length, 1)
  assert.match(broken(1)[0], /^a\/07: /)
  assert.deepEqual(broken(null), [])
  assert.deepEqual(broken('exempt'), [])
})

// The reference lesson (requirement 8)

const reference = all.get('heat-transfer')!

test('heat-transfer 07 is marked at the standard and has a lab', () => {
  assert.equal(reference.pages.find((p) => p.id === '07')?.standard, 1)
  assert.ok(reference.labs.has('07'))
})

test('removing any one part from the reference lesson is reported by the name of the part', () => {
  const check = (course: Course) => courseProblems('heat-transfer', new Map(all).set('heat-transfer', course))
  for (const name of NAMES) {
    const whole = new RegExp(`<section data-part="${name}">[\\s\\S]*?</section>`)
    const found = [0, 1].flatMap((side) => reference.text('07', side as 0 | 1).match(whole) ?? [])
    assert.equal(found.length, 1, `${name} is not in the lesson once`)
    assert.equal(found[0].match(/<section/g)?.length, 1, `${name} holds another section`)
    const problems = check({
      ...reference,
      text: (id, side) =>
        id === '07' ? reference.text(id, side).replace(whole, '') : reference.text(id, side),
    })
    assert.ok(
      problems.some((p) => p.startsWith('heat-transfer/07: ') && new RegExp(`\\b${name}\\b`).test(p)),
      `${name}: ${JSON.stringify(problems)}`,
    )
  }
  const labs = new Map(reference.labs)
  labs.delete('07')
  assert.ok(check({ ...reference, labs }).some((p) => /^heat-transfer\/07: .*\blab\b/.test(p)))
})

// The mark (requirement 4) and coverage (requirement 7)

test('the 8 Robotics pages that spec 22 exempts are marked', () => {
  const pages = groupsIn(read('robotics-lab/src/lessons.ts')).flatMap((g) => g.pages)
  assert.deepEqual(
    pages.filter((p) => p.standard === 'exempt').map((p) => p.id),
    ['notation', '16', '17', '18', '19', '20', '21', 'progress'],
  )
})

test('coverage counts no overview, quiz or exempt page as a lesson', () => {
  const pages: Page[] = [
    { id: 'home', title: 'Overview' },
    { id: 'a', title: 'A', standard: 1 },
    { id: 'b', title: 'B' },
    { id: 'c', title: 'C', standard: 'exempt' },
    { id: 'progress', title: 'Progress', standard: 'exempt' },
    { id: 'q', title: 'Concept quiz' },
  ]
  // One 3D lab and one 2D lab that exist
  const labs = new Map([
    ['a', 'labs/L30InverseDynamics'],
    ['b', 'labs/L29JointServo'],
  ])
  assert.deepEqual(coverage('robotics-lab', { pages, labs, text: () => '' }), {
    course: 'robotics-lab',
    lessons: 2,
    'at standard': 1,
    '3D labs': 1,
  })
})

test('npm run lessons prints a table of all 23 courses, and the problems of one course', () => {
  const script: string = JSON.parse(read('package.json')).scripts.lessons
  assert.match(script, /tools\/lessons\.ts/)
  const run = (...args: string[]) =>
    execFileSync(
      process.execPath,
      [
        '--experimental-strip-types',
        '--no-warnings',
        '--import',
        './tests/support/resolve.mjs',
        'tools/lessons.ts',
        ...args,
      ],
      { cwd: at(''), encoding: 'utf8' },
    )
  assert.equal(courses.length, 23)
  const table = run()
  for (const word of ['course', 'lessons', 'at standard', '3D labs', ...courses])
    assert.ok(table.includes(word), word)
  assert.ok(coverage('heat-transfer', reference)['at standard'] >= 1)
  const one = run('heat-transfer')
  assert.ok(one.includes('heat-transfer'))
  assert.ok(!one.includes('fluid-mechanics'))
  assert.match(one, /no problems/)
  assert.throws(() => run('no-such-course'))
})

test('empty examples, sub-points of one mistake and a reason made of spaces do not count', () => {
  const empty = '<div class="example"><h3>One</h3></div>'
  only(problemsOf({ body: { examples: empty + empty } }), /examples: 0/)
  only(
    problemsOf({ body: { mistakes: '<ul><li>One.<ul><li>a</li><li>b</li></ul></li></ul>' } }),
    /mistakes: 1/,
  )
  const blank = '<li><div>$c=d$</div><div class="why">&nbsp;</div></li>'
  const derivation = deriv('<ol class="steps">' + step + blank + '</ol>')
  only(problemsOf({ body: { derivation } }), /without a reason/)
  assert.deepEqual(problemsOf({ body: { further: '<p class="source">Book, Ch.&nbsp;3</p>' } }), [])
})
