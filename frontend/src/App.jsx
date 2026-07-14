import { useEffect, useMemo, useState } from 'react';
import { CheckCircle2, ClipboardList, ListChecks, Plus } from 'lucide-react';
import { Header } from './components/layout/Header.jsx';
import { Sidebar } from './components/layout/Sidebar.jsx';
import { SummaryCard } from './components/dashboard/SummaryCard.jsx';
import { ProgressOverview } from './components/dashboard/ProgressOverview.jsx';
import { UpcomingTasks } from './components/dashboard/UpcomingTasks.jsx';
import { RecentlyCompleted } from './components/dashboard/RecentlyCompleted.jsx';
import { Filters } from './components/tasks/Filters.jsx';
import { SegmentedControl } from './components/tasks/SegmentedControl.jsx';
import { TaskGroupCard } from './components/tasks/TaskGroupCard.jsx';
import { TaskForm } from './components/tasks/TaskForm.jsx';
import { Modal } from './components/ui/Modal.jsx';
import { Button } from './components/ui/Button.jsx';
import { useLocalStorage } from './hooks/useLocalStorage.js';
import { initialTasks } from './data/initialTasks.js';
import { calculateProgress, deriveStatus, getCreatedAtValue, getTodayDateString } from './utils/tasks.js';

const defaultFilters = {
  status: 'all',
  category: 'all',
  priority: 'all',
  date: '',
  sort: 'recent'
};

const priorityWeight = {
  high: 3,
  medium: 2,
  low: 1
};

const secondaryViews = {
  projects: {
    title: 'Proyectos',
    copy: 'Aún no hay proyectos. Crea tareas y organízalas por categoría para preparar esta vista.'
  },
  calendar: {
    title: 'Calendario',
    copy: 'No hay eventos próximos. Las tareas con fecha límite aparecerán aquí.'
  },
  inbox: {
    title: 'Bandeja',
    copy: 'No tienes notificaciones ni tareas entrantes por revisar.'
  },
  settings: {
    title: 'Ajustes',
    copy: 'La configuración de preferencias se conectará cuando exista una cuenta de usuario.'
  },
  logout: {
    title: 'Sesión cerrada',
    copy: 'Esta demo no tiene autenticación real, pero el botón ya cambia el estado de navegación.'
  }
};

export function App() {
  const [tasks, setTasks] = useLocalStorage('task-list-items-v2', initialTasks);
  const [query, setQuery] = useState('');
  const [filters, setFilters] = useState(defaultFilters);
  const [activeView, setActiveView] = useState('overview');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [announcement, setAnnouncement] = useState('');

  useEffect(() => {
    function handleEscape(event) {
      if (event.key === 'Escape') {
        setSidebarOpen(false);
        setFiltersOpen(false);
      }
    }

    document.addEventListener('keydown', handleEscape);
    return () => document.removeEventListener('keydown', handleEscape);
  }, []);

  const normalizedTasks = useMemo(
    () => tasks.map((task) => ({ ...task, status: deriveStatus(task) })),
    [tasks]
  );

  const categories = useMemo(
    () => [...new Set(normalizedTasks.map((task) => task.category).filter(Boolean))],
    [normalizedTasks]
  );

  const counts = useMemo(() => {
    return normalizedTasks.reduce(
      (acc, task) => {
        acc[task.status] += 1;
        return acc;
      },
      { todo: 0, 'in-progress': 0, completed: 0 }
    );
  }, [normalizedTasks]);

  const filteredTasks = useMemo(() => {
    const search = query.trim().toLowerCase();
    const filtered = normalizedTasks.filter((task) => {
      const matchesSearch =
        !search ||
        task.title.toLowerCase().includes(search) ||
        task.description?.toLowerCase().includes(search);
      const matchesStatus = filters.status === 'all' || task.status === filters.status;
      const matchesCategory = filters.category === 'all' || task.category === filters.category;
      const matchesPriority = filters.priority === 'all' || task.priority === filters.priority;
      const matchesDate = !filters.date || task.dueDate === filters.date;

      return matchesSearch && matchesStatus && matchesCategory && matchesPriority && matchesDate;
    });

    return filtered.sort((a, b) => {
      if (filters.sort === 'name') return a.title.localeCompare(b.title);
      if (filters.sort === 'progress') return calculateProgress(b) - calculateProgress(a);
      if (filters.sort === 'priority') return priorityWeight[b.priority] - priorityWeight[a.priority];
      if (filters.sort === 'dueDate') return (a.dueDate || '').localeCompare(b.dueDate || '');
      return getCreatedAtValue(b) - getCreatedAtValue(a);
    });
  }, [normalizedTasks, query, filters]);

  const upcomingTasks = useMemo(() => {
    const today = getTodayDateString();

    return normalizedTasks
      .filter((task) => task.status !== 'completed' && task.dueDate && task.dueDate >= today)
      .sort((a, b) => `${a.dueDate}${a.dueTime || ''}`.localeCompare(`${b.dueDate}${b.dueTime || ''}`));
  }, [normalizedTasks]);

  const completedTasks = useMemo(
    () =>
      normalizedTasks
        .filter((task) => task.status === 'completed')
        .sort((a, b) => (b.completedAt || b.dueDate || '').localeCompare(a.completedAt || a.dueDate || '')),
    [normalizedTasks]
  );

  const overallProgress = normalizedTasks.length
    ? Math.round(
        normalizedTasks.reduce((sum, task) => sum + calculateProgress(task), 0) / normalizedTasks.length
      )
    : 0;

  const activeSegment = filters.date === getTodayDateString() ? 'today' : filters.status;
  const showTaskWorkspace = activeView === 'overview' || activeView === 'tasks';
  const hasFiltering =
    Boolean(query.trim()) ||
    filters.status !== 'all' ||
    filters.category !== 'all' ||
    filters.priority !== 'all' ||
    Boolean(filters.date);
  const emptyTitle = normalizedTasks.length && hasFiltering ? 'No hay coincidencias' : 'Tus tareas están vacías';
  const emptyCopy =
    normalizedTasks.length && hasFiltering
      ? 'Ajusta la búsqueda o limpia los filtros para volver a ver tus tareas.'
      : 'Crea tu primera tarea para empezar a organizar el tablero.';

  function updateTask(taskId, updater) {
    setTasks((current) =>
      current.map((task) => {
        if (task.id !== taskId) return task;
        const updated = updater(task);
        const status = deriveStatus(updated);
        return {
          ...updated,
          status,
          completedAt: status === 'completed' ? updated.completedAt || new Date().toISOString().slice(0, 10) : null
        };
      })
    );
  }

  function createTask(form) {
    const task = {
      id: `task-${Date.now()}`,
      ...form,
      status: 'todo',
      createdAt: new Date().toISOString(),
      expanded: true,
      completedAt: null
    };
    setTasks((current) => [task, ...current]);
    setActiveView('tasks');
    setModalOpen(false);
    setAnnouncement(`Tarea ${task.title} creada.`);
  }

  function deleteTask(taskId) {
    const task = tasks.find((item) => item.id === taskId);
    if (!window.confirm(`¿Eliminar "${task.title}"?`)) return;
    setTasks((current) => current.filter((item) => item.id !== taskId));
    setAnnouncement(`Tarea ${task.title} eliminada.`);
  }

  function changeFilter(next) {
    setFilters((current) => ({ ...current, ...next }));
    if (next.status) setFiltersOpen(false);
  }

  function changeSegment(segment) {
    if (segment === 'today') {
      changeFilter({ status: 'all', date: getTodayDateString() });
      return;
    }

    changeFilter({ status: segment, date: '' });
  }

  function handleNavigate(view) {
    setActiveView(view);
    setFiltersOpen(false);
    setAnnouncement(`Vista ${view} seleccionada.`);
  }

  return (
    <div className="app-shell">
      <Sidebar
        open={sidebarOpen}
        activeView={activeView}
        onNavigate={handleNavigate}
        onClose={() => setSidebarOpen(false)}
        onCreate={() => setModalOpen(true)}
      />
      <main className="main-content">
        <Header
          query={query}
          onQueryChange={setQuery}
          onCreate={() => setModalOpen(true)}
          onOpenMenu={() => setSidebarOpen(true)}
          onToggleFilters={() => setFiltersOpen((open) => !open)}
        />

        {showTaskWorkspace ? (
          <>
            {activeView === 'overview' ? (
              <section className="summary-grid" aria-label="Resumen de tareas">
                <SummaryCard
                  title="Total de tareas"
                  value={normalizedTasks.length}
                  description="Ver todas"
                  icon={ClipboardList}
                  tone="primary"
                />
                <SummaryCard
                  title="En progreso"
                  value={counts['in-progress']}
                  description={`${normalizedTasks.length ? Math.round((counts['in-progress'] / normalizedTasks.length) * 100) : 0}% del total`}
                  icon={ListChecks}
                  progress={overallProgress}
                  tone="secondary"
                />
                <SummaryCard
                  title="Completadas"
                  value={counts.completed}
                  description={`${normalizedTasks.length ? Math.round((counts.completed / normalizedTasks.length) * 100) : 0}% del total`}
                  icon={CheckCircle2}
                  progress={counts.completed && normalizedTasks.length ? Math.round((counts.completed / normalizedTasks.length) * 100) : 0}
                  tone="complete"
                />
              </section>
            ) : null}

            <SegmentedControl value={activeSegment} onChange={changeSegment} />
            <Filters
              open={filtersOpen}
              categories={categories}
              filters={filters}
              onChange={changeFilter}
              onClear={() => setFilters(defaultFilters)}
              onClose={() => setFiltersOpen(false)}
            />

            <div className={activeView === 'overview' ? 'content-grid' : 'content-grid content-grid--single'}>
              <section className="tasks-section" aria-labelledby="tasks-title">
                <div className="section-header">
                  <h2 id="tasks-title">Tus tareas</h2>
                  <label>
                    Ordenar:
                    <select value={filters.sort} onChange={(event) => changeFilter({ sort: event.target.value })}>
                      <option value="recent">Recientes</option>
                      <option value="dueDate">Fecha límite</option>
                      <option value="priority">Prioridad</option>
                      <option value="progress">Progreso</option>
                      <option value="name">Nombre</option>
                    </select>
                  </label>
                </div>
                <div className="task-list">
                  {filteredTasks.length ? (
                    filteredTasks.map((task) => (
                      <TaskGroupCard
                        key={task.id}
                        task={task}
                        onToggleExpanded={() =>
                          updateTask(task.id, (current) => ({ ...current, expanded: !current.expanded }))
                        }
                        onDelete={() => deleteTask(task.id)}
                        onToggleComplete={() =>
                          updateTask(task.id, (current) => {
                            const completed = current.status !== 'completed';

                            return {
                              ...current,
                              status: completed ? 'completed' : 'todo',
                              subtasks: current.subtasks.map((subtask) => ({
                                ...subtask,
                                completed
                              }))
                            };
                          })
                        }
                        onToggleSubtask={(subtaskId) =>
                          updateTask(task.id, (current) => ({
                            ...current,
                            subtasks: current.subtasks.map((subtask) =>
                              subtask.id === subtaskId ? { ...subtask, completed: !subtask.completed } : subtask
                            )
                          }))
                        }
                        onRenameSubtask={(subtaskId, title) =>
                          updateTask(task.id, (current) => ({
                            ...current,
                            subtasks: current.subtasks.map((subtask) =>
                              subtask.id === subtaskId ? { ...subtask, title } : subtask
                            )
                          }))
                        }
                        onDeleteSubtask={(subtaskId) =>
                          updateTask(task.id, (current) => ({
                            ...current,
                            subtasks: current.subtasks.filter((subtask) => subtask.id !== subtaskId)
                          }))
                        }
                        onAddSubtask={(title) =>
                          updateTask(task.id, (current) => ({
                            ...current,
                            subtasks: [
                              ...current.subtasks,
                              { id: `sub-${Date.now()}`, title, completed: false }
                            ]
                          }))
                        }
                      />
                    ))
                  ) : (
                    <div className="empty-state">
                      <ClipboardList size={34} />
                      <h3>{emptyTitle}</h3>
                      <p>{emptyCopy}</p>
                      {normalizedTasks.length && hasFiltering ? (
                        <Button variant="secondary" onClick={() => setFilters(defaultFilters)}>Limpiar filtros</Button>
                      ) : (
                        <Button onClick={() => setModalOpen(true)}>Crear primera tarea</Button>
                      )}
                    </div>
                  )}
                </div>
              </section>

              {activeView === 'overview' ? (
                <aside className="side-panels" aria-label="Información secundaria">
                  <ProgressOverview counts={counts} total={normalizedTasks.length} />
                  <UpcomingTasks tasks={upcomingTasks} />
                  <RecentlyCompleted tasks={completedTasks} />
                </aside>
              ) : null}
            </div>
          </>
        ) : (
          <section className="view-placeholder" aria-labelledby="view-title">
            <ClipboardList size={38} />
            <h2 id="view-title">{secondaryViews[activeView].title}</h2>
            <p>{secondaryViews[activeView].copy}</p>
            {activeView === 'projects' || activeView === 'calendar' ? (
              <Button onClick={() => setModalOpen(true)}>Crear tarea</Button>
            ) : null}
          </section>
        )}
      </main>

      {showTaskWorkspace ? (
        <Button className="mobile-action" onClick={() => setModalOpen(true)}>
          <Plus size={22} /> Agregar tarea
        </Button>
      ) : null}

      <p className="sr-only" aria-live="polite">{announcement}</p>

      {modalOpen ? (
        <Modal title="Nueva tarea" onClose={() => setModalOpen(false)}>
          <TaskForm onSubmit={createTask} onCancel={() => setModalOpen(false)} />
        </Modal>
      ) : null}
    </div>
  );
}
