# Backend — todo-api

API REST para gestion de tareas. Python, Flask, SQLite.

## Stack

- **Framework:** Flask + Flasgger (Swagger)
- **Base de datos:** SQLite3
- **Tests:** pytest
- **Linter:** ruff

## Instalacion

```bash
cd backend
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
```

Si `python3 -m venv` falla (falta `ensurepip`):

```bash
sudo apt install python3-venv
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
```

## Iniciar servidor

```bash
flask run
```

- Servidor: `http://localhost:5000`
- Swagger docs: `http://localhost:5000/apidocs`

## Estructura del proyecto

```
backend/
├── app.py                  # Entry point Flask
├── requirements.txt        # Dependencias
├── controllers/
│   └── task_controller.py  # Logica de negocio
├── models/
│   ├── db.py              # Conexion SQLite (context manager)
│   ├── task.py            # CRUD de tareas
│   └── migrations/
│       └── 001_create_tasks.sql
├── routes/
│   └── tasks.py           # Endpoints REST
├── middleware/
│   └── errors.py          # Handlers de errores (400, 404, 500)
└── tests/
    └── test_tasks.py      # Tests de integracion
```

## API Endpoints

| Metodo | Ruta               | Descripcion             |
| ------ | ------------------ | ----------------------- |
| GET    | `/tasks`           | Listar todas las tareas |
| GET    | `/tasks/:id`       | Obtener tarea por ID    |
| POST   | `/tasks`           | Crear tarea             |
| PUT    | `/tasks/:id`       | Actualizar tarea        |
| DELETE | `/tasks/:id`       | Eliminar tarea          |

### Ejemplo request (POST)

```json
POST /tasks
{
  "title": "Mi tarea",
  "description": "Detalle opcional"
}
```

### Respuesta exitosa (201)

```json
{
  "id": 1,
  "title": "Mi tarea",
  "description": "Detalle opcional",
  "completed": 0,
  "created_at": "2025-07-10 23:00:00"
}
```

### Errores

Todos los errores retornan JSON con la misma estructura:

```json
{
  "error": "Mensaje de error",
  "code": 400
}
```

## Base de datos

Schema de la tabla `tasks`:

| Columna      | Tipo    | Constraints               |
| ------------ | ------- | ------------------------- |
| id           | INTEGER | PRIMARY KEY, AUTOINCREMENT |
| title        | TEXT    | NOT NULL                  |
| description  | TEXT    | DEFAULT ''                |
| completed    | INTEGER | DEFAULT 0                 |
| created_at   | TEXT    | DEFAULT datetime('now')   |

Las migraciones estan en `models/migrations/` como scripts SQL.

## Ejecutar tests

```bash
pytest -v
```

## Linter

```bash
ruff check .
```

## Convenciones

- Cada ruta debe tener su test correspondiente en `tests/`
- Documentar cada endpoint con decorador `@swag_from` de flasgger
- Los controladores no deben depender de Flask (reciben/retornan datos planos)
- Errores: responder siempre JSON con `{ "error": "...", "code": N }`
- SQLite: usar `with` y context managers, nunca dejar conexiones abiertas
- Las migraciones se hacen a mano con scripts SQL en `models/migrations/`
