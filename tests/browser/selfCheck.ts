import type { Browser } from 'playwright-core'
import { checkPage, openTab } from './visit.ts'

const slider = (oninput: string) =>
  `<div class="row"><label>gain<output>1</output></label><input type="range" min="0" max="9" value="1" oninput="${oninput}"></div>`
const lab = (inside: string) => `<div class="lab"><div class="out">x = 1</div>${inside}</div>`
const write = (text: string) => `document.querySelector('.out').textContent = '${text}'`
const canvas = '<canvas width="80" height="60"></canvas>'
const draw = (code: string) =>
  `<script>const g = document.querySelector('canvas').getContext('2d'); ${code}</script>`

/** Pages that are broken on purpose, each with exactly the failures it must give, one per line. `null`: nothing is wrong. */
const samples: [name: string, body: string, failure: RegExp | null][] = [
  [
    'a sound page',
    lab(
      slider(write('x = 2')) +
        `<div class="note">0/0 is undefined</div><select><option>a<option>b</select><button>go</button>` +
        canvas,
    ) + draw("g.fillRect(9, 9, 30, 20); g.fillText('x', 50, 50)"),
    null,
  ],
  [
    'NaN at the end of a slider',
    lab(slider(`this.value === '9' && (${write('x = NaN')})`)),
    /^readout: .*NaN/,
  ],
  [
    'Infinity after an option',
    lab(`<select onchange="${write('x = Infinity')}"><option>a<option>b</select>`),
    /^readout: .*Infinity/,
  ],
  ['NaN after a button', lab(`<button onclick="${write('x = NaN')}">go</button>`), /^readout: .*NaN/],
  [
    'NaN in a playground without a lab box',
    `<div class="calc"><div class="out">x = 1</div>${slider(write('x = NaN'))}</div>`,
    /^readout: .*NaN/,
  ],
  [
    'NaN after an allowed n/a',
    lab('<div>a = n/a, b = NaN</div>'),
    /^readout: ".*a = n\/a"\n^readout: ", b = NaN"$/m,
  ],
  [
    'NaN on a canvas',
    lab(canvas) + draw("g.fillRect(9, 9, 30, 20); g.fillText('NaN V', 9, 50)"),
    /^text on a canvas/,
  ],
  ['a blank canvas', lab(canvas), /^empty canvas/],
  [
    'NaN from a slider that a button brings',
    lab(
      `<button onclick="document.querySelector('.row').innerHTML = this.dataset.slider" data-slider="<input type=range min=0 max=9 value=1 oninput=&quot;document.querySelector('.out').textContent = 'x = NaN'&quot;>">go</button><div class="row"></div>`,
    ),
    /^readout: .*NaN/,
  ],
  [
    'a wide formula in a closed derivation',
    '<details><div style="width: 600px">wide</div></details>',
    /^too wide/,
  ],
  ['an exception', lab(slider("throw new Error('oops')")), /^exception: .*oops/],
  ['a console error', lab(slider("console.error('oops')")), /^console error: oops/],
  ['a broken formula', '<span class="katex-error" title="ParseError">\\frac</span>', /^formula: ParseError/],
  ['a formula that stays text', '<p>for $x &lt; 1</p>', /^formula not shown: .*x < 1/],
  ['a page that is too wide', '<div style="width: 600px">wide</div>', /^too wide/],
]

/** Opens the samples and returns what the test got wrong about them. */
export async function selfCheck(browser: Browser): Promise<string[]> {
  const wrong = await Promise.all(
    samples.map(async ([name, body, failure]) => {
      const tab = await openTab(browser, false)
      await tab.page.route('http://sample/', (route) =>
        route.fulfill({ contentType: 'text/html', body: `<!doctype html><main>${body}</main>` }),
      )
      await tab.page.goto('http://sample/')
      await checkPage(tab)
      await tab.page.close()
      const found = [...new Set(tab.failures.map((f) => f.message))]
      const right = failure
        ? found.length === failure.source.split('\\n').length && failure.test(found.join('\n'))
        : !found.length
      return right ? [] : [`${name}: ${found.join(' | ') || 'not caught'}`]
    }),
  )
  return wrong.flat()
}
