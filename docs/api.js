export async function getRecipes() {
  // На GitHub Pages каталог лежит рядом с index.html.
  const source = location.hostname.endsWith('.github.io') ? './recipes.json' : '/api/recipes'
  const response = await fetch(source, { signal: AbortSignal.timeout(6000) })
  if (!response.ok) throw new Error('HTTP ' + response.status)
  const data = await response.json()
  if (!Array.isArray(data) || !data.every(r =>
    Number.isInteger(r.id) && typeof r.title === 'string' &&
    typeof r.category === 'string' && Number.isFinite(r.time) &&
    Array.isArray(r.steps) && r.steps.every(s => typeof s === 'string') &&
    Array.isArray(r.items) && r.items.every(i => Array.isArray(i) &&
      Number.isFinite(i[0]) && typeof i[1] === 'string' && typeof i[2] === 'string')
  )) throw new Error('Неверный формат')
  return data
}
