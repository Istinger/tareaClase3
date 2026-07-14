import { Bell, Filter, Menu, Plus, Search } from 'lucide-react';
import { Button } from '../ui/Button.jsx';
import { IconButton } from '../ui/IconButton.jsx';

export function Header({ query, onQueryChange, onCreate, onOpenMenu, onToggleFilters }) {
  return (
    <header className="app-header">
      <div className="mobile-topbar">
        <IconButton label="Abrir menú" onClick={onOpenMenu}>
          <Menu size={26} />
        </IconButton>
        <strong>Task List</strong>
        <IconButton label="Notificaciones">
          <Bell size={24} />
          <span className="notification-dot">2</span>
        </IconButton>
      </div>
      <div className="header-copy">
        <h1>Task List</h1>
        <p>Organiza tu trabajo y controla el progreso en un solo lugar.</p>
      </div>
      <div className="header-actions">
        <label className="search-field">
          <Search size={20} />
          <input
            value={query}
            onChange={(event) => onQueryChange(event.target.value)}
            placeholder="Buscar tareas..."
            aria-label="Buscar tareas"
          />
        </label>
        <Button variant="secondary" onClick={onToggleFilters}>
          <Filter size={18} /> Filtros
        </Button>
        <Button onClick={onCreate}>
          <Plus size={20} /> Nueva tarea
        </Button>
      </div>
    </header>
  );
}
