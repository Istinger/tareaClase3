# Backend — todo-api

Python, Flask, sqlite3, flasgger (Swagger).

## Setup

```bash
cd backend
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
```

Si `python3 -m venv` falla (falta `ensurepip`):

```bash
sudo apt install python3.14-venv
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
```

## Comandos

- `flask run` — arranca servidor Flask en localhost:5000
- `pytest` — ejecuta los tests
- `ruff check .` — revisa estilo del código

## Swagger

Al ejecutar `flask run`, la documentación está en `http://localhost:5000/apidocs`

## Convenciones

- Cada ruta debe tener su test correspondiente en `tests/`
- Documentar cada endpoint con decorador `@swag_from` de flasgger
- Los controladores no deben depender de Flask (reciben/retornan datos planos)
- Errores: usar `@app.errorhandler` y responder siempre JSON con `{ "error": "...", "code": N }`
- SQLite: usar `with` y context managers, nunca dejar conexiones abiertas
- Las migraciones se hacen a mano con scripts SQL en `models/migrations/`