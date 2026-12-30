import { createServer } from 'node:http'
import { readFileSync, existsSync, rmSync } from 'node:fs'
import { extname, resolve } from 'node:path'
import { book, assets, assetsDir, imageTypes } from './build.mjs'

process.chdir(resolve(import.meta.dirname, '../..'))

const cache = 'node_modules/.podglad'
rmSync(cache, { recursive: true, force: true })
assets(cache)
const types = { '.css': 'text/css', '.js': 'text/javascript', '.svg': 'image/svg+xml', '.woff2': 'font/woff2' }

const server = createServer((req, res) => {
  res.setHeader('Cache-Control', 'no-store')
  let file
  try {
    file = decodeURIComponent(new URL(req.url, 'http://localhost').pathname.slice(1)) || 'index.html'
  } catch {
    return res.writeHead(400).end()
  }

  try {
    if (file.endsWith('.html')) {
      const html = book().pages.get(file)
      if (html) return res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' }).end(html)
    } else if (file.startsWith('przepisy/')) {
      const source = book().images.get(file)
      if (source) {
        const data = readFileSync(source)
        return res.writeHead(200, { 'Content-Type': imageTypes[extname(file).toLowerCase()] }).end(data)
      }
    } else if (/^(files\/)?[\w.-]+$/.test(file) && types[extname(file)]) {
      const source = resolve(assetsDir, file)
      const path = existsSync(source) ? source : cache + '/' + file
      if (existsSync(path)) {
        const data = readFileSync(path)
        return res.writeHead(200, { 'Content-Type': types[extname(file)] }).end(data)
      }
    }
    res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' }).end('Nie znaleziono pliku. Wróć na stronę główną.')
  } catch (error) {
    console.error(error.message)
    res.writeHead(500, { 'Content-Type': 'text/plain; charset=utf-8' }).end(error.message)
  }
})

server.on('error', error => {
  if (error.code !== 'EADDRINUSE') throw error
  server.listen(0, '127.0.0.1')
})
server.on('listening', () => {
  console.log(`Podgląd: http://127.0.0.1:${server.address().port}/\nOdśwież stronę po edycji. Ctrl+C kończy podgląd.`)
})
server.listen(4321, '127.0.0.1')
