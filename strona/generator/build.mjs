import { readFileSync, readdirSync, writeFileSync, mkdirSync, rmSync, cpSync } from 'node:fs'
import { extname, resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
import { marked } from 'marked'

const escape = text => text.replaceAll('&', '&amp;').replaceAll('<', '&lt;')
  .replaceAll('>', '&gt;').replaceAll('"', '&quot;')
const icon = name => `<svg class="icon" aria-hidden="true"><use href="ikony.svg#${name}"/></svg>`

function servings(value) {
  if (!/^\d+$/.test(value)) return value
  const n = Number(value)
  if (n === 1) return '1 porcja'
  return value + (/[234]$/.test(value) && !/1.$/.test(value) ? ' porcje' : ' porcji')
}

export const imageTypes = {
  '.svg': 'image/svg+xml', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg',
  '.png': 'image/png', '.webp': 'image/webp', '.avif': 'image/avif', '.gif': 'image/gif'
}

const recipeUrl = slug => 'przepis-' + encodeURIComponent(slug) + '.html'

export function recipe(slug, source, images = new Set(), sources) {
  const tokens = marked.lexer(source.trim()).filter(t => t.type !== 'space')
  const heading = tokens.shift()
  if (heading?.type !== 'heading' || heading.depth !== 1)
    throw new Error(`${slug}/przepis.md — zacznij plik od „# Nazwa dania”.`)

  // HTML leży w katalogu głównym strony, a obrazki obok źródła przepisu.
  marked.walkTokens(tokens, token => {
    if (token.type !== 'image' && token.type !== 'link') return
    const target = token.type === 'link' && /^\.\.\/([^/]+)\/przepis\.md$/.exec(token.href)
    if (target) {
      if (sources && !sources.has(target[1]))
        throw new Error(`${slug}/przepis.md — brak przepisu ${target[1]}/przepis.md.`)
      token.href = recipeUrl(target[1])
      return
    }
    const name = token.href.replace(/^\.\//, '')
    if (images.has(name)) token.href = `przepisy/${encodeURIComponent(slug)}/${encodeURIComponent(name)}`
  })

  const meta = []
  const categories = []
  while (tokens[0]?.type === 'paragraph') {
    const lines = tokens[0].text.split('\n').map(line =>
      /^(Czas|Czas przygotowania|Czas oczekiwania|Porcje|Region|Rodzaj posiłku):\s*(.+)$/i.exec(line.trim()))
    if (lines.some(match => !match)) break
    for (const [, label, value] of lines) {
      const field = label.toLowerCase()
      if (field === 'czas oczekiwania' && /^0\s*min$/i.test(value)) continue
      if (field === 'region' || field === 'rodzaj posiłku') {
        categories.push(escape(value))
      } else if (field === 'porcje') {
        meta.push(`<span>${icon('porcje')}${escape(servings(value))}</span>`)
      } else {
        const prefix = field === 'czas przygotowania' ? 'Przygotowanie ' :
          field === 'czas oczekiwania' ? 'Oczekiwanie ' : ''
        meta.push(`<span>${icon('czas')}${prefix}${escape(value)}</span>`)
      }
    }
    tokens.shift()
  }

  const first = tokens[0]
  const drawing = first?.type === 'paragraph' && first.tokens.length === 1 && first.tokens[0].type === 'image'
    ? marked.Parser.parseInline(tokens.shift().tokens) : ''
  const intro = []
  const sections = []
  for (const token of tokens) {
    if (token.type === 'heading' && token.depth === 2) {
      sections.push({ title: token.text, tokens: [] })
    } else {
      const group = sections.at(-1)?.tokens ?? intro
      group.push(token)
    }
  }

  const body = sections.map(section => {
    const title = section.title.toLowerCase()
    const ingredients = title === 'składniki'
    const symbol = ingredients ? icon('koszyk') : title === 'przygotowanie' ? icon('garnek') : ''
    const content = marked.parser(section.tokens)
    return `<section class="${ingredients ? 'ingredients' : 'instructions'}">
      <h2>${symbol}${marked.parseInline(section.title)}</h2>
      ${content}
    </section>`
  }).join('\n')

  const categoryLine = categories.length ? `<p class="categories">${categories.join(' · ')}</p>` : ''
  return {
    title: heading.text,
    url: recipeUrl(slug),
    drawing,
    categoryLine,
    html: `<header class="recipe-header">
      <div>
        <h1>${escape(heading.text)}</h1>
        ${categoryLine}
        <div class="meta">${meta.join('')}
          <button type="button" class="print">${icon('drukuj')}Drukuj</button>
        </div>
      </div>
      ${drawing}
    </header>
    ${marked.parser(intro)}
    <div class="columns">${body}</div>`
  }
}

function recipeIndex(recipes) {
  const items = recipes.map(r => `<li>
    <a href="${r.url}">
      <span class="thumbnail" aria-hidden="true">${r.drawing || icon('zakladka')}</span>
      <div><h2>${escape(r.title)}</h2>${r.categoryLine}</div>
      ${icon('strzalka')}
    </a>
  </li>`).join('\n')
  return `<main class="recipe-index">
    <h1><img src="garnek.svg" alt="">Moje przepisy</h1>
    ${items ? `<ul>${items}</ul>` : '<p>Dodaj pierwszy plik przepisy/nazwa-dania/przepis.md.</p>'}
  </main>`
}

function recipePage(recipes, current) {
  const links = recipes.map(r => `<a href="${r.url}"${r === current ? ' aria-current="page"' : ''}>
    ${icon('zakladka')}<span>${escape(r.title)}</span>${icon('strzalka')}
  </a>`).join('\n')
  const brand = '<a class="brand" href="./"><img src="garnek.svg" alt="">Moje przepisy</a>'
  return `<header class="mobile">
    <button aria-label="Otwórz menu" aria-controls="menu" aria-expanded="false">${icon('menu')}</button>
    ${brand}
  </header>
  <aside id="menu" aria-label="Moje przepisy">
    <div class="top">${brand}<button aria-label="Zamknij menu">${icon('zamknij')}</button></div>
    <nav aria-label="Spis przepisów">
      <h2>Spis przepisów</h2>
      ${links}
    </nav>
  </aside>
  <div class="shade"></div>
  <main>
    ${current.html}
  </main>
  <template id="tip">${icon('pomysl')}</template>`
}

function page(recipes, current) {
  return `<!doctype html>
<html lang="pl">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="robots" content="noindex,nofollow">
  <title>${current ? escape(current.title) + ' · ' : ''}Moje przepisy</title>
  <link rel="icon" href="garnek.svg">
  <link rel="stylesheet" href="style.css">
  ${current ? '<script defer src="strona.js"></script>' : ''}
</head>
<body>
  ${current ? recipePage(recipes, current) : recipeIndex(recipes)}
</body>
</html>`
}

export function book(directory = 'przepisy') {
  const sources = new Map()
  const images = new Map()
  for (const folder of readdirSync(directory, { withFileTypes: true })) {
    if (!folder.isDirectory() || folder.name.startsWith('.')) continue
    const path = resolve(directory, folder.name)
    const names = readdirSync(path, { withFileTypes: true })
      .filter(file => file.isFile() && !file.name.startsWith('.')).map(file => file.name)
    if (!names.includes('przepis.md')) continue

    const localImages = new Set(names.filter(name => imageTypes[extname(name).toLowerCase()]))
    for (const name of localImages) {
      images.set(`przepisy/${folder.name}/${name}`, resolve(path, name))
    }
    sources.set(folder.name, { source: readFileSync(resolve(path, 'przepis.md'), 'utf8'), localImages })
  }
  const recipes = Array.from(sources, ([slug, { source, localImages }]) =>
    recipe(slug, source, localImages, sources))
  recipes.sort((a, b) => a.title.localeCompare(b.title, 'pl'))
  const pages = new Map()
  pages.set('index.html', page(recipes))
  for (const r of recipes) pages.set(decodeURIComponent(r.url), page(recipes, r))
  return { pages, images }
}

export const assetsDir = resolve(import.meta.dirname, '../zasoby')

export function assets(destination) {
  cpSync(assetsDir, destination, { recursive: true })
  for (const font of ['lora', 'dm-sans']) {
    const source = 'node_modules/@fontsource-variable/' + font
    cpSync(source + '/index.css', destination + '/' + font + '.css')
    cpSync(source + '/files', destination + '/files', { recursive: true })
    cpSync(source + '/LICENSE', destination + '/' + font + '-LICENSE.txt')
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const { pages, images } = book()
  rmSync('dist', { recursive: true, force: true })
  mkdirSync('dist')
  assets('dist')
  for (const [file, html] of pages) writeFileSync('dist/' + file, html)
  for (const [file, source] of images) cpSync(source, 'dist/' + file)
  console.log(`Wygenerowano stronę w dist/ (liczba przepisów: ${pages.size - 1}).`)
}
