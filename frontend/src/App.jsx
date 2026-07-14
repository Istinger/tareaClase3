import { useEffect, useMemo, useRef, useState } from 'react';
import { CalendarDays, CheckCircle2, ClipboardList, Inbox, ListChecks, Plus, Settings } from 'lucide-react';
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
import {
  getCurrentUser,
  login as loginUser,
  logout as logoutUser
} from './services/authApi.js';
import {
  createTask as createRemoteTask,
  deleteTask as deleteRemoteTask,
  fetchTasks,
  updateTask as updateRemoteTask
} from './services/tasksApi.js';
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
  const [authToken, setAuthToken] = useLocalStorage('todo-auth-token', '');
  const [authUser, setAuthUser] = useLocalStorage('todo-auth-user', null);
  const apiOnlineRef = useRef(false);
  const [loginForm, setLoginForm] = useState({ username: 'admin', password: 'todo123' });
  const [authError, setAuthError] = useState('');
  const [query, setQuery] = useState('');
  const [filters, setFilters] = useState(defaultFilters);
  const [activeView, setActiveView] = useState('overview');
  const [selectedProject, setSelectedProject] = useState('');
  const [settings, setSettings] = useLocalStorage('task-list-settings', {
    density: 'comfortable',
    showCompleted: true,
    defaultCategory: 'Diseño'
  });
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

  useEffect(() => {
    if (!authToken) return;

    getCurrentUser(authToken)
      .then(({ user }) => {
        setAuthUser(user);
        return fetchTasks(authToken);
      })
      .then((remoteTasks) => {
        apiOnlineRef.current = true;
        setTasks(remoteTasks);
      })
      .catch(() => {
        apiOnlineRef.current = false;
        setAuthToken('');
        setAuthUser(null);
      });
  }, [authToken, setAuthToken, setAuthUser, setTasks]);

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

  const datedTasks = useMemo(
    () =>
      normalizedTasks
        .filter((task) => task.dueDate)
        .sort((a, b) => `${a.dueDate}${a.dueTime || ''}`.localeCompare(`${b.dueDate}${b.dueTime || ''}`)),
    [normalizedTasks]
  );

  const inboxTasks = useMemo(
    () =>
      normalizedTasks
        .filter((task) => task.status !== 'completed')
        .sort((a, b) => {
          const priorityDiff = priorityWeight[b.priority] - priorityWeight[a.priority];
          if (priorityDiff) return priorityDiff;
          return (a.dueDate || '9999-12-31').localeCompare(b.dueDate || '9999-12-31');
        }),
    [normalizedTasks]
  );

  const projectGroups = useMemo(() => {
    const groups = normalizedTasks.reduce((acc, task) => {
      const category = task.category || 'General';
      if (!acc[category]) acc[category] = [];
      acc[category].push(task);
      return acc;
    }, {});

    return Object.entries(groups)
      .map(([category, projectTasks]) => ({
        category,
        tasks: projectTasks,
        progress: projectTasks.length
          ? Math.round(projectTasks.reduce((sum, task) => sum + calculateProgress(task), 0) / projectTasks.length)
          : 0,
        completed: projectTasks.filter((task) => task.status === 'completed').length
      }))
      .sort((a, b) => a.category.localeCompare(b.category));
  }, [normalizedTasks]);

  const selectedProjectTasks = useMemo(
    () => normalizedTasks.filter((task) => task.category === selectedProject),
    [normalizedTasks, selectedProject]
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
        const nextTask = {
          ...updated,
          status,
          completedAt: status === 'completed' ? updated.completedAt || new Date().toISOString().slice(0, 10) : null
        };
        updateRemoteTask(nextTask, authToken)
          .then((savedTask) => {
            apiOnlineRef.current = true;
            setTasks((latest) => latest.map((item) => (item.id === savedTask.id ? savedTask : item)));
          })
          .catch(() => {
            apiOnlineRef.current = false;
          });
        return nextTask;
      })
    );
  }

  async function createTask(form) {
    const task = {
      id: `task-${Date.now()}`,
      ...form,
      status: 'todo',
      createdAt: new Date().toISOString(),
      expanded: true,
      completedAt: null
    };
    try {
      const savedTask = await createRemoteTask(task, authToken);
      apiOnlineRef.current = true;
      setTasks((current) => [savedTask, ...current]);
    } catch {
      apiOnlineRef.current = false;
      setTasks((current) => [task, ...current]);
    }
    setActiveView((current) => (current === 'projects' ? 'projects' : 'tasks'));
    setModalOpen(false);
    setAnnouncement(`Tarea ${task.title} creada.`);
  }

  async function deleteTask(taskId) {
    const task = tasks.find((item) => item.id === taskId);
    if (!window.confirm(`¿Eliminar "${task.title}"?`)) return;
    try {
      await deleteRemoteTask(taskId, authToken);
      apiOnlineRef.current = true;
    } catch {
      apiOnlineRef.current = false;
    }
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
    if (view === 'logout') {
      performLogout();
      return;
    }
    setActiveView(view);
    if (view !== 'projects') setSelectedProject('');
    setFiltersOpen(false);
    setAnnouncement(`Vista ${view} seleccionada.`);
  }

  function clearSearchAndFilters() {
    setQuery('');
    setFilters(defaultFilters);
  }

  function openTasksWith(nextFilters = defaultFilters) {
    setQuery('');
    setFilters({ ...defaultFilters, ...nextFilters });
    setSelectedProject('');
    setActiveView('tasks');
  }

  async function performLogin(event) {
    event.preventDefault();
    setAuthError('');
    try {
      const session = await loginUser(loginForm.username, loginForm.password);
      setAuthToken(session.token);
      setAuthUser(session.user);
      const remoteTasks = await fetchTasks(session.token);
      setTasks(remoteTasks);
      setActiveView('overview');
      setAnnouncement(`Sesión iniciada como ${session.user.displayName}.`);
    } catch (error) {
      setAuthError(error.message || 'No se pudo iniciar sesión.');
    }
  }

  async function performLogout() {
    if (authToken) {
      try {
        await logoutUser(authToken);
      } catch {
        // If the backend is unavailable, still clear the local session.
      }
    }
    setAuthToken('');
    setAuthUser(null);
    setActiveView('logout');
    setAnnouncement('Sesión cerrada.');
  }

  if (!authUser) {
    return (
      <main className="auth-page">
        <section className="auth-card" aria-labelledby="login-title">
          <div className="auth-brand">
            <span>
              <CheckCircle2 size={34} />
            </span>
            <strong>Todo</strong>
          </div>
          <div>
            <h1 id="login-title">Iniciar sesión</h1>
            <p>Entra para gestionar tus tareas, proyectos y calendario.</p>
          </div>
          <form onSubmit={performLogin}>
            <label>
              Usuario
              <input
                value={loginForm.username}
                onChange={(event) => setLoginForm((current) => ({ ...current, username: event.target.value }))}
                autoComplete="username"
              />
            </label>
            <label>
              Contraseña
              <input
                type="password"
                value={loginForm.password}
                onChange={(event) => setLoginForm((current) => ({ ...current, password: event.target.value }))}
                autoComplete="current-password"
              />
            </label>
            <p className="login-hint">Demo: admin / todo123</p>
            <p className="form-error" aria-live="polite">{authError}</p>
            <Button type="submit">Entrar</Button>
          </form>
        </section>
      </main>
    );
  }

  return (
    <div className={`app-shell app-shell--${settings.density}`}>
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
          onQueryChange={(value) => {
            setQuery(value);
            setSelectedProject('');
            setActiveView('tasks');
          }}
          onCreate={() => setModalOpen(true)}
          onOpenMenu={() => setSidebarOpen(true)}
          onToggleFilters={() => {
            setSelectedProject('');
            setActiveView('tasks');
            setFiltersOpen((open) => !open);
          }}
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
                  onAction={() => openTasksWith()}
                />
                <SummaryCard
                  title="En progreso"
                  value={counts['in-progress']}
                  description={`${normalizedTasks.length ? Math.round((counts['in-progress'] / normalizedTasks.length) * 100) : 0}% del total`}
                  icon={ListChecks}
                  progress={overallProgress}
                  tone="secondary"
                  onAction={() => openTasksWith({ status: 'in-progress' })}
                />
                <SummaryCard
                  title="Completadas"
                  value={counts.completed}
                  description={`${normalizedTasks.length ? Math.round((counts.completed / normalizedTasks.length) * 100) : 0}% del total`}
                  icon={CheckCircle2}
                  progress={counts.completed && normalizedTasks.length ? Math.round((counts.completed / normalizedTasks.length) * 100) : 0}
                  tone="complete"
                  onAction={() => openTasksWith({ status: 'completed' })}
                />
              </section>
            ) : null}

            <SegmentedControl value={activeSegment} onChange={changeSegment} />
            <Filters
              open={filtersOpen}
              categories={categories}
              filters={filters}
              onChange={changeFilter}
              onClear={clearSearchAndFilters}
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
                        <Button variant="secondary" onClick={clearSearchAndFilters}>Limpiar filtros</Button>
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
                  <UpcomingTasks
                    tasks={upcomingTasks}
                    onOpenCalendar={() => setActiveView('calendar')}
                    onOpenTaskDate={(date) => openTasksWith({ date })}
                  />
                  <RecentlyCompleted
                    tasks={settings.showCompleted ? completedTasks : []}
                    onViewAll={() => openTasksWith({ status: 'completed' })}
                    onOpenTask={(task) => openTasksWith({ status: 'completed', category: task.category })}
                  />
                </aside>
              ) : null}
            </div>
          </>
        ) : activeView === 'projects' ? (
          <section className="projects-view" aria-labelledby="projects-title">
            <div className="section-header">
              <div>
                <h2 id="projects-title">{selectedProject || 'Proyectos'}</h2>
                <p>
                  {selectedProject
                    ? 'Tareas de este proyecto.'
                    : 'Las categorías de tus tareas se convierten en proyectos.'}
                </p>
              </div>
              <div className="project-actions">
                {selectedProject ? (
                  <Button variant="secondary" onClick={() => setSelectedProject('')}>Volver</Button>
                ) : null}
                <Button onClick={() => setModalOpen(true)}>Crear tarea</Button>
              </div>
            </div>
            {selectedProject ? (
              <div className="task-list">
                {selectedProjectTasks.map((task) => (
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
                ))}
              </div>
            ) : projectGroups.length ? (
              <div className="project-grid">
                {projectGroups.map((project) => (
                  <article className="project-card" key={project.category}>
                    <div>
                      <span className={`tag tag--${project.category.toLowerCase()}`}>{project.category}</span>
                      <h3>{project.category}</h3>
                    </div>
                    <strong>{project.progress}%</strong>
                    <p>
                      {project.completed} de {project.tasks.length} tareas completadas
                    </p>
                    <button
                      type="button"
                      className="text-link"
                      onClick={() => setSelectedProject(project.category)}
                    >
                      Ver tareas
                    </button>
                  </article>
                ))}
              </div>
            ) : (
              <div className="view-placeholder" aria-label="Sin proyectos">
                <ClipboardList size={38} />
                <h3>Aún no hay proyectos</h3>
                <p>Crea una tarea y elige una categoría. Esa categoría aparecerá aquí como proyecto.</p>
                <Button onClick={() => setModalOpen(true)}>Crear tarea</Button>
              </div>
            )}
          </section>
        ) : activeView === 'calendar' ? (
          <section className="utility-view" aria-labelledby="calendar-title">
            <div className="section-header">
              <div>
                <h2 id="calendar-title">Calendario</h2>
                <p>Tareas ordenadas por fecha límite.</p>
              </div>
              <Button onClick={() => setModalOpen(true)}>Crear tarea</Button>
            </div>
            {datedTasks.length ? (
              <div className="utility-list">
                {datedTasks.map((task) => (
                  <article className="utility-item" key={task.id}>
                    <CalendarDays size={24} />
                    <div>
                      <h3>{task.title}</h3>
                      <p>{task.dueDate} {task.dueTime || ''}</p>
                    </div>
                    <Button
                      variant="secondary"
                      onClick={() => {
                        setFilters((current) => ({ ...current, date: task.dueDate, status: 'all' }));
                        setActiveView('tasks');
                      }}
                    >
                      Ver
                    </Button>
                  </article>
                ))}
              </div>
            ) : (
              <div className="view-placeholder" aria-label="Sin eventos">
                <CalendarDays size={38} />
                <h3>No hay fechas en calendario</h3>
                <p>Agrega una fecha límite al crear tareas para verlas aquí.</p>
                <Button onClick={() => setModalOpen(true)}>Crear tarea</Button>
              </div>
            )}
          </section>
        ) : activeView === 'inbox' ? (
          <section className="utility-view" aria-labelledby="inbox-title">
            <div className="section-header">
              <div>
                <h2 id="inbox-title">Bandeja</h2>
                <p>Tareas pendientes ordenadas por prioridad y fecha.</p>
              </div>
              <Button onClick={() => setModalOpen(true)}>Crear tarea</Button>
            </div>
            {inboxTasks.length ? (
              <div className="utility-list">
                {inboxTasks.map((task) => (
                  <article className="utility-item" key={task.id}>
                    <Inbox size={24} />
                    <div>
                      <h3>{task.title}</h3>
                      <p>{task.category} · {task.priority === 'high' ? 'Alta' : task.priority === 'medium' ? 'Media' : 'Baja'}</p>
                    </div>
                    <Button
                      variant="secondary"
                      onClick={() =>
                        updateTask(task.id, (current) => ({
                          ...current,
                          status: 'completed',
                          subtasks: current.subtasks.map((subtask) => ({ ...subtask, completed: true }))
                        }))
                      }
                    >
                      Completar
                    </Button>
                  </article>
                ))}
              </div>
            ) : (
              <div className="view-placeholder" aria-label="Bandeja vacía">
                <Inbox size={38} />
                <h3>Bandeja vacía</h3>
                <p>No tienes tareas pendientes por revisar.</p>
              </div>
            )}
          </section>
        ) : activeView === 'settings' ? (
          <section className="utility-view" aria-labelledby="settings-title">
            <div className="section-header">
              <div>
                <h2 id="settings-title">Ajustes</h2>
                <p>Preferencias guardadas en este navegador.</p>
              </div>
              <Settings size={26} />
            </div>
            <div className="settings-panel">
              <label>
                Densidad visual
                <select
                  value={settings.density}
                  onChange={(event) => setSettings((current) => ({ ...current, density: event.target.value }))}
                >
                  <option value="comfortable">Cómoda</option>
                  <option value="compact">Compacta</option>
                </select>
              </label>
              <label>
                Categoría por defecto
                <select
                  value={settings.defaultCategory}
                  onChange={(event) => setSettings((current) => ({ ...current, defaultCategory: event.target.value }))}
                >
                  <option>Diseño</option>
                  <option>Marketing</option>
                  <option>Producto</option>
                  <option>Ventas</option>
                  <option>Operaciones</option>
                </select>
              </label>
              <label className="settings-check">
                <input
                  type="checkbox"
                  checked={settings.showCompleted}
                  onChange={(event) => setSettings((current) => ({ ...current, showCompleted: event.target.checked }))}
                />
                Mostrar completadas en resumen
              </label>
            </div>
          </section>
        ) : (
          <section className="view-placeholder" aria-labelledby="view-title">
            <ClipboardList size={38} />
            <h2 id="view-title">{secondaryViews[activeView].title}</h2>
            <p>{secondaryViews[activeView].copy}</p>
            {activeView === 'calendar' ? (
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
          <TaskForm
            defaultCategory={activeView === 'projects' && selectedProject ? selectedProject : settings.defaultCategory}
            onSubmit={createTask}
            onCancel={() => setModalOpen(false)}
          />
        </Modal>
      ) : null}
    </div>
  );
}
