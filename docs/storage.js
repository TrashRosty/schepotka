const key = 'pinch-v1'

export function load() {
  try {
    const data = JSON.parse(localStorage.getItem(key))
    if (Array.isArray(data?.likes) && data.notes && typeof data.notes === 'object'
        && !Array.isArray(data.notes)) return data
  } catch {
    alert('Не удалось прочитать данные браузера. Открываем пустую коллекцию.')
  }
  return { likes: [], notes: {} }
}

export function save(data) {
  try {
    localStorage.setItem(key, JSON.stringify(data))
    return true
  } catch {
    alert('Изменения доступны только до перезагрузки. Проверьте хранилище браузера.')
    return false
  }
}
