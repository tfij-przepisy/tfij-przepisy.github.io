const mobile = matchMedia('(max-width: 800px)')
const menu = document.querySelector('#menu')
const openButton = document.querySelector('.mobile button')
const closeButton = menu.querySelector('button')
const shade = document.querySelector('.shade')

function toggleMenu(open) {
  document.body.classList.toggle('open', open)
  openButton.setAttribute('aria-expanded', String(open))
  menu.inert = mobile.matches && !open
  document.querySelector('main').inert = open
  document.querySelector('.mobile').inert = open
  if (open) closeButton.focus()
  else if (mobile.matches && menu.contains(document.activeElement)) openButton.focus()
}

openButton.onclick = () => toggleMenu(true)
closeButton.onclick = shade.onclick = () => {
  toggleMenu(false)
  openButton.focus()
}
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && document.body.classList.contains('open')) closeButton.click()
})
mobile.addEventListener('change', () => toggleMenu(false))
window.addEventListener('pageshow', () => toggleMenu(false))
toggleMenu(false)

const printButton = document.querySelector('.print')
if (printButton) printButton.onclick = () => window.print()

for (const item of document.querySelectorAll('.ingredients > ul > li')) {
  const box = item.querySelector('input[type="checkbox"]') ?? document.createElement('input')
  box.remove()
  box.disabled = false
  box.type = 'checkbox'
  const text = document.createElement('span')
  text.append(...item.childNodes)
  const label = document.createElement('label')
  label.append(box, text)
  item.append(label)
}
for (const tip of document.querySelectorAll('blockquote')) {
  tip.prepend(document.querySelector('#tip').content.cloneNode(true))
}
