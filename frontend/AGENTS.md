# Frontend — tareaClase3

React + Vite con CSS responsive. Gestionado con pnpm.

## Comandos

- `pnpm dev` — servidor Vite local
- `pnpm build` — build de producción, produce `dist/`
- `pnpm preview` — previsualizar el build generado

## Estructura esperada

- `src/App.jsx` — estado principal y composición de vistas
- `src/components/` — componentes React reutilizables
- `src/data/` — datos iniciales
- `src/hooks/` — hooks compartidos
- `src/styles/` — estilos globales
- `src/utils/` — utilidades de tareas

## Convenciones específicas

- Componentes React en `.jsx`, nombres en PascalCase
- Mantener variables visuales centralizadas en `src/styles/global.css`
- No iniciar datos mock por defecto; la lista arranca vacía
- No subir `node_modules/` ni `dist/`
