# todo-api

Web TODO: backend Flask + SQLite, frontend Astro + React + TypeScript.

## Stack

- **Backend:** Python, Flask, sqlite3, Swagger (flasgger) — `backend/`
- **Frontend:** Astro, React, TypeScript, Vite, pnpm — `frontend/`
- **Tests:** pytest (backend), Vitest (frontend)
- **API:** REST, documentada con Swagger

## Iniciar proyecto

### Backend

```bash
cd backend
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
flask run
```

- Servidor: `http://localhost:5000`
- Swagger: `http://localhost:5000/apidocs`

### Frontend

```bash
cd frontend
pnpm install
pnpm dev
```

## API Endpoints

| Metodo | Ruta               | Descripcion             |
| ------ | ------------------ | ----------------------- |
| GET    | `/tasks`           | Listar todas las tareas |
| GET    | `/tasks/:id`       | Obtener tarea por ID    |
| POST   | `/tasks`           | Crear tarea             |
| PUT    | `/tasks/:id`       | Actualizar tarea        |
| DELETE | `/tasks/:id`       | Eliminar tarea          |

### Ejemplo request

```json
POST /tasks
{
  "title": "Mi tarea",
  "description": "Detalle opcional"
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

## Estructura del proyecto

```
tareaClase3/
├── backend/
│   ├── app.py                  # Entry point Flask
│   ├── requirements.txt        # Dependencias Python
│   ├── controllers/
│   │   └── task_controller.py  # Logica de negocio
│   ├── models/
│   │   ├── db.py              # Conexion SQLite
│   │   ├── task.py            # CRUD de tareas
│   │   └── migrations/
│   ├── routes/
│   │   └── tasks.py           # Endpoints REST
│   ├── middleware/
│   │   └── errors.py          # Handlers de errores
│   └── tests/
│       └── test_tasks.py      # Tests de integracion
└── frontend/
    └── ...
```

## Convenciones

- **CamelCase** para nombres en ambos proyectos
- Principios **SOLID** en backend
- Cada endpoint debe tener test de integracion
- Manejo explicito de errores en todas las capas
- No subir archivos `.env*` al repositorio

## Comandos utiles

```bash
# Backend
flask run              # Iniciar servidor
pytest -v              # Ejecutar tests
ruff check .           # Verificar estilo del codigo

# Frontend
pnpm dev               # Iniciar servidor de desarrollo
pnpm build             # Build para produccion
```

## Aviso

Este proyecto fue desarrollado con ayuda de [opencode](https://opencode.ai) con propositos educativos para aprender a utilizar herramientas de IA en el desarrollo de software.
