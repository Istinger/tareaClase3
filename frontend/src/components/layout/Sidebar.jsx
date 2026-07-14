import {
  Calendar,
  Check,
  Folder,
  Grid2X2,
  Inbox,
  LogOut,
  Menu,
  Settings,
  UserRound,
  X
} from 'lucide-react';
import { Button } from '../ui/Button.jsx';
import { IconButton } from '../ui/IconButton.jsx';

const navItems = [
  { id: 'overview', label: 'Resumen', icon: Grid2X2 },
  { id: 'tasks', label: 'Mis tareas', icon: UserRound },
  { id: 'projects', label: 'Proyectos', icon: Folder },
  { id: 'calendar', label: 'Calendario', icon: Calendar },
  { id: 'inbox', label: 'Bandeja', icon: Inbox },
  { id: 'settings', label: 'Ajustes', icon: Settings },
  { id: 'logout', label: 'Salir', icon: LogOut }
];

export function Sidebar({ open, activeView, onNavigate, onClose, onCreate }) {
  return (
    <>
      <div className={`sidebar-scrim ${open ? 'is-open' : ''}`} onClick={onClose} />
      <aside className={`sidebar ${open ? 'is-open' : ''}`} aria-label="Navegación principal">
        <div className="sidebar__top">
          <div className="brand">
            <span>
              <Check size={30} strokeWidth={3} />
            </span>
            <strong>Task List</strong>
          </div>
          <IconButton label="Cerrar menú" className="sidebar__close" onClick={onClose}>
            <X size={20} />
          </IconButton>
        </div>
        <nav>
          {navItems.map(({ id, label, icon: Icon }) => (
            <button
              key={label}
              type="button"
              className={activeView === id ? 'is-active' : ''}
              aria-current={activeView === id ? 'page' : undefined}
              title={label}
              onClick={() => {
                onNavigate(id);
                onClose();
              }}
            >
              <Icon size={21} />
              <span>{label}</span>
            </button>
          ))}
        </nav>
        <div className="sidebar-card">
          <div className="sidebar-card__art">
            <Menu size={42} />
            <Check size={28} />
          </div>
          <strong>Mantente organizado</strong>
          <p>Crea tareas, define metas y revisa tu progreso.</p>
          <Button onClick={onCreate}>+ Crear tarea</Button>
        </div>
      </aside>
    </>
  );
}
