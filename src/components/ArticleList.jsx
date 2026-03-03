import { useState, useEffect } from 'react'
import { getArticles } from '../api/articles'

export function ArticleList() {
  const [articles, setArticles] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    getArticles()
      .then(response => {
        setArticles(response.data)
        setLoading(false)
      })
      .catch(err => {
        setError(err.message)
        setLoading(false)
      })
  }, [])

  if (loading) return <p>Cargando artículos...</p>
  if (error) return <p role="alert">Error: {error}</p>

  return (
    <section>
      <h1>Artículos</h1>
      {articles.length === 0
        ? <p>No hay artículos publicados</p>
        : (
          <ul>
            {articles.map(article => (
              <li key={article.id}>
                <h2>{article.title}</h2>
                <p>Por {article.author}</p>
              </li>
            ))}
          </ul>
        )
      }
    </section>
  )
}
