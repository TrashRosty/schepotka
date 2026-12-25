import { getRecipes } from './api.js'
import { load, save } from './storage.js'
import { $, card, list, portions } from './ui.js'

const user = load()
let recipes = []
let category = 'Все'
let favorites = false
let current
let ready = false

function render() {
  $('#favorites').textContent = (favorites ? '♥' : '♡') + ' Избранное (' + user.likes.length + ')'
  $('#favorites').setAttribute('aria-pressed', favorites)
  if (!ready) return
  const query = $('#search').value.trim().toLowerCase()
  const found = recipes.filter(r => {
    const names = [r.title, ...r.items.map(item => item[2])]
    return (!favorites || user.likes.includes(r.id)) &&
      (category === 'Все' || category === r.category) &&
      names.some(name => name.toLowerCase().includes(query))
  })
  if ($('#sort').value === 'time') found.sort((a, b) => a.time - b.time)
  $('#grid').replaceChildren(...found.map(r => card(r, user.likes.includes(r.id), openRecipe, toggle)))
  $('#status').textContent = found.length ? '' : 'Ничего не найдено. Измените условия поиска.'
  if (favorites && !user.likes.length) $('#status').textContent = 'Нажмите на сердце у блюда, чтобы добавить его в избранное.'
  if (!recipes.length) $('#status').textContent = 'Каталог пока пуст.'
}

function toggle(id) {
  user.likes = user.likes.includes(id) ? user.likes.filter(x => x !== id) : [...user.likes, id]
  save(user)
  render()
}

function openRecipe(recipe) {
  current = recipe
  $('#name').textContent = recipe.title
  $('#count').value = 2
  portions(recipe)
  list('ol', recipe.steps)
  $('#note').value = user.notes[recipe.id] || ''
  $('#saved').textContent = $('#note').value
  $('#remove').hidden = !$('#note').value
  $('#message').textContent = ''
  $('dialog').showModal()
  $('dialog').scrollTop = 0
}

function updateNote(text) {
  if (text) user.notes[current.id] = text
  else delete user.notes[current.id]
  const stored = save(user)
  $('#saved').textContent = text
  $('#note').value = text
  $('#remove').hidden = !text
  $('#message').textContent = stored ? (text ? 'Заметка сохранена' : 'Заметка удалена') : 'Только на время сеанса'
}

$('form').onsubmit = event => {
  event.preventDefault()
  const text = $('#note').value.trim()
  if (!text) $('#message').textContent = 'Введите текст заметки.'
  else updateNote(text)
}
$('#remove').onclick = () => updateNote('')
$('#close').onclick = () => $('dialog').close()
$('#count').oninput = () => portions(current)
$('#search').oninput = render
$('#sort').onchange = render
$('#favorites').onclick = () => {
  favorites = !favorites
  render()
}

async function start() {
  $('#retry').hidden = true
  $('#status').textContent = 'Загружаем рецепты…'
  try {
    recipes = await getRecipes()
  } catch {
    $('#status').textContent = 'Не удалось загрузить рецепты. Проверьте, запущен ли сервер.'
    $('#retry').hidden = false
    return
  }
  ready = true
  for (const name of new Set(['Все', ...recipes.map(r => r.category)])) {
    const button = document.createElement('button')
    button.textContent = name
    button.setAttribute('aria-pressed', name === category)
    button.onclick = () => {
      category = name
      for (const el of $('nav').children) el.setAttribute('aria-pressed', el === button)
      render()
    }
    $('nav').append(button)
  }
  render()
}

$('#retry').onclick = start
start()
