# Backend — todo-api

Python, Flask, sqlite3, flasgger (Swagger).

## Comandos

- `flask run` — arranca servidor Flask en localhost:5000
- `pytest` — ejecuta los tests
- `ruff check .` — revisa estilo del código

## Estructura esperada

- `app.py` — entrypoint y creación de la app Flask
- `models/` — lógica de base de datos (sqlite3 directo, sin ORM)
- `routes/` — blueprints de Flask, cada recurso su propio archivo
- `controllers/` — lógica de negocio desacoplada de HTTP
- `middleware/` — manejo de errores, autenticación, etc.
- `tests/` — tests de integración, un archivo por módulo
- `requirements.txt` — dependencias del proyecto

## Convenciones específicas

- Cada ruta debe tener su test correspondiente en `tests/`
- Documentar cada endpoint con decorador `@swag_from` de flasgger
- Los controladores no deben depender de Flask (reciben/retornan datos planos)
- Errores: usar `@app.errorhandler` y responder siempre JSON con `{ "error": "...", "code": N }`
- SQLite: usar `with` y context managers, nunca dejar conexiones abiertas
- Las migraciones se hacen a mano con scripts SQL en `models/migrations/`