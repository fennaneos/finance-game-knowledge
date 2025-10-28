// Simple favorites store in localStorage
const KEY = 'favorite_symbols_v1'

export const getFavorites = () => {
  try {
    const raw = localStorage.getItem(KEY)
    const arr = raw ? JSON.parse(raw) : []
    return Array.isArray(arr) ? arr : []
  } catch {
    return []
  }
}

export const setFavorites = (symbols) => {
  const uniq = Array.from(new Set(symbols))
  localStorage.setItem(KEY, JSON.stringify(uniq))
}

export const isFavorite = (symbol) => {
  const favs = getFavorites()
  return favs.includes(symbol)
}

export const toggleFavorite = (symbol) => {
  const favs = getFavorites()
  const idx = favs.indexOf(symbol)
  if (idx >= 0) {
    favs.splice(idx, 1)
  } else {
    favs.unshift(symbol)
  }
  setFavorites(favs)
  return favs
}
