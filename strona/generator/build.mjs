import { readFileSync, readdirSync, writeFileSync, mkdirSync, rmSync, cpSync } from 'node:fs'
import { extname, resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
import { marked } from 'marked'
import { mealTypes, parseRecipe } from './metadane.mjs'

const escape = text => text.replaceAll('&', '&amp;').replaceAll('<', '&lt;')
  .replaceAll('>', '&gt;').replaceAll('"', '&quot;')
const icon = name => `<svg class="icon" aria-hidden="true"><use href="ikony.svg#${name}"/></svg>`

export const imageTypes = {
  '.svg': 'image/svg+xml', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg',
  '.png': 'image/png', '.webp': 'image/webp', '.avif': 'image/avif', '.gif': 'image/gif'
}

const recipeUrl = slug => 'przepis-' + encodeURIComponent(slug) + '.html'

export function recipe(slug, source, images = new Set(), sources) {
  const file = `przepisy/${slug}/przepis.md`
  const { metadata, markdown } = parseRecipe(file, source)
  const tokens = marked.lexer(markdown).filter(t => t.type !== 'space')
  const heading = tokens.shift()
  if (heading?.type !== 'heading' || heading.depth !== 1)
    throw new Error(`${file} — po nagłówku YAML podaj tytuł w formie „# Nazwa dania”.`)

  // HTML leży w katalogu głównym strony, a obrazki obok źródła przepisu.
  const imageUrl = name => `przepisy/${encodeURIComponent(slug)}/${encodeURIComponent(name)}`
  const { plik, opis } = metadata.ilustracja
  if (/[\\/]/.test(plik))
    throw new Error(`${file} — w polu „ilustracja.plik” podaj samą nazwę pliku bez ścieżki.`)
  if (!imageTypes[extname(plik).toLowerCase()])
    throw new Error(`${file} — nieobsługiwany format pliku „${plik}” w polu „ilustracja.plik”.`)
  if (!images.has(plik))
    throw new Error(`${file} — brak pliku „${plik}” z pola „ilustracja.plik” w katalogu przepisu.`)
  const drawing = `<img src="${imageUrl(plik)}" alt="${escape(opis)}">`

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
    if (images.has(name)) token.href = imageUrl(name)
  })

  const { region, rodzaj_posilku, czas_przygotowania, czas_oczekiwania, porcje } = metadata
  const mealType = mealTypes[rodzaj_posilku]
  const categoryLine = label => `<p class="categories">${escape(region)} · ${label}</p>`
  const mealLink = `<a href="${mealType.url}">${escape(rodzaj_posilku)}</a>`
  const meta = [`<span>${icon('czas')}Przygotowanie ${escape(czas_przygotowania)}</span>`]
  if (czas_oczekiwania) meta.push(`<span>${icon('czas')}Oczekiwanie ${escape(czas_oczekiwania)}</span>`)
  meta.push(`<span>${icon('porcje')}${escape(porcje)}</span>`)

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

  return {
    title: heading.text,
    url: recipeUrl(slug),
    drawing,
    mealType,
    categoryLine: categoryLine(escape(rodzaj_posilku)),
    html: `<header class="recipe-header">
      <div>
        <h1>${escape(heading.text)}</h1>
        ${categoryLine(mealLink)}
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

function recipeIndex(recipes, mealType) {
  const items = recipes.map(r => `<li>
    <a href="${r.url}">
      <span class="thumbnail" aria-hidden="true">${r.drawing}</span>
      <div><h2>${escape(r.title)}</h2>${r.categoryLine}</div>
      ${icon('strzalka')}
    </a>
  </li>`).join('\n')
  return `<main class="recipe-index">
    ${mealType ? '<div class="back"><a href="./">← Wszystkie przepisy</a></div>' : ''}
    <h1><img src="garnek.svg" alt="">${mealType ? escape(mealType.title) : 'Moje przepisy'}</h1>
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

function page(recipes, { current, mealType } = {}) {
  const title = current?.title ?? mealType?.title
  return `<!doctype html>
<html lang="pl">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="robots" content="noindex,nofollow">
  <title>${title ? escape(title) + ' · ' : ''}Moje przepisy</title>
  <link rel="icon" href="garnek.svg">
  <link rel="stylesheet" href="style.css">
  ${current ? '<script defer src="strona.js"></script>' : ''}
</head>
<body>
  ${current ? recipePage(recipes, current) : recipeIndex(recipes, mealType)}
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
  for (const [mealType, group] of Map.groupBy(recipes, r => r.mealType)) {
    pages.set(mealType.url, page(group, { mealType }))
  }
  for (const current of recipes) pages.set(decodeURIComponent(current.url), page(recipes, { current }))
  return { pages, images, recipeCount: recipes.length }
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
  const { pages, images, recipeCount } = book()
  rmSync('dist', { recursive: true, force: true })
  mkdirSync('dist')
  assets('dist')
  for (const [file, html] of pages) writeFileSync('dist/' + file, html)
  for (const [file, source] of images) cpSync(source, 'dist/' + file)
  console.log(`Wygenerowano stronę w dist/ (liczba przepisów: ${recipeCount}).`)
}
