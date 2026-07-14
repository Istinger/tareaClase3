# tareaClase3

Aplicación TODO con backend Flask + SQLite y frontend React + Vite.

## Stack actual

- **Backend:** Python, Flask, SQLite, Swagger con flasgger — `backend/`
- **Frontend:** React, Vite, JavaScript, CSS responsive, pnpm — `frontend/`
- **Persistencia:** SQLite en backend; fallback local con `localStorage` en frontend si la API no está disponible
- **Autenticación:** login/logout básico con tokens de sesión en SQLite
- **Tests:** pytest en backend

## Estructura

```text
tareaClase3/
├── backend/
│   ├── app.py
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   └── tests/
└── frontend/
    ├── index.html
    ├── package.json
    ├── vite.config.js
    └── src/
```

## Backend

- La API principal de tareas está en `backend/routes/tasks.py`.
- La autenticación está en `backend/routes/auth.py`.
- Los modelos SQLite están en `backend/models/`.
- `models/task.py` devuelve las tareas en el formato esperado por el frontend:
  `category`, `status`, `dueDate`, `dueTime`, `priority`, `subtasks`, `expanded`, `completedAt`, `createdAt`.
- Usuario demo inicial:

```text
admin / todo123
```

## Frontend

- La aplicación React está en `frontend/src/App.jsx`.
- Los servicios HTTP están en `frontend/src/services/`.
- La URL del backend se configura con `VITE_API_URL`; por defecto usa `http://localhost:5000`.
- Si no hay sesión, debe mostrarse únicamente la página de login, no el dashboard.
- No volver a introducir datos mock por defecto: `frontend/src/data/initialTasks.js` debe permanecer vacío salvo que se pida lo contrario.

## Comandos útiles

Backend:

```bash
cd backend
python -m venv .venv
.venv\Scripts\python.exe -m pip install -r requirements.txt
.venv\Scripts\python.exe app.py
```

Tests backend:

```bash
cd backend
pytest tests
```

Frontend:

```bash
cd frontend
pnpm.cmd install
pnpm.cmd dev
pnpm.cmd build
```

## Convenciones

- Mantener componentes React en `.jsx` con nombres en PascalCase.
- Mantener estilos globales y variables visuales en `frontend/src/styles/global.css`.
- Evitar valores visuales repetidos cuando ya exista una variable CSS.
- Para cambios de API, actualizar backend, frontend services y README si corresponde.
- No subir `node_modules/`, `dist/`, `.pnpm-store/`, `.venv/`, `tasks.db`, `.env*` ni cachés.
- No iniciar servidores salvo que el usuario lo pida explícitamente.

## Validación esperada

Antes de entregar cambios relevantes:

```bash
cd frontend
pnpm.cmd build
```

Y si se toca backend:

```bash
cd backend
pytest tests
```

Si Python o pnpm están bloqueados por el entorno local, documentar claramente qué no se pudo ejecutar.
