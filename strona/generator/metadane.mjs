import { isMap, isScalar, parseDocument } from 'yaml'

export const mealTypes = {
  'Baza do dania': { title: 'Bazy do dań', url: 'bazy-do-dan.html' },
  'Danie główne': { title: 'Dania główne', url: 'dania-glowne.html' },
  'Deser': { title: 'Desery', url: 'desery.html' },
  'Dodatek': { title: 'Dodatki', url: 'dodatki.html' },
  'Napój': { title: 'Napoje', url: 'napoje.html' }
}

const fields = {
  region: [
    'Kuchnia amerykańska',
    'Kuchnia indyjska',
    'Kuchnia meksykańska',
    'Kuchnia polska',
    'Kuchnia tajska',
    'Kuchnia włoska',
    'Tex-Mex'
  ],
  rodzaj_posilku: Object.keys(mealTypes),
  czas_przygotowania: null,
  czas_oczekiwania: null,
  porcje: null,
  ilustracja: { plik: null, opis: null }
}

export function parseRecipe(file, source) {
  function fail(message) {
    throw new Error(`${file} — ${message}`)
  }

  const lines = source.split(/\r?\n/)
  if (lines[0].trimEnd() !== '---') fail('Zacznij plik od nagłówka YAML otwartego linią „---”.')
  const end = lines.findIndex((line, i) => i > 0 && line.trimEnd() === '---')
  if (end < 0) fail('Zamknij nagłówek YAML linią „---” przed tytułem.')

  const doc = parseDocument(lines.slice(0, end).join('\n'))
  const issue = doc.errors[0] ?? doc.warnings[0]
  if (issue) {
    const line = issue.linePos[0].line
    const reason = issue.code === 'DUPLICATE_KEY' ? 'Powtórzone pole' : 'Błąd składni YAML'
    fail(`${reason} w wierszu ${line} „${lines[line - 1].trim()}”.`)
  }
  if (!isMap(doc.contents)) fail('Nagłówek YAML musi zawierać nazwy pól i ich wartości.')

  const metadata = readFields(doc.contents, fields, fail)
  if (/^0\s*min\b/i.test(metadata.czas_oczekiwania))
    fail('Pomiń pole „czas_oczekiwania”, jeśli wynosi 0 min.')

  return { metadata, markdown: lines.slice(end + 1).join('\n').trim() }
}

function readFields(map, schema, fail, prefix = '') {
  const result = {}
  for (const { key, value } of map.items) {
    if (!isScalar(key) || typeof key.value !== 'string') fail('Nazwa pola YAML musi być tekstem.')
    const name = key.value
    const path = prefix + name
    if (!Object.hasOwn(schema, name)) fail(`Nieznane pole „${path}”.`)
    const rule = schema[name]
    if (rule && !Array.isArray(rule)) {
      if (!isMap(value)) fail(`Pole „${path}” musi zawierać pola „${Object.keys(rule).join('” i „')}”.`)
      result[name] = readFields(value, rule, fail, path + '.')
      continue
    }
    if (!isScalar(value) || typeof value.value !== 'string' || !value.value.trim())
      fail(`Pole „${path}” musi zawierać niepusty tekst.`)
    const text = value.value.trim()
    if (rule && !rule.includes(text))
      fail(`Nieprawidłowa wartość „${text}” w polu „${path}”. Wybierz jedną z wartości „${rule.join('”, „')}”.`)
    result[name] = text
  }
  for (const name of Object.keys(schema)) {
    if (name !== 'czas_oczekiwania' && !Object.hasOwn(result, name))
      fail(`Brak wymaganego pola „${prefix}${name}”.`)
  }
  return result
}
