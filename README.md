# tareaClase3

Proyecto de gestión de tareas con backend Flask + SQLite y frontend React + Vite.

## Stack

- **Backend:** Python, Flask, sqlite3, Swagger (flasgger) — `backend/`
- **Frontend:** React, Vite, pnpm, CSS responsive — `frontend/`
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

### Build del frontend

```bash
cd frontend
pnpm build
```

## Funcionalidades del frontend

- Dashboard responsive para escritorio, tablet y móvil.
- Navegación lateral con vistas de resumen, tareas y secciones vacías.
- Creación, eliminación y marcado de tareas.
- Subtareas con progreso calculado automáticamente.
- Búsqueda, filtros y ordenamiento.
- Persistencia temporal con `localStorage`.
- Estado inicial vacío para que el usuario cree sus propias tareas.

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

```text
tareaClase3/
├── backend/
│   ├── app.py
│   ├── requirements.txt
│   ├── controllers/
│   ├── models/
│   ├── routes/
│   ├── middleware/
│   └── tests/
└── frontend/
    ├── index.html
    ├── package.json
    ├── pnpm-lock.yaml
    ├── vite.config.js
    └── src/
```

## Comandos utiles

```bash
# Backend
flask run
pytest -v

# Frontend
cd frontend
pnpm dev
pnpm build
```
