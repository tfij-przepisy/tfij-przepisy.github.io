import test from 'node:test'
import assert from 'node:assert/strict'
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { book, recipe } from './build.mjs'
import { parseRecipe } from './metadane.mjs'

function collection(t) {
  const dir = mkdtempSync(join(tmpdir(), 'przepisy-'))
  t.after(() => rmSync(dir, { recursive: true }))
  return dir
}

const header = `---
region: Kuchnia polska
rodzaj_posilku: Danie główne
czas_przygotowania: 25 min
porcje: dla 2 osób
ilustracja:
  plik: rysunek.svg
  opis: Rysunek
---

`

const testImages = new Set(['rysunek.svg'])

function addRecipe(dir, slug, content, mealType = 'Danie główne') {
  mkdirSync(join(dir, slug))
  writeFileSync(join(dir, slug, 'przepis.md'), header.replace('Danie główne', mealType) + content)
  writeFileSync(join(dir, slug, 'rysunek.svg'), slug)
}

test('szablon wyświetla oba czasy, porcje, kategorie, ilustrację i wskazówkę w kroku', () => {
  const { html } = recipe('test', readFileSync('przepisy/szablon.md', 'utf8'), new Set(['ilustracja.svg']))
  assert.match(html, /<img src="przepisy\/test\/ilustracja.svg"/)
  assert.match(html, /Przygotowanie ok\. 25 min/)
  assert.match(html, /Oczekiwanie ok\. 30 min \(studzenie sosu\)/)
  assert.match(html, /dla 2 osób/)
  assert.match(html, /Kuchnia włoska · <a href="dodatki\.html">Dodatek<\/a>/)
  assert.match(html, /class="ingredients"[\s\S]*<ul>/)
  assert.match(html, /Przygotowanie[\s\S]*<ol>/)
  assert.match(html, /<li>Posiekaj [^<]+<blockquote>[\s\S]*<\/blockquote>\s*<\/li>\s*<li>Dodaj/)
})

test('kolejność pól YAML i końce wierszy nie wpływają na HTML', () => {
  const source = header + '# Danie'
  const reordered = source.replace('region: Kuchnia polska\n', '')
    .replace('porcje:', 'region: Kuchnia polska\nporcje:').replaceAll('\n', '\r\n')
  const { html } = recipe('test', source, testImages)
  assert.equal(recipe('test', reordered, testImages).html, html)
  assert.match(html, /Kuchnia polska · <a href="dania-glowne\.html">Danie główne<\/a>/)
  assert.doesNotMatch(html, /oczekiwan|region:|rodzaj_posilku/)
  assert.equal(html.match(/ikony\.svg#czas/g).length, 1)
})

test('generator odrzuca brak nagłówka, błędny YAML i brak tytułu po nagłówku', () => {
  assert.throws(() => recipe('stary', '# Danie\n\nCzas: 30 min'), /stary\/przepis\.md .*YAML/)
  assert.throws(() => recipe('test', '---\nregion: Tex-Mex\n# Danie'), /Zamknij nagłówek/)
  assert.throws(() => recipe('test', '---\n- lista\n---\n# Danie'), /nazwy pól/)
  assert.throws(() => recipe('test', '---\nregion: [\n---\n# Danie'), /Błąd składni YAML.*region/)
  assert.throws(() => recipe('test', header + 'Bez tytułu'), /test\/przepis\.md .*tytuł/)
})

test('każde wymagane pole musi wystąpić dokładnie raz', () => {
  for (const field of ['region', 'rodzaj_posilku', 'czas_przygotowania', 'porcje']) {
    const line = header.split('\n').find(line => line.startsWith(field + ':'))
    assert.throws(() => recipe('test', header.replace(line, '') + '# Danie'),
      new RegExp(`Brak wymaganego pola „${field}”`))
    assert.throws(() => recipe('test', header.replace(line, line + '\n' + line) + '# Danie'),
      new RegExp(`Powtórzone pole .*${field}`))
  }
})

test('błędy metadanych wskazują przepis i wadliwe pole', () => {
  for (const [before, after, field] of [
    ['region:', 'regoin:', 'regoin'],
    ['Kuchnia polska', 'Kuchnia polksa', 'region'],
    ['Danie główne', 'Danie głowne', 'rodzaj_posilku'],
    ['25 min', '', 'czas_przygotowania'],
    ['dla 2 osób', '"   "', 'porcje'],
    ['dla 2 osób', '2', 'porcje'],
    ['dla 2 osób', '[dla 2 osób]', 'porcje'],
    ['porcje:', 'czas_oczekiwania: false\nporcje:', 'czas_oczekiwania'],
    ['porcje:', 'czas_oczekiwania: 0 min (studzenie)\nporcje:', 'czas_oczekiwania']
  ]) {
    assert.throws(() => recipe('zupa', header.replace(before, after) + '# Zupa'),
      new RegExp(`przepisy/zupa/przepis[.]md .*„${field}”`))
  }
})

test('każdy przepis w zbiorze ma pełny nagłówek, lokalną grafikę i obie listy', () => {
  const { pages, images } = book()
  for (const [file, html] of pages) {
    if (!file.startsWith('przepis-')) continue
    const header = html.match(/<header class="recipe-header">([\s\S]*?)<\/header>/)[1]
    assert.match(header, /Przygotowanie \S/, file)
    const slug = file.slice('przepis-'.length, -'.html'.length)
    const path = join('przepisy', slug, 'przepis.md')
    const { metadata } = parseRecipe(path, readFileSync(path, 'utf8'))
    assert.equal(/Oczekiwanie \S/.test(header), Boolean(metadata.czas_oczekiwania), file)
    assert.match(header, /#porcje"\/><\/svg>\S/, file)
    assert.ok(header.includes(`>${metadata.rodzaj_posilku}</a></p>`), file)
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

test('wartości YAML i tytuł są wyświetlane jako tekst', () => {
  const source = header.replace('dla 2 osób', '"Porcje: <b>2</b>"') + '# Sól & pieprz\n\nDodaj **do smaku**.'
  const { html } = recipe('test', source, testImages)
  assert.match(html, /Porcje: &lt;b&gt;2&lt;\/b&gt;/)
  assert.match(html, /<h1>Sól &amp; pieprz<\/h1>/)
  assert.match(html, /Dodaj <strong>do smaku<\/strong>/)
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
  assert.equal(files.size, 4)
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
    if (!file.startsWith('przepis-')) continue
    assert.match(html, /<a class="brand" href="\.\/"/)
    assert.match(html, /<nav[^>]*>[\s\S]*Łazanki[\s\S]*Żurek[\s\S]*<\/nav>/)
    assert.equal(html.match(/aria-current="page"/g).length, 1)
  }
})

test('link w nagłówku prowadzi do alfabetycznego spisu tylko tego rodzaju posiłku', t => {
  const dir = collection(t)
  addRecipe(dir, 'a', '# Żurek')
  addRecipe(dir, 'b', '# Brownie', 'Deser')
  addRecipe(dir, 'c', '# Pierogi')
  const { pages, recipeCount } = book(dir)
  assert.equal(recipeCount, 3)
  assert.equal(pages.size, 6)
  for (const [slug, title, expected] of [
    ['a', 'Dania główne', ['Pierogi', 'Żurek']],
    ['b', 'Desery', ['Brownie']]
  ]) {
    const html = pages.get(`przepis-${slug}.html`)
    const [, href] = html.match(/class="categories">[^<]+ · <a href="([^"]+)"/)
    const index = pages.get(href)
    assert.ok(index.includes(`<title>${title} · Moje przepisy</title>`))
    assert.ok(index.includes(`${title}</h1>`))
    assert.match(index, /class="recipe-index"/)
    assert.match(index, /href="\.\/"/)
    assert.deepEqual([...index.matchAll(/<h2>(.*?)<\/h2>/g)].map(m => m[1]), expected)
    assert.doesNotMatch(index, /class="categories">[^<]*<a|strona\.js/)
  }
  assert.doesNotMatch(pages.get('index.html'), /class="categories">[^<]*<a/)
  checkLinks({ pages })
})

test('ilustracja wymaga nazwy pliku i opisu tekstowego', () => {
  const block = 'ilustracja:\n  plik: rysunek.svg\n  opis: Rysunek'
  for (const [replacement, error] of [
    ['', /Brak wymaganego pola „ilustracja”/],
    ['ilustracja: rysunek.svg', /Pole „ilustracja”/],
    ['ilustracja:\n  opis: Rysunek', /Brak wymaganego pola „ilustracja.plik”/],
    ['ilustracja:\n  plik: rysunek.svg', /Brak wymaganego pola „ilustracja.opis”/],
    [block.replace('Rysunek', '"  "'), /„ilustracja.opis”.*niepusty tekst/],
    [block.replace('rysunek.svg', '42'), /„ilustracja.plik”.*niepusty tekst/],
    [block.replace('opis:', 'alt:'), /Nieznane pole „ilustracja.alt”/],
    [block + '\n  opis: Drugi', /Powtórzone pole .*opis/]
  ]) {
    assert.throws(() => parseRecipe('test', header.replace(block, replacement)), error)
  }
})

test('generator wymaga obsługiwanej ilustracji z katalogu przepisu', t => {
  const dir = collection(t)
  addRecipe(dir, 'zupa', '# Zupa')
  for (const [name, error] of [
    ['brak.svg', /zupa\/przepis\.md .*brak pliku „brak.svg”/],
    ['przepis.md', /nieobsługiwany format/],
    ['../rysunek.svg', /bez ścieżki/],
    ['..\\rysunek.svg', /bez ścieżki/],
    ['https://example.org/rysunek.svg', /bez ścieżki/]
  ]) {
    writeFileSync(join(dir, 'zupa', 'przepis.md'), header.replace('rysunek.svg', name) + '# Zupa')
    assert.throws(() => book(dir), error)
  }
})

test('nazwa ilustracji trafia do adresu URL, a opis do atrybutu alt jako tekst', () => {
  const source = header.replace('rysunek.svg', 'żurek 1.JPG').replace('Rysunek', 'Zupa "A" & <B>')
  const { drawing } = recipe('test', source + '# Zupa', new Set(['żurek 1.JPG']))
  assert.equal(drawing, '<img src="przepisy/test/%C5%BCurek%201.JPG" alt="Zupa &quot;A&quot; &amp; &lt;B&gt;">')
})

test('ilustracja pochodzi z YAML, a zdjęcia w Markdownie pozostają w treści', t => {
  const dir = collection(t)
  for (const slug of ['barszcz', 'żurek']) {
    addRecipe(dir, slug, `# ${slug}\n\n![Wstęp](foto.jpg)\n\n## Kroki\n\n![Krok](<./krok 1.jpg>)`)
    writeFileSync(join(dir, slug, 'foto.jpg'), slug)
    writeFileSync(join(dir, slug, 'krok 1.jpg'), slug)
  }
  const { pages, images } = book(dir)
  assert.equal(images.size, 6)
  for (const slug of ['barszcz', 'żurek']) {
    const html = pages.get(`przepis-${slug}.html`)
    const prefix = 'przepisy/' + encodeURIComponent(slug)
    const [before, after] = html.split(/<\/header>\s*<p>/)
    assert.ok(before.includes(`src="${prefix}/rysunek.svg"`))
    assert.ok(pages.get('index.html').includes(`src="${prefix}/rysunek.svg"`))
    assert.ok(after.startsWith(`<img src="${prefix}/foto.jpg"`))
    assert.ok(after.includes(`src="${prefix}/krok%201.jpg"`))
    assert.equal(readFileSync(images.get(`przepisy/${slug}/rysunek.svg`), 'utf8'), slug)
  }
  assert.doesNotMatch(pages.get('index.html'), /foto\.jpg|krok%201\.jpg/)
})
