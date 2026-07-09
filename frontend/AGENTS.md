# Frontend — todo-api

Astro + React + TypeScript + Vite. Gestionado con pnpm.

## Comandos

- `pnpm dev` — servidor Astro en localhost
- `pnpm test` — Vitest
- `pnpm lint` — ESLint
- `pnpm build` — Vite, produce `dist/`

## Estructura esperada

- `src/pages/` — rutas y páginas de Astro
- `src/components/` — componentes React (*.tsx)
- `src/lib/` — utilidades y tipos compartidos
  - `api.ts` — llamadas al backend encapsuladas
  - `types.ts` — interfaces de todas las respuestas API
- `src/styles/` — estilos globales
- `tests/` — tests con Vitest (unitarios para componentes, integración para páginas)

## Convenciones específicas

- Componentes React en `.tsx`, nombres en PascalCase
- Llamadas a la API solo a través de `src/lib/api.ts`
- Tipos de respuesta API definidos en `src/lib/types.ts`
- No usar `any` sin justificar con comentario
- Tests unitarios para componentes; tests de integración para páginas completas