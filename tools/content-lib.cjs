// helper for generating a course's lesson text:
//   const { page, home, D, R, flush } = require('../tools/content-lib.cjs')(__dirname)
const fs = require('fs')
module.exports = (dir) => {
  const P = {},
    out = dir + '/src/content/'
  return {
    R: String.raw,
    D: (t, b) => `<details class="deriv"><summary>Derivation · ${t}</summary>${b}</details>`,
    home: (tag, title, lede, note, roadmap, eq) => {
      P['home.0'] =
        `<span class="tag">${tag}</span>\n<h1 class="title">${title}</h1>\n<p class="lede">${lede}</p>\n<div class="callout own"><b class="h">How this course is organised</b>${note}</div>\n<h2>Roadmap</h2>\n<ol>${roadmap.map(([id, t, s]) => `<li><a href="#/${id}">${t}</a> — ${s}</li>`).join('')}</ol>\n${eq ? `<h2>Core equations</h2>\n${eq}\n` : ''}`
    },
    page: (id, tag, title, lede, body) => {
      P[id + '.0'] =
        `<span class="tag">${tag}</span><h1 class="title">${title}</h1><p class="lede">${lede}</p>\n`
      P[id + '.1'] = body + '\n'
    },
    flush: () => {
      for (const [k, v] of Object.entries(P)) fs.writeFileSync(out + k + '.html', v)
      console.log(Object.keys(P).length, 'content files')
    },
  }
}
