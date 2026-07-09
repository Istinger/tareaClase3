# todo-api

Web TODO: backend Flask + SQLite, frontend Astro + React + TypeScript.

## Stack

- **Backend:** Python, Flask, sqlite3 estándar, Swagger (flasgger) — `backend/`
- **Frontend:** Astro, React, TypeScript, Vite, pnpm — `frontend/`
- **Tests:** Vitest (frontend), pytest (backend)
- **Formato API:** REST, documentado con Swagger

## Convenciones generales

- **CamelCase** para nombres en ambos proyectos
- Principios **SOLID** en backend
- Propiedades **ACID** en SQLite
- Cada endpoint debe tener test de integración
- Manejo explícito de errores en todas las capas
- No subir archivos `.env*` al repositorio

## Comandos raíz

(según se definan — scripts npm en raíz o Makefile)

- `[comando dev]` — arranca backend y frontend simultáneamente
- `[comando test]` — ejecuta todos los tests
- `[comando lint]` — revisa estilo en ambos proyectos

## Flujo de trabajo

1. Antes de una tarea no trivial, propón un plan y espera OK.
2. Una tarea a la vez; al terminar, resume qué cambiaste.
3. Si no estás seguro al 80 %, pregunta. No inventes.

## No hagas

- No instalar dependencias sin avisar.
- No usar `any` en TypeScript sin justificarlo.
- No subir `.env*` ni secretos al repo.
- No modificar archivos fuera del alcance de la tarea acordada.