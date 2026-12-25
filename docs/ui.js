export const $ = selector => document.querySelector(selector)

export function card(recipe, liked, open, toggle) {
  const el = $('template').content.firstElementChild.cloneNode(true)
  const icons = ['🥞', '🍝', '🥗', '🥣', '🍌', '🍫']
  const photo = el.querySelector('.photo')
  photo.textContent = icons[recipe.id - 1] || '🍽️'
  photo.dataset.dish = recipe.id
  el.querySelector('small').textContent = recipe.category + '   /   ' + recipe.time + ' мин'
  el.querySelector('b').textContent = recipe.title
  el.querySelector('.open').onclick = () => open(recipe)
  const heart = el.querySelector('.heart')
  heart.textContent = liked ? '♥' : '♡'
  heart.setAttribute('aria-pressed', liked)
  heart.onclick = () => toggle(recipe.id)
  return el
}

export function list(selector, lines) {
  $(selector).replaceChildren(...lines.map(text => {
    const li = document.createElement('li')
    li.textContent = text
    return li
  }))
}

export function portions(recipe) {
  const n = $('#count').valueAsNumber
  const valid = Number.isInteger(n) && n >= 1 && n <= 12
  $('#warning').textContent = valid ? '' : 'Введите целое число от 1 до 12.'
  list('ul', valid ? recipe.items.map(([amount, unit, name]) =>
    name + ' — ' + (amount * n / 2).toLocaleString('ru') + ' ' + unit) : [])
}
