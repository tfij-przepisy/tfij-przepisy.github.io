import test from 'node:test'
import assert from 'node:assert/strict'
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { book, recipe } from './build.mjs'

function collection(t) {
  const dir = mkdtempSync(join(tmpdir(), 'przepisy-'))
  t.after(() => rmSync(dir, { recursive: true }))
  return dir
}

function addRecipe(dir, slug, content) {
  mkdirSync(join(dir, slug))
  writeFileSync(join(dir, slug, 'przepis.md'), content)
}

test('szablon wyświetla oba czasy, porcje, kategorie, ilustrację i wskazówkę w kroku', () => {
  const { html } = recipe('test', readFileSync('przepisy/szablon.md', 'utf8'), new Set(['ilustracja.svg']))
  assert.match(html, /<img src="przepisy\/test\/ilustracja.svg"/)
  assert.match(html, /Przygotowanie ok\. 25 min/)
  assert.match(html, /Oczekiwanie ok\. 30 min \(studzenie sosu\)/)
  assert.match(html, /dla 2 osób/)
  assert.match(html, /Kuchnia włoska · Dodatek/)
  assert.match(html, /class="ingredients"[\s\S]*<ul>/)
  assert.match(html, /Przygotowanie[\s\S]*<ol>/)
  assert.match(html, /<li>Posiekaj [^<]+<blockquote>[\s\S]*<\/blockquote>\s*<\/li>\s*<li>Dodaj/)
})

test('brak oczekiwania i starszy zapis 0 min pomijają całe pole wraz z ikoną', () => {
  const source = readFileSync('przepisy/szablon.md', 'utf8')
  const withoutWait = source.replace(/^Czas oczekiwania:.*\n/m, '')
  const legacy = source.replace(/^Czas oczekiwania:.*$/m, 'Czas oczekiwania: 0 min  ')
  const { html } = recipe('test', withoutWait)
  assert.equal(recipe('test', legacy).html, html)
  assert.doesNotMatch(html, /oczekiwan/i)
  assert.equal(html.match(/ikony\.svg#czas/g).length, 1)
  assert.match(html, /Przygotowanie ok\. 25 min/)
  assert.match(html, /dla 2 osób/)
})

test('każdy przepis w zbiorze ma pełny nagłówek, lokalną grafikę i obie listy', () => {
  const { pages, images } = book()
  for (const [file, html] of pages) {
    if (file === 'index.html') continue
    const header = html.match(/<header class="recipe-header">([\s\S]*?)<\/header>/)[1]
    assert.match(header, /Przygotowanie \S/, file)
    const slug = file.slice('przepis-'.length, -'.html'.length)
    const source = readFileSync(join('przepisy', slug, 'przepis.md'), 'utf8')
    assert.doesNotMatch(source, /^Czas oczekiwania:\s*0\s*min\b/im, file)
    assert.equal(/Oczekiwanie \S/.test(header), /^Czas oczekiwania:/m.test(source), file)
    assert.match(header, /#porcje"\/><\/svg>\S/, file)
    assert.match(header, /class="categories">[^<]+ · [^<]+<\/p>/, file)
    const image = header.match(/<\/div>\s*<img src="([^"]+)" alt="[^"]+"[^>]*>\s*$/)
    assert.ok(image && images.has(decodeURIComponent(image[1])), file)
    assert.match(html, /class="ingredients"[\s\S]*<ul>/, file)
    assert.match(html, /class="instructions"[\s\S]*<ol>/, file)
  }
})

function checkLinks({ pages, images }) {
  const base = new URL('https://example.org/ksiazka/')
  for (const [file, html] of pages) {
    for (const [, href] of html.matchAll(/<a\b[^>]*\bhref="([^"]*)"/g)) {
      const url = new URL(href, new URL(encodeURIComponent(file), base))
      if (url.origin !== base.origin) continue
      const message = `${file} → ${href}`
      assert.ok(href && url.pathname.startsWith(base.pathname), message)
      const target = decodeURIComponent(url.pathname.slice(base.pathname.length)) || 'index.html'
      assert.ok(pages.has(target) || images.has(target), message)
      if (url.hash && pages.has(target)) {
        assert.ok(pages.get(target).includes(`id="${decodeURIComponent(url.hash.slice(1))}"`), message)
      }
    }
  }
}

test('wszystkie lokalne linki w menu i przepisach działają w podkatalogu', () => {
  checkLinks(book())
})

test('kontrola wykrywa błędny link w zdaniu i akceptuje wzajemne odsyłacze', t => {
  const dir = collection(t)
  addRecipe(dir, 'danie', '# Danie\n\nPodaj z [sosem](../sos/przepis.md).')
  assert.throws(() => book(dir), /danie\/przepis\.md — brak przepisu sos\/przepis\.md/)
  addRecipe(dir, 'sos', '# Sos\n\nPasuje do [dania](../danie/przepis.md).')
  checkLinks(book(dir))
})

test('dodatki ze składników mają bezpośrednie linki w krokach', () => {
  for (const [file, html] of book().pages) {
    const [ingredients, instructions = ''] = html.split('<section class="instructions">')
    const links = section => new Set([...section.matchAll(/<a href="(przepis-[^"]+\.html)"/g)]
      .map(match => match[1]))
    const steps = links(instructions)
    for (const href of links(ingredients.split('<section class="ingredients">')[1] ?? '')) {
      assert.ok(steps.has(href), `${file} — brak linku do ${href} w przygotowaniu`)
    }
  }
})

test('starszy zapis czasu i liczby porcji nadal działa', () => {
  const { html } = recipe('test', '# Danie\n\nCzas: 30 min  \nPorcje: 2')
  assert.match(html, /30 min/)
  assert.match(html, /2 porcje/)
})

test('działa też zwykły Markdown bez metadanych i sekcji', () => {
  const { html } = recipe('test', '# Sól & pieprz\n\nDodaj **do smaku**.')
  assert.match(html, /<h1>Sól &amp; pieprz<\/h1>/)
  assert.match(html, /Dodaj <strong>do smaku<\/strong>/)
  assert.throws(() => recipe('brak', 'Bez tytułu'), /brak\/przepis\.md/)
})

test('linki do dodatku nie wstawiają jego treści, nawet w nagłówku i samodzielnym kroku', t => {
  const dir = collection(t)
  const link = '[Sos](../sos/przepis.md)'
  addRecipe(dir, 'danie', `# Danie

## Składniki

### ${link}

## Przygotowanie

1. ${link}
2. Podaj z [sosem](../sos/przepis.md).`)
  addRecipe(dir, 'sos', '# Sos\n\n## Składniki\n\n- Pomidory\n\n## Przygotowanie\n\n1. Zblenduj.')
  const { pages } = book(dir)
  const main = pages.get('przepis-danie.html').split('<main>')[1]
  assert.doesNotMatch(main, /<details|Pomidory|Zblenduj/)
  assert.equal(main.match(/href="przepis-sos.html"/g).length, 3)
  assert.match(pages.get('przepis-sos.html'), /Pomidory[\s\S]*Zblenduj/)
})

test('strona główna zawiera jeden alfabetyczny spis, a przepisy mają menu', t => {
  const dir = collection(t)
  assert.match(book(dir).pages.get('index.html'), /Dodaj pierwszy plik/)
  addRecipe(dir, 'a', '# Żurek')
  addRecipe(dir, 'łazanki z kapustą', '# Łazanki')
  writeFileSync(join(dir, 'a', 'notatki.md'), 'Pomiń')
  const { pages: files } = book(dir)
  assert.equal(files.size, 3)
  const index = files.get('index.html')
  assert.match(index, /<title>Moje przepisy<\/title>/)
  assert.match(index, /<h1>.*Moje przepisy<\/h1>/)
  assert.doesNotMatch(index, /<aside|class="mobile"|aria-current|recipe-header|strona\.js/)
  assert.deepEqual([...index.matchAll(/<a href="([^"]+)">[\s\S]*?<h2>(.*?)<\/h2>/g)]
    .map(([, url, title]) => [url, title]), [
    [`przepis-${encodeURIComponent('łazanki z kapustą')}.html`, 'Łazanki'],
    ['przepis-a.html', 'Żurek']
  ])
  checkLinks({ pages: files })
  for (const [file, html] of files) {
    if (file === 'index.html') continue
    assert.match(html, /<a class="brand" href="\.\/"/)
    assert.match(html, /<nav[^>]*>[\s\S]*Łazanki[\s\S]*Żurek[\s\S]*<\/nav>/)
    assert.equal(html.match(/aria-current="page"/g).length, 1)
  }
})

test('ilustracja i zdjęcia są przypisane do konkretnego przepisu', t => {
  const dir = collection(t)
  for (const slug of ['barszcz', 'żurek']) {
    addRecipe(dir, slug, `# ${slug}\n\n![Rysunek](rysunek.svg)\n\n## Kroki\n\n![Krok](<./krok 1.jpg>)`)
    writeFileSync(join(dir, slug, 'rysunek.svg'), slug)
    writeFileSync(join(dir, slug, 'krok 1.jpg'), slug)
  }
  addRecipe(dir, 'rosol', '# Rosół')
  const { pages, images } = book(dir)
  assert.equal(images.size, 4)
  assert.doesNotMatch(pages.get('przepis-rosol.html'), /przepisy\//)
  for (const slug of ['barszcz', 'żurek']) {
    const html = pages.get(`przepis-${slug}.html`)
    const prefix = 'przepisy/' + encodeURIComponent(slug)
    assert.ok(html.includes(`src="${prefix}/rysunek.svg"`))
    assert.ok(pages.get('index.html').includes(`src="${prefix}/rysunek.svg"`))
    assert.ok(html.includes(`src="${prefix}/krok%201.jpg"`))
    assert.equal(readFileSync(images.get(`przepisy/${slug}/rysunek.svg`), 'utf8'), slug)
  }
  assert.doesNotMatch(pages.get('index.html'), /krok%201.jpg/)
})
