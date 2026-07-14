import { CalendarDays, ArrowRight } from 'lucide-react';
import { shortDateParts } from '../../utils/tasks.js';

export function UpcomingTasks({ tasks, onOpenCalendar, onOpenTaskDate }) {
  return (
    <section className="panel" aria-labelledby="upcoming-title">
      <div className="panel__header">
        <h2 id="upcoming-title">Próximas tareas</h2>
        <CalendarDays size={18} />
      </div>
      {tasks.length ? (
        <ul className="event-list">
          {tasks.slice(0, 3).map((task) => {
            const parts = shortDateParts(task.dueDate);
            return (
              <li key={task.id}>
                <time dateTime={task.dueDate}>
                  <span>{parts.month}</span>
                  <strong>{parts.day}</strong>
                </time>
                <div>
                  <button className="panel-row-button" type="button" onClick={() => onOpenTaskDate?.(task.dueDate)}>
                    {task.title}
                  </button>
                  <small>{task.dueTime || 'Sin hora'}</small>
                </div>
              </li>
            );
          })}
        </ul>
      ) : (
        <p className="empty-copy">No hay tareas próximas.</p>
      )}
      <button className="text-link" type="button" onClick={onOpenCalendar}>
        Ver calendario <ArrowRight size={16} />
      </button>
    </section>
  );
}
