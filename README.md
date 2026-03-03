# 07 — Componentes Asíncronos: API Calls y waitFor

## Objetivo

Testear componentes que hacen llamadas a la API: estados de carga, datos recibidos, errores de red y cómo mockear fetch correctamente.

## El problema

Un componente que llama a una API tiene tres estados:
1. **Loading** — mientras espera la respuesta
2. **Success** — cuando llegan los datos
3. **Error** — cuando la llamada falla

Los tests necesitan verificar los tres. Y necesitan hacerlo sin llamadas reales a la red.

## Cómo mockear fetch

```js
// Opción 1: global mock (sencillo)
global.fetch = vi.fn()

beforeEach(() => {
  fetch.mockResolvedValue({
    ok: true,
    json: async () => ({ data: mockArticles }),
  })
})

// Opción 2: vi.mock del módulo de API (más limpio)
vi.mock('../src/api/articles')
import { getArticles } from '../src/api/articles'
getArticles.mockResolvedValue({ data: mockArticles })
```

## Las queries async

```js
// findBy espera hasta que el elemento aparece (máximo 1 segundo por defecto)
const title = await screen.findByText('Introducción a Testing')

// waitFor espera hasta que la assertion pasa
await waitFor(() => {
  expect(screen.getByText('Cargando...')).not.toBeInTheDocument()
})
```

## Tareas

### Tarea 1 — Estado de carga (`tests/ArticleList.test.jsx`)
```jsx
// src/components/ArticleList.jsx
export function ArticleList() {
  const [articles, setArticles] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => { /* fetch */ }, [])

  if (loading) return <p>Cargando artículos...</p>
  if (error)   return <p role="alert">Error: {error}</p>
  return <ul>{articles.map(...)}</ul>
}
```
Tests a escribir:
- Muestra "Cargando" mientras espera
- Muestra los artículos cuando la llamada tiene éxito
- Muestra el error cuando la llamada falla

### Tarea 2 — waitFor vs findBy
Entiende cuándo usar cada uno:
```js
// findBy — cuando esperas que un elemento APAREZCA
const list = await screen.findByRole('list')

// waitFor — cuando esperas que algo DESAPAREZCA o cambie
await waitFor(() =>
  expect(screen.queryByText('Cargando...')).not.toBeInTheDocument()
)
```

### Tarea 3 — Mock de módulo de API
En lugar de mockear `fetch` directamente, mockea el módulo de API:
```js
vi.mock('../src/api/articles', () => ({
  getArticles: vi.fn(),
}))
```
Esto hace los tests más robustos: si cambias la implementación de `fetch` a `axios`, los tests siguen funcionando.

### Tarea 4 — Múltiples estados en el mismo test
```js
test('muestra loading y luego los artículos', async () => {
  render(<ArticleList />)

  // Primero debe estar el loading
  expect(screen.getByText('Cargando artículos...')).toBeInTheDocument()

  // Luego desaparece y aparecen los datos
  await waitFor(() =>
    expect(screen.queryByText('Cargando artículos...')).not.toBeInTheDocument()
  )
  expect(screen.getByText('Introducción a Testing')).toBeInTheDocument()
})
```

## Estructura esperada

```
07-frontend-async-ui/
├── src/
│   ├── api/
│   │   └── articles.js
│   └── components/
│       └── ArticleList.jsx
├── tests/
│   ├── ArticleList.test.jsx
│   └── setup.js
├── vite.config.js
└── package.json
```

## Criterios de evaluación

- [ ] Los tres estados (loading, success, error) tienen su propio test
- [ ] No hay llamadas reales a la red en ningún test
- [ ] `findBy` se usa para elementos que aparecen async, `waitFor` para los que desaparecen
- [ ] El mock se limpia entre tests
