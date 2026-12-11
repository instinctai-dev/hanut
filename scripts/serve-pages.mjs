// Mimics GitHub Pages: serves dist under /hanut/ and falls back to 404.html.
import http from 'node:http'
import fs from 'node:fs'
import path from 'node:path'

const root = path.resolve('dist')
const types = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.woff2': 'font/woff2', '.svg': 'image/svg+xml', '.png': 'image/png' }

http.createServer((req, res) => {
  const url = decodeURIComponent(req.url.split('?')[0])
  if (!url.startsWith('/hanut')) { res.writeHead(302, { Location: '/hanut/' }); return res.end() }
  let rel = url.replace(/^\/hanut/, '') || '/'
  if (rel.endsWith('/')) rel += 'index.html'
  let file = path.join(root, rel)
  if (!fs.existsSync(file) || fs.statSync(file).isDirectory()) file = path.join(root, '404.html')
  const ext = path.extname(file)
  res.writeHead(file.endsWith('404.html') ? 404 : 200, { 'Content-Type': types[ext] ?? 'application/octet-stream' })
  fs.createReadStream(file).pipe(res)
}).listen(5180, '127.0.0.1', () => console.log('pages sim on 5180'))
