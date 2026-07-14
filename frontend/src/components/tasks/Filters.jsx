import { X } from 'lucide-react';
import { Button } from '../ui/Button.jsx';
import { IconButton } from '../ui/IconButton.jsx';

export function Filters({
  open,
  categories,
  filters,
  onChange,
  onClear,
  onClose
}) {
  return (
    <aside className={`filters ${open ? 'is-open' : ''}`} aria-label="Filtros de tareas">
      <div className="filters__header">
        <h2>Filtros</h2>
        <IconButton label="Cerrar filtros" onClick={onClose}>
          <X size={18} />
        </IconButton>
      </div>
      <label>
        Estado
        <select value={filters.status} onChange={(event) => onChange({ status: event.target.value, date: '' })}>
          <option value="all">Todas</option>
          <option value="todo">Pendientes</option>
          <option value="in-progress">En progreso</option>
          <option value="completed">Completadas</option>
        </select>
      </label>
      <label>
        Categoría
        <select value={filters.category} onChange={(event) => onChange({ category: event.target.value })}>
          <option value="all">Todas</option>
          {categories.map((category) => (
            <option value={category} key={category}>
              {category}
            </option>
          ))}
        </select>
      </label>
      <label>
        Fecha límite
        <input
          type="date"
          value={filters.date}
          onChange={(event) => onChange({ date: event.target.value })}
        />
      </label>
      <label>
        Prioridad
        <select value={filters.priority} onChange={(event) => onChange({ priority: event.target.value })}>
          <option value="all">Todas</option>
          <option value="high">Alta</option>
          <option value="medium">Media</option>
          <option value="low">Baja</option>
        </select>
      </label>
      <label>
        Ordenar por
        <select value={filters.sort} onChange={(event) => onChange({ sort: event.target.value })}>
          <option value="recent">Más recientes</option>
          <option value="dueDate">Fecha límite</option>
          <option value="priority">Prioridad</option>
          <option value="progress">Progreso</option>
          <option value="name">Nombre</option>
        </select>
      </label>
      <Button variant="secondary" onClick={onClear}>Limpiar filtros</Button>
    </aside>
  );
}
