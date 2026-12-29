// Tiny static server for dist/ (no dependencies). usage: node tools/serve.cjs [port]
const http = require('http'),
  fs = require('fs'),
  path = require('path'),
  { exec } = require('child_process')
const root = path.join(__dirname, '..', 'dist'),
  port = +process.argv[2] || 4300
const types = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript',
  '.css': 'text/css',
  '.json': 'application/json',
  '.svg': 'image/svg+xml',
  '.woff2': 'font/woff2',
  '.woff': 'font/woff',
  '.ttf': 'font/ttf',
  '.png': 'image/png',
}
http
  .createServer((req, res) => {
    let p = path.normalize(decodeURIComponent(req.url.split('?')[0])).replace(/^(\.\.[\\/])+/, '')
    let f = path.join(root, p)
    if (!f.startsWith(root)) {
      res.writeHead(403)
      return res.end()
    }
    if (fs.existsSync(f) && fs.statSync(f).isDirectory()) f = path.join(f, 'index.html')
    fs.readFile(f, (e, d) => {
      if (e) {
        res.writeHead(404)
        return res.end('not found')
      }
      res.writeHead(200, { 'Content-Type': types[path.extname(f)] || 'application/octet-stream' })
      res.end(d)
    })
  })
  .on('error', (e) => {
    if (e.code === 'EADDRINUSE') {
      console.log('Already running - opening browser')
      exec(`start http://localhost:${port}/`)
      process.exit(0)
    } else throw e
  })
  .listen(port, () => {
    console.log(`Research & Learn running at http://localhost:${port}/  (close this window to stop)`)
    if (!process.env.NOOPEN) exec(`start http://localhost:${port}/`)
  })
