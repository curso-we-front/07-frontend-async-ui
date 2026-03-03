import { render, screen, waitFor } from '@testing-library/react'
import { ArticleList } from '../src/components/ArticleList'

// Mockeamos el módulo de API entero — ningún test hace fetch real
vi.mock('../src/api/articles')
import { getArticles } from '../src/api/articles'

const mockArticles = [
  { id: 1, title: 'Introducción a Testing', author: 'Ana García' },
  { id: 2, title: 'React Avanzado', author: 'Carlos López' },
]

beforeEach(() => vi.clearAllMocks())

describe('ArticleList', () => {
  test('muestra el indicador de carga inicialmente', () => {
    // La promesa nunca resuelve — el componente se queda en loading
    getArticles.mockReturnValue(new Promise(() => {}))

    render(<ArticleList />)
    expect(screen.getByText('Cargando artículos...')).toBeInTheDocument()
  })

  test('muestra los artículos cuando la llamada tiene éxito', async () => {
    getArticles.mockResolvedValue({ data: mockArticles })

    render(<ArticleList />)

    // findBy espera a que el elemento aparezca (la promesa resuelve)
    await screen.findByText('Introducción a Testing')
    expect(screen.getByText('React Avanzado')).toBeInTheDocument()
    expect(screen.queryByText('Cargando artículos...')).not.toBeInTheDocument()
  })

  test('muestra error cuando la llamada falla', async () => {
    getArticles.mockRejectedValue(new Error('Error cargando artículos'))

    render(<ArticleList />)

    // Espera a que aparezca el mensaje de error
    const alert = await screen.findByRole('alert')
    expect(alert).toHaveTextContent('Error cargando artículos')
  })

  test('muestra mensaje cuando no hay artículos', async () => {
    getArticles.mockResolvedValue({ data: [] })

    render(<ArticleList />)

    await screen.findByText('No hay artículos publicados')
  })

  test('el loading desaparece después de cargar', async () => {
    getArticles.mockResolvedValue({ data: mockArticles })
    render(<ArticleList />)

    // Primero debe estar visible
    expect(screen.getByText('Cargando artículos...')).toBeInTheDocument()

    // Después debe desaparecer
    await waitFor(() =>
      expect(screen.queryByText('Cargando artículos...')).not.toBeInTheDocument()
    )
  })
})
