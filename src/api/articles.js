const BASE_URL = 'http://localhost:3000'

export async function getArticles() {
  const res = await fetch(`${BASE_URL}/articles`)
  if (!res.ok) throw new Error('Error cargando artículos')
  return res.json()
}

export async function getArticle(id) {
  const res = await fetch(`${BASE_URL}/articles/${id}`)
  if (!res.ok) throw new Error('Artículo no encontrado')
  return res.json()
}
